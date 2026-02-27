
-- Admin Policies for User Management

-- Allow Admins to View All Profiles
create policy "Admins can view all profiles." on profiles
  for select using (
    (select role from profiles where id = auth.uid()) = 'ADMIN'
  );

-- Allow Admins to Update Role (and other fields)
create policy "Admins can update user profiles." on profiles
  for update using (
    (select role from profiles where id = auth.uid()) = 'ADMIN'
  );

-- Note: The existing "Public profiles are viewable by everyone" policy handles the SELECT permission,
-- but adding an explicit admin policy is good practice if we restrict public access later.
-- For now, the UPDATE policy is the critical one missing.
