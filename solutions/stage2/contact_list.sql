SELECT name, COALESCE(email, phone, 'no contact') AS contact
FROM users;
