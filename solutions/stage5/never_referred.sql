SELECT u.id, u.name
FROM users AS u
WHERE NOT EXISTS (SELECT 1 FROM users AS r WHERE r.referred_by = u.id);
