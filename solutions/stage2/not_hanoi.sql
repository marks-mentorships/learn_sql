SELECT id, name, home_city
FROM users
WHERE home_city <> 'Hanoi' OR home_city IS NULL;
