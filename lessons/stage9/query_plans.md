# Reading a query plan

Linh says: "This report is slow. Why?" You cannot answer by looking at the SQL alone. You need to see what the database does with it. This page shows how.

## What a plan is

A **query plan** is the list of steps the database chose to answer your query. SQL says which rows you want. The plan says how the database gets them.

You ask for the plan by writing a word in front of the query:

- `EXPLAIN SELECT ...` shows the plan with **estimates**. It does not run the query.
- `EXPLAIN ANALYZE SELECT ...` runs the query and shows the **real row counts**.

Type either one in the DuckDB shell in your second tab, with the query and a `;`.

## Read from the bottom up

A plan is a tree of boxes. The data starts in the bottom boxes, which read the tables. It flows up, step by step, to the top box. So read it from the bottom.

![A plan read from the bottom up: a scan of bookings sends 183 rows and a scan of listings sends 22 rows into a Hash Join, which returns 183 rows](../../images/stage9/query_plans/01_plan_bottom_up.png)

## Worked example

```sql
EXPLAIN SELECT b.id, l.title
FROM bookings AS b
JOIN listings AS l ON l.id = b.listing_id
WHERE b.status = 'completed';
```

```text
╭─ Hash Join ───────────────────╮
│ Join Type: INNER              │
│ Conditions: listing_id = id   │
│ ~80 rows                      │
╰───────────────┬───────────────╯
                ├──────────────────────────────────╮
╭─ Seq Scan ────┴───────────────╮  ╭─ Seq Scan ────┴───────────────╮
│ Table: homestay.main.bookings │  │ Table: homestay.main.listings │
│ Type: Sequential Scan         │  │ Type: Sequential Scan         │
│ Projections: listing_id, id   │  │ Projections: id, title        │
│ Filters: status = 'completed' │  │ Filters: id <= 22             │
│ ~80 rows                      │  │ ~24 rows                      │
╰───────────────────────────────╯  ╰───────────────────────────────╯
```

The two bottom boxes read `bookings` and `listings`. Their rows meet in the Hash Join above them, on `listing_id = id`.

`Filters: id <= 22` on listings is DuckDB's own idea. No booking has a `listing_id` above 22, so listings above 22 cannot match.

A `~` marks an estimate. `~80 rows` is a guess. Now run the same query with `EXPLAIN ANALYZE`:

```text
╭─ Summary ───────────╮
│ Total Time: 0.0042s │
│ Data Read: 524.2 kB │
╰─────────────────────╯
╭─ Hash Join ─────────────────────╮
│ Join Type: INNER                │
│ Conditions: listing_id = id     │
│ 183 rows                    0µs │
╰────────────────┰┰───────────────╯
                 ┃┠──────────────────────────────────╮
╭─ Table Scan ───┚┖───────────────╮  ╭─ Table Scan ──┴───────────────╮
│ Table: homestay.main.bookings   │  │ Table: homestay.main.listings │
│ Type: Sequential Scan           │  │ Type: Sequential Scan         │
│ Projections: listing_id, id     │  │ Projections: id, title        │
│ Filters: status = 'completed'   │  │ Filters: id <= 22             │
│ Dynamic Filters:                │  │ Row Groups Scanned: 1 / 1     │
│ optional: listing_id IN PRF(id) │  │ 22 rows                   0µs │
│ Row Groups Scanned: 1 / 1       │  ╰───────────────────────────────╯
│ 183 rows                    0µs │
╰─────────────────────────────────╯
```

The real counts are 183 rows from `bookings` and 22 from `listings` into the join, and 183 rows out. The estimate said 80.

`EXPLAIN ANALYZE` prints a few extra things:

- **Summary** is the box at the very top. It is not a step. It reports the whole run. The top step of the plan is the box just below it.
- **The number on the right**, such as `0µs`, is the time spent in that step.
- **Row Groups Scanned** says how many blocks of the table were read. DuckDB stores a table in blocks of rows called row groups. `bookings` is small, so it has one.
- **Dynamic Filters** are filters DuckDB adds while the query runs. You can ignore them for now.

Your times, the `Data Read` number and the lines that draw the tree can look a little different.

## The steps to know

| Step | What it does |
|---|---|
| `Seq Scan` or `Table Scan` | Reads a table. `EXPLAIN` says `Seq Scan`, `EXPLAIN ANALYZE` says `Table Scan`. |
| `Hash Join` | Joins two inputs. It puts one into a lookup table in memory and looks up each row of the other. |
| `Hash Group By` | Makes the groups of a `GROUP BY`. |
| `Top N` | Keeps the first N rows of a sort, from `ORDER BY` with `LIMIT`. |
| `Cross Product` | Puts every row of one input next to every row of the other. |

You will also see `Projection` boxes. They pick or compute columns.

Other databases draw their plans in a different layout and use other step names.

For example, this query has `ORDER BY` with `LIMIT`:

```sql
EXPLAIN ANALYZE
SELECT status, COUNT(*) AS n
FROM bookings
GROUP BY status
ORDER BY n DESC
LIMIT 2;
```

The top step of its plan is this (the steps below it are left out):

```text
╭─ Top N ─────────────────────────────────╮
│ Top: 2                                  │
│ Order By: n DESC                        │
│ 2 rows                              0µs │
╰────────────────────┬────────────────────╯
```

## Inside a scan

- **Projections** are the columns the scan passes up to the next step. A column used only in a filter is read too, but it may not be listed here.
- **Filters** are the conditions tested while the table is read.

Fewer columns and earlier filters mean less work. In a warehouse that charges by the amount of data read, they also mean a smaller bill. That is one reason to name your columns and not write `SELECT *`.

## Problem 1: Cross Product

If you list tables with a comma, `FROM a, b`, you give no join condition in `FROM`. You then have to write it in `WHERE`. If you forget, every row meets every row.

```sql
EXPLAIN ANALYZE SELECT l.title, c.name
FROM listings AS l, cities AS c;
```

```text
╭─ Summary ───────────╮
│ Total Time: 0.0027s │
╰─────────────────────╯
╭─ Cross Product ───────────────╮
│ 192 rows                  0µs │
╰───────────────┬───────────────╯
                ├─────────────────────────────────╮
╭─ Table Scan ──┴───────────────╮  ╭─ Table Scan ─┴──────────────╮
│ Table: homestay.main.listings │  │ Table: homestay.main.cities │
│ Type: Sequential Scan         │  │ Type: Sequential Scan       │
│ Projections: title            │  │ Projections: name           │
│ Row Groups Scanned: 1 / 1     │  │ Row Groups Scanned: 1 / 1   │
│ 24 rows                   0µs │  │ 8 rows                  0µs │
╰───────────────────────────────╯  ╰─────────────────────────────╯
```

24 listings times 8 cities is 192 rows. A Cross Product almost always means a forgotten join condition. Write joins with `JOIN ... ON`, so each condition sits next to its table.

## Problem 2: a filter the scan cannot skip with

For each block of rows, the database keeps the smallest and largest value of a column. A plain range on `created_at` lets it skip a whole block that cannot match. A test on text made from the date does not.

Here are two filters for March 2020. Both return the same 35 bookings.

```sql
EXPLAIN SELECT id FROM bookings
WHERE strftime(created_at, '%Y-%m') = '2020-03';

EXPLAIN SELECT id FROM bookings
WHERE created_at >= '2020-03-01' AND created_at < '2020-04-01';
```

The `Filters` of the two plans, without the box borders. The second is wrapped to fit the page:

```text
strftime(created_at, '%Y-%m') = '2020-03'

(created_at >= '2020-03-01 00:00:00'::TIMESTAMP)
AND (created_at < '2020-04-01 00:00:00'::TIMESTAMP)
```

The first must turn every `created_at` into text before it can test it. The second compares the stored value directly, so it can use the smallest and largest values.

`bookings` has only one block, so there is nothing to skip here. On a table with many blocks, the difference is large.

## DuckDB helps you

DuckDB rewrites `CAST(created_at AS DATE) = ...` and `date_trunc('month', created_at) = ...` into ranges by itself. You can see it in the `Filters` line. It does not do this for `strftime`. Not every database rewrites filters like this, so write the range yourself.

## Size matters

Our biggest table has 321 rows. Any query on it finishes almost at once. Times also change from run to run. So compare the **steps** and the **row counts**, not the times.

## Common mistakes

- Judging a query by its time on a tiny table.
- Reading the estimates (`~80 rows`) as facts. Use `EXPLAIN ANALYZE` for real counts.
- Leaving `EXPLAIN` in front of your answer in an exercise file. The check then sees a plan, not your rows. Remove it before you press `v`. The `EXPLAIN ANALYZE` that `read_plan.sql` ships with can stay, because your answer is the last statement.

Press `n` to move on.
