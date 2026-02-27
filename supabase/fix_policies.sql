-- 1. FIX REGISTRATION ROLE (Update Trigger)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id, 
    full_name, 
    email, 
    role
  )
  values (
    new.id, 
    new.raw_user_meta_data->>'full_name', 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'role', 'CUSTOMER')
  );
  return new;
end;
$$ language plpgsql security definer;

-- 2. FIX INFINITE RECURSION (Helper Function)
-- Create a secure function to check admin status without triggering RLS
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from profiles
    where id = auth.uid()
    and role = 'ADMIN'
  );
end;
$$ language plpgsql security definer;

-- 3. UPDATE POLICIES TO USE HELPER FUNCTION
-- Drop existing problematic policies if they exist
drop policy if exists "Admins can view all profiles." on profiles;
drop policy if exists "Admins can update user profiles." on profiles;

-- Re-create policies using the anti-recursion function
create policy "Admins can view all profiles." on profiles
  for select using (
    is_admin()
  );

create policy "Admins can update user profiles." on profiles
  for update using (
    is_admin()
  );
