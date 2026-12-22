WITH per_user AS (
    SELECT user_id, COUNT(*) AS bookings
    FROM bookings
    GROUP BY user_id
)
SELECT COUNT(*) AS guests,
       ROUND(AVG(bookings), 2) AS avg_bookings,
       MAX(bookings) AS max_bookings
FROM per_user;
