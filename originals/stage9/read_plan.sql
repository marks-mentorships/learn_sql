-- Exercise: Read a plan
--
-- You cannot fix a plan you cannot read.
--
-- Task:
--   Run this file in your second tab. Its first statement prints the plan of a
--   query that counts the active listings per city.
--   Then replace the three NULLs in the last statement with what you read:
--     - join_step: the name of the join step, as text in single quotes,
--       exactly as in the plan
--     - listing_rows: how many rows come out of the scan of listings
--     - result_rows: how many rows come out of the step at the top
--
-- Check it: press v in sql-learn. Expect 1 row.

EXPLAIN ANALYZE
SELECT c.name, COUNT(*)
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id
WHERE l.is_active
GROUP BY c.name;

-- TODO: replace each NULL with what the plan shows.
SELECT NULL AS join_step,
       NULL AS listing_rows,
       NULL AS result_rows;
