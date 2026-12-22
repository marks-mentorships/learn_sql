WITH monthly AS (
    SELECT CAST(date_trunc('month', created_at) AS DATE) AS month, COUNT(*) AS bookings
    FROM bookings
    GROUP BY 1
),
with_previous AS (
    SELECT month, bookings, LAG(bookings) OVER (ORDER BY month) AS previous
    FROM monthly
)
SELECT month, bookings, previous,
       ROUND(100.0 * (bookings - previous) / previous, 1) AS change_pct
FROM with_previous
ORDER BY month;
