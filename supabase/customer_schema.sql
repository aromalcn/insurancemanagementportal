
-- Policies Table
create table policies (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  policy_number text unique not null,
  policy_type text not null check (policy_type in ('Comprehensive', 'Third Party', 'Own Damage')),
  vehicle_make text not null,
  vehicle_model text not null,
  vehicle_registration_number text unique not null,
  start_date date not null,
  end_date date not null,
  coverage_amount numeric not null,
  premium_amount numeric not null,
  status text default 'ACTIVE' check (status in ('ACTIVE', 'EXPIRED', 'CANCELLED')),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS for Policies
alter table policies enable row level security;

create policy "Users can view their own policies." on policies
  for select using (auth.uid() = user_id);

create policy "Users can insert their own policies." on policies
  for insert with check (auth.uid() = user_id);


-- Claims Table
create table claims (
  id uuid default gen_random_uuid() primary key,
  policy_id uuid references policies(id) not null,
  user_id uuid references auth.users not null,
  incident_date date not null,
  incident_description text not null,
  status text default 'PENDING' check (status in ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED')),
  estimated_cost numeric,
  approved_amount numeric,
  surveyor_id uuid references auth.users,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS for Claims
alter table claims enable row level security;

create policy "Users can view their own claims." on claims
  for select using (auth.uid() = user_id);

create policy "Users can insert claims for their own policies." on claims
  for insert with check (auth.uid() = user_id);


-- Claim Documents Table (for photos/files)
create table claim_documents (
  id uuid default gen_random_uuid() primary key,
  claim_id uuid references claims(id) not null,
  document_url text not null,
  document_type text not null, -- 'PHOTO', 'FIR', 'OTHER'
  uploaded_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS for Claim Documents
alter table claim_documents enable row level security;

create policy "Users can view docs for their own claims." on claim_documents
  for select using (
    exists ( select 1 from claims where id = claim_documents.claim_id and user_id = auth.uid() )
  );

create policy "Users can upload docs for their own claims." on claim_documents
  for insert with check (
    exists ( select 1 from claims where id = claim_documents.claim_id and user_id = auth.uid() )
  );
