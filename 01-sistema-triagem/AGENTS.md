
# Rules
- App is TanStack Start + Lovable Cloud; the old Node `server.js` was retired because published hosting cannot run it.
- Candidate tables have RLS on with no policies; only server code (service role) reads/writes them, after checking the signed `sid` cookie.
- Login is one shared APP_PASSWORD; the session cookie is HMAC(SESSION_SECRET + APP_PASSWORD) so changing the password logs everyone out.
- Login attempts are rate-limited in the `login_attempts` table because workers are stateless.
- Sync runs on open, on the button and every 5 min via managed cron to /api/public/hooks/sync (also accepts x-webhook-secret = WEBHOOK_SECRET for n8n); each run classifies at most a few candidates to stay within time limits.
- Bulk (re)classification is driven from the browser one candidate per call, concurrency 2, for the same reason.
- Visual spec lives in src/triagem.css (ported verbatim from the original index.html); keep it instead of Tailwind tokens.
