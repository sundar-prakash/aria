-- ==============================================
-- ARIA Platform — Rollback Phase 6 Features
-- Version: 20260607000002
-- ==============================================

-- Drop public read policies
DROP POLICY IF EXISTS "Public can view shared interviews" ON public.interviews;
DROP POLICY IF EXISTS "Public can view shared interview feedback" ON public.interview_feedback;
DROP POLICY IF EXISTS "Public can view shared interview questions" ON public.interview_questions;

-- Drop recruiter candidate_shares table
DROP TABLE IF EXISTS public.candidate_shares CASCADE;

-- Remove columns from interviews
ALTER TABLE public.interviews 
  DROP COLUMN IF EXISTS is_shared,
  DROP COLUMN IF EXISTS share_token;

-- Remove column from profiles
ALTER TABLE public.profiles 
  DROP COLUMN IF EXISTS tier;
