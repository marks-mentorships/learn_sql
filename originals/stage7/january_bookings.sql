-- Exercise: All of January
--
-- Finance counts more January bookings than the query below finds. Finance is
-- right.
--
-- Task:
--   Repair the query so it returns every booking created in January 2020,
--   including the ones made on January 31.
--   Columns: id, created_at.
--
-- Check it: press v in sql-learn. Expect 47 rows.

-- This query runs, but it misses some bookings. Repair it.
SELECT id, created_at
FROM bookings
WHERE created_at BETWEEN '2020-01-01' AND '2020-01-31';
