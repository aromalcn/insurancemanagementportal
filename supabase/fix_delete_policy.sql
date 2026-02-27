-- Allow users to delete their own policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE tablename = 'policies'
    AND policyname = 'Users can delete their own policies.'
  ) THEN
    create policy "Users can delete their own policies." on policies
      for delete using (auth.uid() = user_id);
  END IF;
END $$;
