SELECT id, title, city_id, price_per_night
FROM listings
WHERE city_id IN (1, 2)
  AND price_per_night < 50
  AND is_active;
