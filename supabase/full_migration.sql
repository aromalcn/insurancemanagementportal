-- SUPABASE BACKEND MIGRATION SCRIPT
-- Combined schema for Profiles, Policies, Claims, and Claim Documents

-- 0. EXTENSIONS (Ensure UUID support exists)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
-- Create a table for public profiles linked to Auth.Users
CREATE TABLE profiles (
  id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  updated_at timestamp WITH time zone DEFAULT now(),
  full_name text,
  role text DEFAULT 'CUSTOMER',
  email text,

  CONSTRAINT role_check CHECK (role IN ('CUSTOMER', 'SURVEYOR', 'ADMIN'))
);

-- Enable RLS on Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 2. HELPER FUNCTIONS
-- Helper function to check if the current user is an Admin (avoids RLS recursion)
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

-- 3. PROFILES RLS POLICIES
CREATE POLICY "Profiles are viewable by owner." ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Public profiles are viewable by everyone." ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile." ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile." ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles." ON profiles
  FOR SELECT USING (is_admin());

CREATE POLICY "Admins can update user profiles." ON profiles
  FOR UPDATE USING (is_admin());

-- 4. NEW USER TRIGGER
-- This function automatically creates a profile entry when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email, 
    role
  )
  VALUES (
    new.id, 
    new.raw_user_meta_data->>'full_name', 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'role', 'CUSTOMER')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 5. POLICIES TABLE
CREATE TABLE policies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  policy_number text UNIQUE NOT NULL,
  policy_type text NOT NULL CHECK (policy_type IN ('Comprehensive', 'Third Party', 'Own Damage')),
  vehicle_make text NOT NULL,
  vehicle_model text NOT NULL,
  vehicle_registration_number text UNIQUE NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  coverage_amount numeric NOT NULL,
  premium_amount numeric NOT NULL,
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACTIVE', 'EXPIRED', 'CANCELLED')),
  created_at timestamp WITH time zone DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on Policies
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own policies." ON policies
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own policies." ON policies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all policies." ON policies
  FOR SELECT USING (is_admin());

CREATE POLICY "Surveyors can view/update all policies." ON policies
  FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'SURVEYOR'
  );

-- 6. CLAIMS TABLE
CREATE TABLE claims (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id uuid REFERENCES policies(id) NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  incident_date date NOT NULL,
  incident_description text NOT NULL,
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED')),
  estimated_cost numeric,
  approved_amount numeric,
  surveyor_id uuid REFERENCES auth.users,
  created_at timestamp WITH time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp WITH time zone DEFAULT timezone('utc'::text, now())
);

-- Fix relationship for profiles join
ALTER TABLE claims ADD CONSTRAINT claims_user_id_fkey_profiles FOREIGN KEY (user_id) REFERENCES profiles(id);

-- Enable RLS on Claims
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own claims." ON claims
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert claims for their own policies." ON claims
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all claims." ON claims
  FOR SELECT USING (is_admin());

CREATE POLICY "Surveyors can view/update assigned claims." ON claims
  FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'SURVEYOR'
  );

-- 7. CLAIM DOCUMENTS TABLE
CREATE TABLE claim_documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  claim_id uuid REFERENCES claims(id) NOT NULL,
  document_url text NOT NULL,
  document_type text NOT NULL, -- 'PHOTO', 'FIR', 'OTHER'
  uploaded_at timestamp WITH time zone DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on Claim Documents
ALTER TABLE claim_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view docs for their own claims." ON claim_documents
  FOR SELECT USING (
    EXISTS ( SELECT 1 FROM claims WHERE id = claim_documents.claim_id AND user_id = auth.uid() )
  );

CREATE POLICY "Users can upload docs for their own claims." ON claim_documents
  FOR INSERT WITH CHECK (
    EXISTS ( SELECT 1 FROM claims WHERE id = claim_documents.claim_id AND user_id = auth.uid() )
  );

CREATE POLICY "Admins/Surveyors can view docs." ON claim_documents
  FOR SELECT USING (
    is_admin() OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'SURVEYOR'
  );
