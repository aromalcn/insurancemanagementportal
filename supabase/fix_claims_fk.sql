
-- Fix missing relationship between claims and profiles
-- This allows Supabase to resolve profiles:user_id(full_name)

alter table claims
add constraint claims_user_id_fkey_profiles
foreign key (user_id)
references profiles(id);
