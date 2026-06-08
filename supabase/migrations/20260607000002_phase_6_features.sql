-- ==============================================
-- ARIA Platform — Phase 6 Features Migration
-- Version: 20260607000002
-- ==============================================

-- 1. Add subscription tier to profiles
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro'));

-- 2. Add sharing attributes to interviews
ALTER TABLE public.interviews 
  ADD COLUMN IF NOT EXISTS is_shared BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS share_token UUID DEFAULT gen_random_uuid();

-- 3. Create candidate_shares table for recruiter monitoring
CREATE TABLE IF NOT EXISTS public.candidate_shares (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  interview_id      UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  candidate_name    TEXT NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent duplicate tracking of same interview by same recruiter
  UNIQUE (recruiter_id, interview_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_candidate_shares_recruiter_id ON public.candidate_shares(recruiter_id);

-- Enable RLS on the new table
ALTER TABLE public.candidate_shares ENABLE ROW LEVEL SECURITY;

-- RLS policies for candidate_shares
CREATE POLICY "Recruiters manage own candidate shares"
  ON public.candidate_shares FOR ALL USING (auth.uid() = recruiter_id);

-- 4. Enable public read access for shared interviews, feedback, and questions
CREATE POLICY "Public can view shared interviews"
  ON public.interviews FOR SELECT USING (is_shared = true);

CREATE POLICY "Public can view shared interview feedback"
  ON public.interview_feedback FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.interviews
      WHERE interviews.id = interview_feedback.interview_id
        AND interviews.is_shared = true
    )
  );

CREATE POLICY "Public can view shared interview questions"
  ON public.interview_questions FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.interviews
      WHERE interviews.id = interview_questions.interview_id
        AND interviews.is_shared = true
    )
  );
