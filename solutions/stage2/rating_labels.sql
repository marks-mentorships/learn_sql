SELECT id, rating,
       CASE WHEN rating IS NULL THEN 'no rating'
            WHEN rating >= 4 THEN 'happy'
            WHEN rating = 3 THEN 'neutral'
            ELSE 'unhappy'
       END AS label
FROM bookings
WHERE status = 'completed';
