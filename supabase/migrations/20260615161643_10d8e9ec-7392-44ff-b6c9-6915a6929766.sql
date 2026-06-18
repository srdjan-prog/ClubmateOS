CREATE TABLE public.squad_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_market_value_eur BIGINT NOT NULL,
  avg_market_value_eur BIGINT,
  squad_size INT,
  avg_age NUMERIC(4,2),
  homegrown_count INT,
  intl_players_count INT,
  source TEXT NOT NULL DEFAULT 'manual',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (snapshot_date, source)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.squad_snapshots TO authenticated;
GRANT ALL ON public.squad_snapshots TO service_role;

ALTER TABLE public.squad_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read squad snapshots"
  ON public.squad_snapshots FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert squad snapshots"
  ON public.squad_snapshots FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update squad snapshots"
  ON public.squad_snapshots FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete squad snapshots"
  ON public.squad_snapshots FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_squad_snapshots_updated_at
  BEFORE UPDATE ON public.squad_snapshots
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_squad_snapshots_date ON public.squad_snapshots (snapshot_date DESC);