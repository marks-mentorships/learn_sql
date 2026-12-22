SELECT b.id AS booking_id, u.name AS guest, l.title AS listing, c.name AS city
FROM bookings AS b
JOIN users AS u ON u.id = b.user_id
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
