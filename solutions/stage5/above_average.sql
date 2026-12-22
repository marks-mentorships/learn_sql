SELECT title, price_per_night
FROM listings
WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings);
