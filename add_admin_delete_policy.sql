-- Allow admins to delete user profiles
CREATE POLICY "Admins can delete user profiles." ON profiles
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'ADMIN'
    )
  );
