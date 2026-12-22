SELECT c.name AS city,
       SUM(CASE WHEN p.status = 'paid' THEN p.amount ELSE 0 END) AS paid_revenue,
       SUM(CASE WHEN p.status IN ('paid', 'pending') THEN p.amount ELSE 0 END) AS expected_revenue
FROM payments AS p
JOIN bookings AS b ON b.id = p.booking_id
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
GROUP BY c.name;
