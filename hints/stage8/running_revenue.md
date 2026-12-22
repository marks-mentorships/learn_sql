## Hint 1

Two steps. First one row per day with its revenue. Then a running total over those rows.

## Hint 2

Step one is a CTE with `GROUP BY` the day and the safe January range from Stage 7. Step two is `SUM(revenue) OVER (ORDER BY day)`.

## Hint 3

```sql
WITH daily AS (
    SELECT CAST(created_at AS DATE) AS day, SUM(amount) AS revenue
    FROM payments
    WHERE status = 'paid'
      AND created_at >= '2020-01-01' AND created_at < '2020-02-01'
    GROUP BY 1
)
SELECT day, revenue, SUM(revenue) OVER (ORDER BY day) AS running_revenue
FROM daily
ORDER BY day;
```
