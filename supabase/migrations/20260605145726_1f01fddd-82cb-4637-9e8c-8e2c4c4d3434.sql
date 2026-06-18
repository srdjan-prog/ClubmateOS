
CREATE TABLE public.finance_monthly (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month date NOT NULL UNIQUE,
  revenue_eur bigint NOT NULL DEFAULT 0,
  wages_eur bigint NOT NULL DEFAULT 0,
  opex_eur bigint NOT NULL DEFAULT 0,
  ebitda_eur bigint NOT NULL DEFAULT 0,
  cash_eur bigint NOT NULL DEFAULT 0,
  debt_eur bigint NOT NULL DEFAULT 0,
  transfer_net_eur bigint NOT NULL DEFAULT 0,
  monthly_burn_eur bigint,
  source text DEFAULT 'manual',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_monthly TO anon, authenticated;
GRANT ALL ON public.finance_monthly TO service_role;
ALTER TABLE public.finance_monthly ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fm read" ON public.finance_monthly FOR SELECT USING (true);
CREATE POLICY "fm write" ON public.finance_monthly FOR INSERT WITH CHECK (true);
CREATE POLICY "fm update" ON public.finance_monthly FOR UPDATE USING (true);
CREATE POLICY "fm delete" ON public.finance_monthly FOR DELETE USING (true);

CREATE TABLE public.ffp_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  squad_cost_ratio_pct numeric NOT NULL,
  status text NOT NULL DEFAULT 'compliant',
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.ffp_snapshots TO anon, authenticated;
GRANT ALL ON public.ffp_snapshots TO service_role;
ALTER TABLE public.ffp_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ffp read" ON public.ffp_snapshots FOR SELECT USING (true);
CREATE POLICY "ffp write" ON public.ffp_snapshots FOR INSERT WITH CHECK (true);
CREATE POLICY "ffp delete" ON public.ffp_snapshots FOR DELETE USING (true);

CREATE TABLE public.finance_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  title text NOT NULL,
  url text NOT NULL UNIQUE,
  published_at timestamptz,
  keyword text,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.finance_news TO anon, authenticated;
GRANT ALL ON public.finance_news TO service_role;
ALTER TABLE public.finance_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fn read" ON public.finance_news FOR SELECT USING (true);
CREATE POLICY "fn write" ON public.finance_news FOR INSERT WITH CHECK (true);
CREATE POLICY "fn delete" ON public.finance_news FOR DELETE USING (true);
CREATE INDEX finance_news_pub_idx ON public.finance_news(published_at DESC NULLS LAST);

CREATE TABLE public.finance_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  status text NOT NULL,
  items_found int DEFAULT 0,
  items_new int DEFAULT 0,
  error text,
  ran_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.finance_sync_log TO anon, authenticated;
GRANT ALL ON public.finance_sync_log TO service_role;
ALTER TABLE public.finance_sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fsl read" ON public.finance_sync_log FOR SELECT USING (true);
CREATE POLICY "fsl write" ON public.finance_sync_log FOR INSERT WITH CHECK (true);

DROP TRIGGER IF EXISTS finance_monthly_updated_at ON public.finance_monthly;
CREATE TRIGGER finance_monthly_updated_at BEFORE UPDATE ON public.finance_monthly
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- v_finance_kpis: rolling-12-month KPIs from finance_monthly
CREATE OR REPLACE VIEW public.v_finance_kpis AS
WITH latest AS (
  SELECT * FROM public.finance_monthly
  WHERE month >= (CURRENT_DATE - INTERVAL '12 months')
),
agg AS (
  SELECT
    SUM(revenue_eur)::bigint        AS revenue_ltm,
    SUM(wages_eur)::bigint           AS wages_ltm,
    SUM(ebitda_eur)::bigint          AS ebitda_ltm,
    SUM(transfer_net_eur)::bigint    AS transfer_net_ltm,
    AVG(NULLIF(monthly_burn_eur,0))::bigint AS avg_monthly_burn
  FROM latest
),
last_row AS (
  SELECT cash_eur, debt_eur FROM public.finance_monthly ORDER BY month DESC LIMIT 1
)
SELECT
  a.revenue_ltm,
  a.wages_ltm,
  a.ebitda_ltm,
  a.transfer_net_ltm,
  ROUND( CASE WHEN a.revenue_ltm > 0 THEN 100.0 * a.wages_ltm / a.revenue_ltm ELSE NULL END, 1) AS wage_ratio_pct,
  ROUND( CASE WHEN a.revenue_ltm > 0 THEN 100.0 * a.ebitda_ltm / a.revenue_ltm ELSE NULL END, 1) AS ebitda_margin_pct,
  l.cash_eur,
  l.debt_eur,
  ROUND( CASE WHEN COALESCE(a.avg_monthly_burn,0) > 0 THEN l.cash_eur::numeric / a.avg_monthly_burn ELSE NULL END, 1) AS runway_months,
  ROUND( CASE WHEN a.ebitda_ltm > 0 THEN (l.debt_eur - l.cash_eur)::numeric / a.ebitda_ltm ELSE NULL END, 2) AS net_debt_to_ebitda
FROM agg a CROSS JOIN last_row l;

GRANT SELECT ON public.v_finance_kpis TO anon, authenticated, service_role;

-- Cron news sync
SELECT cron.unschedule('sync-finance-news') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname='sync-finance-news');
SELECT cron.schedule(
  'sync-finance-news',
  '15 7 * * *',
  $$
  SELECT net.http_post(
    url := 'https://project--22c221e9-dcc8-49f7-9862-58c86c3156c2.lovable.app/api/public/hooks/sync-finance-news',
    headers := '{"Content-Type":"application/json","apikey":"sb_publishable_x3L0zmQaq5FIt2AynVPQlw_48dSjqXG"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
