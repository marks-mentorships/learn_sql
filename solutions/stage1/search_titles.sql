SELECT id, title
FROM listings
WHERE lower(title) LIKE '%lake%';
