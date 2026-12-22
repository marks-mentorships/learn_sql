SELECT l.title, c.name AS city
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id;
