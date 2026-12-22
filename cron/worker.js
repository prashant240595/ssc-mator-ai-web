/**
 * Scheduler for SSC Mentor AI.
 *
 * Why a separate Worker: the app's cron hooks used to be fired by Supabase
 * pg_cron against https://sscmentorai.online, which still serves the old
 * Lovable build and answers 401 — so the daily quiz silently stopped. This
 * Worker calls the same hooks on the live app every day instead, using
 * Cloudflare's free Cron Triggers (one trigger, dispatched by clock time so we
 * stay under the per-Worker trigger limit).
 *
 * Times are UTC; IST = UTC + 5:30.
 */
const SCHEDULE = {
  "00:30": [{ hook: "generate-daily-quiz" }], // 06:00 IST
  "00:45": [{ hook: "generate-current-affairs" }], // 06:15 IST
  "01:20": [{ hook: "generate-daily-quiz" }], // retry
  "01:35": [{ hook: "generate-current-affairs" }], // retry
  "01:45": [{ hook: "scan-govt-jobs" }], // 07:15 IST
  "02:30": [{ hook: "revision-notify" }], // 08:00 IST
  "03:20": [{ hook: "generate-daily-quiz" }], // retry
  "03:30": [{ hook: "fcm-notify", body: { type: "daily_reminder" } }], // 09:00 IST
  "03:35": [{ hook: "generate-current-affairs" }], // retry
  "06:20": [{ hook: "generate-daily-quiz" }], // retry
  "06:35": [{ hook: "generate-current-affairs" }], // retry
  "07:45": [{ hook: "scan-govt-jobs" }], // 13:15 IST
  "09:20": [{ hook: "generate-daily-quiz" }], // retry
  "09:35": [{ hook: "generate-current-affairs" }], // retry
  "13:30": [{ hook: "comeback-notify" }], // 19:00 IST
};

function clockUTC(ms) {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

async function runJob(env, job) {
  const url = `${env.APP_URL}/api/public/hooks/${job.hook}`;
  const started = Date.now();
  const init = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      apikey: env.APP_KEY,
    },
    body: JSON.stringify(job.body ?? {}),
    signal: AbortSignal.timeout(150_000),
  };
  try {
    // A plain fetch() to another *.workers.dev host is rejected by Cloudflare
    // (error 1042, "worker tried to fetch from another worker on the same
    // zone"). The service binding talks to the app Worker directly instead.
    const res = env.APP ? await env.APP.fetch(url, init) : await fetch(url, init);
    const text = await res.text();
    return {
      hook: job.hook,
      via: env.APP ? "service-binding" : "public-fetch",
      status: res.status,
      ms: Date.now() - started,
      body: text.slice(0, 400),
    };
  } catch (error) {
    return { hook: job.hook, status: 0, ms: Date.now() - started, error: String(error) };
  }
}

async function runAll(env, jobs) {
  const results = [];
  for (const job of jobs) results.push(await runJob(env, job));
  return results;
}

export default {
  async scheduled(controller, env, ctx) {
    const time = clockUTC(controller.scheduledTime);
    const jobs = SCHEDULE[time];
    if (!jobs) return;
    console.log(`[cron] ${time} → ${jobs.map((j) => j.hook).join(", ")}`);
    ctx.waitUntil(runAll(env, jobs).then((r) => console.log(`[cron] ${JSON.stringify(r)}`)));
  },

  // Manual trigger: curl "https://<this-worker>/?job=generate-daily-quiz" -H "apikey: <APP_KEY>"
  // Add &job=all to run every job once (useful right after a deploy).
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ ok: true, appUrl: env.APP_URL, hasKey: Boolean(env.APP_KEY), jobs: Object.keys(SCHEDULE).length });
    }
    if (request.headers.get("apikey") !== env.APP_KEY) {
      return new Response("Unauthorized", { status: 401 });
    }
    // Diagnostics: ?debug=news reports whether the RSS feeds are reachable from
    // Cloudflare's network (they are not from every host).
    if (url.searchParams.get("debug") === "feed") {
      const target = url.searchParams.get("url") ?? "";
      const allowed = [
        "pib.gov.in",
        "thehindu.com",
        "indianexpress.com",
        "timesofindia.indiatimes.com",
        "hindustantimes.com",
        "ndtv.com",
        "feedburner.com",
        "news.google.com",
        "allindiaradio.gov.in",
        "business-standard.com",
      ];
      const host = new URL(target).hostname;
      if (!allowed.some((h) => host === h || host.endsWith(`.${h}`))) {
        return new Response("Host not allowed", { status: 400 });
      }
      try {
        const r = await fetch(target, { headers: { "user-agent": "Mozilla/5.0 (compatible; SSCMentorAI/1.0)" } });
        const text = await r.text();
        const titles = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/gi) ?? []).slice(1, 4);
        return Response.json({ status: r.status, bytes: text.length, items: (text.match(/<item>/gi) ?? []).length, sample: titles });
      } catch (error) {
        return Response.json({ error: String(error) });
      }
    }
    const job = url.searchParams.get("job");
    if (job === "all") {
      const seen = new Map();
      for (const list of Object.values(SCHEDULE)) for (const j of list) seen.set(j.hook, j);
      return Response.json(await runAll(env, [...seen.values()]));
    }
    const match = Object.values(SCHEDULE).flat().find((j) => j.hook === job);
    if (!match) return new Response("Unknown job", { status: 404 });
    return Response.json(await runAll(env, [match]));
  },
};
