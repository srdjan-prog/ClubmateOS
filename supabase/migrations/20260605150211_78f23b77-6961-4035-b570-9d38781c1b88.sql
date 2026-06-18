
-- INJURIES (aggregat-tauglich, keine Klartext-Diagnose nötig)
CREATE TABLE public.medical_injuries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  body_part text,
  severity text NOT NULL DEFAULT 'minor',
  injury_type text NOT NULL DEFAULT 'match',
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  return_date date,
  days_out integer NOT NULL DEFAULT 0,
  is_recurrence boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'open',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medical_injuries TO anon, authenticated;
GRANT ALL ON public.medical_injuries TO service_role;
ALTER TABLE public.medical_injuries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mi read"   ON public.medical_injuries FOR SELECT USING (true);
CREATE POLICY "mi write"  ON public.medical_injuries FOR INSERT WITH CHECK (true);
CREATE POLICY "mi update" ON public.medical_injuries FOR UPDATE USING (true);
CREATE POLICY "mi delete" ON public.medical_injuries FOR DELETE USING (true);

-- AVAILABILITY (täglicher Status pro Spieler)
CREATE TABLE public.player_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  on_date date NOT NULL DEFAULT CURRENT_DATE,
  player_name text NOT NULL,
  is_core_player boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'fit',
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (on_date, player_name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_availability TO anon, authenticated;
GRANT ALL ON public.player_availability TO service_role;
ALTER TABLE public.player_availability ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pa read"   ON public.player_availability FOR SELECT USING (true);
CREATE POLICY "pa write"  ON public.player_availability FOR INSERT WITH CHECK (true);
CREATE POLICY "pa update" ON public.player_availability FOR UPDATE USING (true);
CREATE POLICY "pa delete" ON public.player_availability FOR DELETE USING (true);

-- TRAINING LOADS (GPS + HRV)
CREATE TABLE public.training_loads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  player_name text NOT NULL,
  player_load numeric,
  distance_m integer,
  hsr_m integer,
  sprints integer,
  hrv_morning integer,
  acwr numeric,
  source text DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_loads TO anon, authenticated;
GRANT ALL ON public.training_loads TO service_role;
ALTER TABLE public.training_loads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tl read"   ON public.training_loads FOR SELECT USING (true);
CREATE POLICY "tl write"  ON public.training_loads FOR INSERT WITH CHECK (true);
CREATE POLICY "tl update" ON public.training_loads FOR UPDATE USING (true);
CREATE POLICY "tl delete" ON public.training_loads FOR DELETE USING (true);

-- MEDICAL NEWS (Google News RSS, kostenlos)
CREATE TABLE public.medical_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  title text NOT NULL,
  url text NOT NULL UNIQUE,
  published_at timestamptz,
  keyword text,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medical_news TO anon, authenticated;
GRANT ALL ON public.medical_news TO service_role;
ALTER TABLE public.medical_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mn read"   ON public.medical_news FOR SELECT USING (true);
CREATE POLICY "mn write"  ON public.medical_news FOR INSERT WITH CHECK (true);
CREATE POLICY "mn delete" ON public.medical_news FOR DELETE USING (true);

-- SYNC LOG
CREATE TABLE public.medical_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  status text NOT NULL,
  items_found integer DEFAULT 0,
  items_new integer DEFAULT 0,
  error text,
  ran_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.medical_sync_log TO anon, authenticated;
GRANT ALL ON public.medical_sync_log TO service_role;
ALTER TABLE public.medical_sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "msl read"  ON public.medical_sync_log FOR SELECT USING (true);
CREATE POLICY "msl write" ON public.medical_sync_log FOR INSERT WITH CHECK (true);

-- updated_at trigger reuse
CREATE TRIGGER trg_mi_updated BEFORE UPDATE ON public.medical_injuries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- C-LEVEL VIEW: aggregierte Saison-KPIs (KEINE Einzelpersonen-Diagnose)
CREATE OR REPLACE VIEW public.v_medical_kpis
WITH (security_invoker = true)
AS
WITH season AS (
  SELECT date_trunc('year', CURRENT_DATE)::date AS season_start
),
inj AS (
  SELECT
    COALESCE(SUM(days_out), 0)::int AS squad_days_lost,
    COUNT(*)::int AS total_injuries,
    COUNT(*) FILTER (WHERE is_recurrence)::int AS recurrences,
    COUNT(*) FILTER (WHERE days_out > 28)::int AS severe,
    COUNT(*) FILTER (WHERE injury_type = 'training')::int AS training_inj,
    COUNT(*) FILTER (WHERE injury_type = 'match')::int AS match_inj
  FROM public.medical_injuries, season
  WHERE start_date >= season.season_start
),
avail AS (
  SELECT
    COUNT(*) FILTER (WHERE is_core_player AND status = 'fit')::numeric
      / NULLIF(COUNT(*) FILTER (WHERE is_core_player), 0)::numeric * 100 AS core_availability_pct
  FROM public.player_availability
  WHERE on_date = (SELECT MAX(on_date) FROM public.player_availability)
),
loads AS (
  SELECT
    AVG(player_load)::numeric(10,1) AS avg_player_load,
    AVG(hrv_morning)::numeric(10,1) AS avg_hrv,
    (COUNT(*) FILTER (WHERE acwr BETWEEN 0.8 AND 1.3))::numeric
      / NULLIF(COUNT(*) FILTER (WHERE acwr IS NOT NULL), 0)::numeric * 100 AS acwr_in_band_pct
  FROM public.training_loads
  WHERE session_date >= (CURRENT_DATE - INTERVAL '90 days')
)
SELECT
  inj.squad_days_lost,
  CASE WHEN inj.total_injuries = 0 THEN 0
       ELSE ROUND((inj.recurrences::numeric / inj.total_injuries) * 100, 1)
  END AS reinjury_rate_pct,
  ROUND(COALESCE(avail.core_availability_pct, 0), 1) AS core_availability_pct,
  inj.severe AS severe_injuries,
  CASE WHEN inj.total_injuries = 0 THEN 0
       ELSE ROUND((inj.training_inj::numeric / inj.total_injuries) * 100, 1)
  END AS training_vs_match_ratio_pct,
  ROUND(COALESCE(loads.acwr_in_band_pct, 0), 1) AS acwr_compliance_pct,
  COALESCE(loads.avg_player_load, 0) AS avg_player_load,
  COALESCE(loads.avg_hrv, 0) AS avg_hrv_morning,
  inj.total_injuries,
  inj.training_inj,
  inj.match_inj
FROM inj, avail, loads;

GRANT SELECT ON public.v_medical_kpis TO anon, authenticated, service_role;
