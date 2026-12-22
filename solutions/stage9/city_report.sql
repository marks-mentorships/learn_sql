WITH paid_per_booking AS (
    SELECT booking_id, SUM(amount) AS paid
    FROM payments
    WHERE status = 'paid'
    GROUP BY booking_id
),
per_city AS (
    SELECT c.name AS city,
           COUNT(b.id) AS bookings,
           COALESCE(SUM(p.paid), 0) AS paid_revenue
    FROM cities AS c
    LEFT JOIN listings AS l ON l.city_id = c.id
    LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status <> 'cancelled'
    LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
    GROUP BY c.name
)
SELECT city, bookings, paid_revenue,
       RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank
FROM per_city
ORDER BY revenue_rank, city;
