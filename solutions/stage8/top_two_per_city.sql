WITH ranked AS (
    SELECT city_id, title, price_per_night,
           ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC, id) AS position
    FROM listings
)
SELECT city_id, title, price_per_night, position
FROM ranked
WHERE position <= 2;
