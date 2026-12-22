WITH numbered AS (
    SELECT user_id, id AS booking_id, created_at,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
    FROM bookings
)
SELECT user_id, booking_id, created_at
FROM numbered
WHERE n = 1;
