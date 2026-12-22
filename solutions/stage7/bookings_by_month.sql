SELECT CAST(date_trunc('month', created_at) AS DATE) AS month, COUNT(*) AS bookings
FROM bookings
GROUP BY 1
ORDER BY 1;
