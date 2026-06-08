-- ==============================================
-- ARIA Platform — Rollback Storage Setup
-- Version: 20260607000003
-- ==============================================

-- 1. Drop storage policies
DROP POLICY IF EXISTS "Allow owners to upload resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to read own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to update own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to delete own resumes" ON storage.objects;

DROP POLICY IF EXISTS "Allow owners to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to read own recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to update own recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to delete own recordings" ON storage.objects;

-- 2. Delete buckets
DELETE FROM storage.buckets WHERE id IN ('resumes', 'recordings');
