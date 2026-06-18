
-- academy_players
CREATE TABLE public.academy_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  birth_date date,
  position text,
  current_team text,
  status text NOT NULL DEFAULT 'active',
  tm_id text,
  sell_on_pct numeric DEFAULT 0,
  total_training_cost_eur bigint DEFAULT 0,
  joined_date date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_players TO anon, authenticated;
GRANT ALL ON public.academy_players TO service_role;
ALTER TABLE public.academy_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "academy_players open read" ON public.academy_players FOR SELECT USING (true);
CREATE POLICY "academy_players open write" ON public.academy_players FOR INSERT WITH CHECK (true);
CREATE POLICY "academy_players open update" ON public.academy_players FOR UPDATE USING (true);
CREATE POLICY "academy_players open delete" ON public.academy_players FOR DELETE USING (true);

-- academy_career_events (append-only)
CREATE TABLE public.academy_career_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES public.academy_players(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  event_date date NOT NULL DEFAULT CURRENT_DATE,
  evaluation_score numeric,
  recorded_by text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.academy_career_events TO anon, authenticated;
GRANT ALL ON public.academy_career_events TO service_role;
ALTER TABLE public.academy_career_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "academy_events open read" ON public.academy_career_events FOR SELECT USING (true);
CREATE POLICY "academy_events open write" ON public.academy_career_events FOR INSERT WITH CHECK (true);

-- academy_news (aggregated)
CREATE TABLE public.academy_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  title text NOT NULL,
  url text NOT NULL UNIQUE,
  published_at timestamptz,
  keyword text,
  summary text,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.academy_news TO anon, authenticated;
GRANT ALL ON public.academy_news TO service_role;
ALTER TABLE public.academy_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "academy_news open read" ON public.academy_news FOR SELECT USING (true);
CREATE POLICY "academy_news open write" ON public.academy_news FOR INSERT WITH CHECK (true);
CREATE POLICY "academy_news open delete" ON public.academy_news FOR DELETE USING (true);
CREATE INDEX academy_news_published_idx ON public.academy_news (published_at DESC NULLS LAST);

-- academy_sync_log
CREATE TABLE public.academy_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  status text NOT NULL,
  items_found int DEFAULT 0,
  items_new int DEFAULT 0,
  error text,
  ran_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.academy_sync_log TO anon, authenticated;
GRANT ALL ON public.academy_sync_log TO service_role;
ALTER TABLE public.academy_sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sync_log open read" ON public.academy_sync_log FOR SELECT USING (true);
CREATE POLICY "sync_log open write" ON public.academy_sync_log FOR INSERT WITH CHECK (true);

-- updated_at trigger reuse
DROP TRIGGER IF EXISTS academy_players_updated_at ON public.academy_players;
CREATE TRIGGER academy_players_updated_at BEFORE UPDATE ON public.academy_players
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Cron
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
SELECT cron.unschedule('sync-academy-news') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname='sync-academy-news');
SELECT cron.schedule(
  'sync-academy-news',
  '0 7 * * *',
  $$
  SELECT net.http_post(
    url := 'https://project--22c221e9-dcc8-49f7-9862-58c86c3156c2.lovable.app/api/public/hooks/sync-academy-news',
    headers := '{"Content-Type":"application/json","apikey":"sb_publishable_x3L0zmQaq5FIt2AynVPQlw_48dSjqXG"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
