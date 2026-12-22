# CASE: turn values into labels

Linh does not want to read every price. She wants to see which listings are cheap and which are expensive. `CASE` turns a value into a label.

## One value for each row

**CASE** is an expression that returns one value for each row:

```sql
CASE WHEN test THEN value
     WHEN test THEN value
     ELSE value
END
```

It starts with `CASE` and always ends with `END`. It goes in the `SELECT` list like a column, and `AS` gives it a name.

```sql
SELECT title, price_per_night,
       CASE WHEN price_per_night < 40 THEN 'budget'
            WHEN price_per_night < 80 THEN 'standard'
            ELSE 'premium'
       END AS band
FROM listings
WHERE city_id = 1
ORDER BY price_per_night;
```

```text
┌────────────────────────┬─────────────────┬──────────┐
│         title          │ price_per_night │   band   │
│        varchar         │  decimal(10,2)  │ varchar  │
├────────────────────────┼─────────────────┼──────────┤
│ Tiny Lakehouse         │           24.00 │ budget   │
│ Train Street Studio    │           29.50 │ budget   │
│ Lakeside Room          │           35.00 │ budget   │
│ Old Quarter Loft       │           42.00 │ standard │
│ West Lake Family House │           88.00 │ premium  │
└────────────────────────┴─────────────────┴──────────┘
```

## First match wins

The tests run from top to bottom. The first test that is `true` gives the value, and the rest are skipped. A price of 24 is under 40 and also under 80. It gets `budget` because that test comes first.

So put the narrow test first. Here the first two tests are swapped:

```sql
SELECT title, price_per_night,
       CASE WHEN price_per_night < 80 THEN 'standard'
            WHEN price_per_night < 40 THEN 'budget'
            ELSE 'premium'
       END AS band
FROM listings
WHERE city_id = 1
ORDER BY price_per_night;
```

```text
┌────────────────────────┬─────────────────┬──────────┐
│         title          │ price_per_night │   band   │
│        varchar         │  decimal(10,2)  │ varchar  │
├────────────────────────┼─────────────────┼──────────┤
│ Tiny Lakehouse         │           24.00 │ standard │
│ Train Street Studio    │           29.50 │ standard │
│ Lakeside Room          │           35.00 │ standard │
│ Old Quarter Loft       │           42.00 │ standard │
│ West Lake Family House │           88.00 │ premium  │
└────────────────────────┴─────────────────┴──────────┘
```

No row can reach `budget` now.

## No ELSE means NULL

`ELSE` is optional. A row that passes no test, in a CASE without `ELSE`, gets NULL.

```sql
SELECT id, status,
       CASE WHEN status = 'cancelled' THEN 'lost' END AS outcome
FROM bookings
WHERE id IN (6, 7)
ORDER BY id;
```

```text
┌───────┬───────────┬─────────┐
│  id   │  status   │ outcome │
│ int32 │  varchar  │ varchar │
├───────┼───────────┼─────────┤
│     6 │ completed │ NULL    │
│     7 │ cancelled │ lost    │
└───────┴───────────┴─────────┘
```

## NULL falls into ELSE

A guest can finish a stay and leave no rating. For that row, `rating >= 4` is unknown, not `true`. The row moves on to the next test, and in the end to `ELSE`.

```sql
SELECT id, rating,
       CASE WHEN rating >= 4 THEN 'high' ELSE 'low' END AS wrong_label,
       CASE WHEN rating IS NULL THEN 'none'
            WHEN rating >= 4 THEN 'high'
            ELSE 'low'
       END AS better_label
FROM bookings
WHERE id IN (1, 3, 4)
ORDER BY id;
```

```text
┌───────┬────────┬─────────────┬──────────────┐
│  id   │ rating │ wrong_label │ better_label │
│ int32 │ int32  │   varchar   │   varchar    │
├───────┼────────┼─────────────┼──────────────┤
│     1 │   NULL │ low         │ none         │
│     3 │      2 │ low         │ low          │
│     4 │      4 │ high        │ high         │
└───────┴────────┴─────────────┴──────────────┘
```

Booking 1 has no rating, yet `wrong_label` calls it `low`. Test `IS NULL` first when a missing value needs its own answer.

![A staircase of four tests: rating IS NULL, rating at least 4, rating equals 3, and ELSE. A missing rating stops at the first step. A rating of 5 fails the first test and stops at the second.](../../images/stage2/case_when/01_staircase.png)

## The short form

When every test compares the same column with `=`, you can name the column once:

```sql
SELECT id, status,
       CASE status WHEN 'completed' THEN 'done'
                   WHEN 'cancelled' THEN 'lost'
                   ELSE 'open'
       END AS outcome
FROM bookings
WHERE id IN (6, 7)
ORDER BY id;
```

```text
┌───────┬───────────┬─────────┐
│  id   │  status   │ outcome │
│ int32 │  varchar  │ varchar │
├───────┼───────────┼─────────┤
│     6 │ completed │ done    │
│     7 │ cancelled │ lost    │
└───────┴───────────┴─────────┘
```

The short form compares with `=`. Nothing equals NULL, so `WHEN NULL` never matches:

```sql
SELECT id, rating,
       CASE rating WHEN NULL THEN 'none' ELSE 'rated' END AS label
FROM bookings
WHERE id IN (1, 3)
ORDER BY id;
```

```text
┌───────┬────────┬─────────┐
│  id   │ rating │  label  │
│ int32 │ int32  │ varchar │
├───────┼────────┼─────────┤
│     1 │   NULL │ rated   │
│     3 │      2 │ rated   │
└───────┴────────┴─────────┘
```

To test for NULL, use the long form with `WHEN rating IS NULL`.

## Common mistakes

- **Forgetting `END`.** The query stops with a syntax error.
- **Putting the wide test first.** With `< 80` above `< 40`, every budget listing becomes `standard`.
- **Leaving NULL to `ELSE`.** A missing rating then looks like a bad one.

Press `n` to move on.
