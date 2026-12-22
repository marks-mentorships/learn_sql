WITH paid_per_booking AS (
    SELECT booking_id, SUM(amount) AS paid
    FROM payments
    WHERE status = 'paid'
    GROUP BY booking_id
)
SELECT b.listing_id,
       COUNT(*) AS bookings,
       SUM(b.guests) AS guests_booked,
       COALESCE(SUM(p.paid), 0) AS paid_amount
FROM bookings AS b
LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
GROUP BY b.listing_id;
