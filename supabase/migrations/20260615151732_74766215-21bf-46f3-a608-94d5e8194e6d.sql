-- =========================================================
-- match_results
-- =========================================================
CREATE TABLE public.match_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_date DATE NOT NULL,
  competition TEXT NOT NULL DEFAULT 'Bundesliga',
  opponent TEXT NOT NULL,
  home_away TEXT NOT NULL CHECK (home_away IN ('home','away')),
  goals_for INT NOT NULL DEFAULT 0,
  goals_against INT NOT NULL DEFAULT 0,
  points INT NOT NULL DEFAULT 0,
  xg_for NUMERIC(5,2),
  xg_against NUMERIC(5,2),
  possession_pct NUMERIC(5,2),
  ppda NUMERIC(5,2),
  shots INT,
  shots_on_target INT,
  source TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (match_date, opponent, competition)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.match_results TO authenticated;
GRANT ALL ON public.match_results TO service_role;

ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read match_results"
  ON public.match_results FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert match_results"
  ON public.match_results FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update match_results"
  ON public.match_results FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete match_results"
  ON public.match_results FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_match_results_updated_at
  BEFORE UPDATE ON public.match_results
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_match_results_date ON public.match_results (match_date DESC);
CREATE INDEX idx_match_results_competition ON public.match_results (competition);

-- =========================================================
-- match_news
-- =========================================================
CREATE TABLE public.match_news (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  published_at TIMESTAMPTZ,
  keyword TEXT,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.match_news TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.match_news TO authenticated;
GRANT ALL ON public.match_news TO service_role;

ALTER TABLE public.match_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read match_news"
  ON public.match_news FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert match_news"
  ON public.match_news FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can delete match_news"
  ON public.match_news FOR DELETE TO authenticated USING (true);

CREATE INDEX idx_match_news_published ON public.match_news (published_at DESC NULLS LAST);

-- =========================================================
-- match_sync_log
-- =========================================================
CREATE TABLE public.match_sync_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  items_found INT,
  items_new INT,
  error TEXT,
  ran_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.match_sync_log TO authenticated;
GRANT ALL ON public.match_sync_log TO service_role;

ALTER TABLE public.match_sync_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read match_sync_log"
  ON public.match_sync_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert match_sync_log"
  ON public.match_sync_log FOR INSERT TO authenticated WITH CHECK (true);

-- =========================================================
-- Aggregat-View: v_sporting_kpis
-- =========================================================
CREATE OR REPLACE VIEW public.v_sporting_kpis
WITH (security_invoker = true)
AS
WITH last10 AS (
  SELECT * FROM public.match_results
  ORDER BY match_date DESC LIMIT 10
),
last5 AS (
  SELECT * FROM public.match_results
  ORDER BY match_date DESC LIMIT 5
)
SELECT
  (SELECT COUNT(*) FROM public.match_results)                              AS matches_total,
  (SELECT COUNT(*) FROM last10)                                            AS matches_last10,
  (SELECT COALESCE(SUM(points),0) FROM last5)                              AS form_last5_points,
  (SELECT ROUND(AVG(points)::numeric,2) FROM last10)                       AS points_per_game_l10,
  (SELECT ROUND(AVG(xg_for)::numeric,2) FROM last10)                       AS xg_for_avg_l10,
  (SELECT ROUND(AVG(xg_against)::numeric,2) FROM last10)                   AS xg_against_avg_l10,
  (SELECT ROUND(AVG(xg_for - xg_against)::numeric,2) FROM last10)          AS xg_diff_per_90_l10,
  (SELECT ROUND(AVG(possession_pct)::numeric,1) FROM last10)               AS possession_pct_l10,
  (SELECT ROUND(AVG(ppda)::numeric,2) FROM last10)                         AS ppda_l10,
  (SELECT ROUND( (SUM(goals_for)::numeric / NULLIF(SUM(shots),0)) * 100, 1) FROM last10) AS shot_conversion_pct_l10,
  (SELECT SUM(goals_for) FROM last10)                                      AS goals_for_l10,
  (SELECT SUM(goals_against) FROM last10)                                  AS goals_against_l10;

GRANT SELECT ON public.v_sporting_kpis TO authenticated, service_role;