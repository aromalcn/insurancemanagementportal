-- 1. Create Policy Documents Table
CREATE TABLE IF NOT EXISTS policy_documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id uuid REFERENCES policies(id) ON DELETE CASCADE NOT NULL,
  document_url text NOT NULL,
  document_type text NOT NULL, -- 'RC', 'PREVIOUS_POLICY', 'LICENSE', 'OTHER'
  uploaded_at timestamp WITH time zone DEFAULT timezone('utc'::text, now())
);

-- 2. Enable RLS
ALTER TABLE policy_documents ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies for Customers
DROP POLICY IF EXISTS "Users can view docs for their own policies." ON policy_documents;
CREATE POLICY "Users can view docs for their own policies." ON policy_documents
  FOR SELECT USING (
    EXISTS ( SELECT 1 FROM policies WHERE id = policy_documents.policy_id AND user_id = auth.uid() )
  );

DROP POLICY IF EXISTS "Users can upload docs for their own policies." ON policy_documents;
CREATE POLICY "Users can upload docs for their own policies." ON policy_documents
  FOR INSERT WITH CHECK (
    EXISTS ( SELECT 1 FROM policies WHERE id = policy_documents.policy_id AND user_id = auth.uid() )
  );

-- 4. RLS Policies for Staff (Admins and Surveyors)
DROP POLICY IF EXISTS "Staff can view all policy docs." ON policy_documents;
CREATE POLICY "Staff can view all policy docs." ON policy_documents
  FOR SELECT USING (is_admin() OR is_surveyor());

-- 5. Storage Bucket and Policies
INSERT INTO storage.buckets (id, name, public)
SELECT 'policy-documents', 'policy-documents', true
WHERE NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'policy-documents'
);

DROP POLICY IF EXISTS "Authenticated users can upload policy documents" ON storage.objects;
CREATE POLICY "Authenticated users can upload policy documents"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'policy-documents');

DROP POLICY IF EXISTS "Authenticated users can view policy documents" ON storage.objects;
CREATE POLICY "Authenticated users can view policy documents"
ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'policy-documents');
