-- Rename enum value from EMPLOYEE to STAFF
ALTER TYPE "Role" RENAME VALUE 'EMPLOYEE' TO 'STAFF';

-- Update existing users with EMPLOYEE role to STAFF (if any)
-- This is safe because we're just renaming the enum value
