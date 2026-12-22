SELECT b.id AS booking_id, c.name AS city
FROM bookings AS b
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
