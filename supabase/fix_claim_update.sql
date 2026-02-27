-- 1. Ensure helper functions exist with SECURITY DEFINER to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_surveyor()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'SURVEYOR'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Add Foreign Keys to Profiles for better join support in PostgREST
ALTER TABLE policies DROP CONSTRAINT IF EXISTS policies_user_id_fkey_profiles;
ALTER TABLE policies ADD CONSTRAINT policies_user_id_fkey_profiles FOREIGN KEY (user_id) REFERENCES profiles(id);

ALTER TABLE claims DROP CONSTRAINT IF EXISTS claims_user_id_fkey_profiles;
ALTER TABLE claims ADD CONSTRAINT claims_user_id_fkey_profiles FOREIGN KEY (user_id) REFERENCES profiles(id);

-- 3. Update Policies RLS
DROP POLICY IF EXISTS "Surveyors can view/update all policies." ON policies;
CREATE POLICY "Surveyors can view/update all policies." ON policies
  FOR ALL USING (is_surveyor());

-- 4. Update Claims RLS
DROP POLICY IF EXISTS "Surveyors can view/update assigned claims." ON claims;
CREATE POLICY "Surveyors can view/update all claims." ON claims
  FOR ALL USING (is_surveyor());

-- 5. Update Claim Documents RLS
DROP POLICY IF EXISTS "Admins/Surveyors can view docs." ON claim_documents;
CREATE POLICY "Admins/Surveyors can view docs." ON claim_documents
  FOR SELECT USING (is_admin() OR is_surveyor());

-- 6. Add Customer update and delete policies
DROP POLICY IF EXISTS "Users can update their own pending claims." ON claims;
CREATE POLICY "Users can update their own pending claims." ON claims
  FOR UPDATE 
  USING (auth.uid() = user_id AND status = 'PENDING')
  WITH CHECK (auth.uid() = user_id AND status = 'PENDING');

DROP POLICY IF EXISTS "Users can delete their own pending claims." ON claims;
CREATE POLICY "Users can delete their own pending claims." ON claims
  FOR DELETE
  USING (auth.uid() = user_id AND status = 'PENDING');

-- Ensure documents are deleted automatically when a claim is deleted
ALTER TABLE claim_documents DROP CONSTRAINT IF EXISTS claim_documents_claim_id_fkey;
ALTER TABLE claim_documents ADD CONSTRAINT claim_documents_claim_id_fkey 
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE;
