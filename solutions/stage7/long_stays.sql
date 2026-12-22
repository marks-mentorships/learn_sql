SELECT id,
       check_out - check_in AS nights,
       check_in - CAST(created_at AS DATE) AS lead_days
FROM bookings
WHERE status = 'completed'
  AND check_out - check_in >= 5;
