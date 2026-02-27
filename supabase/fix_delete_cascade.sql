-- Fix Foreign Key Constraints for Cascading Deletes

-- This script modifies the foreign key constraints to allow cascading deletes.
-- When a Policy is deleted -> All its Claims are deleted.
-- When a Claim is deleted -> All its Documents are deleted.

DO $$
BEGIN
  -- 1. Claims -> Policies
  -- Drop existing constraint
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name='claims_policy_id_fkey') THEN
    ALTER TABLE claims DROP CONSTRAINT claims_policy_id_fkey;
  END IF;

  -- Add new constraint with ON DELETE CASCADE
  ALTER TABLE claims
    ADD CONSTRAINT claims_policy_id_fkey
    FOREIGN KEY (policy_id)
    REFERENCES policies(id)
    ON DELETE CASCADE;

  -- 2. Claim Documents -> Claims
  -- Drop existing constraint (assuming standard naming convention)
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name='claim_documents_claim_id_fkey') THEN
    ALTER TABLE claim_documents DROP CONSTRAINT claim_documents_claim_id_fkey;
  END IF;

  -- Add new constraint with ON DELETE CASCADE
  ALTER TABLE claim_documents
    ADD CONSTRAINT claim_documents_claim_id_fkey
    FOREIGN KEY (claim_id)
    REFERENCES claims(id)
    ON DELETE CASCADE;
    
END $$;
