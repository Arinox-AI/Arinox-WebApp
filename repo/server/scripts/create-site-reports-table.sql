-- ----------------------------------------------------------------------------
-- Creates the "SiteReports" table: errors, speed figures and blocked content
-- reported by real visits (POST /api/v1/reports), plus two views to read them.
-- Run once: Supabase dashboard -> SQL Editor -> paste -> Run. Safe to re-run.
--
-- No IP address, cookie or visitor identifier is stored. Rows older than
-- 90 days are deleted by the API.
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "SiteReports" (
  "id"        BIGSERIAL PRIMARY KEY,
  "kind"      VARCHAR(10) NOT NULL,   -- error | speed | blocked
  "path"      VARCHAR(300),
  "message"   VARCHAR(300),
  "detail"    JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "SiteReports_kind_createdAt_idx" ON "SiteReports" ("kind", "createdAt");

-- Service-role key bypasses RLS; enabling it keeps the table closed to anon keys.
ALTER TABLE "SiteReports" ENABLE ROW LEVEL SECURITY;

-- Speed per page, last 28 days, as three in four visits saw it or better.
-- Good: lcp_ms under 2500, cls under 0.1, inp_ms under 200.
CREATE OR REPLACE VIEW "SiteSpeed" WITH (security_invoker = true) AS
SELECT "path",
       ("detail"->>'small')::boolean AS phone,
       count(*) AS visits,
       round(percentile_cont(0.75) WITHIN GROUP (ORDER BY ("detail"->>'lcp')::numeric)) AS lcp_ms,
       round((percentile_cont(0.75) WITHIN GROUP (ORDER BY ("detail"->>'cls')::numeric))::numeric, 3) AS cls,
       round(percentile_cont(0.75) WITHIN GROUP (ORDER BY ("detail"->>'inp')::numeric)) AS inp_ms
FROM "SiteReports"
WHERE "kind" = 'speed' AND "createdAt" > now() - interval '28 days'
GROUP BY 1, 2
ORDER BY visits DESC;

-- Errors and blocked content, most frequent first, last 28 days.
CREATE OR REPLACE VIEW "SiteProblems" WITH (security_invoker = true) AS
SELECT "kind", "message", count(*) AS times, max("createdAt") AS last_seen, array_agg(DISTINCT "path") AS pages
FROM "SiteReports"
WHERE "kind" <> 'speed' AND "createdAt" > now() - interval '28 days'
GROUP BY 1, 2
ORDER BY times DESC;
