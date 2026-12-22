# Grain: what is one row?

## Grain

**Grain** is the answer to "one row per what?".

- `bookings` has one row per booking.
- `payments` has one row per payment try. A booking can have no row, one row or two rows.

Two rows can mean a deposit and a balance. They can also mean a failed try and then a paid one.

Ask the question before every join, and again after it.

## The safe direction

Join from **many to one**: take each payment and add its booking. Every payment has one booking, so no payment repeats. The result still has one row per payment, and `SUM(p.amount)` is right.

```sql
SELECT COUNT(*) AS joined_rows, COUNT(DISTINCT p.id) AS payments
FROM payments AS p
JOIN bookings AS b ON b.id = p.booking_id;
```

```text
┌─────────────┬──────────┐
│ joined_rows │ payments │
│    int64    │  int64   │
├─────────────┼──────────┤
│         321 │      321 │
└─────────────┴──────────┘
```

The join adds the booking columns. It keeps all 321 rows of `payments`.

## Fan-out

Now look at the same join from the side of the booking. This is **one to many**: one booking matches several payments. A **fan-out** is a join that repeats rows this way.

Booking 36 has 3 guests and two paid rows:

```sql
SELECT b.id, b.guests, p.amount, p.status
FROM bookings AS b
JOIN payments AS p ON p.booking_id = b.id
WHERE b.id = 36
ORDER BY p.id;
```

```text
┌───────┬────────┬───────────────┬─────────┐
│  id   │ guests │    amount     │ status  │
│ int32 │ int32  │ decimal(10,2) │ varchar │
├───────┼────────┼───────────────┼─────────┤
│    36 │      3 │         33.00 │ paid    │
│    36 │      3 │         77.00 │ paid    │
└───────┴────────┴───────────────┴─────────┘
```

The booking is on two rows, so its guests are too. Add them up:

```sql
SELECT SUM(b.guests) AS guests, SUM(p.amount) AS amount
FROM bookings AS b
JOIN payments AS p ON p.booking_id = b.id
WHERE b.id = 36;
```

```text
┌────────┬───────────────┐
│ guests │    amount     │
│ int128 │ decimal(38,2) │
├────────┼───────────────┤
│      6 │        110.00 │
└────────┴───────────────┘
```

`amount` is right: each payment is there once. `guests` is wrong: 3 guests became 6. You get no error, only a number that is too high.

The order in which you write the two tables does not change this. What matters is whose column you add up.

![Booking 36 joined to its two payments shows 3 guests twice, so the sum is 6. With the payments first collapsed to one row of 110.00, the sum of guests is 3.](../../images/stage6/grain/01_fan_out.png)

## Check it with two counts

After a join, count the rows and count the different bookings:

```sql
SELECT COUNT(*) AS joined_rows, COUNT(DISTINCT b.id) AS bookings
FROM bookings AS b
JOIN payments AS p ON p.booking_id = b.id;
```

```text
┌─────────────┬──────────┐
│ joined_rows │ bookings │
│    int64    │  int64   │
├─────────────┼──────────┤
│         321 │      215 │
└─────────────┴──────────┘
```

The two numbers differ, so bookings fanned out: 321 rows for 215 bookings. The table has 240 bookings. The inner join dropped those without a payment.

## The fix: one row per booking first

Sum the many side to one row per booking in a CTE. Then join.

Here is the problem on all bookings. Linh asks for guests and paid money for each booking status:

```sql
SELECT b.status,
       SUM(b.guests) AS guests,
       SUM(p.amount) AS paid_amount
FROM bookings AS b
LEFT JOIN payments AS p ON p.booking_id = b.id AND p.status = 'paid'
GROUP BY b.status
ORDER BY b.status;
```

```text
┌───────────┬────────┬───────────────┐
│  status   │ guests │  paid_amount  │
│  varchar  │ int128 │ decimal(38,2) │
├───────────┼────────┼───────────────┤
│ cancelled │     86 │          NULL │
│ completed │    474 │      27336.65 │
│ confirmed │     59 │       3724.00 │
└───────────┴────────┴───────────────┘
```

And the repaired query:

```sql
WITH paid_per_booking AS (
    SELECT booking_id, SUM(amount) AS paid
    FROM payments
    WHERE status = 'paid'
    GROUP BY booking_id
)
SELECT b.status,
       SUM(b.guests) AS guests,
       SUM(p.paid) AS paid_amount
FROM bookings AS b
LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
GROUP BY b.status
ORDER BY b.status;
```

```text
┌───────────┬────────┬───────────────┐
│  status   │ guests │  paid_amount  │
│  varchar  │ int128 │ decimal(38,2) │
├───────────┼────────┼───────────────┤
│ cancelled │     86 │          NULL │
│ completed │    372 │      27336.65 │
│ confirmed │     44 │       3724.00 │
└───────────┴────────┴───────────────┘
```

- `paid_per_booking` has one row per booking that has paid money.
- Each booking now matches at most one row, so no booking repeats.
- `LEFT JOIN` keeps the bookings without paid money. An inner join would drop them and their guests.
- Completed bookings had 372 guests, not 474. The money did not change.
- Cancelled bookings have no paid row, so their sum is NULL. `COALESCE(SUM(p.paid), 0)` shows 0 instead.

## What does not fix it

`SUM(DISTINCT b.guests)` adds each different **value** once. It does not know about bookings.

```sql
SELECT SUM(DISTINCT b.guests) AS guests
FROM bookings AS b
JOIN payments AS p ON p.booking_id = b.id;
```

```text
┌────────┐
│ guests │
│ int128 │
├────────┤
│     21 │
└────────┘
```

The column only holds the values 1 to 6, and 1 + 2 + 3 + 4 + 5 + 6 = 21. All other bookings are lost.

`COUNT(DISTINCT b.id)` is different. An id names one booking, so counting different ids is correct.

## Common mistakes

- **Adding `DISTINCT` until the number looks right.** Fix the grain instead.
- **Trusting a query because it ran.** Compare the two counts after a join.
- **Joining two different one-to-many tables in one step.** Each one multiplies the other. A city has many listings and many users, so joining both gives every pair:

```sql
SELECT COUNT(*) AS joined_rows,
       COUNT(DISTINCT l.id) AS listings,
       COUNT(DISTINCT u.id) AS users
FROM cities AS c
JOIN listings AS l ON l.city_id = c.id
JOIN users AS u ON u.home_city = c.name
WHERE c.name = 'Hanoi';
```

```text
┌─────────────┬──────────┬───────┐
│ joined_rows │ listings │ users │
│    int64    │  int64   │ int64 │
├─────────────┼──────────┼───────┤
│          40 │        5 │     8 │
└─────────────┴──────────┴───────┘
```

Hanoi has 5 listings and 8 users, which makes 40 rows. Count each in its own CTE, then join the counts.

Press `n` to move on.
