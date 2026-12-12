-- Allow authenticated users to insert their own fan row during onboarding
-- and update all columns (the original migration revoked broad UPDATE then
-- granted only specific columns, which blocked upsert).
grant insert on fans to authenticated;
grant update on fans to authenticated;
