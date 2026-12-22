# SELECT, ORDER BY and LIMIT

Linh asks: "What do our places cost per week, and which are the most expensive?" You answer with one **query**: a statement that returns rows. In this lesson you choose columns, compute new ones, sort the rows and keep the first few.

Run the examples in your second tab: `duckdb -readonly homestay.duckdb`.

![Four steps on the listings table: all columns, only title and price, rows sorted by price with id deciding between two listings at 75.00, and the first five rows kept.](../../images/stage1/select_from/01_four_steps.png)

## Pick columns

`SELECT` names the columns you want. `FROM` names the table. Commas separate the columns. A `;` ends the query.

```sql
SELECT title, price_per_night
FROM listings
LIMIT 4;
```

```text
┌────────────────────────┬─────────────────┐
│         title          │ price_per_night │
│        varchar         │  decimal(10,2)  │
├────────────────────────┼─────────────────┤
│ Old Quarter Loft       │           42.00 │
│ Lakeside Room          │           35.00 │
│ West Lake Family House │           88.00 │
│ Train Street Studio    │           29.50 │
└────────────────────────┴─────────────────┘
```

`LIMIT 4` keeps the example short. It is explained below. Without it you get all 24 rows.

`SELECT *` returns every column:

```sql
SELECT *
FROM listings
LIMIT 3;
```

```text
┌───────┬─────────┬─────────┬────────────────────────┬─────────────────┬────────────┬───────────┐
│  id   │ host_id │ city_id │         title          │ price_per_night │ max_guests │ is_active │
│ int32 │  int32  │  int32  │        varchar         │  decimal(10,2)  │   int32    │  boolean  │
├───────┼─────────┼─────────┼────────────────────────┼─────────────────┼────────────┼───────────┤
│     1 │      31 │       1 │ Old Quarter Loft       │           42.00 │          2 │ true      │
│     2 │      32 │       1 │ Lakeside Room          │           35.00 │          2 │ true      │
│     3 │      31 │       1 │ West Lake Family House │           88.00 │          6 │ true      │
└───────┴─────────┴─────────┴────────────────────────┴─────────────────┴────────────┴───────────┘
```

`*` is good for a first look at a table. It is poor in a query you save: when the table gets a new column, your result changes too.

## Compute a column

You can calculate with a column. `AS` gives the result a name. That name is called an **alias**.

```sql
SELECT title, price_per_night * 7 AS week_price
FROM listings
LIMIT 3;
```

```text
┌────────────────────────┬───────────────┐
│         title          │  week_price   │
│        varchar         │ decimal(18,2) │
├────────────────────────┼───────────────┤
│ Old Quarter Loft       │        294.00 │
│ Lakeside Room          │        245.00 │
│ West Lake Family House │        616.00 │
└────────────────────────┴───────────────┘
```

`*` multiplies here. The table does not change. The new column exists only in the result.

To divide, use `/`. In DuckDB `/` always gives a decimal number, and `//` divides whole numbers:

```sql
SELECT 7 / 2 AS slash, 7 // 2 AS double_slash;
```

```text
┌────────┬──────────────┐
│ slash  │ double_slash │
│ double │    int32     │
├────────┼──────────────┤
│    3.5 │            3 │
└────────┴──────────────┘
```

Other databases differ. In Postgres `7 / 2` is `3`, because both numbers are whole.

## Remove repeats

`SELECT DISTINCT` returns each different row once. There are 240 bookings, but only three statuses:

```sql
SELECT DISTINCT status
FROM bookings;
```

```text
┌───────────┐
│  status   │
│  varchar  │
├───────────┤
│ confirmed │
│ completed │
│ cancelled │
└───────────┘
```

Your three rows may come in another order. The next section says why.

## Sort

A table has no order you can rely on. If the order matters, ask for it with `ORDER BY`. It sorts low to high (`ASC`). Add `DESC` after a column to sort that column high to low.

You may sort by a column that you did not select.

## Break ties

Riverside Apartment and Rooftop Flat both cost 75.00. `ORDER BY price_per_night DESC` does not say which of the two comes first.

Add a second sort column. It is used only when the first one is equal. An extra column that settles the order is a **tie-breaker**. `id` is a good one, because every listing has a different `id`.

```sql
ORDER BY price_per_night DESC, id
```

`DESC` applies to `price_per_night` only. `id` still sorts low to high.

## LIMIT

`LIMIT n` keeps the first `n` rows, after sorting. It comes last in the query.

## Worked example

The three most expensive listings, with the weekly price:

```sql
SELECT title, price_per_night, price_per_night * 7 AS week_price
FROM listings
ORDER BY price_per_night DESC, id
LIMIT 3;
```

```text
┌─────────────────────┬─────────────────┬───────────────┐
│        title        │ price_per_night │  week_price   │
│       varchar       │  decimal(10,2)  │ decimal(18,2) │
├─────────────────────┼─────────────────┼───────────────┤
│ Han River Penthouse │          210.00 │       1470.00 │
│ My Khe Villa        │          145.00 │       1015.00 │
│ Garden Villa Hue    │           95.00 │        665.00 │
└─────────────────────┴─────────────────┴───────────────┘
```

- `SELECT` picks two columns and computes `week_price`.
- `ORDER BY` puts the highest price on top. `id` settles equal prices.
- `LIMIT 3` keeps the first three rows of that order.

## Common mistakes

- **Double quotes around text.** Text needs single quotes: `'Hanoi'`. Double quotes mean a column or table name.
- **`LIMIT` without `ORDER BY`.** You get some rows, not the top rows.
- **A missing comma.** `SELECT title price_per_night` does not fail. It returns the titles in a column named `price_per_night`.

Press `n` to move on.
