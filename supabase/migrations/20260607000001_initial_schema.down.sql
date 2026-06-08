-- ==============================================
-- ARIA Platform — Rollback Migration
-- Version: 20260607000001
-- ==============================================

-- Drop triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;

-- Drop functions
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.handle_updated_at();

-- Drop view
DROP VIEW IF EXISTS public.user_analytics;

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS public.anti_cheat_events;
DROP TABLE IF EXISTS public.interview_feedback;
DROP TABLE IF EXISTS public.interview_questions;
DROP TABLE IF EXISTS public.interviews;
DROP TABLE IF EXISTS public.resumes;
DROP TABLE IF EXISTS public.profiles;
