SELECT l.id, l.title
FROM listings AS l
LEFT JOIN bookings AS b ON b.listing_id = l.id
WHERE b.id IS NULL;
