-- Exercise: Find the missing join
--
-- Every confirmed booking shows up once per city. Run the query with EXPLAIN
-- in front and look for Cross Product.
--
-- Task:
--   Repair the query so it returns one row per confirmed booking with the city
--   of its listing.
--   Columns: booking_id, city.
--   The plan must no longer contain a cross product.
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- This query runs, but every booking appears 8 times. Repair it.
SELECT b.id AS booking_id, c.name AS city
FROM bookings AS b, listings AS l, cities AS c
WHERE l.id = b.listing_id
  AND b.status = 'confirmed';
