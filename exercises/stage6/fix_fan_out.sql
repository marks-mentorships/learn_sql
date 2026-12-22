-- Exercise: Repair a double count
--
-- The money below is right, but listings seem to host more guests than they
-- did. Bookings paid in two parts count twice.
--
-- Task:
--   Repair the query. Return one row per listing that has bookings, with these
--   columns:
--     - listing_id
--     - bookings: the number of bookings
--     - guests_booked: the sum of guests over those bookings
--     - paid_amount: the sum of its payments with the status paid, 0 if there
--       are none
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- This query runs, but bookings and guests_booked are too high. Repair it.
SELECT b.listing_id,
       COUNT(*) AS bookings,
       SUM(b.guests) AS guests_booked,
       COALESCE(SUM(p.amount), 0) AS paid_amount
FROM bookings AS b
LEFT JOIN payments AS p ON p.booking_id = b.id AND p.status = 'paid'
GROUP BY b.listing_id;
