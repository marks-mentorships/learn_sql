# Glossary

Words used in this course. The words every course shares (stage, item, lesson, exercise) are in the [engine glossary](https://github.com/marks-mentorships/learn_engine/blob/main/GLOSSARY.md).

## Data

**Database**: A place that keeps data in tables and answers queries about it. In this course it is one file, `homestay.duckdb`.

**DuckDB**: The database this course uses. It runs inside one program on your computer, with no server and no account.

**Table**: A named grid of data, such as `bookings`. Every row has the same columns.

**Row**: One record in a table. In `cities`, one row is one city.

**Column**: One named kind of fact in a table, such as `price_per_night`. Every value in it has the same type.

**Type**: The kind of value a column holds: INTEGER, DECIMAL, VARCHAR (text), BOOLEAN, DATE or TIMESTAMP.

**Primary key**: The column whose value names exactly one row. In this course it is always `id`.

**Foreign key**: A column that holds the `id` of a row in another table. `bookings.user_id` holds a `users.id`.

**Grain**: What one row stands for. The grain of `payments` is one payment try, not one booking.

## Queries

**SQL**: The language for asking a database questions. You describe the rows you want, and the database works out how to get them.

**Query**: One SQL statement that returns rows. It starts with `SELECT` or `WITH`.

**Clause**: One part of a query, such as `WHERE` or `ORDER BY`.

**Alias**: A name you give to a column or a table inside one query, with `AS`.

**Tie-breaker**: An extra sort column that decides the order of rows that are otherwise equal. Without one, the order of equal rows can change.

**Filter**: A condition that keeps some rows and drops the others. `WHERE` filters rows, and `HAVING` filters groups.

**Wildcard**: A character that stands for other characters in a `LIKE` pattern. `%` stands for any number of characters, `_` for exactly one.

**NULL**: The mark for a missing or unknown value. A comparison with NULL is neither true nor false, so test for it with `IS NULL`.

**CASE**: An expression that turns conditions into values. It returns the value of the first condition that is true.

**COALESCE**: A function that returns its first argument that is not NULL. Use it to give a missing value a fallback.

**Aggregate function**: A function that turns many rows into one value, such as `COUNT`, `SUM` or `AVG`.

**Group**: All rows that share the same value in the `GROUP BY` columns. The query returns one row per group.

## Combining tables

**Join**: Putting rows of two tables side by side when a condition is true, usually a foreign key that equals an `id`.

**Inner join**: A join that keeps only the rows with a match in both tables. `JOIN` alone means `INNER JOIN`.

**Left join**: A join that keeps every row of the first table. Where there is no match, the columns of the second table are NULL.

**Anti-join**: A query that keeps the rows without a match, for example listings that nobody booked.

**Fan-out**: A join that repeats rows because one row matches several rows in the other table. Sums over the repeated rows are too high.

**Cross product**: Every row of one table next to every row of the other. It is usually the sign of a missing join condition.

**Subquery**: A query in brackets inside another query.

**CTE**: A named step at the start of a query, written `WITH name AS (...)`. The letters stand for common table expression.

## Time

**DATE**: A day without a time, such as `2020-01-31`.

**TIMESTAMP**: A day with a time, such as `2020-01-31 15:15:00`.

**Half-open range**: A range that includes its start and leaves out its end: `>= '2020-01-01' AND < '2020-02-01'`. It cannot lose the last day of the month.

**Date spine**: A list of every day in a period. Left join your data to it to show the days on which nothing happened.

## Windows

**Window function**: A function that looks at other rows but keeps every row. It is written with `OVER (...)`.

**Partition**: The group of rows a window function looks at, set with `PARTITION BY`.

**Running total**: The sum of all rows up to the current one, in a given order.

**LAG**: A window function that returns a value from an earlier row, by default the row before.

## Plans

**Query plan**: The steps the database takes to answer a query. `EXPLAIN` prints it. `EXPLAIN ANALYZE` runs the query and adds real row counts and times.

**Scan**: The step of a plan that reads a table.

**Hash join**: A join step that puts one table into a lookup table in memory and then looks up every row of the other.
