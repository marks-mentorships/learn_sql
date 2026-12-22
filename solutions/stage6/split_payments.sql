SELECT booking_id, COUNT(*) AS payment_rows
FROM payments
GROUP BY booking_id
HAVING COUNT(*) > 1;
