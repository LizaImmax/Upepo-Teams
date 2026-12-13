-- Upepo Teams: lock down Supabase's automatic data API (task 156)
--
-- Supabase publishes every table in the "public" schema through its REST and
-- GraphQL APIs. Anyone holding the project's public "anon" key could otherwise
-- read tables such as "User" (including password hashes).
--
-- The app talks to the database directly through Prisma as the "postgres" role,
-- which bypasses Row Level Security, so turning RLS on with no policies blocks
-- the public API without affecting the app.
--
-- Safe to run more than once. Run it in the Supabase SQL editor after
-- migrations 2, 3 and 4, and again after any later migration that adds tables.

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;

-- Belt and braces: the API roles get no direct access to app tables.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon';
    EXECUTE 'REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon';
    EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated';
    EXECUTE 'REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM authenticated';
    EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated';
  END IF;
END $$;

-- Check: every row should say true.
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
