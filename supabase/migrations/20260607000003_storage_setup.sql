-- ==============================================
-- ARIA Platform — Storage Setup Migration
-- Version: 20260607000003
-- ==============================================

-- 1. Create buckets if they don't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('resumes', 'resumes', false, 5242880, ARRAY['application/pdf']),
  ('recordings', 'recordings', false, 52428800, ARRAY['video/webm', 'audio/webm', 'audio/wav', 'audio/mpeg', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'])
ON CONFLICT (id) DO UPDATE 
SET 
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Drop existing policies on storage.objects for these buckets to prevent conflicts
DROP POLICY IF EXISTS "Allow owners to upload resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to read own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to update own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to delete own resumes" ON storage.objects;

DROP POLICY IF EXISTS "Allow owners to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to read own recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to update own recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners to delete own recordings" ON storage.objects;

-- 3. Create RLS policies for resumes bucket
CREATE POLICY "Allow owners to upload resumes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to read own resumes"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to update own resumes"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to delete own resumes"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. Create RLS policies for recordings bucket
CREATE POLICY "Allow owners to upload recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'recordings' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to read own recordings"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'recordings' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to update own recordings"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'recordings' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners to delete own recordings"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'recordings' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
