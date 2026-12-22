# The homestay data and your two tabs

You build the database in the next item, **Build the database**. The queries on this page work after that.

## The five tables

![Five tables with their columns. bookings.user_id points to users.id, bookings.listing_id to listings.id, listings.city_id to cities.id, and payments.booking_id to bookings.id.](../../images/stage0/homestay_data/01_five_tables.png)

Each query below shows three rows of one table. `*` means every column. `LIMIT 3` means at most three rows; Stage 1 teaches it. `NULL` means there is no value; Stage 2 teaches it.

`cities`: one row is one city.

```sql
SELECT * FROM cities LIMIT 3;
```

```text
┌───────┬──────────────────┬─────────┐
│  id   │       name       │ region  │
│ int32 │     varchar      │ varchar │
├───────┼──────────────────┼─────────┤
│     1 │ Hanoi            │ North   │
│     2 │ Ho Chi Minh City │ South   │
│     3 │ Da Nang          │ Central │
└───────┴──────────────────┴─────────┘
```

`users`: one row is one person, a guest or a host.

```sql
SELECT * FROM users LIMIT 3;
```

```text
┌───────┬────────────┬────────────────────────┬─────────────┬───────────┬──────────────┬─────────────┐
│  id   │    name    │         email          │    phone    │ home_city │ signed_up_on │ referred_by │
│ int32 │  varchar   │        varchar         │   varchar   │  varchar  │     date     │    int32    │
├───────┼────────────┼────────────────────────┼─────────────┼───────────┼──────────────┼─────────────┤
│     1 │ Alice Tran │ alice.tran@example.com │ +84-90-1037 │ Singapore │ 2019-10-02   │        NULL │
│     2 │ Ben Carter │ ben.carter@example.com │ +84-90-1074 │ NULL      │ 2019-10-03   │        NULL │
│     3 │ Chi Nguyen │ NULL                   │ NULL        │ Seoul     │ 2019-10-05   │        NULL │
└───────┴────────────┴────────────────────────┴─────────────┴───────────┴──────────────┴─────────────┘
```

`listings`: one row is one place to stay. Prices are in US dollars.

```sql
SELECT * FROM listings LIMIT 3;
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

`bookings`: one row is one booking.

```sql
SELECT * FROM bookings LIMIT 3;
```

```text
┌───────┬─────────┬────────────┬─────────────────────┬────────────┬────────────┬────────┬───────────┬────────┐
│  id   │ user_id │ listing_id │     created_at      │  check_in  │ check_out  │ guests │  status   │ rating │
│ int32 │  int32  │   int32    │      timestamp      │    date    │    date    │ int32  │  varchar  │ int32  │
├───────┼─────────┼────────────┼─────────────────────┼────────────┼────────────┼────────┼───────────┼────────┤
│     1 │      25 │         11 │ 2019-12-01 09:07:00 │ 2019-12-04 │ 2019-12-05 │      2 │ completed │   NULL │
│     2 │      29 │         11 │ 2019-12-03 11:46:00 │ 2019-12-06 │ 2019-12-11 │      1 │ completed │   NULL │
│     3 │      11 │         18 │ 2019-12-03 14:37:00 │ 2019-12-12 │ 2019-12-17 │      1 │ completed │      2 │
└───────┴─────────┴────────────┴─────────────────────┴────────────┴────────────┴────────┴───────────┴────────┘
```

`payments`: one row is one payment try. A try can fail, so one booking can have more than one row. Booking 1 has two here.

```sql
SELECT * FROM payments LIMIT 3;
```

```text
┌───────┬────────────┬───────────────┬─────────┬─────────┬─────────────────────┐
│  id   │ booking_id │    amount     │ method  │ status  │     created_at      │
│ int32 │   int32    │ decimal(10,2) │ varchar │ varchar │      timestamp      │
├───────┼────────────┼───────────────┼─────────┼─────────┼─────────────────────┤
│     1 │          1 │         26.00 │ card    │ failed  │ 2019-12-01 10:07:00 │
│     2 │          1 │         26.00 │ card    │ paid    │ 2019-12-01 11:07:00 │
│     3 │          2 │         39.00 │ card    │ paid    │ 2019-12-03 12:46:00 │
└───────┴────────────┴───────────────┴─────────┴─────────┴─────────────────────┘
```

## Keys

The `id` column names exactly one row of its table. It is the table's **primary key**.

`bookings.user_id` holds a `users.id`. Read `bookings.user_id` as "the column `user_id` of the table `bookings`". A column that holds the `id` of a row in another table is a **foreign key**.

Here is one booking:

```sql
SELECT * FROM bookings WHERE id = 44;
```

```text
┌───────┬─────────┬────────────┬─────────────────────┬────────────┬────────────┬────────┬───────────┬────────┐
│  id   │ user_id │ listing_id │     created_at      │  check_in  │ check_out  │ guests │  status   │ rating │
│ int32 │  int32  │   int32    │      timestamp      │    date    │    date    │ int32  │  varchar  │ int32  │
├───────┼─────────┼────────────┼─────────────────────┼────────────┼────────────┼────────┼───────────┼────────┤
│    44 │       5 │          2 │ 2020-01-04 15:15:00 │ 2020-01-17 │ 2020-01-21 │      1 │ completed │   NULL │
└───────┴─────────┴────────────┴─────────────────────┴────────────┴────────────┴────────┴───────────┴────────┘
```

`WHERE id = 44` keeps only the row whose `id` is 44. Its `user_id` is 5, which is the user Emma Wilson. Its `listing_id` is 2, which is the listing Lakeside Room. She booked it on 2020-01-04.

Hosts are users too. `listings.host_id` also holds a `users.id`.

## Two tabs

Keep two terminal tabs open. Tab 1 runs `sql-learn`. Tab 2 runs your queries. In tab 2, type:

```bash
cd ~/learn_sql
source .venv/bin/activate
duckdb --version
```

The **virtual environment** in `.venv` holds the course's own `duckdb`. The version must start with `v2.0.1`:

```text
v2.0.1 (Cyanoptera) 8d78114e90
```

If `cd` or `source` is new to you, go back to [learn_terminal](https://github.com/marks-mentorships/learn_terminal).

Once the database exists, open it like this:

```bash
duckdb -readonly homestay.duckdb
```

`-readonly` means no query can change the data. A query that tries to delete rows fails:

```text
Invalid Input Error: Cannot execute statement of type "DELETE" on database "homestay" which is attached in read-only mode!
```

## In the DuckDB shell

The command above opens the **DuckDB shell**. Its prompt is `homestay D`. Type a query after it and press Enter.

- End each query with `;`.
- `.tables` draws every table with its columns. The layout depends on how wide your window is.
- `.quit` leaves the shell. It needs no `;`.

If you press Enter and get a new line with no `homestay D` in front, the shell is waiting for the rest of the query. You forgot the `;`. Type `;` and press Enter.

## Run a file

In each exercise you write your query in a `.sql` file. In a `.sql` file, a line that starts with `--` is a **comment**. DuckDB skips it.

The `-f` option runs a file and prints the result. Run this from your normal terminal prompt, not inside the DuckDB shell:

```bash
duckdb -readonly homestay.duckdb -f exercises/stage0/first_query.sql
```

Until you write a query in that file, it holds only comments, so the command prints nothing.

## Common mistakes

- **Running `duckdb` before you activate `.venv`.** You may get another version, or `command not found`.
- **Leaving out the database file.** `duckdb` alone opens an empty database in memory. Its prompt is `memory D`, and every table is missing.
- **Building from the wrong folder.** The build command fails with `Failed to open file "data/load.sql"`. It still leaves an empty `homestay.duckdb` in that folder. Delete that file, `cd ~/learn_sql` and build again.
- **Forgetting the `;` in the shell.** The shell waits instead of running your query.

Press `n` to move on.
