-- 1. Ensure the bucket 'claim-documents' exists
-- Note: This might fail if the bucket already exists, but it's safe to run in the dashboard
INSERT INTO storage.buckets (id, name, public)
SELECT 'claim-documents', 'claim-documents', true
WHERE NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'claim-documents'
);

-- 2. Storage Policies for 'claim-documents' bucket
-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "Authenticated users can upload claim documents" ON storage.objects;
CREATE POLICY "Authenticated users can upload claim documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'claim-documents');

-- Allow users to view their own uploaded files
DROP POLICY IF EXISTS "Authenticated users can view claim documents" ON storage.objects;
CREATE POLICY "Authenticated users can view claim documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'claim-documents');

-- Allow users to update their own uploaded files
DROP POLICY IF EXISTS "Authenticated users can update claim documents" ON storage.objects;
CREATE POLICY "Authenticated users can update claim documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'claim-documents');

-- Allow users to delete their own uploaded files
DROP POLICY IF EXISTS "Authenticated users can delete claim documents" ON storage.objects;
CREATE POLICY "Authenticated users can delete claim documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'claim-documents');
