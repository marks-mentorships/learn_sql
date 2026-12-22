SELECT CAST(t.day AS DATE) AS day, COUNT(b.id) AS bookings
FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) AS t(day)
LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
GROUP BY t.day
ORDER BY t.day;
