-- Exercise: Users who never referred anybody
--
-- Marketing wants to invite these users to the referral program. The query
-- below says there are none. That is wrong.
--
-- Task:
--   Repair the query so it returns every user whose id never appears in
--   users.referred_by.
--   Columns: id, name.
--
-- Check it: press v in sql-learn. Expect 30 rows.

-- This query runs without an error and returns 0 rows. Repair it.
SELECT id, name
FROM users
WHERE id NOT IN (SELECT referred_by FROM users);
