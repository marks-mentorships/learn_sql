SELECT c.name AS city, COUNT(b.id) AS bookings
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status = 'completed'
GROUP BY c.name;
