-- ClubMate route-local datasets (raw keys preserved; consumed via fetchTableRaw)

DROP TABLE IF EXISTS public.calendar_events CASCADE;
CREATE TABLE public.calendar_events (
  "id" text PRIMARY KEY,
  "day" integer,
  "start" text,
  "end" text,
  "title" text,
  "location" text,
  "type" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.calendar_events TO anon, authenticated;
GRANT ALL ON public.calendar_events TO service_role;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "calendar_events read"   ON public.calendar_events FOR SELECT USING (true);
CREATE POLICY "calendar_events write"  ON public.calendar_events FOR INSERT WITH CHECK (true);
CREATE POLICY "calendar_events update" ON public.calendar_events FOR UPDATE USING (true);
CREATE POLICY "calendar_events delete" ON public.calendar_events FOR DELETE USING (true);

DROP TABLE IF EXISTS public.exercises CASCADE;
CREATE TABLE public.exercises (
  "id" text PRIMARY KEY,
  "name" text,
  "category" text,
  "duration" integer,
  "players" text,
  "intensity" integer,
  "owner" text,
  "description" text,
  "tags" jsonb
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exercises TO anon, authenticated;
GRANT ALL ON public.exercises TO service_role;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exercises read"   ON public.exercises FOR SELECT USING (true);
CREATE POLICY "exercises write"  ON public.exercises FOR INSERT WITH CHECK (true);
CREATE POLICY "exercises update" ON public.exercises FOR UPDATE USING (true);
CREATE POLICY "exercises delete" ON public.exercises FOR DELETE USING (true);

DROP TABLE IF EXISTS public.learning_modules CASCADE;
CREATE TABLE public.learning_modules (
  "id" text PRIMARY KEY,
  "track" text,
  "title" text,
  "speaker" text,
  "duration" text,
  "progress" integer,
  "thumb" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_modules TO anon, authenticated;
GRANT ALL ON public.learning_modules TO service_role;
ALTER TABLE public.learning_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "learning_modules read"   ON public.learning_modules FOR SELECT USING (true);
CREATE POLICY "learning_modules write"  ON public.learning_modules FOR INSERT WITH CHECK (true);
CREATE POLICY "learning_modules update" ON public.learning_modules FOR UPDATE USING (true);
CREATE POLICY "learning_modules delete" ON public.learning_modules FOR DELETE USING (true);

DROP TABLE IF EXISTS public.library_resources CASCADE;
CREATE TABLE public.library_resources (
  "id" text PRIMARY KEY,
  "title" text,
  "type" text,
  "discipline" text,
  "author" text,
  "date" date,
  "summary" text,
  "tags" jsonb,
  "duration" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_resources TO anon, authenticated;
GRANT ALL ON public.library_resources TO service_role;
ALTER TABLE public.library_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "library_resources read"   ON public.library_resources FOR SELECT USING (true);
CREATE POLICY "library_resources write"  ON public.library_resources FOR INSERT WITH CHECK (true);
CREATE POLICY "library_resources update" ON public.library_resources FOR UPDATE USING (true);
CREATE POLICY "library_resources delete" ON public.library_resources FOR DELETE USING (true);

DROP TABLE IF EXISTS public.news_items CASCADE;
CREATE TABLE public.news_items (
  "id" text PRIMARY KEY,
  "cat" text,
  "title" text,
  "body" text,
  "date" date,
  "author" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news_items TO anon, authenticated;
GRANT ALL ON public.news_items TO service_role;
ALTER TABLE public.news_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "news_items read"   ON public.news_items FOR SELECT USING (true);
CREATE POLICY "news_items write"  ON public.news_items FOR INSERT WITH CHECK (true);
CREATE POLICY "news_items update" ON public.news_items FOR UPDATE USING (true);
CREATE POLICY "news_items delete" ON public.news_items FOR DELETE USING (true);

DROP TABLE IF EXISTS public.fixtures_news CASCADE;
CREATE TABLE public.fixtures_news (
  "_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "cat" text,
  "title" text,
  "time" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fixtures_news TO anon, authenticated;
GRANT ALL ON public.fixtures_news TO service_role;
ALTER TABLE public.fixtures_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fixtures_news read"   ON public.fixtures_news FOR SELECT USING (true);
CREATE POLICY "fixtures_news write"  ON public.fixtures_news FOR INSERT WITH CHECK (true);
CREATE POLICY "fixtures_news update" ON public.fixtures_news FOR UPDATE USING (true);
CREATE POLICY "fixtures_news delete" ON public.fixtures_news FOR DELETE USING (true);

DROP TABLE IF EXISTS public.injury_treatments CASCADE;
CREATE TABLE public.injury_treatments (
  "id" text PRIMARY KEY,
  "date" date,
  "therapist" text,
  "modality" text,
  "duration" integer,
  "notes" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.injury_treatments TO anon, authenticated;
GRANT ALL ON public.injury_treatments TO service_role;
ALTER TABLE public.injury_treatments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "injury_treatments read"   ON public.injury_treatments FOR SELECT USING (true);
CREATE POLICY "injury_treatments write"  ON public.injury_treatments FOR INSERT WITH CHECK (true);
CREATE POLICY "injury_treatments update" ON public.injury_treatments FOR UPDATE USING (true);
CREATE POLICY "injury_treatments delete" ON public.injury_treatments FOR DELETE USING (true);

DROP TABLE IF EXISTS public.medical_screenings CASCADE;
CREATE TABLE public.medical_screenings (
  "_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" text,
  "cadence" text,
  "compliance" integer,
  "alerts" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medical_screenings TO anon, authenticated;
GRANT ALL ON public.medical_screenings TO service_role;
ALTER TABLE public.medical_screenings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medical_screenings read"   ON public.medical_screenings FOR SELECT USING (true);
CREATE POLICY "medical_screenings write"  ON public.medical_screenings FOR INSERT WITH CHECK (true);
CREATE POLICY "medical_screenings update" ON public.medical_screenings FOR UPDATE USING (true);
CREATE POLICY "medical_screenings delete" ON public.medical_screenings FOR DELETE USING (true);

DROP TABLE IF EXISTS public.finance_pitch_months CASCADE;
CREATE TABLE public.finance_pitch_months (
  "_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "month" text,
  "Umsatz" integer,
  "Personal" integer,
  "EBITDA" integer,
  "Cash" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_pitch_months TO anon, authenticated;
GRANT ALL ON public.finance_pitch_months TO service_role;
ALTER TABLE public.finance_pitch_months ENABLE ROW LEVEL SECURITY;
CREATE POLICY "finance_pitch_months read"   ON public.finance_pitch_months FOR SELECT USING (true);
CREATE POLICY "finance_pitch_months write"  ON public.finance_pitch_months FOR INSERT WITH CHECK (true);
CREATE POLICY "finance_pitch_months update" ON public.finance_pitch_months FOR UPDATE USING (true);
CREATE POLICY "finance_pitch_months delete" ON public.finance_pitch_months FOR DELETE USING (true);

DROP TABLE IF EXISTS public.academy_pipeline_stages CASCADE;
CREATE TABLE public.academy_pipeline_stages (
  "_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "label" text,
  "count" integer,
  "value" integer,
  "w" integer
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_pipeline_stages TO anon, authenticated;
GRANT ALL ON public.academy_pipeline_stages TO service_role;
ALTER TABLE public.academy_pipeline_stages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "academy_pipeline_stages read"   ON public.academy_pipeline_stages FOR SELECT USING (true);
CREATE POLICY "academy_pipeline_stages write"  ON public.academy_pipeline_stages FOR INSERT WITH CHECK (true);
CREATE POLICY "academy_pipeline_stages update" ON public.academy_pipeline_stages FOR UPDATE USING (true);
CREATE POLICY "academy_pipeline_stages delete" ON public.academy_pipeline_stages FOR DELETE USING (true);

DROP TABLE IF EXISTS public.revenue_streams CASCADE;
CREATE TABLE public.revenue_streams (
  "_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "label" text,
  "value" integer,
  "current" numeric,
  "target" integer,
  "color" text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.revenue_streams TO anon, authenticated;
GRANT ALL ON public.revenue_streams TO service_role;
ALTER TABLE public.revenue_streams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "revenue_streams read"   ON public.revenue_streams FOR SELECT USING (true);
CREATE POLICY "revenue_streams write"  ON public.revenue_streams FOR INSERT WITH CHECK (true);
CREATE POLICY "revenue_streams update" ON public.revenue_streams FOR UPDATE USING (true);
CREATE POLICY "revenue_streams delete" ON public.revenue_streams FOR DELETE USING (true);

