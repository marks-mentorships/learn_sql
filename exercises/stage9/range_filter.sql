-- Exercise: Give the scan a range
--
-- The query below is right but turns every timestamp into text first. On a
-- billion rows that is slow and expensive.
--
-- Task:
--   Rewrite the WHERE so the query returns the same rows without strftime.
--   Compare created_at itself with two dates.
--   Columns: id, listing_id.
--   The scan's Filters line in EXPLAIN must show a range on created_at.
--
-- Check it: press v in sql-learn. Expect 34 rows.

-- This query is correct. Rewrite its WHERE as a range.
SELECT id, listing_id
FROM bookings
WHERE strftime(created_at, '%Y-%m') = '2020-04';
