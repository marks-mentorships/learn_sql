SELECT title, city_id, price_per_night,
       ROUND(AVG(price_per_night) OVER (PARTITION BY city_id), 2) AS city_avg
FROM listings
WHERE is_active;
