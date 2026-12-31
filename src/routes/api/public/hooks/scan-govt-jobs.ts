/**
 * Cron endpoint: scans the government-job source site, asks Gemini to write
 * articles for new postings, and auto-publishes them directly to /jobs
 * (blog_posts). A notification is pushed to the admin; drafts stay pending
 * only when auto-publish fails.
 * Auth: `apikey` header must equal SUPABASE_PUBLISHABLE_KEY.
 */
import { createFileRoute } from "@tanstack/react-router";
import { scanAndDraftJobs } from "@/lib/job-scan.server";
import { sendPushToUsers } from "@/lib/fcm.server";
import { ADMIN_EMAIL } from "@/lib/admin-constants";

export const Route = createFileRoute("/api/public/hooks/scan-govt-jobs")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY;
        const provided = request.headers.get("apikey");
        if (!expected || provided !== expected) {
          return new Response("Unauthorized", { status: 401 });
        }
        try {
          const result = await scanAndDraftJobs();
          if (result.published > 0 || result.pending > 0) {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

            // One separate notification per published job post, with that post's
            // title + excerpt and direct /jobs/<slug> link, sent to every device.
            if (result.published > 0 && result.posts.length > 0) {
              const { data: tokenRows } = await supabaseAdmin
                .from("device_tokens")
                .select("user_id");
              const recipients = Array.from(
                new Set((tokenRows ?? []).map((r) => r.user_id as string)),
              );
              if (recipients.length) {
                for (const post of result.posts) {
                  const excerpt = String(post.excerpt ?? "").trim().slice(0, 140);
                  await sendPushToUsers(recipients, {
                    title: "New job post 📢",
                    body: `${post.title}${excerpt ? ` — ${excerpt}` : ""}`,
                    url: `/jobs/${post.slug}`,
                    tag: `job:${post.slug}`,
                  });
                }
              }
            }

            // Pending drafts (auto-publish failure) go only to the admin.
            if (result.pending > 0) {
              const { data: admins } = await supabaseAdmin
                .from("profiles")
                .select("id")
                .ilike("email", ADMIN_EMAIL);
              const adminIds = (admins ?? []).map((r) => r.id as string);
              if (adminIds.length) {
                await sendPushToUsers(adminIds, {
                  title: `${result.pending} job draft${result.pending > 1 ? "s" : ""} pending review`,
                  body: "Auto-publish failed — tap to review and publish manually",
                  url: "/admin/job-drafts",
                  tag: `job_pending_${Date.now()}`,
                });
              }
            }
          }
          return Response.json({ ok: true, ...result });
        } catch (e) {
          const msg = e instanceof Error ? e.message : "unknown";
          console.error("[scan-govt-jobs]", msg);
          return Response.json({ ok: false, error: msg }, { status: 500 });
        }
      },
    },
  },
});
