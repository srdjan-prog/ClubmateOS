
CREATE TABLE IF NOT EXISTS public.deal_economics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_id uuid NOT NULL UNIQUE,
  contract_years numeric NOT NULL DEFAULT 0,
  base_salary_eur bigint NOT NULL DEFAULT 0,
  signing_fee_eur bigint NOT NULL DEFAULT 0,
  agent_fee_eur bigint NOT NULL DEFAULT 0,
  annual_performance_bonus_eur bigint NOT NULL DEFAULT 0,
  appearance_bonus_eur bigint NOT NULL DEFAULT 0,
  goal_bonus_eur bigint NOT NULL DEFAULT 0,
  image_rights_eur bigint NOT NULL DEFAULT 0,
  sell_on_cap_eur bigint,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deal_economics TO anon, authenticated;
GRANT ALL ON public.deal_economics TO service_role;
ALTER TABLE public.deal_economics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "de read"   ON public.deal_economics FOR SELECT USING (true);
CREATE POLICY "de write"  ON public.deal_economics FOR INSERT WITH CHECK (true);
CREATE POLICY "de update" ON public.deal_economics FOR UPDATE USING (true);
CREATE POLICY "de delete" ON public.deal_economics FOR DELETE USING (true);
CREATE TRIGGER deal_economics_updated_at BEFORE UPDATE ON public.deal_economics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.transfer_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  url text NOT NULL,
  source text NOT NULL,
  keyword text,
  published_at timestamptz,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.transfer_news TO anon, authenticated;
GRANT ALL ON public.transfer_news TO service_role;
ALTER TABLE public.transfer_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tn read"   ON public.transfer_news FOR SELECT USING (true);
CREATE POLICY "tn write"  ON public.transfer_news FOR INSERT WITH CHECK (true);
CREATE POLICY "tn delete" ON public.transfer_news FOR DELETE USING (true);
