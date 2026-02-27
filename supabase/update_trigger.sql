
-- Update handle_new_user to use role from metadata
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
