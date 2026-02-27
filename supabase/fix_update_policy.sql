-- Allow users to update their own policies
-- This is necessary for the Edit Policy feature to work

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE tablename = 'policies'
    AND policyname = 'Users can update their own policies.'
  ) THEN
    create policy "Users can update their own policies." on policies
      for update using (auth.uid() = user_id);
  END IF;
END $$;
