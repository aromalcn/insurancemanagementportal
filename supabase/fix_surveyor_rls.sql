-- 1. Add is_surveyor helper function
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

-- 2. Update Claims policies for Surveyors
DROP POLICY IF EXISTS "Surveyors can view/update assigned claims." ON claims;
CREATE POLICY "Surveyors can view/update all claims." ON claims
  FOR ALL USING (is_surveyor());

-- 3. Update Policies policies for Surveyors
DROP POLICY IF EXISTS "Surveyors can view/update all policies." ON policies;
CREATE POLICY "Surveyors can view/update all policies." ON policies
  FOR ALL USING (is_surveyor());

-- 4. Ensure Claim Documents are viewable by surveyors
DROP POLICY IF EXISTS "Admins/Surveyors can view docs." ON claim_documents;
CREATE POLICY "Admins/Surveyors can view docs." ON claim_documents
  FOR SELECT USING (is_admin() OR is_surveyor());
