SELECT user_id, COUNT(*) AS stays
FROM bookings
WHERE status = 'completed'
GROUP BY user_id
HAVING COUNT(*) >= 9;
