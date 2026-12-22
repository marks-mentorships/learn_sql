SELECT COUNT(*) AS bookings,
       COUNT(rating) AS rated,
       COUNT(DISTINCT user_id) AS guests,
       ROUND(AVG(rating), 2) AS avg_rating
FROM bookings;
