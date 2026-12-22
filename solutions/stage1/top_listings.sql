SELECT id, title, price_per_night
FROM listings
ORDER BY price_per_night DESC, id
LIMIT 5;
