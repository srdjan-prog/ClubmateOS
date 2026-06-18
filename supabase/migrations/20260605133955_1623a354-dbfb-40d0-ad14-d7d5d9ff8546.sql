-- Generic updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ============== TRANSFERS ==============
CREATE TABLE public.transfers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  player_name TEXT NOT NULL,
  player_tm_id TEXT,
  deal_type TEXT NOT NULL CHECK (deal_type IN ('incoming','outgoing','loan_in','loan_out','renewal','free_agent')),
  status TEXT NOT NULL DEFAULT 'idea' CHECK (status IN ('idea','shortlisted','contact_made','negotiation','medical','documents_pending','agreed','completed','collapsed','archived')),
  selling_club TEXT,
  buying_club TEXT,
  fixed_fee_eur BIGINT NOT NULL DEFAULT 0,
  add_ons_eur BIGINT NOT NULL DEFAULT 0,
  sell_on_pct NUMERIC(5,2) DEFAULT 0,
  agent TEXT,
  owner_name TEXT,
  season TEXT,
  deadline DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.transfers TO anon, authenticated;
GRANT ALL ON public.transfers TO service_role;
ALTER TABLE public.transfers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "transfers open read" ON public.transfers FOR SELECT USING (true);
CREATE POLICY "transfers open write" ON public.transfers FOR INSERT WITH CHECK (true);
CREATE POLICY "transfers open update" ON public.transfers FOR UPDATE USING (true);
CREATE POLICY "transfers open delete" ON public.transfers FOR DELETE USING (true);
CREATE TRIGGER trg_transfers_updated BEFORE UPDATE ON public.transfers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============== LOAN DETAILS ==============
CREATE TABLE public.loan_details (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transfer_id UUID NOT NULL UNIQUE REFERENCES public.transfers(id) ON DELETE CASCADE,
  loan_start DATE NOT NULL,
  loan_end DATE NOT NULL,
  loan_fee_eur BIGINT NOT NULL DEFAULT 0,
  salary_contribution_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  has_purchase_option BOOLEAN NOT NULL DEFAULT false,
  option_type TEXT CHECK (option_type IN ('optional','obligatory')),
  option_price_eur BIGINT,
  option_deadline DATE,
  recall_clause TEXT,
  min_appearances INT,
  appearances_count INT NOT NULL DEFAULT 0,
  loan_status TEXT NOT NULL DEFAULT 'active' CHECK (loan_status IN ('active','returned','option_exercised','recalled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.loan_details TO anon, authenticated;
GRANT ALL ON public.loan_details TO service_role;
ALTER TABLE public.loan_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "loans open read" ON public.loan_details FOR SELECT USING (true);
CREATE POLICY "loans open write" ON public.loan_details FOR INSERT WITH CHECK (true);
CREATE POLICY "loans open update" ON public.loan_details FOR UPDATE USING (true);
CREATE POLICY "loans open delete" ON public.loan_details FOR DELETE USING (true);
CREATE TRIGGER trg_loans_updated BEFORE UPDATE ON public.loan_details
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============== TRANSFER ALERTS ==============
CREATE TABLE public.transfer_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transfer_id UUID REFERENCES public.transfers(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('loan_expiring_30','loan_expiring_14','loan_expiring_7','option_deadline_30','obligation_triggered','option_value_high')),
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info','warning','critical')),
  message TEXT NOT NULL,
  due_date DATE,
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.transfer_alerts TO anon, authenticated;
GRANT ALL ON public.transfer_alerts TO service_role;
ALTER TABLE public.transfer_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alerts open read" ON public.transfer_alerts FOR SELECT USING (true);
CREATE POLICY "alerts open write" ON public.transfer_alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "alerts open update" ON public.transfer_alerts FOR UPDATE USING (true);
CREATE POLICY "alerts open delete" ON public.transfer_alerts FOR DELETE USING (true);

CREATE INDEX idx_alerts_unacked ON public.transfer_alerts(acknowledged, due_date) WHERE NOT acknowledged;

-- ============== ALERT COMPUTATION FUNCTION ==============
CREATE OR REPLACE FUNCTION public.compute_transfer_alerts()
RETURNS INT AS $$
DECLARE
  v_count INT := 0;
  rec RECORD;
BEGIN
  -- Loan expiring T-30 / T-14 / T-7
  FOR rec IN
    SELECT t.id AS transfer_id, t.player_name, ld.loan_end,
           (ld.loan_end - CURRENT_DATE) AS days_left
    FROM public.loan_details ld
    JOIN public.transfers t ON t.id = ld.transfer_id
    WHERE ld.loan_status = 'active'
      AND ld.loan_end >= CURRENT_DATE
      AND (ld.loan_end - CURRENT_DATE) IN (30, 14, 7)
  LOOP
    INSERT INTO public.transfer_alerts (transfer_id, alert_type, severity, message, due_date)
    SELECT rec.transfer_id,
           CASE rec.days_left WHEN 30 THEN 'loan_expiring_30' WHEN 14 THEN 'loan_expiring_14' ELSE 'loan_expiring_7' END,
           CASE rec.days_left WHEN 30 THEN 'info' WHEN 14 THEN 'warning' ELSE 'critical' END,
           rec.player_name || ': Leihe läuft in ' || rec.days_left || ' Tagen aus (' || rec.loan_end || ')',
           rec.loan_end
    WHERE NOT EXISTS (
      SELECT 1 FROM public.transfer_alerts a
      WHERE a.transfer_id = rec.transfer_id
        AND a.alert_type = CASE rec.days_left WHEN 30 THEN 'loan_expiring_30' WHEN 14 THEN 'loan_expiring_14' ELSE 'loan_expiring_7' END
        AND a.due_date = rec.loan_end
    );
    v_count := v_count + 1;
  END LOOP;

  -- Obligation triggered (min_appearances reached on obligatory option)
  FOR rec IN
    SELECT t.id AS transfer_id, t.player_name, ld.option_price_eur, ld.appearances_count, ld.min_appearances
    FROM public.loan_details ld
    JOIN public.transfers t ON t.id = ld.transfer_id
    WHERE ld.loan_status = 'active'
      AND ld.option_type = 'obligatory'
      AND ld.min_appearances IS NOT NULL
      AND ld.appearances_count >= ld.min_appearances
  LOOP
    INSERT INTO public.transfer_alerts (transfer_id, alert_type, severity, message, due_date)
    SELECT rec.transfer_id, 'obligation_triggered', 'critical',
           rec.player_name || ': Pflichtkauf ausgelöst (' || rec.appearances_count || '/' || rec.min_appearances || ' Einsätze, Preis ' || COALESCE(rec.option_price_eur, 0) || '€)',
           CURRENT_DATE
    WHERE NOT EXISTS (
      SELECT 1 FROM public.transfer_alerts a
      WHERE a.transfer_id = rec.transfer_id AND a.alert_type = 'obligation_triggered'
    );
    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.compute_transfer_alerts() TO anon, authenticated, service_role;