# Project memory — SSC Mentor AI

## Hosting
Migrated off Lovable (paid) to **Cloudflare Workers** on 2026-10-17.
- `wrangler.jsonc` is the deploy config; Nitro builds to `.output/{public,server}`
- `npm run build` uses `scripts/build.mjs` (re-execs Node with an 8 GB heap; the
  Nitro bundling step OOMs on Node's default ~2 GB heap)
- GitHub push → Cloudflare Workers Builds auto-deploys
- Build was NOT verified against real `workerd` — local `wrangler dev` crashes on
  this machine with a Windows access violation (outdated VC++ redistributable)

## Supabase
Project ref is **`djvywlfkwtakkbagksgh`** (Postgres 17, region ap-northeast-2).
Linked locally via `npx supabase link`. All 51 migrations in
`supabase/migrations/` were pushed on 2026-10-17, giving 27 tables and 17
functions. Every table is empty — the user will re-upload questions.

The old ref `fjpmohfovknezctoqdew` that Lovable had written into `.env` no longer
exists — that project was deleted, so its 8,368 questions and 124 blog posts are
unrecoverable.

Keys live in `.env` (gitignored): `SUPABASE_PUBLISHABLE_KEY` for the browser,
`SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY` for the server. Never commit
them. `supabase/.temp/` is gitignored — it holds machine-specific CLI state.

To inspect the schema later:
```
npx supabase migration list
node scripts/schema-state.mjs djvywlfkwtakkbagksgh <service_role_jwt>
```

## Auth
Google sign-in was rewired from `@lovable.dev/cloud-auth-js` (a Lovable-hosted
OAuth proxy) to `supabase.auth.signInWithOAuth` in `src/lib/auth.tsx`. The
`src/integrations/lovable/` directory and the `cloud-auth-js` dependency were
deleted. The Supabase Google provider must be enabled with the new domain added
to the redirect URL list, or sign-in loops. The redirect URI Google validates is
Supabase's own callback (`https://<ref>.supabase.co/auth/v1/callback`), not the
site URL — `node scripts/oauth-trace.mjs` prints the exact value.

## Free access (2026-10-26)
The website is free for every signed-in user. `src/lib/access.ts` holds
`FREE_ACCESS_FOR_ALL = true`, the only switch needed to restore the web pass:

- `use-subscription.ts` reports an active pass for everyone and skips the query
- `web-quota.ts#featureForPath` returns null, so AppLayout renders neither the
  free-use banner nor the paywall
- `pricing.tsx` renders `FreeAccessPage` and never calls the payment server fns

No gating code was deleted, `subscriptions` rows are untouched, and Razorpay /
PhonePe still work when the flag goes back to false. Guest (anonymous)
restrictions are separate from payment: guests still see the "please login"
modal because their progress is not saved.


## AI + daily scheduling (2026-12-22)
The Worker had a live `GEMINI_API_KEY`, but nothing was generating quizzes because
the scheduler was still pointing at the old domain:

- **Supabase pg_cron is dead.** All `cron.job` rows POST to
  `https://sscmentorai.online/api/public/hooks/...`, which still serves Lovable
  and answers **401**. Rewrite the rows (or finish the DNS move) before trusting
  them again.
- **Replacement scheduler:** `cron/` is a second Worker (`ssc-cron`) on one
  Cloudflare Cron `*/5 * * * *`. `worker.js` maps UTC clock times to the same
  hooks (quiz 06:00 IST + retries, current affairs, job scan, revision,
  comeback, FCM reminder). Deploy with `npm run cf:cron`; the `APP_KEY` secret
  must equal `SUPABASE_PUBLISHABLE_KEY`.
- **Worker→Worker calls need the service binding.** A plain `fetch()` to another
  `*.workers.dev` host returns Cloudflare **error 1042**; `cron/wrangler.jsonc`
  binds the app as `APP` and calls `env.APP.fetch(...)`.
- **Current-affairs quiz needed real news.** Free-tier Gemini has no Search
  grounding (429), so "yesterday's news" produced `[]`. `src/lib/news.server.ts`
  now pulls Google News RSS headlines and feeds them into the prompt.
- **Model list fixed.** `gemini-*-pro` returns 429 without billing and used to
  mask the real error; `MODELS` is now `gemini-2.5-flash` →
  `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite`.
- **Push is live (2026-12-22).** `FIREBASE_SERVICE_ACCOUNT` is now set on the Worker
  (service account JSON; OAuth token exchange verified 200). If it is ever missing,
  `fcm.server.ts` logs and skips instead of throwing so cron work still succeeds.

## Topic cleanup (2026-12-25)
`question_bank.topic_name` had 182 labels across 6 subjects, many of them the same
topic under different spellings/word orders (`Spotting Error` vs `Error Spotting`,
`Mixture & Alligation` vs `Mixture & Allegation`, `Coding Decoding` vs
`Coding-Decoding`). Since `list_topics` groups by exact string, practice showed
duplicate cards with split question counts.

- Merged **1,247 of 5,059** rows into **90 canonical topics** (from 182) across 5
  subjects: Quant 47→21, Reasoning 56→28, GA 37→19, English 26→14, CA 11→8.
- `English Comprehension` (8 q) was merged into `English`; 4 misfiled Quant topics
  in Reasoning (Geometry, Probability, Ratio, Mixture = 8 q) moved to Quant.
- Only `subject`/`topic_name` changed; no questions deleted. Backup of the old
  mapping is at `C:\Users\N.PK\AppData\Local\Temp\opencode\topic-merge-backup-2026-12-25.json`
  and the idempotent migration is `supabase/migrations/20261225090000_merge_duplicate_topics.sql`.
- Future-proofing: `src/lib/topic-taxonomy.ts` (`normalizeTopic`) maps variants to
  canonical names; `daily-quiz.server.ts` runs every generated question through it,
  uses `English` (not `English Comprehension`) as the subject, and gives the CA
  prompt a fixed single-tag list so compound tags don't recreate duplicates.
- Known leftover: `question_bank` has some duplicate *question content* rows (same
  text, different ids). Topics were merged only; duplicate questions were not deleted.

## Government job auto-publish (2026-12-28)
- `scanAndDraftJobs()` (`src/lib/job-scan.server.ts`) now auto-publishes every
  generated job article: it saves the `job_drafts` row, inserts into `blog_posts`
  (`post_type: "job"`, `published: true`, unique slug via shared
  `publishDraftToBlogPosts`), then marks the draft `published` with
  `published_post_slug` and `reviewed_at`. Admin approval is no longer needed.
- Drafts remain `pending` only if the blog insert fails; admin UI
  (`/admin/job-drafts`) defaults to `published`, shows `Retry publish` for pending
  failures, and no longer expects routine publishing. `publishJobDraft` reuses the
  shared helper and is idempotent for already-published drafts.
- Cron hook `/api/public/hooks/scan-govt-jobs` notification (2026-12-31):
  sends **one separate push per published job post** to all device-token users:
  title `New job post 📢`, body `<post title> — <excerpt>`, `url: /jobs/<slug>`,
  unique tag `job:<slug>` so Android shows each separately; pending-failure pushes
  go only to admin with `/admin/job-drafts`. Android
  `MyFirebaseMessagingService` fixed to read data title/body/url/tag, use unique
  notification ids and pass `url` on tap (foreground); background FCM tap already
  carries `data.url` to `MainActivity.handleNotificationClick`.
- Verified live on Worker version `1c2042f3-bf18-4f75-9605-81a28295839c`:
  manual hook run scanned 121 links, created 2 and published 2 (`pending: 0`);
  both posts returned HTTP 200 on `/jobs/<slug>` and appeared on `/jobs`.
  DB had 0 pending drafts before and after; existing pending drafts were none.
- Android app (separate project `C:\Users\N.PK\AndroidStudioProjects\SscMentorAi`):
  exam question screen ads fixed:
  - `/exams` and `/mock-tests` no longer get a page-level native ad slot in
    `AppLayout.tsx` (previously `page_native_ad_exams` covered the exam questions);
    Android also hides/blocks `page_native_ad_exams` on exam/practice URLs.
  - No interstitial on exam questions. One full-page interstitial is shown only on
    the Pre-Exam instructions screen (`/exams?type=mock_test&exam=...` or
    `/exams?type=pyq&exam=...&year=...&shift=...`) before "Start Exam", once per
    exam URL per 60s; chat/group 7-message interstitials unchanged.
  - Verified on connected phone via `adb` logcat/screenshot; debug APK installed
    (`:app:installDebug`), works. Version bumped to versionCode 17 / versionName
    1.14 for the next signed release AAB/APK. User builds/signs release.

## Corrections made to my own earlier claims
- I said the Worker bundle would fail to deploy over a 3 MB gzip limit. Wrong:
  Cloudflare removed the compressed limit in Sept 2026; the limit is 64 MiB
  uncompressed on all plans. The 12.9 MB bundle is fine.
- I gave a 3 MB/10 MB gzip limit table in DEPLOY.md before verifying it. Fixed.

## Known rough edges (pre-existing, not introduced here)
- `npm run lint` reports ~2,300 errors, almost entirely prettier formatting plus
  `no-explicit-any`. The repo has never been formatted. Do not run `--fix` across
  the whole repo casually — it will produce a huge diff.
- Admin is hardcoded by email (`prashant.singh.2405@gmail.com`) in `src/lib/auth.tsx`
  and in RLS policies. Any Google-authenticated user with that address is admin.
- Mermaid, KaTeX, Cytoscape, Recharts and pdf-lib all land in the *server* bundle
  though they only run in the browser. Optional trim, ~12.9 MB → ~4-5 MB.