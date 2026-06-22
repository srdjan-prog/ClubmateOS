-- ============================================================
-- ClubMate application schema (generated from frontend mock data)
-- Backs the demo/club/cockpit/network datasets. Open RLS to match
-- the existing tables' pattern. Nested structures stored as jsonb.
-- ============================================================

DROP TABLE IF EXISTS public.club CASCADE;
CREATE TABLE public.club (
  "id" text PRIMARY KEY,
  "name" text,
  "legal_name" text,
  "founded" integer,
  "country" text,
  "city" text,
  "address" text,
  "sport" text,
  "colors" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.club TO anon, authenticated;
GRANT ALL ON public.club TO service_role;
ALTER TABLE public.club ENABLE ROW LEVEL SECURITY;
CREATE POLICY "club read"   ON public.club FOR SELECT USING (true);
CREATE POLICY "club write"  ON public.club FOR INSERT WITH CHECK (true);
CREATE POLICY "club update" ON public.club FOR UPDATE USING (true);
CREATE POLICY "club delete" ON public.club FOR DELETE USING (true);

DROP TABLE IF EXISTS public.seasons CASCADE;
CREATE TABLE public.seasons (
  "id" text PRIMARY KEY,
  "name" text,
  "start" date,
  "end" date,
  "status" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seasons TO anon, authenticated;
GRANT ALL ON public.seasons TO service_role;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seasons read"   ON public.seasons FOR SELECT USING (true);
CREATE POLICY "seasons write"  ON public.seasons FOR INSERT WITH CHECK (true);
CREATE POLICY "seasons update" ON public.seasons FOR UPDATE USING (true);
CREATE POLICY "seasons delete" ON public.seasons FOR DELETE USING (true);

DROP TABLE IF EXISTS public.teams CASCADE;
CREATE TABLE public.teams (
  "id" text PRIMARY KEY,
  "name" text,
  "sport" text,
  "age_group" text,
  "category" text,
  "level" text,
  "season_id" text,
  "head_coach_id" text,
  "status" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teams TO anon, authenticated;
GRANT ALL ON public.teams TO service_role;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teams read"   ON public.teams FOR SELECT USING (true);
CREATE POLICY "teams write"  ON public.teams FOR INSERT WITH CHECK (true);
CREATE POLICY "teams update" ON public.teams FOR UPDATE USING (true);
CREATE POLICY "teams delete" ON public.teams FOR DELETE USING (true);

DROP TABLE IF EXISTS public.staff CASCADE;
CREATE TABLE public.staff (
  "id" text PRIMARY KEY,
  "first_name" text,
  "last_name" text,
  "department" text,
  "role" text,
  "license" text,
  "assigned_team_ids" jsonb,
  "contract_end" date,
  "status" text,
  "email" text,
  "reports_to" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff TO anon, authenticated;
GRANT ALL ON public.staff TO service_role;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read"   ON public.staff FOR SELECT USING (true);
CREATE POLICY "staff write"  ON public.staff FOR INSERT WITH CHECK (true);
CREATE POLICY "staff update" ON public.staff FOR UPDATE USING (true);
CREATE POLICY "staff delete" ON public.staff FOR DELETE USING (true);

DROP TABLE IF EXISTS public.players CASCADE;
CREATE TABLE public.players (
  "id" text PRIMARY KEY,
  "first_name" text,
  "last_name" text,
  "dob" date,
  "nationality" text,
  "team_id" text,
  "squad_number" integer,
  "position" text,
  "foot" text,
  "height" integer,
  "weight" integer,
  "status" text,
  "availability" text,
  "registration_status" text,
  "contract_end" date,
  "market_value" integer,
  "is_minor" boolean,
  "tags" jsonb,
  "appearances" integer,
  "goals" integer,
  "assists" integer,
  "minutes" integer,
  "guardian_id" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.players TO anon, authenticated;
GRANT ALL ON public.players TO service_role;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "players read"   ON public.players FOR SELECT USING (true);
CREATE POLICY "players write"  ON public.players FOR INSERT WITH CHECK (true);
CREATE POLICY "players update" ON public.players FOR UPDATE USING (true);
CREATE POLICY "players delete" ON public.players FOR DELETE USING (true);

DROP TABLE IF EXISTS public.matches CASCADE;
CREATE TABLE public.matches (
  "id" text PRIMARY KEY,
  "team_id" text,
  "competition" text,
  "opponent" text,
  "venue" text,
  "location" text,
  "kickoff" timestamptz,
  "status" text,
  "score_home" integer,
  "score_away" integer,
  "report" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matches TO anon, authenticated;
GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "matches read"   ON public.matches FOR SELECT USING (true);
CREATE POLICY "matches write"  ON public.matches FOR INSERT WITH CHECK (true);
CREATE POLICY "matches update" ON public.matches FOR UPDATE USING (true);
CREATE POLICY "matches delete" ON public.matches FOR DELETE USING (true);

DROP TABLE IF EXISTS public.trainings CASCADE;
CREATE TABLE public.trainings (
  "id" text PRIMARY KEY,
  "team_id" text,
  "date" timestamptz,
  "location" text,
  "type" text,
  "objective" text,
  "staff_ids" jsonb,
  "attendees" integer,
  "absences" integer,
  "rpe" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trainings TO anon, authenticated;
GRANT ALL ON public.trainings TO service_role;
ALTER TABLE public.trainings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trainings read"   ON public.trainings FOR SELECT USING (true);
CREATE POLICY "trainings write"  ON public.trainings FOR INSERT WITH CHECK (true);
CREATE POLICY "trainings update" ON public.trainings FOR UPDATE USING (true);
CREATE POLICY "trainings delete" ON public.trainings FOR DELETE USING (true);

DROP TABLE IF EXISTS public.medical_records CASCADE;
CREATE TABLE public.medical_records (
  "id" text PRIMARY KEY,
  "player_id" text,
  "condition" text,
  "body_area" text,
  "start_date" timestamptz,
  "expected_return" timestamptz,
  "status" text,
  "clinician" text,
  "notes" text,
  "visibility" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medical_records TO anon, authenticated;
GRANT ALL ON public.medical_records TO service_role;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medical_records read"   ON public.medical_records FOR SELECT USING (true);
CREATE POLICY "medical_records write"  ON public.medical_records FOR INSERT WITH CHECK (true);
CREATE POLICY "medical_records update" ON public.medical_records FOR UPDATE USING (true);
CREATE POLICY "medical_records delete" ON public.medical_records FOR DELETE USING (true);

DROP TABLE IF EXISTS public.transfer_targets CASCADE;
CREATE TABLE public.transfer_targets (
  "id" text PRIMARY KEY,
  "name" text,
  "current_club" text,
  "position" text,
  "age" integer,
  "nationality" text,
  "contract_end" date,
  "priority" text,
  "rating" numeric,
  "status" text,
  "estimated_cost" integer,
  "owner" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transfer_targets TO anon, authenticated;
GRANT ALL ON public.transfer_targets TO service_role;
ALTER TABLE public.transfer_targets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "transfer_targets read"   ON public.transfer_targets FOR SELECT USING (true);
CREATE POLICY "transfer_targets write"  ON public.transfer_targets FOR INSERT WITH CHECK (true);
CREATE POLICY "transfer_targets update" ON public.transfer_targets FOR UPDATE USING (true);
CREATE POLICY "transfer_targets delete" ON public.transfer_targets FOR DELETE USING (true);

DROP TABLE IF EXISTS public.scouting_reports CASCADE;
CREATE TABLE public.scouting_reports (
  "id" text PRIMARY KEY,
  "target_id" text,
  "scout" text,
  "date" timestamptz,
  "context" text,
  "position" text,
  "rating" numeric,
  "strengths" text,
  "weaknesses" text,
  "recommendation" text,
  "confidence" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scouting_reports TO anon, authenticated;
GRANT ALL ON public.scouting_reports TO service_role;
ALTER TABLE public.scouting_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "scouting_reports read"   ON public.scouting_reports FOR SELECT USING (true);
CREATE POLICY "scouting_reports write"  ON public.scouting_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "scouting_reports update" ON public.scouting_reports FOR UPDATE USING (true);
CREATE POLICY "scouting_reports delete" ON public.scouting_reports FOR DELETE USING (true);

DROP TABLE IF EXISTS public.registration_windows CASCADE;
CREATE TABLE public.registration_windows (
  "id" text PRIMARY KEY,
  "name" text,
  "country" text,
  "opens" date,
  "closes" date
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.registration_windows TO anon, authenticated;
GRANT ALL ON public.registration_windows TO service_role;
ALTER TABLE public.registration_windows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "registration_windows read"   ON public.registration_windows FOR SELECT USING (true);
CREATE POLICY "registration_windows write"  ON public.registration_windows FOR INSERT WITH CHECK (true);
CREATE POLICY "registration_windows update" ON public.registration_windows FOR UPDATE USING (true);
CREATE POLICY "registration_windows delete" ON public.registration_windows FOR DELETE USING (true);

DROP TABLE IF EXISTS public.transfer_deals CASCADE;
CREATE TABLE public.transfer_deals (
  "id" text PRIMARY KEY,
  "type" text,
  "player_name" text,
  "selling_club" text,
  "buying_club" text,
  "agent" text,
  "window_id" text,
  "status" text,
  "fixed_fee" integer,
  "add_ons" integer,
  "sell_on" integer,
  "deadline" date,
  "owner" text,
  "checklist" jsonb,
  "approvals" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transfer_deals TO anon, authenticated;
GRANT ALL ON public.transfer_deals TO service_role;
ALTER TABLE public.transfer_deals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "transfer_deals read"   ON public.transfer_deals FOR SELECT USING (true);
CREATE POLICY "transfer_deals write"  ON public.transfer_deals FOR INSERT WITH CHECK (true);
CREATE POLICY "transfer_deals update" ON public.transfer_deals FOR UPDATE USING (true);
CREATE POLICY "transfer_deals delete" ON public.transfer_deals FOR DELETE USING (true);

DROP TABLE IF EXISTS public.contracts CASCADE;
CREATE TABLE public.contracts (
  "id" text PRIMARY KEY,
  "person_id" text,
  "person_name" text,
  "person_type" text,
  "type" text,
  "start" date,
  "end" date,
  "status" text,
  "base_compensation" integer,
  "bonuses" text,
  "clauses" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contracts TO anon, authenticated;
GRANT ALL ON public.contracts TO service_role;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contracts read"   ON public.contracts FOR SELECT USING (true);
CREATE POLICY "contracts write"  ON public.contracts FOR INSERT WITH CHECK (true);
CREATE POLICY "contracts update" ON public.contracts FOR UPDATE USING (true);
CREATE POLICY "contracts delete" ON public.contracts FOR DELETE USING (true);

DROP TABLE IF EXISTS public.documents CASCADE;
CREATE TABLE public.documents (
  "id" text PRIMARY KEY,
  "title" text,
  "type" text,
  "owner_type" text,
  "owner_id" text,
  "version" integer,
  "status" text,
  "expiry" text,
  "confidentiality" text,
  "tags" jsonb,
  "uploaded_by" text,
  "created_at" timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO anon, authenticated;
GRANT ALL ON public.documents TO service_role;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "documents read"   ON public.documents FOR SELECT USING (true);
CREATE POLICY "documents write"  ON public.documents FOR INSERT WITH CHECK (true);
CREATE POLICY "documents update" ON public.documents FOR UPDATE USING (true);
CREATE POLICY "documents delete" ON public.documents FOR DELETE USING (true);

DROP TABLE IF EXISTS public.tasks CASCADE;
CREATE TABLE public.tasks (
  "id" text PRIMARY KEY,
  "title" text,
  "assignee" text,
  "related_type" text,
  "related_id" text,
  "due_date" timestamptz,
  "priority" text,
  "status" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO anon, authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tasks read"   ON public.tasks FOR SELECT USING (true);
CREATE POLICY "tasks write"  ON public.tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "tasks update" ON public.tasks FOR UPDATE USING (true);
CREATE POLICY "tasks delete" ON public.tasks FOR DELETE USING (true);

DROP TABLE IF EXISTS public.compliance_items CASCADE;
CREATE TABLE public.compliance_items (
  "id" text PRIMARY KEY,
  "category" text,
  "requirement" text,
  "owner" text,
  "due_date" timestamptz,
  "status" text,
  "risk" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.compliance_items TO anon, authenticated;
GRANT ALL ON public.compliance_items TO service_role;
ALTER TABLE public.compliance_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "compliance_items read"   ON public.compliance_items FOR SELECT USING (true);
CREATE POLICY "compliance_items write"  ON public.compliance_items FOR INSERT WITH CHECK (true);
CREATE POLICY "compliance_items update" ON public.compliance_items FOR UPDATE USING (true);
CREATE POLICY "compliance_items delete" ON public.compliance_items FOR DELETE USING (true);

DROP TABLE IF EXISTS public.facilities CASCADE;
CREATE TABLE public.facilities (
  "id" text PRIMARY KEY,
  "name" text,
  "type" text,
  "location" text,
  "capacity" integer,
  "status" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.facilities TO anon, authenticated;
GRANT ALL ON public.facilities TO service_role;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "facilities read"   ON public.facilities FOR SELECT USING (true);
CREATE POLICY "facilities write"  ON public.facilities FOR INSERT WITH CHECK (true);
CREATE POLICY "facilities update" ON public.facilities FOR UPDATE USING (true);
CREATE POLICY "facilities delete" ON public.facilities FOR DELETE USING (true);

DROP TABLE IF EXISTS public.facility_bookings CASCADE;
CREATE TABLE public.facility_bookings (
  "id" text PRIMARY KEY,
  "facility_id" text,
  "team_or_dept" text,
  "start" timestamptz,
  "end" timestamptz,
  "purpose" text,
  "owner" text,
  "status" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.facility_bookings TO anon, authenticated;
GRANT ALL ON public.facility_bookings TO service_role;
ALTER TABLE public.facility_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "facility_bookings read"   ON public.facility_bookings FOR SELECT USING (true);
CREATE POLICY "facility_bookings write"  ON public.facility_bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "facility_bookings update" ON public.facility_bookings FOR UPDATE USING (true);
CREATE POLICY "facility_bookings delete" ON public.facility_bookings FOR DELETE USING (true);

DROP TABLE IF EXISTS public.inventory_items CASCADE;
CREATE TABLE public.inventory_items (
  "id" text PRIMARY KEY,
  "name" text,
  "category" text,
  "quantity" integer,
  "location" text,
  "reorder_at" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_items TO anon, authenticated;
GRANT ALL ON public.inventory_items TO service_role;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "inventory_items read"   ON public.inventory_items FOR SELECT USING (true);
CREATE POLICY "inventory_items write"  ON public.inventory_items FOR INSERT WITH CHECK (true);
CREATE POLICY "inventory_items update" ON public.inventory_items FOR UPDATE USING (true);
CREATE POLICY "inventory_items delete" ON public.inventory_items FOR DELETE USING (true);

DROP TABLE IF EXISTS public.finance_records CASCADE;
CREATE TABLE public.finance_records (
  "id" text PRIMARY KEY,
  "category" text,
  "dept" text,
  "season" text,
  "amount" integer,
  "type" text,
  "status" text,
  "due_date" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_records TO anon, authenticated;
GRANT ALL ON public.finance_records TO service_role;
ALTER TABLE public.finance_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "finance_records read"   ON public.finance_records FOR SELECT USING (true);
CREATE POLICY "finance_records write"  ON public.finance_records FOR INSERT WITH CHECK (true);
CREATE POLICY "finance_records update" ON public.finance_records FOR UPDATE USING (true);
CREATE POLICY "finance_records delete" ON public.finance_records FOR DELETE USING (true);

DROP TABLE IF EXISTS public.guardians CASCADE;
CREATE TABLE public.guardians (
  "id" text PRIMARY KEY,
  "first_name" text,
  "last_name" text,
  "player_id" text,
  "relationship" text,
  "phone" text,
  "email" text,
  "consent_signed" boolean
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guardians TO anon, authenticated;
GRANT ALL ON public.guardians TO service_role;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guardians read"   ON public.guardians FOR SELECT USING (true);
CREATE POLICY "guardians write"  ON public.guardians FOR INSERT WITH CHECK (true);
CREATE POLICY "guardians update" ON public.guardians FOR UPDATE USING (true);
CREATE POLICY "guardians delete" ON public.guardians FOR DELETE USING (true);

DROP TABLE IF EXISTS public.development_plans CASCADE;
CREATE TABLE public.development_plans (
  "id" text PRIMARY KEY,
  "player_id" text,
  "goal" text,
  "status" text,
  "review_date" timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.development_plans TO anon, authenticated;
GRANT ALL ON public.development_plans TO service_role;
ALTER TABLE public.development_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "development_plans read"   ON public.development_plans FOR SELECT USING (true);
CREATE POLICY "development_plans write"  ON public.development_plans FOR INSERT WITH CHECK (true);
CREATE POLICY "development_plans update" ON public.development_plans FOR UPDATE USING (true);
CREATE POLICY "development_plans delete" ON public.development_plans FOR DELETE USING (true);

DROP TABLE IF EXISTS public.activity_events CASCADE;
CREATE TABLE public.activity_events (
  "id" text PRIMARY KEY,
  "timestamp" timestamptz,
  "actor" text,
  "action" text,
  "record_type" text,
  "record_id" text,
  "summary" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activity_events TO anon, authenticated;
GRANT ALL ON public.activity_events TO service_role;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_events read"   ON public.activity_events FOR SELECT USING (true);
CREATE POLICY "activity_events write"  ON public.activity_events FOR INSERT WITH CHECK (true);
CREATE POLICY "activity_events update" ON public.activity_events FOR UPDATE USING (true);
CREATE POLICY "activity_events delete" ON public.activity_events FOR DELETE USING (true);

DROP TABLE IF EXISTS public.notifications CASCADE;
CREATE TABLE public.notifications (
  "id" text PRIMARY KEY,
  "type" text,
  "title" text,
  "message" text,
  "read" boolean,
  "created_at" timestamptz,
  "record_type" text,
  "record_id" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO anon, authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications read"   ON public.notifications FOR SELECT USING (true);
CREATE POLICY "notifications write"  ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "notifications update" ON public.notifications FOR UPDATE USING (true);
CREATE POLICY "notifications delete" ON public.notifications FOR DELETE USING (true);

DROP TABLE IF EXISTS public.meetings CASCADE;
CREATE TABLE public.meetings (
  "id" text PRIMARY KEY,
  "title" text,
  "type" text,
  "date" timestamptz,
  "department" text,
  "organizer" text,
  "participants" jsonb,
  "agenda" jsonb,
  "transcript" text,
  "summary" text,
  "key_topics" jsonb,
  "decision_ids" jsonb,
  "action_item_ids" jsonb,
  "linked_records" jsonb,
  "confidentiality" text,
  "source" text,
  "status" text,
  "reviewed" boolean
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meetings TO anon, authenticated;
GRANT ALL ON public.meetings TO service_role;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "meetings read"   ON public.meetings FOR SELECT USING (true);
CREATE POLICY "meetings write"  ON public.meetings FOR INSERT WITH CHECK (true);
CREATE POLICY "meetings update" ON public.meetings FOR UPDATE USING (true);
CREATE POLICY "meetings delete" ON public.meetings FOR DELETE USING (true);

DROP TABLE IF EXISTS public.decisions CASCADE;
CREATE TABLE public.decisions (
  "id" text PRIMARY KEY,
  "title" text,
  "description" text,
  "decision_type" text,
  "meeting_id" text,
  "owner" text,
  "approvers" jsonb,
  "decision_date" timestamptz,
  "effective_date" timestamptz,
  "rationale" text,
  "risk_notes" text,
  "financial_impact" text,
  "status" text,
  "linked_records" jsonb,
  "follow_up_task_ids" jsonb,
  "confidentiality" text,
  "legal_impact" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.decisions TO anon, authenticated;
GRANT ALL ON public.decisions TO service_role;
ALTER TABLE public.decisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "decisions read"   ON public.decisions FOR SELECT USING (true);
CREATE POLICY "decisions write"  ON public.decisions FOR INSERT WITH CHECK (true);
CREATE POLICY "decisions update" ON public.decisions FOR UPDATE USING (true);
CREATE POLICY "decisions delete" ON public.decisions FOR DELETE USING (true);

DROP TABLE IF EXISTS public.action_items CASCADE;
CREATE TABLE public.action_items (
  "id" text PRIMARY KEY,
  "meeting_id" text,
  "title" text,
  "owner" text,
  "assignee" text,
  "due_date" timestamptz,
  "priority" text,
  "status" text,
  "linked_record" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.action_items TO anon, authenticated;
GRANT ALL ON public.action_items TO service_role;
ALTER TABLE public.action_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "action_items read"   ON public.action_items FOR SELECT USING (true);
CREATE POLICY "action_items write"  ON public.action_items FOR INSERT WITH CHECK (true);
CREATE POLICY "action_items update" ON public.action_items FOR UPDATE USING (true);
CREATE POLICY "action_items delete" ON public.action_items FOR DELETE USING (true);

DROP TABLE IF EXISTS public.stakeholder_organizations CASCADE;
CREATE TABLE public.stakeholder_organizations (
  "id" text PRIMARY KEY,
  "name" text,
  "type" text,
  "industry" text,
  "country" text,
  "city" text,
  "website" text,
  "primary_contact_id" text,
  "relationship_owner" text,
  "relationship_status" text,
  "tags" jsonb,
  "tier" text,
  "contract_start" date,
  "contract_end" text,
  "annual_value" integer,
  "renewal_probability" integer,
  "obligations" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stakeholder_organizations TO anon, authenticated;
GRANT ALL ON public.stakeholder_organizations TO service_role;
ALTER TABLE public.stakeholder_organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stakeholder_organizations read"   ON public.stakeholder_organizations FOR SELECT USING (true);
CREATE POLICY "stakeholder_organizations write"  ON public.stakeholder_organizations FOR INSERT WITH CHECK (true);
CREATE POLICY "stakeholder_organizations update" ON public.stakeholder_organizations FOR UPDATE USING (true);
CREATE POLICY "stakeholder_organizations delete" ON public.stakeholder_organizations FOR DELETE USING (true);

DROP TABLE IF EXISTS public.stakeholder_contacts CASCADE;
CREATE TABLE public.stakeholder_contacts (
  "id" text PRIMARY KEY,
  "organization_id" text,
  "first_name" text,
  "last_name" text,
  "role" text,
  "email" text,
  "phone" text,
  "preferred_channel" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stakeholder_contacts TO anon, authenticated;
GRANT ALL ON public.stakeholder_contacts TO service_role;
ALTER TABLE public.stakeholder_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stakeholder_contacts read"   ON public.stakeholder_contacts FOR SELECT USING (true);
CREATE POLICY "stakeholder_contacts write"  ON public.stakeholder_contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "stakeholder_contacts update" ON public.stakeholder_contacts FOR UPDATE USING (true);
CREATE POLICY "stakeholder_contacts delete" ON public.stakeholder_contacts FOR DELETE USING (true);

DROP TABLE IF EXISTS public.workflow_templates CASCADE;
CREATE TABLE public.workflow_templates (
  "id" text PRIMARY KEY,
  "name" text,
  "category" text,
  "description" text,
  "department" text,
  "trigger" text,
  "default_owner" text,
  "notifications" jsonb,
  "steps" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_templates TO anon, authenticated;
GRANT ALL ON public.workflow_templates TO service_role;
ALTER TABLE public.workflow_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workflow_templates read"   ON public.workflow_templates FOR SELECT USING (true);
CREATE POLICY "workflow_templates write"  ON public.workflow_templates FOR INSERT WITH CHECK (true);
CREATE POLICY "workflow_templates update" ON public.workflow_templates FOR UPDATE USING (true);
CREATE POLICY "workflow_templates delete" ON public.workflow_templates FOR DELETE USING (true);

DROP TABLE IF EXISTS public.workflow_instances CASCADE;
CREATE TABLE public.workflow_instances (
  "id" text PRIMARY KEY,
  "template_id" text,
  "template_name" text,
  "category" text,
  "title" text,
  "started_at" timestamptz,
  "owner" text,
  "current_step_index" integer,
  "status" text,
  "due_date" timestamptz,
  "step_states" jsonb,
  "linked_record" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_instances TO anon, authenticated;
GRANT ALL ON public.workflow_instances TO service_role;
ALTER TABLE public.workflow_instances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workflow_instances read"   ON public.workflow_instances FOR SELECT USING (true);
CREATE POLICY "workflow_instances write"  ON public.workflow_instances FOR INSERT WITH CHECK (true);
CREATE POLICY "workflow_instances update" ON public.workflow_instances FOR UPDATE USING (true);
CREATE POLICY "workflow_instances delete" ON public.workflow_instances FOR DELETE USING (true);

DROP TABLE IF EXISTS public.internal_requests CASCADE;
CREATE TABLE public.internal_requests (
  "id" text PRIMARY KEY,
  "form_type" text,
  "title" text,
  "submitted_by" text,
  "department" text,
  "created_at" timestamptz,
  "priority" text,
  "assigned_owner" text,
  "status" text,
  "fields" jsonb,
  "linked_record" jsonb,
  "due_date" timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internal_requests TO anon, authenticated;
GRANT ALL ON public.internal_requests TO service_role;
ALTER TABLE public.internal_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "internal_requests read"   ON public.internal_requests FOR SELECT USING (true);
CREATE POLICY "internal_requests write"  ON public.internal_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "internal_requests update" ON public.internal_requests FOR UPDATE USING (true);
CREATE POLICY "internal_requests delete" ON public.internal_requests FOR DELETE USING (true);

DROP TABLE IF EXISTS public.risks CASCADE;
CREATE TABLE public.risks (
  "id" text PRIMARY KEY,
  "title" text,
  "category" text,
  "description" text,
  "owner" text,
  "likelihood" integer,
  "impact" integer,
  "mitigation" text,
  "linked_records" jsonb,
  "status" text,
  "review_date" timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.risks TO anon, authenticated;
GRANT ALL ON public.risks TO service_role;
ALTER TABLE public.risks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "risks read"   ON public.risks FOR SELECT USING (true);
CREATE POLICY "risks write"  ON public.risks FOR INSERT WITH CHECK (true);
CREATE POLICY "risks update" ON public.risks FOR UPDATE USING (true);
CREATE POLICY "risks delete" ON public.risks FOR DELETE USING (true);

DROP TABLE IF EXISTS public.quality_rules CASCADE;
CREATE TABLE public.quality_rules (
  "id" text PRIMARY KEY,
  "entity" text,
  "rule" text,
  "severity" text,
  "description" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quality_rules TO anon, authenticated;
GRANT ALL ON public.quality_rules TO service_role;
ALTER TABLE public.quality_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quality_rules read"   ON public.quality_rules FOR SELECT USING (true);
CREATE POLICY "quality_rules write"  ON public.quality_rules FOR INSERT WITH CHECK (true);
CREATE POLICY "quality_rules update" ON public.quality_rules FOR UPDATE USING (true);
CREATE POLICY "quality_rules delete" ON public.quality_rules FOR DELETE USING (true);

DROP TABLE IF EXISTS public.quality_issues CASCADE;
CREATE TABLE public.quality_issues (
  "id" text PRIMARY KEY,
  "rule_id" text,
  "entity" text,
  "record_label" text,
  "severity" text,
  "owner" text,
  "suggested_fix" text,
  "status" text,
  "detected_at" timestamptz,
  "record_ref" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quality_issues TO anon, authenticated;
GRANT ALL ON public.quality_issues TO service_role;
ALTER TABLE public.quality_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quality_issues read"   ON public.quality_issues FOR SELECT USING (true);
CREATE POLICY "quality_issues write"  ON public.quality_issues FOR INSERT WITH CHECK (true);
CREATE POLICY "quality_issues update" ON public.quality_issues FOR UPDATE USING (true);
CREATE POLICY "quality_issues delete" ON public.quality_issues FOR DELETE USING (true);

DROP TABLE IF EXISTS public.custom_fields CASCADE;
CREATE TABLE public.custom_fields (
  "id" text PRIMARY KEY,
  "entity" text,
  "name" text,
  "type" text,
  "required" boolean,
  "visible_to_roles" jsonb,
  "example" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_fields TO anon, authenticated;
GRANT ALL ON public.custom_fields TO service_role;
ALTER TABLE public.custom_fields ENABLE ROW LEVEL SECURITY;
CREATE POLICY "custom_fields read"   ON public.custom_fields FOR SELECT USING (true);
CREATE POLICY "custom_fields write"  ON public.custom_fields FOR INSERT WITH CHECK (true);
CREATE POLICY "custom_fields update" ON public.custom_fields FOR UPDATE USING (true);
CREATE POLICY "custom_fields delete" ON public.custom_fields FOR DELETE USING (true);

DROP TABLE IF EXISTS public.executive_snapshots CASCADE;
CREATE TABLE public.executive_snapshots (
  "id" text PRIMARY KEY,
  "title" text,
  "scope" text,
  "season" text,
  "captured_at" text,
  "captured_by" text,
  "summary" text,
  "record_count" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.executive_snapshots TO anon, authenticated;
GRANT ALL ON public.executive_snapshots TO service_role;
ALTER TABLE public.executive_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "executive_snapshots read"   ON public.executive_snapshots FOR SELECT USING (true);
CREATE POLICY "executive_snapshots write"  ON public.executive_snapshots FOR INSERT WITH CHECK (true);
CREATE POLICY "executive_snapshots update" ON public.executive_snapshots FOR UPDATE USING (true);
CREATE POLICY "executive_snapshots delete" ON public.executive_snapshots FOR DELETE USING (true);

DROP TABLE IF EXISTS public.communication_logs CASCADE;
CREATE TABLE public.communication_logs (
  "id" text PRIMARY KEY,
  "date" timestamptz,
  "channel" text,
  "subject" text,
  "summary" text,
  "participants" jsonb,
  "related" jsonb,
  "confidentiality" text,
  "owner" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.communication_logs TO anon, authenticated;
GRANT ALL ON public.communication_logs TO service_role;
ALTER TABLE public.communication_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "communication_logs read"   ON public.communication_logs FOR SELECT USING (true);
CREATE POLICY "communication_logs write"  ON public.communication_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "communication_logs update" ON public.communication_logs FOR UPDATE USING (true);
CREATE POLICY "communication_logs delete" ON public.communication_logs FOR DELETE USING (true);

DROP TABLE IF EXISTS public.partner_clubs CASCADE;
CREATE TABLE public.partner_clubs (
  "id" text PRIMARY KEY,
  "name" text,
  "country" text,
  "level" text,
  "relationship_type" text,
  "primary_contact" text,
  "notes" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_clubs TO anon, authenticated;
GRANT ALL ON public.partner_clubs TO service_role;
ALTER TABLE public.partner_clubs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "partner_clubs read"   ON public.partner_clubs FOR SELECT USING (true);
CREATE POLICY "partner_clubs write"  ON public.partner_clubs FOR INSERT WITH CHECK (true);
CREATE POLICY "partner_clubs update" ON public.partner_clubs FOR UPDATE USING (true);
CREATE POLICY "partner_clubs delete" ON public.partner_clubs FOR DELETE USING (true);

DROP TABLE IF EXISTS public.entity_catalog CASCADE;
CREATE TABLE public.entity_catalog (
  "id" text PRIMARY KEY,
  "title" text,
  "description" text,
  "entities" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entity_catalog TO anon, authenticated;
GRANT ALL ON public.entity_catalog TO service_role;
ALTER TABLE public.entity_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "entity_catalog read"   ON public.entity_catalog FOR SELECT USING (true);
CREATE POLICY "entity_catalog write"  ON public.entity_catalog FOR INSERT WITH CHECK (true);
CREATE POLICY "entity_catalog update" ON public.entity_catalog FOR UPDATE USING (true);
CREATE POLICY "entity_catalog delete" ON public.entity_catalog FOR DELETE USING (true);

DROP TABLE IF EXISTS public.cockpit_dimensions CASCADE;
CREATE TABLE public.cockpit_dimensions (
  "id" text PRIMARY KEY,
  "title" text,
  "short_title" text,
  "icon_key" text,
  "weight" numeric,
  "club_score" integer,
  "benchmarks" jsonb,
  "summary" text,
  "suggested_view" text,
  "data_sources" jsonb,
  "kpis" jsonb,
  "data_pipeline" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cockpit_dimensions TO anon, authenticated;
GRANT ALL ON public.cockpit_dimensions TO service_role;
ALTER TABLE public.cockpit_dimensions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cockpit_dimensions read"   ON public.cockpit_dimensions FOR SELECT USING (true);
CREATE POLICY "cockpit_dimensions write"  ON public.cockpit_dimensions FOR INSERT WITH CHECK (true);
CREATE POLICY "cockpit_dimensions update" ON public.cockpit_dimensions FOR UPDATE USING (true);
CREATE POLICY "cockpit_dimensions delete" ON public.cockpit_dimensions FOR DELETE USING (true);

DROP TABLE IF EXISTS public.player_finance CASCADE;
CREATE TABLE public.player_finance (
  "player_id" text PRIMARY KEY,
  "acquisition_type" text,
  "acquired_on" date,
  "contract_start" date,
  "contract_end" date,
  "transfer_fee" integer,
  "agent_fee_on_signing" integer,
  "sign_on_bonus" integer,
  "gross_annual_salary" integer,
  "loyalty_bonus_annual" integer,
  "image_rights_annual" integer,
  "sell_on_pct" integer,
  "bonus_rules" jsonb,
  "release_clause" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_finance TO anon, authenticated;
GRANT ALL ON public.player_finance TO service_role;
ALTER TABLE public.player_finance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "player_finance read"   ON public.player_finance FOR SELECT USING (true);
CREATE POLICY "player_finance write"  ON public.player_finance FOR INSERT WITH CHECK (true);
CREATE POLICY "player_finance update" ON public.player_finance FOR UPDATE USING (true);
CREATE POLICY "player_finance delete" ON public.player_finance FOR DELETE USING (true);

DROP TABLE IF EXISTS public.employees CASCADE;
CREATE TABLE public.employees (
  "id" text PRIMARY KEY,
  "name" text,
  "position" text,
  "password" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.employees TO anon, authenticated;
GRANT ALL ON public.employees TO service_role;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "employees read"   ON public.employees FOR SELECT USING (true);
CREATE POLICY "employees write"  ON public.employees FOR INSERT WITH CHECK (true);
CREATE POLICY "employees update" ON public.employees FOR UPDATE USING (true);
CREATE POLICY "employees delete" ON public.employees FOR DELETE USING (true);

DROP TABLE IF EXISTS public.network_orgs CASCADE;
CREATE TABLE public.network_orgs (
  "id" text PRIMARY KEY,
  "name" text,
  "category" text,
  "tier" text,
  "industry" text,
  "country" text,
  "city" text,
  "website" text,
  "contract_start" date,
  "contract_end" date,
  "annual_value_eur" integer,
  "obligations" jsonb,
  "club_owner" text,
  "backup_owner" text,
  "contacts" jsonb,
  "network_group" text,
  "transfers_with_club" integer,
  "total_volume_eur" integer,
  "represents_players" jsonb,
  "notable_deals" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.network_orgs TO anon, authenticated;
GRANT ALL ON public.network_orgs TO service_role;
ALTER TABLE public.network_orgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "network_orgs read"   ON public.network_orgs FOR SELECT USING (true);
CREATE POLICY "network_orgs write"  ON public.network_orgs FOR INSERT WITH CHECK (true);
CREATE POLICY "network_orgs update" ON public.network_orgs FOR UPDATE USING (true);
CREATE POLICY "network_orgs delete" ON public.network_orgs FOR DELETE USING (true);

DROP TABLE IF EXISTS public.contract_details CASCADE;
CREATE TABLE public.contract_details (
  "contract_id" text PRIMARY KEY,
  "details" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_details TO anon, authenticated;
GRANT ALL ON public.contract_details TO service_role;
ALTER TABLE public.contract_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_details read"   ON public.contract_details FOR SELECT USING (true);
CREATE POLICY "contract_details write"  ON public.contract_details FOR INSERT WITH CHECK (true);
CREATE POLICY "contract_details update" ON public.contract_details FOR UPDATE USING (true);
CREATE POLICY "contract_details delete" ON public.contract_details FOR DELETE USING (true);

