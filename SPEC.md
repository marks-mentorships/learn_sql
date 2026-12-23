# Learn SQL: course design

The design record for `sql-learn`. Builders write the lessons, exercises, hints and quizzes from this file. `CLAUDE.md` says how to write them. `curriculum.yaml` is the course order that the engine reads.

Every query, scaffold, result and row count here was run on DuckDB 2.0.1 with the data in `data/`. If you change the data or a query, run it again and update this file.

## The course

- **For:** complete beginners who finished the terminal course and want a data analyst, analytics engineer or data engineer job.
- **After it:** the learner can answer a business question with a correct query, and can say why the number is right. The dbt, Snowflake and AI agents courses assume this much SQL.
- **Story:** the learner is the first analyst at a small homestay booking company, the one in the analytics-stack comic. Linh, the founder, asks questions. Hoa (marketing) counts paid money, Bao (sales) counts paid and pending money. Booking 44 (user 5, listing 2, 2020-01-04) is the comic's booking.
- **Teaching idea:** SQL mistakes rarely raise an error. They return a wrong number. So most exercises have a common wrong query that runs, and the data makes its result differ from the right one.

| Stage | Lessons | Exercises |
| --- | --- | --- |
| 0 Setup | 2 | 2 |
| 1 SELECT, WHERE and ORDER BY | 2 | 4 |
| 2 NULL and CASE | 2 | 3 |
| 3 Aggregates and GROUP BY | 2 | 4 |
| 4 Joins | 2 | 4 |
| 5 Subqueries and CTEs | 2 | 3 |
| 6 Joins that fan out | 1 | 3 |
| 7 Dates and time | 2 | 4 |
| 8 Window functions | 3 | 5 |
| 9 Query plans and a final report | 2 | 4 |
| **Total (56 items)** | **20** | **36** |

Left out on purpose: `INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`, indexes, set operators (`UNION`), JSON and recursive CTEs. The last lesson names them.

## Pinned versions

| Package | Version | Why |
| --- | --- | --- |
| `duckdb` | `==2.0.1` | The Python package. The verifier runs the SQL with it. |
| `duckdb-cli` | `==2.0.1` | The official DuckDB shell as a Python package. It puts the `duckdb` command in `.venv/bin`. |
| Python | `>=3.11` | The lowest version `duckdb` 2.0.1 supports. |

Both were current on PyPI on 2026-12-22. They were installed and run on macOS (arm64, Python 3.11) and in Linux containers (arm64 and x86_64, Python 3.13). WSL itself was not tried.

Pin both exactly, and move them together. The plan checks and the error texts in the lessons depend on the version. DuckDB 2 differs from 1.x, so do not copy behaviour from memory or from old blog posts.

`pyproject.toml` needs: the shared engine (`learn_engine`, pinned to a tag), `duckdb==2.0.1`, `duckdb-cli==2.0.1`, and a script entry `sql-learn`. Package name: `sql-learn`.

## What the learner needs

`requires:` in `curriculum.yaml` holds this for the engine's `doctor` command: Python 3.11 or newer, and `uv`. No Docker, no ports, no account, no other command line tool. After installation the course works offline.

## Files

| Path | What it holds |
| --- | --- |
| `data/make_data.py` | Generates the CSV files. Learners never run it. |
| `data/*.csv` | The five tables, committed. |
| `data/load.sql` | Creates the five tables from the CSV files, with explicit types. The learner and the verifier both use it. |
| `homestay.duckdb` | The learner's database, built in Stage 0. Ignored by git. |
| `lessons/stageN/<id>.md`, `.html` | Lesson pages. |
| `exercises/stageN/<id>.sql` | The file the learner edits. |
| `originals/stageN/<id>.sql` | An identical copy, for `x` (reset). |
| `solutions/stageN/<id>.sql` | The reference solution. The verifier runs it to get the expected result. |
| `hints/stageN/<id>.md` | Three hints. |
| `quiz/stageN.yaml` | The stage quiz, attached to the stage's last item. |
| `verifier/sql.py` | The course's only verifier. |

The solutions are in the repo, so a learner can open them. That is accepted: learn_git_github ships its solutions too (`tests/solutions/`), and a stored result file would go stale when the data changes.

## The data

`python data/make_data.py` always writes the same files. It uses one seed (44) and only `random.Random(seed).random()`, whose sequence does not change between Python versions. Python 3.11, 3.13 and 3.14 gave identical files.

| Table | Rows | One row is | Columns |
| --- | --- | --- | --- |
| `cities` | 8 | a city | `id` INTEGER, `name` VARCHAR, `region` VARCHAR (North, Central, South) |
| `users` | 40 | a person, guest or host | `id` INTEGER, `name` VARCHAR, `email` VARCHAR, `phone` VARCHAR, `home_city` VARCHAR, `signed_up_on` DATE, `referred_by` INTEGER (a `users.id`) |
| `listings` | 24 | a place to stay | `id` INTEGER, `host_id` INTEGER (a `users.id`), `city_id` INTEGER, `title` VARCHAR, `price_per_night` DECIMAL(10,2), `max_guests` INTEGER, `is_active` BOOLEAN |
| `bookings` | 240 | a booking | `id` INTEGER, `user_id` INTEGER, `listing_id` INTEGER, `created_at` TIMESTAMP, `check_in` DATE, `check_out` DATE, `guests` INTEGER, `status` VARCHAR (completed, confirmed, cancelled), `rating` INTEGER (1 to 5) |
| `payments` | 321 | a payment try | `id` INTEGER, `booking_id` INTEGER, `amount` DECIMAL(10,2), `method` VARCHAR (card, bank_transfer, e_wallet), `status` VARCHAR (paid, pending, failed, refunded), `created_at` TIMESTAMP |

Bookings run from 2019-12-01 to 2020-05-28. "Today" in the data is 2020-06-01. Exercises never use the real current date. Prices are in US dollars. The tables declare no keys, as in most warehouses.

What is planted, and the exercise that needs it:

| In the data | Catches |
| --- | --- |
| 8 users have no `home_city` | `<> 'Hanoi'` loses them (`not_hanoi`) |
| 6 users have no email, 23 no phone, 5 neither | missing fallback (`contact_list`) |
| 57 of 183 completed bookings have no rating | NULL falling into `ELSE` (`rating_labels`) |
| 23 users have no `referred_by` | `NOT IN` with NULL returns nothing (`never_referred`) |
| 2 cities have no listings; listings 21, 23 and 24 have no bookings | lost zeros (`bookings_per_city`, `empty_listings`, `city_report`) |
| 106 bookings have two payment rows; 25 have none | fan-out (`fix_fan_out`, `city_report`) |
| Two listings at 75.00 in one city, two at 38.00 in another | missing tie-breaker (`top_listings`, `top_two_per_city`) |
| Titles with Lake and lake | case-sensitive `LIKE` (`search_titles`) |
| Bookings 84 and 85 were made on the afternoon of January 31 | `BETWEEN` on a timestamp (`january_bookings`) |
| Booking 86 was made on February 1 | a range that runs a day too long (`january_bookings`) |
| Bookings 196 and 197 were made on April 30 | the same trap in `range_filter` |
| January has 24 days with bookings and 7 without | missing days (`quiet_days`) |
| The data starts in December 2019 | grouping by month number (`bookings_by_month`) |
| Bookings 239 and 240: same user, same second | the latest-row tie (`latest_booking`) |

## How a learner runs SQL

Tab 1 runs `sql-learn`. Tab 2 is for SQL:

```bash
cd ~/learn_sql
source .venv/bin/activate
duckdb -readonly homestay.duckdb                                       # a shell; .quit leaves
duckdb -readonly homestay.duckdb -f exercises/stage1/pick_columns.sql  # run a file
```

Lessons always use `-readonly`, except for the one build command in Stage 0.

- Activating `.venv` matters. A `duckdb` from Homebrew may be first on PATH otherwise, in another version.
- `duckdb -readonly wrong-name.duckdb` stops with `database does not exist`, which is a clear message. `duckdb wrong-name.duckdb` silently creates an empty database.

## Verifier design

One class, `SqlVerifier`, key `sql`. It works like this:

1. It builds a fresh in-memory database from `data/load.sql` for each check. It does not read the learner's `homestay.duckdb`, so an open DuckDB shell cannot block it and a changed file cannot give a wrong verdict. Only `build_database` looks at the learner's file.
2. It runs every statement in the learner's file and takes the result of the last one. Practice queries above the answer are fine.
3. It goes through the rules in `sql_checks.rules` in order and stops at the first failure.

| Rule type | Keys | Passes when |
| --- | --- | --- |
| `query_result` | `expected`, `ordered` (default false) | the result equals that of the `expected` solution file |
| `sql_matches` | `pattern`, `message` | the regular expression matches the learner's SQL, lower-cased, without comments and with text literals emptied |
| `plan_matches` | `pattern`, `message` | the expression matches the text of `EXPLAIN (FORMAT json)` |
| `plan_lacks` | `pattern`, `message` | the expression does not match that text |
| `database_ready` | `tables` (name: row count) | `homestay.duckdb` exists, opens read-only and has these row counts |

How `query_result` compares:

- Column names must be equal and in the same order. Upper and lower case do not matter.
- Rows are compared with their number of repeats, so a duplicated row fails. Order counts only with `ordered: true`, and then the task gives an order without ties.
- Numbers are compared by value to 4 decimals: DECIMAL `2.50` equals DOUBLE `2.5`. A value that was not rounded as asked fails.
- A TIMESTAMP at midnight equals its DATE, because `date_trunc` returns a TIMESTAMP in DuckDB 2.0.1 even for a DATE.
- NULL equals NULL only.
- When values differ, the message shows one of the learner's rows and names every column whose values differ. It never shows the expected value.

Other cases:

- A file with only comments: "No query in the file yet."
- An SQL error: a failed check with DuckDB's own message, without the `LINE 1:` picture. The learner sees the picture when running the file in tab 2.
- A query that runs longer than 10 seconds is stopped, with a hint about a missing join condition.
- `syntax_ok` stays true and there is always at least one test, so the engine never prints "No tests were collected".

Use `sql_matches` only when the task names the tool to use (`guest_average` and `city_report`). In all other cases any query with the right result passes.

The code below passes every check listed in this file, on the base classes of `learn_engine` v0.1.2. `tests/test_sql_exercises.py` runs them.

`verifier/sql.py`:

```python
"""SqlVerifier: runs the learner's .sql file on a fresh copy of the homestay data.

Rules live in curriculum.yaml under `sql_checks.rules`. Each rule becomes one PASS or
FAIL line. See SPEC.md, "Verifier design", for every rule type.
"""

import os
import re
import threading
from collections import Counter
from datetime import date, datetime, time
from decimal import Decimal
from pathlib import Path

import duckdb
from learn_engine import BaseVerifier, TestResult, VerifyResult, find_item_spec

ROOT = Path(os.environ.get("COURSE_ROOT", Path(__file__).parent.parent)).resolve()
TIMEOUT_SECONDS = 10

def fresh_database() -> duckdb.DuckDBPyConnection:
    """An in-memory database, so a DuckDB shell open in another tab cannot lock it."""
    con = duckdb.connect()
    root = str(ROOT).replace("'", "''")
    con.execute(f"SET file_search_path = '{root}'")  # load.sql uses data/... paths
    con.execute((ROOT / "data/load.sql").read_text())
    return con

def run_sql(con, sql: str) -> tuple[list[str], list[tuple]] | None:
    """Run every statement; return the last one's columns and rows. None: no statement."""
    statements = con.extract_statements(sql)
    if not statements:
        return None
    timer = threading.Timer(TIMEOUT_SECONDS, con.interrupt)
    timer.start()
    try:
        for statement in statements:
            con.execute(statement)
        return [column[0].lower() for column in con.description or []], con.fetchall()
    finally:
        timer.cancel()

def explain(con, sql: str) -> str:
    """The last statement's physical plan, as JSON text."""
    query = con.extract_statements(sql)[-1].query
    return con.execute(f"EXPLAIN (FORMAT json) {query}").fetchall()[0][1]

def bare_sql(sql: str) -> str:
    """The SQL in lower case, without comments and with string literals emptied."""
    token = r"'(?:[^']|'')*'|--[^\n]*|/\*.*?\*/"
    return re.sub(token, lambda m: "''" if m[0][0] == "'" else " ", sql, flags=re.S).lower()

def plain(value):
    """Make equal values compare equal: DECIMAL 2.50 = DOUBLE 2.5, midnight = its date."""
    if isinstance(value, bool) or value is None:
        return value
    if isinstance(value, (int, float, Decimal)):
        return round(float(value), 4) + 0.0
    if isinstance(value, datetime):
        return value.date().isoformat() if value.time() == time() else str(value)
    if isinstance(value, date):
        return value.isoformat()
    return value

def show(row: tuple) -> str:
    return "(" + ", ".join("NULL" if v is None else str(v) for v in row) + ")"

def compare(got, want, ordered: bool) -> str:
    """Empty string if the results match, otherwise the first difference in plain words."""
    (got_cols, got_rows), (want_cols, want_rows) = got, want
    if got_cols != want_cols:
        return f"Columns should be {', '.join(want_cols)}. Yours are {', '.join(got_cols) or '(none)'}."
    a, b = [tuple(map(plain, r)) for r in got_rows], [tuple(map(plain, r)) for r in want_rows]
    if len(a) != len(b):
        return f"Expected {len(b)} row(s), got {len(a)}."
    extra = Counter(a) - Counter(b)
    if extra:
        i = next(i for i, row in enumerate(a) if row in extra)
        message = f"{sum(extra.values())} row(s) have a wrong value, for example {show(got_rows[i])}."
        # A column with the right values in the wrong rows is not named: we cannot tell which one it is.
        wrong = [c for c, mine, right in zip(got_cols, zip(*a), zip(*b)) if Counter(mine) != Counter(right)]
        return f"{message} Check {', '.join(wrong)}." if wrong else message
    if ordered and a != b:
        i = next(i for i in range(len(a)) if a[i] != b[i])
        return f"Right rows, wrong order. Row {i + 1} should be {show(want_rows[i])}. Check ORDER BY."
    return ""

def check_query_result(rule, sql):
    con = fresh_database()
    want = run_sql(con, (ROOT / rule["expected"]).read_text())
    got = run_sql(con, sql)
    if got is None:
        return "No query in the file yet. Write it below the TODO line and save the file."
    return compare(got, want, rule.get("ordered", False))

def check_sql_matches(rule, sql):
    return "" if re.search(rule["pattern"], bare_sql(sql)) else rule["message"]

def check_plan_matches(rule, sql):
    return "" if re.search(rule["pattern"], explain(fresh_database(), sql)) else rule["message"]

def check_plan_lacks(rule, sql):
    return rule["message"] if re.search(rule["pattern"], explain(fresh_database(), sql)) else ""

def check_database_ready(rule, sql):
    path = ROOT / "homestay.duckdb"
    fix = "Run this from the course folder: duckdb homestay.duckdb -f data/load.sql"
    if not path.exists():
        return f"homestay.duckdb does not exist yet. {fix}"
    try:
        with duckdb.connect(str(path), read_only=True) as con:
            found = {t: con.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in rule["tables"]}
    except duckdb.IOException as error:
        if "lock" in str(error).lower():
            return "homestay.duckdb is open in another window. Type .quit there, then press v again."
        return f"homestay.duckdb cannot be read. Delete it, then: {fix}"
    except duckdb.CatalogException:
        return f"A table is missing. {fix}"
    wrong = [f"{t} has {found[t]} rows, not {n}" for t, n in rule["tables"].items() if found[t] != n]
    return f"{'; '.join(wrong)}. {fix}" if wrong else ""

RULES = {
    "database_ready": (check_database_ready, "homestay.duckdb has all five tables"),
    "query_result": (check_query_result, "your query returns the expected rows"),
    "sql_matches": (check_sql_matches, "your query uses the asked-for SQL"),
    "plan_matches": (check_plan_matches, "the plan has what the task asks for"),
    "plan_lacks": (check_plan_lacks, "the plan no longer has the problem"),
}

def first_line(error: Exception) -> str:
    """DuckDB's message without the 'LINE 1: ... ^' picture, which the CLI shows better."""
    return " ".join(str(error).split("\nLINE ")[0].split())

class SqlVerifier(BaseVerifier):
    def verify(self, exercise_path: str) -> VerifyResult:
        item = find_item_spec(ROOT, exercise_path)
        sql = Path(exercise_path).read_text()
        tests = []
        for rule in item["sql_checks"]["rules"]:
            check, name = RULES[rule["type"]]
            try:
                message = check(rule, sql)
            except duckdb.InterruptException:
                message = f"Stopped after {TIMEOUT_SECONDS} seconds. Is a join condition missing?"
            except duckdb.Error as error:
                message = first_line(error)
            tests.append(TestResult(name, not message, message))
            if message:
                break  # later rules only make sense once this one passes
        return VerifyResult(exercise_path=exercise_path, syntax_ok=True, tests=tests)
```

The engine's `reset` command must delete `homestay.duckdb`, copy `originals/` over `exercises/` and clear the progress.

## Checks before the course ships

For each exercise, a test must show that:

1. the untouched scaffold fails,
2. the solution passes,
3. each wrong query listed under "Also fails" fails. The SQL is given there.

Also check: `exercises/` equals `originals/`; every path in `curriculum.yaml` exists; three hints per exercise; the quiz rules in `CLAUDE.md`.

## How to read the items

Lesson outlines are lists of points, one section each. Diagrams: one per lesson is required; draw more only where the text needs them. Result tables come from the real shell; paste them unchanged. Scaffolds and solutions are complete files: copy them exactly.

## Stage 0 — Setup

### 1. `welcome`: Welcome to SQL

- **Type:** lesson
- **Goal:** Know what a database, a table, a row and a column are, and what SQL is for.

**Outline**

1. **What a database is.** An app writes every booking to a table. A **table** has named, typed **columns** and any number of **rows**.
2. **What SQL is.** You describe the rows you want; the database works out how to get them. Read `SELECT name, region FROM cities;` word by word.
3. **DuckDB.** A database that runs inside one program and keeps everything in one file. No server, no account, no password. The SQL you learn also works in Snowflake, BigQuery and Postgres; the lessons say so when something is DuckDB only.
4. **Your job in this course.** You are the first analyst at a small homestay booking company. Linh, the founder, asks questions. You answer with queries.

**Diagram:** The `cities` table drawn as a grid, first 3 rows, with one row, one column and one value each labelled. Highlight the row.

**Worked example**

```sql
SELECT name, region FROM cities;
```

```text
┌──────────────────┬─────────┐
│       name       │ region  │
│     varchar      │ varchar │
├──────────────────┼─────────┤
│ Hanoi            │ North   │
│ Ho Chi Minh City │ South   │
│ Da Nang          │ Central │
│ Hoi An           │ Central │
│ Hue              │ Central │
│ Da Lat           │ Central │
│ Hai Phong        │ North   │
│ Sa Pa            │ North   │
└──────────────────┴─────────┘
```

### 2. `homestay_data`: The homestay data and your two tabs

- **Type:** lesson
- **Goal:** Know the five tables, how they connect, and how to run a .sql file.

**Outline**

1. **The five tables.** One sentence and three real rows each: `cities`, `users`, `listings`, `bookings`, `payments`.
2. **Keys.** `id` names one row. `bookings.user_id` holds a `users.id`. A column that points at another table's `id` is a **foreign key**. Hosts are users too (`listings.host_id`).
3. **Two tabs.** Tab 1 runs `sql-learn`. Tab 2 runs your queries: `cd ~/learn_sql`, then `source .venv/bin/activate`, then `duckdb -readonly homestay.duckdb`. The virtual environment holds the right `duckdb`; `duckdb --version` must start with `v2.0.1`.
4. **In the DuckDB shell.** End each query with `;`. `.tables` draws every table with its columns. `.quit` leaves. If the prompt waits for more, you forgot the `;`.
5. **Run a file.** `duckdb -readonly homestay.duckdb -f exercises/stage0/first_query.sql` runs a file and prints the result. `-readonly` means no query can change the data.

**Diagram:** The five tables as boxes with their columns, and four arrows: bookings.user_id to users.id, bookings.listing_id to listings.id, listings.city_id to cities.id, payments.booking_id to bookings.id.

**Worked example**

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

The example row is booking 44: user 5 (Emma Wilson) booked listing 2 (Lakeside Room) on 2020-01-04. The same row appears in the analytics-stack comic.

**Common mistakes**

- Running `duckdb` before activating `.venv`: you may get another version, or `command not found`.
- Forgetting the file name: `duckdb` alone opens an empty in-memory database, and every table is missing.
- Forgetting the `;` in the shell.

### 3. `build_database`: Build the database

- **Type:** exercise
- **Goal:** Create `homestay.duckdb` from the course's CSV files with the DuckDB command line.
- **Lesson page:** `lessons/stage0/homestay_data.html`

**Task and scaffold** (`exercises/stage0/build_database.sql`, same text in `originals/stage0/build_database.sql`)

```sql
-- Exercise: Build the database
--
-- Everything you run by hand in this course reads this file.
--
-- Task:
--   You do not write SQL in this file. Do the steps in your second terminal
--   tab.
--   1. Go to the course folder and activate the environment:
--       cd ~/learn_sql
--       source .venv/bin/activate
--   2. Check the version. It must start with v2.0.1:
--       duckdb --version
--   3. Build the database. It prints nothing when it works:
--       duckdb homestay.duckdb -f data/load.sql
--   4. Look at the result:
--       duckdb -readonly homestay.duckdb -c ".tables"
--
-- Check it: press v in sql-learn.

-- Nothing to write here. Press v in sql-learn when homestay.duckdb exists.
```

**Solution:** the commands in the task. There is no solution file.

**Verifier**

- `database_ready`: `homestay.duckdb` exists, opens read-only and has the row counts cities 8, users 40, listings 24, bookings 240, payments 321.
- Untouched scaffold fails: `homestay.duckdb` does not exist in a fresh clone. (`x` restores this .sql file only. The `reset` command must delete `homestay.duckdb`.)

**Hints**

1. The file is built by one command in your second tab. Check that `pwd` ends in `learn_sql` and that your prompt shows the virtual environment.
2. The command is `duckdb`, then the database file to create, then `-f` and the SQL file to run. The SQL file is `data/load.sql`.
3. ```bash
   cd ~/learn_sql
   source .venv/bin/activate
   duckdb homestay.duckdb -f data/load.sql
   ```

### 4. `first_query`: Your first query

- **Type:** exercise
- **Goal:** Write a query in a file, run it, and check it.
- **Lesson page:** `lessons/stage0/welcome.html`

**Task and scaffold** (`exercises/stage0/first_query.sql`, same text in `originals/stage0/first_query.sql`)

```sql
-- Exercise: Your first query
--
-- This is the loop for every exercise: edit the file, run it, press v.
--
-- Task:
--   Return every city: columns id, name and region.
--
-- Tip:
--   Run it in your second tab with this command:
--       duckdb -readonly homestay.duckdb -f exercises/stage0/first_query.sql
--
-- Check it: press v in sql-learn. Expect 8 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage0/first_query.sql`)

```sql
SELECT id, name, region
FROM cities;
```

First rows (id, name, region): (1, Hanoi, North); (2, Ho Chi Minh City, South); (3, Da Nang, Central). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 8 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): only two of the three columns.

  ```sql
  SELECT id, name FROM cities;
  ```

**Hints**

1. A query names the columns after `SELECT` and the table after `FROM`. Write it on the lines below the TODO and save the file.
2. Separate the three column names with commas. Do not put a comma after the last one. End with `;`.
3. ```sql
   SELECT id, name, region
   FROM cities;
   ```

### Quiz topics: `quiz/stage0.yaml`

- What a row and a column are
- What a foreign key such as `bookings.user_id` holds
- Which table answers a given question
- What `-readonly` protects you from
- Why the shell waits when `;` is missing
- What `-f file.sql` does
- Why you activate `.venv` before running `duckdb`

## Stage 1 — SELECT, WHERE and ORDER BY

### 5. `select_from`: SELECT, ORDER BY and LIMIT

- **Type:** lesson
- **Goal:** Choose columns, compute new ones, name them, sort them and keep the first few.

**Outline**

1. **Pick columns.** `SELECT title, price_per_night FROM listings`. `SELECT *` returns every column: good for a first look, poor in saved queries.
2. **Compute a column.** `price_per_night * 7 AS week_price`. **AS** names the result (an **alias**). In DuckDB `/` always gives a decimal number (`7 / 2` is `3.5`) and `//` divides whole numbers; in Postgres `7 / 2` is `3`.
3. **Remove repeats.** `SELECT DISTINCT status FROM bookings`.
4. **Sort.** Without `ORDER BY` a table has no order you can rely on. `DESC` sorts high to low.
5. **Break ties.** Two flats cost 75.00. Add a second sort column (`ORDER BY price_per_night DESC, id`) so the result is the same every time.
6. **LIMIT** keeps the first rows after sorting.

**Diagram:** Four panels left to right: all listings, only two columns kept, rows sorted by price, first 5 kept. Highlight the two rows at 75.00 and the id that decides between them.

**Worked example**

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

**Common mistakes**

- Text needs single quotes: `'Hanoi'`. Double quotes mean a column name.
- `LIMIT` without `ORDER BY` returns some rows, not the top rows.

### 6. `pick_columns`: Pick and compute columns

- **Type:** exercise
- **Goal:** Select two columns and compute a third with an alias.
- **Lesson page:** `lessons/stage1/select_from.html`

**Task and scaffold** (`exercises/stage1/pick_columns.sql`, same text in `originals/stage1/pick_columns.sql`)

```sql
-- Exercise: Pick and compute columns
--
-- Linh wants to advertise weekly prices.
--
-- Task:
--   Return one row per listing with these columns:
--     - title
--     - price_per_night
--     - week_price: the price of 7 nights
--
-- Check it: press v in sql-learn. Expect 24 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage1/pick_columns.sql`)

```sql
SELECT title, price_per_night, price_per_night * 7 AS week_price
FROM listings;
```

First rows (title, price_per_night, week_price): (Old Quarter Loft, 42.00, 294.00); (Lakeside Room, 35.00, 245.00); (West Lake Family House, 88.00, 616.00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 24 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): the alias is missing.

  ```sql
  SELECT title, price_per_night, price_per_night * 7 FROM listings;
  ```

**Hints**

1. You need three things after `SELECT`, separated by commas. The third is a calculation, not a column of the table.
2. Multiply with `*`. Give the calculation its name with `AS`.
3. ```sql
   SELECT title, price_per_night, price_per_night * 7 AS week_price
   FROM listings;
   ```

### 7. `top_listings`: The five most expensive listings

- **Type:** exercise
- **Goal:** Sort, break ties and keep the first rows.
- **Lesson page:** `lessons/stage1/select_from.html`

**Task and scaffold** (`exercises/stage1/top_listings.sql`, same text in `originals/stage1/top_listings.sql`)

```sql
-- Exercise: The five most expensive listings
--
-- Two listings cost the same, and only one of them fits in the top five.
--
-- Task:
--   Return the five most expensive listings, most expensive first.
--   Columns: id, title, price_per_night.
--   If two listings cost the same, the lower id comes first.
--
-- Check it: press v in sql-learn. Expect 5 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage1/top_listings.sql`)

```sql
SELECT id, title, price_per_night
FROM listings
ORDER BY price_per_night DESC, id
LIMIT 5;
```

First rows (id, title, price_per_night): (23, Han River Penthouse, 210.00); (12, My Khe Villa, 145.00); (21, Garden Villa Hue, 95.00).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 5 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): sorted low to high.

  ```sql
  SELECT id, title, price_per_night FROM listings ORDER BY price_per_night, id LIMIT 5;
  ```

- Also fails (tested): DESC on the tie-breaker too.

  ```sql
  SELECT id, title, price_per_night FROM listings ORDER BY price_per_night DESC, id DESC LIMIT 5;
  ```

**Hints**

1. Sort first, then cut. The highest price must be on top.
2. `ORDER BY` takes several columns. The second one is used only when the first is equal. `DESC` applies to the one column it follows.
3. ```sql
   ORDER BY price_per_night DESC, id
   LIMIT 5;
   ```

### 8. `where_filters`: WHERE: keep the rows you need

- **Type:** lesson
- **Goal:** Filter rows with comparisons, AND, OR, IN, BETWEEN and LIKE.

**Outline**

1. **WHERE** tests each row and keeps those where the test is true. Comparisons: `=`, `<>`, `<`, `<=`, `>`, `>=`.
2. **AND before OR.** `a OR b AND c` means `a OR (b AND c)`. Use parentheses, or `IN (1, 2)` in place of two ORs.
3. **BETWEEN** includes both ends.
4. **LIKE** matches text: `%` is any run of characters, `_` is exactly one. `=` and `LIKE` care about upper and lower case. `ILIKE` ignores case (DuckDB, Postgres, Snowflake); `lower(title) LIKE '%lake%'` works everywhere.
5. **Aliases do not reach WHERE in standard SQL.** DuckDB allows it; many databases, such as Postgres, do not. Repeat the expression.

**Diagram:** Two number-line style sieves for `city_id = 1 OR city_id = 2 AND price < 50`: without parentheses the Hanoi listings skip the price test; with parentheses both cities go through it.

**Worked example**

```sql
SELECT id, title, price_per_night
FROM listings
WHERE city_id = 3 AND price_per_night BETWEEN 50 AND 60
ORDER BY id;
```

```text
┌───────┬────────────────────┬─────────────────┐
│  id   │       title        │ price_per_night │
│ int32 │      varchar       │  decimal(10,2)  │
├───────┼────────────────────┼─────────────────┤
│     9 │ Beach Bungalow     │           60.00 │
│    10 │ Dragon Bridge Flat │           52.00 │
└───────┴────────────────────┴─────────────────┘
```

**Common mistakes**

- `city_id = 1 OR 2` is not what it says in English. Write `city_id IN (1, 2)`.
- `LIKE 'lake'` without `%` matches only a title that is exactly `lake`.

### 9. `filter_listings`: Combine AND and OR

- **Type:** exercise
- **Goal:** Filter with several conditions and correct precedence.
- **Lesson page:** `lessons/stage1/where_filters.html`

**Task and scaffold** (`exercises/stage1/filter_listings.sql`, same text in `originals/stage1/filter_listings.sql`)

```sql
-- Exercise: Combine AND and OR
--
-- A guest asks for something cheap in Hanoi or Ho Chi Minh City.
--
-- Task:
--   Return the active listings that are in city 1 (Hanoi) or city 2 (Ho Chi
--   Minh City) and cost less than 50 per night.
--   Columns: id, title, city_id, price_per_night.
--
-- Check it: press v in sql-learn. Expect 5 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage1/filter_listings.sql`)

```sql
SELECT id, title, city_id, price_per_night
FROM listings
WHERE city_id IN (1, 2)
  AND price_per_night < 50
  AND is_active;
```

First rows (id, title, city_id, price_per_night): (1, Old Quarter Loft, 1, 42.00); (2, Lakeside Room, 1, 35.00); (5, District 1 Studio, 2, 48.00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 5 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): OR without parentheses.

  ```sql
  SELECT id, title, city_id, price_per_night FROM listings WHERE city_id = 1 OR city_id = 2 AND price_per_night < 50 AND is_active;
  ```

- Also fails (tested): inactive listings kept.

  ```sql
  SELECT id, title, city_id, price_per_night FROM listings WHERE city_id IN (1,2) AND price_per_night < 50;
  ```

**Hints**

1. There are three conditions: the city, the price and `is_active`. All three must be true for a row to stay.
2. `is_active` is already true or false, so `AND is_active` is enough. For the two cities use `IN (...)`, or put the `OR` in parentheses.
3. ```sql
   WHERE city_id IN (1, 2)
     AND price_per_night < 50
     AND is_active;
   ```

### 10. `search_titles`: Search text in any case

- **Type:** exercise
- **Goal:** Match text whatever its upper and lower case.
- **Lesson page:** `lessons/stage1/where_filters.html`

**Task and scaffold** (`exercises/stage1/search_titles.sql`, same text in `originals/stage1/search_titles.sql`)

```sql
-- Exercise: Search text in any case
--
-- Hosts type titles by hand: Lakeside, West Lake, lake, Lakehouse.
--
-- Task:
--   Return every listing whose title contains the letters lake, in any
--   mix of upper and lower case.
--   Columns: id, title.
--
-- Check it: press v in sql-learn. Expect 4 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage1/search_titles.sql`)

```sql
SELECT id, title
FROM listings
WHERE lower(title) LIKE '%lake%';
```

First rows (id, title): (2, Lakeside Room); (3, West Lake Family House); (16, Quiet lake Cabin). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 4 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): case-sensitive LIKE.

  ```sql
  SELECT id, title FROM listings WHERE title LIKE '%Lake%';
  ```

- Also fails (tested): no wildcard in front.

  ```sql
  SELECT id, title FROM listings WHERE title ILIKE 'lake%';
  ```

**Hints**

1. The word can be at the start, in the middle or at the end of the title, and it can start with L or l.
2. `%` stands for any characters, so put one on each side. To ignore case, compare the lower-case title: `lower(title)`.
3. ```sql
   WHERE lower(title) LIKE '%lake%';
   ```

   `WHERE title ILIKE '%lake%'` also works in DuckDB.

### Quiz topics: `quiz/stage1.yaml`

- `AND` binds tighter than `OR`
- What `BETWEEN` includes
- `%` and `_` in `LIKE`
- Why a tie-breaker matters with `LIMIT`
- Whether rows have an order without `ORDER BY`
- Single quotes for text, double quotes for names
- What `DISTINCT` removes
- `/` in DuckDB compared with Postgres

## Stage 2 — NULL and CASE

### 11. `null_logic`: NULL means unknown

- **Type:** lesson
- **Goal:** Predict what NULL does in comparisons, filters and text.

**Outline**

1. **NULL** marks a missing value. It is not zero and not an empty string.
2. **Three answers.** A comparison with NULL is not true and not false: it is **unknown** (`NULL`). `WHERE` keeps only true, so unknown rows vanish.
3. **The silent loss.** `home_city <> 'Hanoi'` drops the 8 users whose city is unknown.
4. **Test it with IS NULL** and `IS NOT NULL`, never `= NULL`. `IS DISTINCT FROM` treats NULL as a value.
5. **Fill it with COALESCE.** `COALESCE(a, b, 'x')` returns the first one that is not NULL. `'a' || NULL` is NULL.
6. **Sorting.** DuckDB puts NULLs last, going up or down. Postgres and Snowflake put them first in `DESC`. Write `NULLS LAST` when it matters.

**Diagram:** 40 users poured through `home_city <> 'Hanoi'` into three buckets: true 24 (kept), false 8 (dropped), unknown 8 (dropped). Highlight the unknown bucket.

**Worked example**

```sql
SELECT name, home_city, home_city <> 'Hanoi' AS not_hanoi
FROM users
WHERE id IN (2, 5, 6)
ORDER BY id;
```

```text
┌──────────────┬──────────────────┬───────────┐
│     name     │    home_city     │ not_hanoi │
│   varchar    │     varchar      │  boolean  │
├──────────────┼──────────────────┼───────────┤
│ Ben Carter   │ NULL             │ NULL      │
│ Emma Wilson  │ Hanoi            │ false     │
│ Farid Hassan │ Ho Chi Minh City │ true      │
└──────────────┴──────────────────┴───────────┘
```

**Common mistakes**

- `WHERE email = NULL` runs without an error and returns nothing.
- Filling a missing number with 0 before an average changes the average.

### 12. `not_hanoi`: Users outside Hanoi

- **Type:** exercise
- **Goal:** Keep the rows a `<>` filter silently drops.
- **Lesson page:** `lessons/stage2/null_logic.html`

**Task and scaffold** (`exercises/stage2/not_hanoi.sql`, same text in `originals/stage2/not_hanoi.sql`)

```sql
-- Exercise: Users outside Hanoi
--
-- Linh plans a visit-Hanoi campaign for everybody not known to live there.
--
-- Task:
--   Return every user who is not known to live in Hanoi. Users with no home
--   city count too.
--   Columns: id, name, home_city.
--
-- Check it: press v in sql-learn. Expect 32 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage2/not_hanoi.sql`)

```sql
SELECT id, name, home_city
FROM users
WHERE home_city <> 'Hanoi' OR home_city IS NULL;
```

First rows (id, name, home_city): (1, Alice Tran, Singapore); (2, Ben Carter, NULL); (3, Chi Nguyen, Seoul). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 32 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): NULL rows lost.

  ```sql
  SELECT id, name, home_city FROM users WHERE home_city <> 'Hanoi';
  ```

- Also fails (tested): = NULL.

  ```sql
  SELECT id, name, home_city FROM users WHERE home_city <> 'Hanoi' OR home_city = NULL;
  ```

**Hints**

1. Run `SELECT id, name, home_city FROM users WHERE home_city <> 'Hanoi';` and count the rows. 40 users, 8 in Hanoi. Who is missing?
2. A NULL home city makes the comparison unknown, so the row is dropped. Add a second condition that keeps those rows.
3. ```sql
   WHERE home_city <> 'Hanoi' OR home_city IS NULL;
   ```

### 13. `contact_list`: A contact for every user

- **Type:** exercise
- **Goal:** Fall back from one column to the next with COALESCE.
- **Lesson page:** `lessons/stage2/null_logic.html`

**Task and scaffold** (`exercises/stage2/contact_list.sql`, same text in `originals/stage2/contact_list.sql`)

```sql
-- Exercise: A contact for every user
--
-- Support needs one contact per user, and some users gave an email, some a
-- phone, some neither.
--
-- Task:
--   Return one row per user with these columns:
--     - name
--     - contact: the email if there is one, otherwise the phone, otherwise the
--       text no contact
--
-- Check it: press v in sql-learn. Expect 40 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage2/contact_list.sql`)

```sql
SELECT name, COALESCE(email, phone, 'no contact') AS contact
FROM users;
```

First rows (name, contact): (Alice Tran, alice.tran@example.com); (Ben Carter, ben.carter@example.com); (Chi Nguyen, no contact). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 40 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): phone before email.

  ```sql
  SELECT name, COALESCE(phone, email, 'no contact') AS contact FROM users;
  ```

- Also fails (tested): no final fallback.

  ```sql
  SELECT name, COALESCE(email, phone) AS contact FROM users;
  ```

**Hints**

1. You need the first value that is not NULL, trying the email first.
2. `COALESCE` takes any number of values and returns the first one that is not NULL. The last value can be a fixed text.
3. ```sql
   SELECT name, COALESCE(email, phone, 'no contact') AS contact
   FROM users;
   ```

### 14. `case_when`: CASE: turn values into labels

- **Type:** lesson
- **Goal:** Write CASE expressions whose branches are tested in the right order.

**Outline**

1. **CASE** returns a value for each row: `CASE WHEN test THEN value ... ELSE value END`.
2. **First match wins.** Tests run from top to bottom. Put the narrow test first.
3. **No ELSE means NULL.**
4. **NULL falls into ELSE.** `rating >= 4` is unknown for a missing rating, so the row moves on to `ELSE`. Test `rating IS NULL` first.
5. **The short form** `CASE status WHEN 'completed' THEN ...` compares with `=`, so `WHEN NULL` never matches.

**Diagram:** One rating falling down a staircase of tests (IS NULL, >= 4, = 3, ELSE), with a rating of 5 stopping at step 2 and a NULL stopping at step 1.

**Worked example**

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

**Common mistakes**

- Forgetting `END`.
- Swapping the first two tests: every budget listing becomes standard.

### 15. `rating_labels`: Label the ratings

- **Type:** exercise
- **Goal:** Write a CASE that handles NULL on purpose.
- **Lesson page:** `lessons/stage2/case_when.html`

**Task and scaffold** (`exercises/stage2/rating_labels.sql`, same text in `originals/stage2/rating_labels.sql`)

```sql
-- Exercise: Label the ratings
--
-- A missing rating is not an unhappy guest.
--
-- Task:
--   Return one row per completed booking (status is completed) with these
--   columns:
--     - id
--     - rating
--     - label: happy for a rating of 4 or 5, neutral for 3, unhappy for 1 or
--       2, no rating when the rating is missing
--
-- Check it: press v in sql-learn. Expect 183 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage2/rating_labels.sql`)

```sql
SELECT id, rating,
       CASE WHEN rating IS NULL THEN 'no rating'
            WHEN rating >= 4 THEN 'happy'
            WHEN rating = 3 THEN 'neutral'
            ELSE 'unhappy'
       END AS label
FROM bookings
WHERE status = 'completed';
```

First rows (id, rating, label): (1, NULL, no rating); (2, NULL, no rating); (3, 2, unhappy). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 183 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): NULL falls into ELSE.

  ```sql
  SELECT id, rating, CASE WHEN rating >= 4 THEN 'happy' WHEN rating = 3 THEN 'neutral' ELSE 'unhappy' END AS label FROM bookings WHERE status='completed';
  ```

- Also fails (tested): CASE rating WHEN NULL.

  ```sql
  SELECT id, rating, CASE rating WHEN NULL THEN 'no rating' WHEN 5 THEN 'happy' WHEN 4 THEN 'happy' WHEN 3 THEN 'neutral' ELSE 'unhappy' END AS label FROM bookings WHERE status='completed';
  ```

**Hints**

1. There are four labels, so three `WHEN` branches and an `ELSE`. Which rows would land in `ELSE` by accident?
2. Test the missing rating first, with `IS NULL`. Then go down from the highest rating.
3. ```sql
   CASE WHEN rating IS NULL THEN 'no rating'
        WHEN rating >= 4 THEN 'happy'
        WHEN rating = 3 THEN 'neutral'
        ELSE 'unhappy'
   END AS label
   ```

### Quiz topics: `quiz/stage2.yaml`

- What `NULL = NULL` returns
- Why `<>` drops rows with NULL
- `IS NULL` compared with `= NULL`
- What `COALESCE` returns
- CASE without ELSE
- Order of CASE branches
- `'a' || NULL`

## Stage 3 — Aggregates and GROUP BY

### 16. `aggregates`: COUNT, SUM and AVG

- **Type:** lesson
- **Goal:** Know what each aggregate counts and what it ignores.

**Outline**

1. **An aggregate** turns many rows into one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.
2. **Three counts.** `COUNT(*)` counts rows. `COUNT(rating)` counts rows where rating is not NULL. `COUNT(DISTINCT user_id)` counts different users.
3. **AVG skips NULL.** It divides by the number of ratings, not by the number of bookings.
4. **No rows.** `SUM` of nothing is NULL, `COUNT` of nothing is 0.
5. **ROUND(x, 2)** keeps two decimals. Round at the end, not in the middle.

**Diagram:** The ratings of bookings 99 to 104, `4, 5, 1, 5, NULL, NULL`, with three brackets: COUNT(*) = 6, COUNT(rating) = 4, AVG = 15 / 4 = 3.75. Highlight the two NULLs.

**Worked example**

```sql
SELECT COUNT(*) AS users, COUNT(email) AS with_email, COUNT(DISTINCT home_city) AS cities
FROM users;
```

```text
┌───────┬────────────┬────────┐
│ users │ with_email │ cities │
│ int64 │   int64    │ int64  │
├───────┼────────────┼────────┤
│    40 │         34 │      7 │
└───────┴────────────┴────────┘
```

**Common mistakes**

- Reading `COUNT(column)` as the number of rows.
- `COUNT(DISTINCT column)` does not count NULL as a value.

### 17. `count_ratings`: Four numbers about bookings

- **Type:** exercise
- **Goal:** Use the right count for each question.
- **Lesson page:** `lessons/stage3/aggregates.html`

**Task and scaffold** (`exercises/stage3/count_ratings.sql`, same text in `originals/stage3/count_ratings.sql`)

```sql
-- Exercise: Four numbers about bookings
--
-- The numbers go on one slide, so each one must mean what its name says.
--
-- Task:
--   Return one row about the whole bookings table with these columns:
--     - bookings: how many bookings there are
--     - rated: how many of them have a rating
--     - guests: how many different users made a booking
--     - avg_rating: the average rating, rounded to 2 decimals
--
-- Check it: press v in sql-learn. Expect 1 row.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage3/count_ratings.sql`)

```sql
SELECT COUNT(*) AS bookings,
       COUNT(rating) AS rated,
       COUNT(DISTINCT user_id) AS guests,
       ROUND(AVG(rating), 2) AS avg_rating
FROM bookings;
```

First row (bookings, rated, guests, avg_rating): (240, 126, 27, 3.94).

**Verifier**

- `query_result`: same column names and the same 1 row as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): NULL ratings counted as 0.

  ```sql
  SELECT COUNT(*) AS bookings, COUNT(rating) AS rated, COUNT(DISTINCT user_id) AS guests, ROUND(AVG(COALESCE(rating,0)),2) AS avg_rating FROM bookings;
  ```

- Also fails (tested): DISTINCT forgotten.

  ```sql
  SELECT COUNT(*) AS bookings, COUNT(rating) AS rated, COUNT(user_id) AS guests, ROUND(AVG(rating),2) AS avg_rating FROM bookings;
  ```

**Hints**

1. Each column needs a different aggregate. No `GROUP BY`: the whole table becomes one row.
2. `COUNT(*)` counts rows, `COUNT(column)` skips NULL, `COUNT(DISTINCT column)` counts each value once. The result has a column called guests, but do not use the table's `guests` column: that is the size of the group.
3. ```sql
   SELECT COUNT(*) AS bookings,
          COUNT(rating) AS rated,
          COUNT(DISTINCT user_id) AS guests,
          ROUND(AVG(rating), 2) AS avg_rating
   FROM bookings;
   ```

### 18. `group_by`: GROUP BY and HAVING

- **Type:** lesson
- **Goal:** Get one row per group and filter before or after grouping.

**Outline**

1. **GROUP BY status** makes one pile per status. Each aggregate runs once per pile.
2. **The rule.** Every selected column is either in `GROUP BY` or inside an aggregate. Show the error for a missing one: `column "user_id" must appear in the GROUP BY clause or must be part of an aggregate function`.
3. **WHERE filters rows** before grouping. **HAVING filters groups** after it. `WHERE COUNT(*) > 5` fails with `WHERE clause cannot contain aggregates!`.
4. **Count only some rows.** `SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)` counts inside the pile without removing the others.
5. **The order SQL works in.** FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.

**Diagram:** Ten booking cards sorted into three piles by status, a WHERE gate before the piles and a HAVING gate after them, and one output row per pile that got through.

**Worked example**

```sql
SELECT city_id, COUNT(*) AS listings, MAX(price_per_night) AS top_price
FROM listings
WHERE is_active
GROUP BY city_id
HAVING COUNT(*) >= 4
ORDER BY city_id;
```

```text
┌─────────┬──────────┬───────────────┐
│ city_id │ listings │   top_price   │
│  int32  │  int64   │ decimal(10,2) │
├─────────┼──────────┼───────────────┤
│       1 │        4 │         88.00 │
│       2 │        4 │         75.00 │
│       3 │        5 │        210.00 │
└─────────┴──────────┴───────────────┘
```

**Common mistakes**

- Using `HAVING` for a plain row filter. It may work, but `WHERE` says what you mean.
- Filtering to cancelled bookings first, then asking for a cancel rate: every rate becomes 100.

### 19. `bookings_by_status`: Bookings per status

- **Type:** exercise
- **Goal:** Write a first GROUP BY.
- **Lesson page:** `lessons/stage3/group_by.html`

**Task and scaffold** (`exercises/stage3/bookings_by_status.sql`, same text in `originals/stage3/bookings_by_status.sql`)

```sql
-- Exercise: Bookings per status
--
-- Linh asks how many bookings were cancelled, and how that compares with the
-- rest.
--
-- Task:
--   Return one row per booking status, with the largest group first.
--   Columns: status, bookings (the number of bookings).
--
-- Check it: press v in sql-learn. Expect 3 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage3/bookings_by_status.sql`)

```sql
SELECT status, COUNT(*) AS bookings
FROM bookings
GROUP BY status
ORDER BY bookings DESC;
```

First rows (status, bookings): (completed, 183); (cancelled, 36); (confirmed, 21).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 3 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): smallest first.

  ```sql
  SELECT status, COUNT(*) AS bookings FROM bookings GROUP BY status ORDER BY bookings;
  ```

**Hints**

1. One row per status means `GROUP BY status`.
2. Select the status and `COUNT(*)`, then sort by the count, high to low. `ORDER BY` can use the alias.
3. ```sql
   SELECT status, COUNT(*) AS bookings
   FROM bookings
   GROUP BY status
   ORDER BY bookings DESC;
   ```

### 20. `busy_guests`: Guests with many stays

- **Type:** exercise
- **Goal:** Use WHERE and HAVING in one query.
- **Lesson page:** `lessons/stage3/group_by.html`

**Task and scaffold** (`exercises/stage3/busy_guests.sql`, same text in `originals/stage3/busy_guests.sql`)

```sql
-- Exercise: Guests with many stays
--
-- Guests who came back many times get a thank-you gift.
--
-- Task:
--   Find the users who have at least 9 completed bookings.
--   Columns: user_id, stays (the number of completed bookings).
--
-- Check it: press v in sql-learn. Expect 6 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage3/busy_guests.sql`)

```sql
SELECT user_id, COUNT(*) AS stays
FROM bookings
WHERE status = 'completed'
GROUP BY user_id
HAVING COUNT(*) >= 9;
```

First rows (user_id, stays): (3, 11); (5, 10); (6, 9). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 6 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): status filter forgotten.

  ```sql
  SELECT user_id, COUNT(*) AS stays FROM bookings GROUP BY user_id HAVING COUNT(*) >= 9;
  ```

- Also fails (tested): more than instead of at least.

  ```sql
  SELECT user_id, COUNT(*) AS stays FROM bookings WHERE status='completed' GROUP BY user_id HAVING COUNT(*) > 9;
  ```

**Hints**

1. There are two filters. One is about a single booking (its status). The other is about a whole group (its count).
2. The status goes in `WHERE`, before `GROUP BY`. The count goes in `HAVING`, after it.
3. ```sql
   WHERE status = 'completed'
   GROUP BY user_id
   HAVING COUNT(*) >= 9;
   ```

### 21. `cancel_rate`: Cancel rate per listing

- **Type:** exercise
- **Goal:** Compute a rate with conditional counting.
- **Lesson page:** `lessons/stage3/group_by.html`

**Task and scaffold** (`exercises/stage3/cancel_rate.sql`, same text in `originals/stage3/cancel_rate.sql`)

```sql
-- Exercise: Cancel rate per listing
--
-- Ten cancellations out of ten bookings and ten out of a hundred are different
-- problems.
--
-- Task:
--   Return one row per listing that has bookings, with these columns:
--     - listing_id
--     - booking_count: how many bookings it has
--     - cancelled: how many of them have the status cancelled
--     - cancel_pct: cancelled as a percentage of booking_count, rounded to
--       1 decimal
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage3/cancel_rate.sql`)

```sql
SELECT listing_id,
       COUNT(*) AS booking_count,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancel_pct
FROM bookings
GROUP BY listing_id;
```

First rows (listing_id, booking_count, cancelled, cancel_pct): (1, 16, 3, 18.8); (2, 10, 0, 0.0); (3, 10, 1, 10.0). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 21 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): WHERE removes the total.

  ```sql
  SELECT listing_id, COUNT(*) AS booking_count, COUNT(*) AS cancelled, 100.0 AS cancel_pct FROM bookings WHERE status='cancelled' GROUP BY listing_id;
  ```

- Also fails (tested): ELSE 0 inside COUNT.

  ```sql
  SELECT listing_id, COUNT(*) AS booking_count, COUNT(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled, ROUND(100.0*COUNT(CASE WHEN status='cancelled' THEN 1 ELSE 0 END)/COUNT(*),1) AS cancel_pct FROM bookings GROUP BY listing_id;
  ```

**Hints**

1. Do not filter with `WHERE`: you need the other bookings for the total. Count the cancelled ones inside each group.
2. `SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)` adds 1 for each cancelled booking. Divide it by `COUNT(*)` and multiply by 100.
3. ```sql
   ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancel_pct
   ```

   `100.0` also keeps the decimals in databases where dividing whole numbers cuts them off.

### Quiz topics: `quiz/stage3.yaml`

- `COUNT(*)` compared with `COUNT(column)`
- How `AVG` treats NULL
- `WHERE` compared with `HAVING`
- Which columns may be selected with `GROUP BY`
- `COUNT(DISTINCT ...)`
- Counting some rows with `SUM(CASE ...)`
- The order SQL works in
- `SUM` over no rows

## Stage 4 — Joins

### 22. `inner_join`: INNER JOIN: follow the keys

- **Type:** lesson
- **Goal:** Combine two or more tables through their keys.

**Outline**

1. **Why join.** `listings` stores `city_id = 1`; the word Hanoi is in `cities`.
2. **The syntax.** `FROM listings AS l JOIN cities AS c ON c.id = l.city_id`. The **ON** condition says which rows belong together. Short table aliases say which table a column comes from.
3. **INNER** keeps only rows with a match on both sides. `JOIN` alone means `INNER JOIN`.
4. **Several joins.** Each `JOIN` adds one table to the result so far.
5. **Say which name.** `users.name` and `cities.name` both exist. Write `u.name AS guest`, `c.name AS city`.
6. **A table can join itself.** `users AS u JOIN users AS r ON r.id = u.referred_by` finds who referred whom. (No exercise; one short example.)

**Diagram:** Two listing rows and three city rows with lines from city_id to id, and the joined rows under them. Highlight the matching ids.

**Worked example**

```sql
SELECT l.title, c.name AS city
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id
WHERE l.price_per_night > 90
ORDER BY l.id;
```

```text
┌─────────────────────┬─────────┐
│        title        │  city   │
│       varchar       │ varchar │
├─────────────────────┼─────────┤
│ My Khe Villa        │ Da Nang │
│ Garden Villa Hue    │ Hue     │
│ Han River Penthouse │ Da Nang │
└─────────────────────┴─────────┘
```

**Common mistakes**

- `ON c.id = l.id` runs and returns only 8 of the 24 rows, with wrong cities. Join the foreign key to the `id` it points at.
- Selecting `name` when two tables have it: DuckDB stops with an ambiguous column error.

### 23. `listing_city`: Add the city name

- **Type:** exercise
- **Goal:** Join two tables on a foreign key.
- **Lesson page:** `lessons/stage4/inner_join.html`

**Task and scaffold** (`exercises/stage4/listing_city.sql`, same text in `originals/stage4/listing_city.sql`)

```sql
-- Exercise: Add the city name
--
-- People read city names, not city ids.
--
-- Task:
--   Return one row per listing with these columns:
--     - title
--     - city: the name of its city
--
-- Check it: press v in sql-learn. Expect 24 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage4/listing_city.sql`)

```sql
SELECT l.title, c.name AS city
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id;
```

First rows (title, city): (Old Quarter Loft, Hanoi); (Lakeside Room, Hanoi); (West Lake Family House, Hanoi). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 24 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): joined on the wrong ids.

  ```sql
  SELECT l.title, c.name AS city FROM listings l JOIN cities c ON c.id = l.id;
  ```

- Also fails (tested): no join condition.

  ```sql
  SELECT l.title, c.name AS city FROM listings l CROSS JOIN cities c;
  ```

**Hints**

1. The title is in `listings`, the name is in `cities`. Which column of `listings` points at a city?
2. Join `cities` with `ON`, matching its `id` to `city_id`. Rename the city's `name` with `AS city`.
3. ```sql
   FROM listings AS l
   JOIN cities AS c ON c.id = l.city_id;
   ```

### 24. `booking_details`: Join four tables

- **Type:** exercise
- **Goal:** Chain joins from bookings to users, listings and cities.
- **Lesson page:** `lessons/stage4/inner_join.html`

**Task and scaffold** (`exercises/stage4/booking_details.sql`, same text in `originals/stage4/booking_details.sql`)

```sql
-- Exercise: Join four tables
--
-- The operations team calls every guest with a confirmed booking.
--
-- Task:
--   Return one row per booking with the status confirmed, with these columns:
--     - booking_id
--     - guest: the name of the user who booked
--     - listing: the title of the listing
--     - city: the name of the listing's city
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage4/booking_details.sql`)

```sql
SELECT b.id AS booking_id, u.name AS guest, l.title AS listing, c.name AS city
FROM bookings AS b
JOIN users AS u ON u.id = b.user_id
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
```

First rows (booking_id, guest, listing, city): (198, Victor Hugo Silva, Flower Garden Room, Da Lat); (204, Ben Carter, Pine Hill Cottage, Da Lat); (209, Nadia Ali, Dragon Bridge Flat, Da Nang). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 21 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): the host instead of the guest.

  ```sql
  SELECT b.id AS booking_id, u.name AS guest, l.title AS listing, c.name AS city FROM bookings b JOIN listings l ON l.id=b.listing_id JOIN users u ON u.id=l.host_id JOIN cities c ON c.id=l.city_id WHERE b.status='confirmed';
  ```

**Hints**

1. Start from `bookings`. Each of the other three tables is reached through one foreign key.
2. `bookings` points at `users` and `listings`. The city hangs off the listing, not the booking. Put `WHERE` after the last join.
3. ```sql
   FROM bookings AS b
   JOIN users AS u ON u.id = b.user_id
   JOIN listings AS l ON l.id = b.listing_id
   JOIN cities AS c ON c.id = l.city_id
   WHERE b.status = 'confirmed';
   ```

### 25. `left_join`: LEFT JOIN: keep the rows without a match

- **Type:** lesson
- **Goal:** Keep unmatched rows, find them, and count them as zero.

**Outline**

1. **LEFT JOIN** keeps every row of the left table. Where nothing matches, the right side is NULL.
2. **Find what is missing.** Keep the rows where the right table's `id IS NULL`.
3. **Count zeros correctly.** `COUNT(*)` counts the empty row as 1. `COUNT(b.id)` gives 0.
4. **ON or WHERE.** A condition on the right table belongs in `ON`. In `WHERE` it removes the NULL rows, and the left join acts like an inner join.
5. **Direction.** `RIGHT JOIN` does the same from the other side. Most teams write only `LEFT JOIN`.

**Diagram:** Three cities on the left (Hanoi, Hai Phong, Sa Pa), listings on the right, and two rows with an empty right side. Beside it: COUNT(*) = 1 crossed out, COUNT(l.id) = 0 highlighted.

**Worked example**

```sql
SELECT c.name, COUNT(*) AS wrong_count, COUNT(l.id) AS listings
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
WHERE c.region = 'North'
GROUP BY c.name
ORDER BY c.name;
```

```text
┌───────────┬─────────────┬──────────┐
│   name    │ wrong_count │ listings │
│  varchar  │    int64    │  int64   │
├───────────┼─────────────┼──────────┤
│ Hai Phong │           1 │        0 │
│ Hanoi     │           5 │        5 │
│ Sa Pa     │           1 │        0 │
└───────────┴─────────────┴──────────┘
```

**Common mistakes**

- `WHERE b.status = 'completed'` after a `LEFT JOIN bookings`: the rows you wanted to keep are gone.
- Testing a nullable column such as `rating IS NULL` to find missing matches. Test the key.

### 26. `empty_listings`: Listings nobody booked

- **Type:** exercise
- **Goal:** Find rows with no match.
- **Lesson page:** `lessons/stage4/left_join.html`

**Task and scaffold** (`exercises/stage4/empty_listings.sql`, same text in `originals/stage4/empty_listings.sql`)

```sql
-- Exercise: Listings nobody booked
--
-- These hosts need help with their photos and prices.
--
-- Task:
--   Return the listings that have never been booked.
--   Columns: id, title.
--
-- Check it: press v in sql-learn. Expect 3 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage4/empty_listings.sql`)

```sql
SELECT l.id, l.title
FROM listings AS l
LEFT JOIN bookings AS b ON b.listing_id = l.id
WHERE b.id IS NULL;
```

First rows (id, title): (21, Garden Villa Hue); (23, Han River Penthouse); (24, An Bang Tent). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 3 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): tests a nullable column.

  ```sql
  SELECT DISTINCT l.id, l.title FROM listings l LEFT JOIN bookings b ON b.listing_id=l.id WHERE b.rating IS NULL;
  ```

- Also fails (tested): inner join.

  ```sql
  SELECT l.id, l.title FROM listings l JOIN bookings b ON b.listing_id=l.id WHERE b.id IS NULL;
  ```

**Hints**

1. An inner join shows only listings with bookings. You want the opposite, so keep every listing and look for the ones without a match.
2. `LEFT JOIN bookings`, then keep the rows where the booking's `id` is NULL.
3. ```sql
   FROM listings AS l
   LEFT JOIN bookings AS b ON b.listing_id = l.id
   WHERE b.id IS NULL;
   ```

### 27. `bookings_per_city`: Completed bookings per city, zeros included

- **Type:** exercise
- **Goal:** Count matches per group and keep the zeros.
- **Lesson page:** `lessons/stage4/left_join.html`

**Task and scaffold** (`exercises/stage4/bookings_per_city.sql`, same text in `originals/stage4/bookings_per_city.sql`)

```sql
-- Exercise: Completed bookings per city, zeros included
--
-- Linh wants to see all 8 cities, also those with nothing yet.
--
-- Task:
--   Return one row per city, all 8 of them, with these columns:
--     - city: the city name
--     - bookings: the number of completed bookings (status is completed) for
--       listings in that city, 0 if there are none
--
-- Check it: press v in sql-learn. Expect 8 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage4/bookings_per_city.sql`)

```sql
SELECT c.name AS city, COUNT(b.id) AS bookings
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status = 'completed'
GROUP BY c.name;
```

First rows (city, bookings): (Hoi An, 29); (Hai Phong, 0); (Da Lat, 30). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 8 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): COUNT(*) counts the empty rows.

  ```sql
  SELECT c.name AS city, COUNT(*) AS bookings FROM cities c LEFT JOIN listings l ON l.city_id=c.id LEFT JOIN bookings b ON b.listing_id=l.id AND b.status='completed' GROUP BY c.name;
  ```

- Also fails (tested): status in WHERE.

  ```sql
  SELECT c.name AS city, COUNT(b.id) AS bookings FROM cities c LEFT JOIN listings l ON l.city_id=c.id LEFT JOIN bookings b ON b.listing_id=l.id WHERE b.status='completed' GROUP BY c.name;
  ```

**Hints**

1. Start from `cities` and use `LEFT JOIN` twice. If you get 6 rows, something after the joins removes the empty cities.
2. Put the status condition in the `ON` of the second join. Count `b.id`, not `*`.
3. ```sql
   FROM cities AS c
   LEFT JOIN listings AS l ON l.city_id = c.id
   LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status = 'completed'
   GROUP BY c.name;
   ```

   Select `c.name AS city` and `COUNT(b.id) AS bookings`.

### Quiz topics: `quiz/stage4.yaml`

- What INNER JOIN drops
- What a LEFT JOIN puts where nothing matches
- `ON` compared with `WHERE` for the right table
- `COUNT(*)` compared with `COUNT(b.id)` after a LEFT JOIN
- How to find rows with no match
- Which key pairs belong together
- Why columns need a table alias

## Stage 5 — Subqueries and CTEs

### 28. `subqueries`: Subqueries

- **Type:** lesson
- **Goal:** Use the result of one query inside another.

**Outline**

1. **A subquery** is a query in parentheses. It runs as if it were a value, a list or a table.
2. **One value.** `WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings)`. It must return one row and one column.
3. **A list.** `WHERE id IN (SELECT listing_id FROM bookings)`.
4. **The NOT IN trap.** If the list holds one NULL, `NOT IN` returns no rows at all: `2 NOT IN (1, NULL)` is unknown, because the NULL could be 2.
5. **EXISTS asks whether a matching row exists.** `NOT EXISTS (SELECT 1 FROM users AS r WHERE r.referred_by = u.id)` has no NULL trap. The inner query mentions the outer row (`u.id`): it is a **correlated** subquery.

**Diagram:** `2 NOT IN (1, NULL)` unfolded: `2 <> 1` is true, `2 <> NULL` is unknown, true AND unknown is unknown, so the row is dropped. Highlight unknown.

**Worked example**

```sql
SELECT title, price_per_night
FROM listings
WHERE price_per_night = (SELECT MAX(price_per_night) FROM listings);
```

```text
┌─────────────────────┬─────────────────┐
│        title        │ price_per_night │
│       varchar       │  decimal(10,2)  │
├─────────────────────┼─────────────────┤
│ Han River Penthouse │          210.00 │
└─────────────────────┴─────────────────┘
```

**Common mistakes**

- `WHERE price > AVG(price)` fails: `WHERE clause cannot contain aggregates!`.
- Using `NOT IN` on a column that can be NULL.

### 29. `above_average`: Above the average price

- **Type:** exercise
- **Goal:** Compare each row with one value from a subquery.
- **Lesson page:** `lessons/stage5/subqueries.html`

**Task and scaffold** (`exercises/stage5/above_average.sql`, same text in `originals/stage5/above_average.sql`)

```sql
-- Exercise: Above the average price
--
-- Linh asks which listings cost more than the average listing.
--
-- Task:
--   Return the listings whose price per night is higher than the average price
--   per night of all listings.
--   Columns: title, price_per_night.
--
-- Check it: press v in sql-learn. Expect 8 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage5/above_average.sql`)

```sql
SELECT title, price_per_night
FROM listings
WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings);
```

First rows (title, price_per_night): (West Lake Family House, 88.00); (Riverside Apartment, 75.00); (Rooftop Flat, 75.00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 8 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): average of active listings only.

  ```sql
  SELECT title, price_per_night FROM listings WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings WHERE is_active);
  ```

- Also fails (tested): cheaper than average.

  ```sql
  SELECT title, price_per_night FROM listings WHERE price_per_night < (SELECT AVG(price_per_night) FROM listings);
  ```

**Hints**

1. First write a query that returns only the average price. It gives one number.
2. Put that query in parentheses on the right side of `>` in the `WHERE` of a second query.
3. ```sql
   WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings);
   ```

### 30. `never_referred`: Users who never referred anybody

- **Type:** exercise
- **Goal:** Recognise and repair the NOT IN trap.
- **Lesson page:** `lessons/stage5/subqueries.html`

**Task and scaffold** (`exercises/stage5/never_referred.sql`, same text in `originals/stage5/never_referred.sql`)

```sql
-- Exercise: Users who never referred anybody
--
-- Marketing wants to invite these users to the referral program. The query
-- below says there are none. That is wrong.
--
-- Task:
--   Repair the query so it returns every user whose id never appears in
--   users.referred_by.
--   Columns: id, name.
--
-- Check it: press v in sql-learn. Expect 30 rows.

-- This query runs without an error and returns 0 rows. Repair it.
SELECT id, name
FROM users
WHERE id NOT IN (SELECT referred_by FROM users);
```

**Solution** (`solutions/stage5/never_referred.sql`)

```sql
SELECT u.id, u.name
FROM users AS u
WHERE NOT EXISTS (SELECT 1 FROM users AS r WHERE r.referred_by = u.id);
```

First rows (id, name): (9, Isabel Cruz); (12, Lena Fischer); (13, Minh Do). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 30 rows as the solution, in any order.
- Untouched scaffold fails: the broken query returns 0 rows, because `referred_by` holds NULLs.
- Also fails (tested): users who were not referred.

  ```sql
  SELECT id, name FROM users WHERE referred_by IS NULL;
  ```

**Hints**

1. Run the inner query alone: `SELECT referred_by FROM users`. What else is in the list besides ids?
2. One NULL in the list makes `NOT IN` unknown for every user. Remove the NULLs inside the subquery, or use `NOT EXISTS`.
3. ```sql
   WHERE id NOT IN (SELECT referred_by FROM users WHERE referred_by IS NOT NULL);
   ```

### 31. `ctes`: CTEs: name each step

- **Type:** lesson
- **Goal:** Split a long query into named steps with WITH.

**Outline**

1. **A CTE** (common table expression) is a named query at the top: `WITH per_user AS (SELECT ...) SELECT ... FROM per_user`.
2. **Read top to bottom.** A nested subquery is read from the inside out. A CTE is read like a recipe.
3. **Aggregate twice.** An average of counts needs two steps: count per user, then average the counts. `AVG(COUNT(*))` is an error.
4. **Several steps.** Separate CTEs with a comma. A later one can use an earlier one. Write `WITH` only once.
5. **Check each step.** Change the last line to `SELECT * FROM per_user` and look before you go on.
6. **It lives for one query.** The name is gone after the `;`. dbt models are built from the same pattern.

**Diagram:** Two boxes joined by an arrow: `per_user` (user_id, bookings, three rows) and the final result (one row). Beside it the same query as nested parentheses, read inside out.

**Worked example**

```sql
WITH per_city AS (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
)
SELECT COUNT(*) AS cities, MAX(listings) AS most_listings
FROM per_city;
```

```text
┌────────┬───────────────┐
│ cities │ most_listings │
│ int64  │     int64     │
├────────┼───────────────┤
│      6 │             5 │
└────────┴───────────────┘
```

**Common mistakes**

- A comma after the last CTE. DuckDB accepts it, but many databases report an error.
- Writing `WITH` a second time for the second CTE.

### 32. `guest_average`: Bookings per guest, on average

- **Type:** exercise
- **Goal:** Aggregate an aggregate with a CTE.
- **Lesson page:** `lessons/stage5/ctes.html`

**Task and scaffold** (`exercises/stage5/guest_average.sql`, same text in `originals/stage5/guest_average.sql`)

```sql
-- Exercise: Bookings per guest, on average
--
-- How often does a guest book? Count per guest first, then average.
--
-- Task:
--   Use a CTE (WITH). In the first step count the bookings of each user who
--   has any. In the second step summarise the counts.
--   Return one row with these columns:
--     - guests: how many users have made a booking
--     - avg_bookings: the average number of bookings per such user, rounded to
--       2 decimals
--     - max_bookings: the most bookings made by one user
--
-- Check it: press v in sql-learn. Expect 1 row.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage5/guest_average.sql`)

```sql
WITH per_user AS (
    SELECT user_id, COUNT(*) AS bookings
    FROM bookings
    GROUP BY user_id
)
SELECT COUNT(*) AS guests,
       ROUND(AVG(bookings), 2) AS avg_bookings,
       MAX(bookings) AS max_bookings
FROM per_user;
```

First row (guests, avg_bookings, max_bookings): (27, 8.89, 14).

**Verifier**

- `query_result`: same column names and the same 1 row as the solution, in any order.
- `sql_matches`: pattern `\bwith\b`. Message: "Right numbers. Now write it with a CTE: start the query with WITH."
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): no CTE, a subquery in FROM.

  ```sql
  SELECT COUNT(*) AS guests, ROUND(AVG(n), 2) AS avg_bookings, MAX(n) AS max_bookings FROM (SELECT user_id, COUNT(*) AS n FROM bookings GROUP BY user_id) AS p;
  ```

- Also fails (tested): average over all 40 users.

  ```sql
  WITH p AS (SELECT u.id, COUNT(b.id) AS n FROM users u LEFT JOIN bookings b ON b.user_id=u.id GROUP BY u.id) SELECT COUNT(*) AS guests, ROUND(AVG(n),2) AS avg_bookings, MAX(n) AS max_bookings FROM p;
  ```

**Hints**

1. Write the first step alone and run it: one row per `user_id` with a count.
2. Wrap it: `WITH per_user AS ( ... )`. Then select from `per_user` as if it were a table. Now one row is one guest.
3. ```sql
   WITH per_user AS (
       SELECT user_id, COUNT(*) AS bookings
       FROM bookings
       GROUP BY user_id
   )
   SELECT COUNT(*) AS guests,
          ROUND(AVG(bookings), 2) AS avg_bookings,
          MAX(bookings) AS max_bookings
   FROM per_user;
   ```

### Quiz topics: `quiz/stage5.yaml`

- What a subquery in parentheses can stand for
- Why `NOT IN` returns nothing when the list has a NULL
- What `NOT EXISTS` tests
- Why `WHERE` cannot hold an aggregate
- How to average a count
- How long a CTE lives
- The comma between two CTEs

## Stage 6 — Joins that fan out

### 33. `grain`: Grain: what is one row?

- **Type:** lesson
- **Goal:** Say what one row stands for before and after a join, and avoid counting money twice.

**Outline**

1. **Grain** is the answer to "one row per what?". `bookings`: one row per booking. `payments`: one row per payment try, so a booking can have two.
2. **Safe direction.** Joining from many to one (a payment to its booking) adds columns and keeps the row count.
3. **Fan-out.** Joining from one to many (a booking to its payments) repeats the booking. `SUM(b.guests)` then counts the same guests twice. No error, just a number that is too high.
4. **Check it.** Compare `COUNT(*)` with `COUNT(DISTINCT b.id)` after the join. If they differ, the rows fanned out.
5. **The fix.** Aggregate the many side to one row per booking first, in a CTE. Then join.
6. **What does not fix it.** `SUM(DISTINCT b.guests)` drops equal values that belong to different bookings.

**Diagram:** Booking 36 (3 guests) with its two paid rows, 33.00 and 77.00. Above: joined, the 3 guests appear on both rows and the sum is 6. Below: payments first collapsed to one row, (110.00), then joined, and the sum is 3. Highlight the repeated value.

**Worked example**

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

**Common mistakes**

- Adding `DISTINCT` until the number looks right.
- Joining two different one-to-many tables in one step: each multiplies the other.

### 34. `split_payments`: Find the bookings that repeat

- **Type:** exercise
- **Goal:** Find the key that has more than one row.
- **Lesson page:** `lessons/stage6/grain.html`

**Task and scaffold** (`exercises/stage6/split_payments.sql`, same text in `originals/stage6/split_payments.sql`)

```sql
-- Exercise: Find the bookings that repeat
--
-- Before you join payments, find out how many bookings have more than one
-- payment row.
--
-- Task:
--   Return one row per booking that has more than one row in payments.
--   Columns: booking_id, payment_rows (how many rows it has).
--
-- Check it: press v in sql-learn. Expect 106 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage6/split_payments.sql`)

```sql
SELECT booking_id, COUNT(*) AS payment_rows
FROM payments
GROUP BY booking_id
HAVING COUNT(*) > 1;
```

First rows (booking_id, payment_rows): (1, 2); (2, 2); (8, 2). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 106 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): every booking with a payment.

  ```sql
  SELECT booking_id, COUNT(*) AS payment_rows FROM payments GROUP BY booking_id;
  ```

- Also fails (tested): only paid rows counted.

  ```sql
  SELECT booking_id, COUNT(*) AS payment_rows FROM payments WHERE status='paid' GROUP BY booking_id HAVING COUNT(*)>1;
  ```

**Hints**

1. You need only the `payments` table. One output row per booking means grouping by `booking_id`.
2. Count the rows of each group and keep the groups with more than one. A filter on a count goes in `HAVING`.
3. ```sql
   SELECT booking_id, COUNT(*) AS payment_rows
   FROM payments
   GROUP BY booking_id
   HAVING COUNT(*) > 1;
   ```

### 35. `fix_fan_out`: Repair a double count

- **Type:** exercise
- **Goal:** Aggregate the many side before joining it.
- **Lesson page:** `lessons/stage6/grain.html`

**Task and scaffold** (`exercises/stage6/fix_fan_out.sql`, same text in `originals/stage6/fix_fan_out.sql`)

```sql
-- Exercise: Repair a double count
--
-- The money below is right, but listings seem to host more guests than they
-- did. Bookings paid in two parts count twice.
--
-- Task:
--   Repair the query. Return one row per listing that has bookings, with these
--   columns:
--     - listing_id
--     - bookings: the number of bookings
--     - guests_booked: the sum of guests over those bookings
--     - paid_amount: the sum of its payments with the status paid, 0 if there
--       are none
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- This query runs, but bookings and guests_booked are too high. Repair it.
SELECT b.listing_id,
       COUNT(*) AS bookings,
       SUM(b.guests) AS guests_booked,
       COALESCE(SUM(p.amount), 0) AS paid_amount
FROM bookings AS b
LEFT JOIN payments AS p ON p.booking_id = b.id AND p.status = 'paid'
GROUP BY b.listing_id;
```

**Solution** (`solutions/stage6/fix_fan_out.sql`)

```sql
WITH paid_per_booking AS (
    SELECT booking_id, SUM(amount) AS paid
    FROM payments
    WHERE status = 'paid'
    GROUP BY booking_id
)
SELECT b.listing_id,
       COUNT(*) AS bookings,
       SUM(b.guests) AS guests_booked,
       COALESCE(SUM(p.paid), 0) AS paid_amount
FROM bookings AS b
LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
GROUP BY b.listing_id;
```

First rows (listing_id, bookings, guests_booked, paid_amount): (1, 16, 26, 1797.60); (2, 10, 16, 938.00); (3, 10, 36, 1962.40). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 21 rows as the solution, in any order.
- Untouched scaffold fails: bookings with a deposit and a balance are counted twice, so `bookings` and `guests_booked` are too high.
- Also fails (tested): SUM(DISTINCT) patch.

  ```sql
  SELECT b.listing_id, COUNT(DISTINCT b.id) AS bookings, SUM(DISTINCT b.guests) AS guests_booked, COALESCE(SUM(p.amount),0) AS paid_amount FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id AND p.status='paid' GROUP BY b.listing_id;
  ```

- Also fails (tested): inner join drops unpaid bookings.

  ```sql
  WITH x AS (SELECT booking_id, SUM(amount) AS paid FROM payments WHERE status='paid' GROUP BY booking_id) SELECT b.listing_id, COUNT(*) AS bookings, SUM(b.guests) AS guests_booked, SUM(x.paid) AS paid_amount FROM bookings b JOIN x ON x.booking_id=b.id GROUP BY b.listing_id;
  ```

**Hints**

1. A booking with a deposit and a balance has two paid rows, so the join repeats it. Which table must have one row per booking before you join?
2. Write a CTE that sums the paid payments per `booking_id`. Join that CTE to `bookings` in place of `payments`.
3. ```sql
   WITH paid_per_booking AS (
       SELECT booking_id, SUM(amount) AS paid
       FROM payments
       WHERE status = 'paid'
       GROUP BY booking_id
   )
   ```

   Then `LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id` and select `COALESCE(SUM(p.paid), 0) AS paid_amount`.

### 36. `revenue_two_ways`: One word, two revenues

- **Type:** exercise
- **Goal:** Join in the safe direction and compute two definitions side by side.
- **Lesson page:** `lessons/stage6/grain.html`

**Task and scaffold** (`exercises/stage6/revenue_two_ways.sql`, same text in `originals/stage6/revenue_two_ways.sql`)

```sql
-- Exercise: One word, two revenues
--
-- Hoa counts only paid money. Bao counts paid and pending. Show both, so the
-- meeting can end.
--
-- Task:
--   Return one row per city that has payments, with these columns:
--     - city: the city name
--     - paid_revenue: the sum of payments with the status paid
--     - expected_revenue: the sum of payments with the status paid or pending
--
-- Check it: press v in sql-learn. Expect 6 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage6/revenue_two_ways.sql`)

```sql
SELECT c.name AS city,
       SUM(CASE WHEN p.status = 'paid' THEN p.amount ELSE 0 END) AS paid_revenue,
       SUM(CASE WHEN p.status IN ('paid', 'pending') THEN p.amount ELSE 0 END) AS expected_revenue
FROM payments AS p
JOIN bookings AS b ON b.id = p.booking_id
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
GROUP BY c.name;
```

First rows (city, paid_revenue, expected_revenue): (Hoi An, 3989.00, 4199.00); (Da Lat, 5806.50, 6538.00); (Da Nang, 8357.80, 8558.00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 6 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): every status summed.

  ```sql
  SELECT c.name AS city, SUM(CASE WHEN p.status='paid' THEN p.amount ELSE 0 END) AS paid_revenue, SUM(p.amount) AS expected_revenue FROM payments p JOIN bookings b ON b.id=p.booking_id JOIN listings l ON l.id=b.listing_id JOIN cities c ON c.id=l.city_id GROUP BY c.name;
  ```

- Also fails (tested): the booking's status used.

  ```sql
  SELECT c.name AS city, SUM(CASE WHEN b.status='completed' THEN p.amount ELSE 0 END) AS paid_revenue, SUM(p.amount) AS expected_revenue FROM payments p JOIN bookings b ON b.id=p.booking_id JOIN listings l ON l.id=b.listing_id JOIN cities c ON c.id=l.city_id GROUP BY c.name;
  ```

**Hints**

1. Start from `payments`. Each payment has one booking, one listing and one city, so nothing repeats.
2. Two sums with different conditions in one query: use `SUM(CASE WHEN ... THEN p.amount ELSE 0 END)` twice. Leave out failed and refunded payments.
3. ```sql
   SUM(CASE WHEN p.status = 'paid' THEN p.amount ELSE 0 END) AS paid_revenue,
   SUM(CASE WHEN p.status IN ('paid', 'pending') THEN p.amount ELSE 0 END) AS expected_revenue
   ```

   The joins: payments to bookings, to listings, to cities. Then `GROUP BY c.name`.

### Quiz topics: `quiz/stage6.yaml`

- What the grain of a table is
- Which join direction repeats rows
- How to detect a fan-out with two counts
- Why the inflated number raises no error
- Why `SUM(DISTINCT ...)` is not a fix
- Aggregating before joining
- Two definitions of revenue

## Stage 7 — Dates and time

### 37. `date_ranges`: Dates, timestamps and safe ranges

- **Type:** lesson
- **Goal:** Filter a period without losing its last day, and measure time between dates.

**Outline**

1. **DATE** is a day. **TIMESTAMP** is a day and a time. `check_in` is a DATE, `created_at` is a TIMESTAMP.
2. **The lost day.** `created_at BETWEEN '2020-01-01' AND '2020-01-31'` ends at midnight, the very start of January 31. A booking made that afternoon is lost.
3. **The safe range.** `created_at >= '2020-01-01' AND created_at < '2020-02-01'`. It works for dates and timestamps, and for months of any length.
4. **Write dates as YYYY-MM-DD.** Use `DATE '2020-01-31'` when you compute with one.
5. **Distance.** A DATE minus a DATE is a number of days: `check_out - check_in`. A TIMESTAMP minus a TIMESTAMP is an interval such as `1 day 03:00:00`. Turn it into a date first: `CAST(created_at AS DATE)` or the short form `created_at::DATE`.
6. **Other databases.** Subtracting two dates also gives days in Postgres and Snowflake. You will often see a function for it: `DATEDIFF('day', a, b)` in Snowflake, `date_diff('day', a, b)` in DuckDB.

**Diagram:** A timeline of Jan 30, Jan 31, Feb 1. The BETWEEN bar stops at Jan 31 00:00 and the two bookings later that day stand outside. The `< Feb 1` bar covers them. Highlight the two bookings.

**Worked example**

```sql
SELECT id, created_at, check_in, check_out, check_out - check_in AS nights
FROM bookings
WHERE created_at >= '2020-01-31' AND created_at < '2020-02-01'
ORDER BY id;
```

```text
┌───────┬─────────────────────┬────────────┬────────────┬────────┐
│  id   │     created_at      │  check_in  │ check_out  │ nights │
│ int32 │      timestamp      │    date    │    date    │ int64  │
├───────┼─────────────────────┼────────────┼────────────┼────────┤
│    84 │ 2020-01-31 14:29:00 │ 2020-02-28 │ 2020-03-02 │      3 │
│    85 │ 2020-01-31 14:45:00 │ 2020-02-07 │ 2020-02-13 │      6 │
└───────┴─────────────────────┴────────────┴────────────┴────────┘
```

**Common mistakes**

- `BETWEEN` on a timestamp column.
- `strftime(created_at, '%m') = '01'` also matches January of every other year.

### 38. `january_bookings`: All of January

- **Type:** exercise
- **Goal:** Replace BETWEEN with a half-open range.
- **Lesson page:** `lessons/stage7/date_ranges.html`

**Task and scaffold** (`exercises/stage7/january_bookings.sql`, same text in `originals/stage7/january_bookings.sql`)

```sql
-- Exercise: All of January
--
-- Finance counts more January bookings than the query below finds. Finance is
-- right.
--
-- Task:
--   Repair the query so it returns every booking created in January 2020,
--   including the ones made on January 31.
--   Columns: id, created_at.
--
-- Check it: press v in sql-learn. Expect 47 rows.

-- This query runs, but it misses some bookings. Repair it.
SELECT id, created_at
FROM bookings
WHERE created_at BETWEEN '2020-01-01' AND '2020-01-31';
```

**Solution** (`solutions/stage7/january_bookings.sql`)

```sql
SELECT id, created_at
FROM bookings
WHERE created_at >= '2020-01-01' AND created_at < '2020-02-01';
```

First rows (id, created_at): (39, 2020-01-01 17:51:00); (40, 2020-01-01 19:08:00); (41, 2020-01-03 09:15:00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 47 rows as the solution, in any order.
- Untouched scaffold fails: `BETWEEN` stops at midnight on January 31 and misses the 2 bookings made that day.
- Also fails (tested): February 1 included.

  ```sql
  SELECT id, created_at FROM bookings WHERE created_at::DATE BETWEEN '2020-01-01' AND '2020-02-01';
  ```

**Hints**

1. `created_at` has a time. What time does `'2020-01-31'` mean when it is compared with a timestamp?
2. Do not look for the last moment of the month. Take everything before the first day of the next month.
3. ```sql
   WHERE created_at >= '2020-01-01' AND created_at < '2020-02-01';
   ```

### 39. `long_stays`: Nights and lead time

- **Type:** exercise
- **Goal:** Subtract dates to get days.
- **Lesson page:** `lessons/stage7/date_ranges.html`

**Task and scaffold** (`exercises/stage7/long_stays.sql`, same text in `originals/stage7/long_stays.sql`)

```sql
-- Exercise: Nights and lead time
--
-- Long stays need a cleaner in the middle. How long before the stay do people
-- book?
--
-- Task:
--   Return the completed bookings (status is completed) of 5 nights or more,
--   with these columns:
--     - id
--     - nights: the number of days from check_in to check_out
--     - lead_days: the number of days from the date of created_at to check_in
--
-- Check it: press v in sql-learn. Expect 59 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage7/long_stays.sql`)

```sql
SELECT id,
       check_out - check_in AS nights,
       check_in - CAST(created_at AS DATE) AS lead_days
FROM bookings
WHERE status = 'completed'
  AND check_out - check_in >= 5;
```

First rows (id, nights, lead_days): (2, 5, 3); (3, 5, 9); (6, 6, 21). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 59 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): created_at not cast.

  ```sql
  SELECT id, check_out - check_in AS nights, check_in - created_at AS lead_days FROM bookings WHERE status='completed' AND check_out-check_in>=5;
  ```

- Also fails (tested): subtracted the wrong way round.

  ```sql
  SELECT id, check_out - check_in AS nights, CAST(created_at AS DATE) - check_in AS lead_days FROM bookings WHERE status='completed' AND check_out-check_in>=5;
  ```

**Hints**

1. Both answers are one date minus another. For `lead_days`, one of the two is not a date yet.
2. `CAST(created_at AS DATE)` removes the time. Repeat the nights calculation in `WHERE`.
3. ```sql
   SELECT id,
          check_out - check_in AS nights,
          check_in - CAST(created_at AS DATE) AS lead_days
   FROM bookings
   WHERE status = 'completed'
     AND check_out - check_in >= 5;
   ```

### 40. `months_calendar`: Months and missing days

- **Type:** lesson
- **Goal:** Group by month and show the days on which nothing happened.

**Outline**

1. **date_trunc('month', created_at)** moves every moment to the first day of its month. The year stays, so January 2020 and January 2021 do not mix.
2. **It returns a TIMESTAMP in DuckDB**, even for a DATE. Cast it: `CAST(date_trunc('month', created_at) AS DATE) AS month`.
3. **Parts of a date.** `extract(year FROM created_at)`, `dayname(created_at)`.
4. **GROUP BY only shows days that exist.** A day without bookings has no row, so a chart jumps over it.
5. **Make a calendar.** `generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY)` returns one row per day, last day included. Name it: `generate_series(...) AS t(day)`.
6. **Then LEFT JOIN** the bookings to it and count `b.id`. Postgres has the same function; Snowflake and BigQuery build calendars in other ways.

**Diagram:** Bars for bookings on five January days. Above, the empty day is missing and the bars close up. Below, the calendar row is there with a 0. Highlight the 0.

**Worked example**

```sql
SELECT CAST(t.day AS DATE) AS day, COUNT(b.id) AS new_bookings
FROM generate_series(DATE '2020-01-01', DATE '2020-01-05', INTERVAL 1 DAY) AS t(day)
LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
GROUP BY t.day
ORDER BY t.day;
```

```text
┌────────────┬──────────────┐
│    day     │ new_bookings │
│    date    │    int64     │
├────────────┼──────────────┤
│ 2020-01-01 │            2 │
│ 2020-01-02 │            0 │
│ 2020-01-03 │            2 │
│ 2020-01-04 │            2 │
│ 2020-01-05 │            1 │
└────────────┴──────────────┘
```

**Common mistakes**

- Grouping by the month number alone when the data covers more than one year.
- `COUNT(*)` after the calendar join: empty days show 1.

### 41. `bookings_by_month`: Bookings per month

- **Type:** exercise
- **Goal:** Group by month without mixing years.
- **Lesson page:** `lessons/stage7/months_calendar.html`

**Task and scaffold** (`exercises/stage7/bookings_by_month.sql`, same text in `originals/stage7/bookings_by_month.sql`)

```sql
-- Exercise: Bookings per month
--
-- The first chart of the company: bookings per month.
--
-- Task:
--   Return one row per month in which bookings were created, oldest month
--   first.
--   Columns:
--     - month: the first day of the month
--     - bookings: the number of bookings created in that month
--
-- Check it: press v in sql-learn. Expect 6 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage7/bookings_by_month.sql`)

```sql
SELECT CAST(date_trunc('month', created_at) AS DATE) AS month, COUNT(*) AS bookings
FROM bookings
GROUP BY 1
ORDER BY 1;
```

First rows (month, bookings): (2019-12-01, 38); (2020-01-01, 47); (2020-02-01, 43).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 6 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): month number.

  ```sql
  SELECT month(created_at) AS month, COUNT(*) AS bookings FROM bookings GROUP BY 1 ORDER BY 1;
  ```

- Also fails (tested): not sorted by month.

  ```sql
  SELECT date_trunc('month', created_at) AS month, COUNT(*) AS bookings FROM bookings GROUP BY 1 ORDER BY 2;
  ```

**Hints**

1. The data starts in December 2019 and ends in May 2020, so a month number alone sorts December last.
2. `date_trunc('month', created_at)` gives the first day of the month. Group by that same expression, or write `GROUP BY 1` for the first selected column.
3. ```sql
   SELECT CAST(date_trunc('month', created_at) AS DATE) AS month, COUNT(*) AS bookings
   FROM bookings
   GROUP BY 1
   ORDER BY 1;
   ```

### 42. `quiet_days`: Every day of January, zeros included

- **Type:** exercise
- **Goal:** Join data to a generated calendar.
- **Lesson page:** `lessons/stage7/months_calendar.html`

**Task and scaffold** (`exercises/stage7/quiet_days.sql`, same text in `originals/stage7/quiet_days.sql`)

```sql
-- Exercise: Every day of January, zeros included
--
-- The support team wants to know which days were quiet.
--
-- Task:
--   Return one row for each of the 31 days of January 2020, in date order.
--   Columns:
--     - day
--     - bookings: the number of bookings created on that day, 0 if there were
--       none
--
-- Check it: press v in sql-learn. Expect 31 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage7/quiet_days.sql`)

```sql
SELECT CAST(t.day AS DATE) AS day, COUNT(b.id) AS bookings
FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) AS t(day)
LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
GROUP BY t.day
ORDER BY t.day;
```

First rows (day, bookings): (2020-01-01, 2); (2020-01-02, 0); (2020-01-03, 2).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 31 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): COUNT(*).

  ```sql
  SELECT t.day AS day, COUNT(*) AS bookings FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) t(day) LEFT JOIN bookings b ON b.created_at::DATE=t.day GROUP BY t.day ORDER BY t.day;
  ```

- Also fails (tested): grouped without a calendar.

  ```sql
  SELECT created_at::DATE AS day, COUNT(*) AS bookings FROM bookings WHERE created_at>='2020-01-01' AND created_at<'2020-02-01' GROUP BY 1 ORDER BY 1;
  ```

- Also fails (tested): timestamp joined to the day.

  ```sql
  SELECT t.day AS day, COUNT(b.id) AS bookings FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) t(day) LEFT JOIN bookings b ON b.created_at=t.day GROUP BY t.day ORDER BY t.day;
  ```

**Hints**

1. Start from the calendar, not from `bookings`. Every day must exist before you count.
2. `LEFT JOIN bookings` on the date of `created_at`. Count `b.id` so an empty day gives 0.
3. ```sql
   FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) AS t(day)
   LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
   GROUP BY t.day
   ORDER BY t.day;
   ```

   Select `CAST(t.day AS DATE) AS day` and `COUNT(b.id) AS bookings`.

### Quiz topics: `quiz/stage7.yaml`

- Which moment `'2020-01-31'` means against a timestamp
- The safe way to filter a month
- What DATE minus DATE returns
- `date_trunc` compared with the month number
- Why GROUP BY hides empty days
- `COUNT(b.id)` after a calendar join
- Casting a timestamp to a date

## Stage 8 — Window functions

### 43. `window_basics`: OVER and PARTITION BY

- **Type:** lesson
- **Goal:** Add a group's value to each row without losing the rows.

**Outline**

1. **GROUP BY folds rows. A window function keeps them.** `AVG(price_per_night) OVER (PARTITION BY city_id)` writes the city's average next to every listing.
2. **OVER ()** with nothing inside looks at the whole result.
3. **PARTITION BY** splits the rows into groups. The calculation starts again in each group.
4. **When it runs.** After `WHERE`, `GROUP BY` and `HAVING`. So `WHERE` decides which rows the window sees, and a window function cannot stand in `WHERE`.
5. **A share of the total.** `100.0 * COUNT(*) / SUM(COUNT(*)) OVER ()` after a `GROUP BY`.

**Diagram:** Four listings in two cities. Left: GROUP BY gives 2 rows. Right: OVER (PARTITION BY city_id) keeps 4 rows and adds an average column. Highlight the added column.

**Worked example**

```sql
SELECT title, city_id, price_per_night,
       MAX(price_per_night) OVER (PARTITION BY city_id) AS city_max
FROM listings
WHERE city_id IN (5, 6)
ORDER BY city_id, id;
```

```text
┌─────────────────────┬─────────┬─────────────────┬───────────────┐
│        title        │ city_id │ price_per_night │   city_max    │
│       varchar       │  int32  │  decimal(10,2)  │ decimal(10,2) │
├─────────────────────┼─────────┼─────────────────┼───────────────┤
│ Citadel Guesthouse  │       5 │           33.00 │         95.00 │
│ Perfume River House │       5 │           58.00 │         95.00 │
│ Garden Villa Hue    │       5 │           95.00 │         95.00 │
│ Quiet lake Cabin    │       6 │           47.00 │         64.00 │
│ Pine Hill Cottage   │       6 │           64.00 │         64.00 │
│ Flower Garden Room  │       6 │           31.00 │         64.00 │
└─────────────────────┴─────────┴─────────────────┴───────────────┘
```

**Common mistakes**

- Expecting a window function to remove rows.
- Filtering first and then wondering why the average changed: the window sees only what `WHERE` kept.

### 44. `price_vs_city`: Price against the city average

- **Type:** exercise
- **Goal:** Compare each row with its group.
- **Lesson page:** `lessons/stage8/window_basics.html`

**Task and scaffold** (`exercises/stage8/price_vs_city.sql`, same text in `originals/stage8/price_vs_city.sql`)

```sql
-- Exercise: Price against the city average
--
-- A price means little until you compare it with its neighbours.
--
-- Task:
--   Return one row per active listing with these columns:
--     - title
--     - city_id
--     - price_per_night
--     - city_avg: the average price of the active listings in the same city,
--       rounded to 2 decimals
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage8/price_vs_city.sql`)

```sql
SELECT title, city_id, price_per_night,
       ROUND(AVG(price_per_night) OVER (PARTITION BY city_id), 2) AS city_avg
FROM listings
WHERE is_active;
```

First rows (title, city_id, price_per_night, city_avg): (Old Quarter Loft, 1, 42.00, 47.25); (Lakeside Room, 1, 35.00, 47.25); (West Lake Family House, 1, 88.00, 47.25). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 21 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): average of all cities.

  ```sql
  SELECT title, city_id, price_per_night, ROUND(AVG(price_per_night) OVER (),2) AS city_avg FROM listings WHERE is_active;
  ```

- Also fails (tested): inactive listings in the average.

  ```sql
  SELECT * FROM (SELECT title, city_id, price_per_night, ROUND(AVG(price_per_night) OVER (PARTITION BY city_id),2) AS city_avg FROM listings) t WHERE title IN (SELECT title FROM listings WHERE is_active);
  ```

**Hints**

1. You keep every active listing, so `GROUP BY` is the wrong tool. Add a column with `OVER`.
2. `AVG(...) OVER (PARTITION BY city_id)` is the city's average. Put `ROUND` around the whole expression. `WHERE` runs first, so the inactive listings are already gone.
3. ```sql
   ROUND(AVG(price_per_night) OVER (PARTITION BY city_id), 2) AS city_avg
   ```

### 45. `ranking`: ROW_NUMBER, RANK and top N per group

- **Type:** lesson
- **Goal:** Number rows inside each group and keep the first ones.

**Outline**

1. **ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC)** numbers the rows 1, 2, 3 in each city.
2. **Ties.** `ROW_NUMBER` gives 1, 2, 3. `RANK` gives 1, 2, 2, 4. `DENSE_RANK` gives 1, 2, 2, 3. With `ROW_NUMBER`, add a tie-breaker or the choice is random.
3. **Filter in a second step.** Put the numbering in a CTE, then `WHERE position <= 2`.
4. **QUALIFY** does it in one step: `QUALIFY ROW_NUMBER() OVER (...) = 1`. It works in DuckDB, Snowflake and BigQuery, not in Postgres.
5. **The latest row per key.** Order by time, newest first, and keep number 1. dbt projects use it all the time to remove duplicates.

**Diagram:** The four Hoi An listings (55, 38, 38, 12) with three columns beside them: ROW_NUMBER 1 2 3 4, RANK 1 2 2 4, DENSE_RANK 1 2 2 3. Highlight the tie.

**Worked example**

```sql
SELECT title, price_per_night,
       ROW_NUMBER() OVER (ORDER BY price_per_night DESC, id) AS row_number,
       RANK() OVER (ORDER BY price_per_night DESC) AS rank,
       DENSE_RANK() OVER (ORDER BY price_per_night DESC) AS dense_rank
FROM listings
WHERE city_id = 4
ORDER BY row_number;
```

```text
┌─────────────────────┬─────────────────┬────────────┬───────┬────────────┐
│        title        │ price_per_night │ row_number │ rank  │ dense_rank │
│       varchar       │  decimal(10,2)  │   int64    │ int64 │   int64    │
├─────────────────────┼─────────────────┼────────────┼───────┼────────────┤
│ Lantern House       │           55.00 │          1 │     1 │          1 │
│ Rice Field Homestay │           38.00 │          2 │     2 │          2 │
│ Tailor Street Room  │           38.00 │          3 │     2 │          2 │
│ An Bang Tent        │           12.00 │          4 │     4 │          3 │
└─────────────────────┴─────────────────┴────────────┴───────┴────────────┘
```

**Common mistakes**

- `WHERE ROW_NUMBER() OVER (...) = 1` fails: `WHERE clause cannot contain window functions!`.
- Leaving out the tie-breaker: the result can change from run to run.

### 46. `top_two_per_city`: The two most expensive listings per city

- **Type:** exercise
- **Goal:** Pick the top N of each group.
- **Lesson page:** `lessons/stage8/ranking.html`

**Task and scaffold** (`exercises/stage8/top_two_per_city.sql`, same text in `originals/stage8/top_two_per_city.sql`)

```sql
-- Exercise: The two most expensive listings per city
--
-- The home page shows two premium listings for each city.
--
-- Task:
--   For each city with listings, return its two most expensive listings. If
--   prices are equal, the lower id comes first.
--   Columns: city_id, title, price_per_night, position (1 for the most
--   expensive, 2 for the next).
--
-- Check it: press v in sql-learn. Expect 12 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage8/top_two_per_city.sql`)

```sql
WITH ranked AS (
    SELECT city_id, title, price_per_night,
           ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC, id) AS position
    FROM listings
)
SELECT city_id, title, price_per_night, position
FROM ranked
WHERE position <= 2;
```

First rows (city_id, title, price_per_night, position): (3, Han River Penthouse, 210.00, 1); (3, My Khe Villa, 145.00, 2); (6, Pine Hill Cottage, 64.00, 1). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 12 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): RANK keeps three rows in Hoi An.

  ```sql
  WITH r AS (SELECT city_id, title, price_per_night, RANK() OVER (PARTITION BY city_id ORDER BY price_per_night DESC) AS position FROM listings) SELECT city_id, title, price_per_night, position FROM r WHERE position<=2;
  ```

- Also fails (tested): no PARTITION BY.

  ```sql
  WITH r AS (SELECT city_id, title, price_per_night, ROW_NUMBER() OVER (ORDER BY price_per_night DESC, id) AS position FROM listings) SELECT city_id, title, price_per_night, position FROM r WHERE position<=2;
  ```

**Hints**

1. `LIMIT 2` gives two rows in total. You need two per city, so number the rows inside each city first.
2. Number them in a CTE with `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`. Add `id` as the tie-breaker. Filter outside the CTE.
3. ```sql
   WITH ranked AS (
       SELECT city_id, title, price_per_night,
              ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC, id) AS position
       FROM listings
   )
   SELECT city_id, title, price_per_night, position
   FROM ranked
   WHERE position <= 2;
   ```

### 47. `latest_booking`: Each guest's latest booking

- **Type:** exercise
- **Goal:** Keep one row per key, the newest.
- **Lesson page:** `lessons/stage8/ranking.html`

**Task and scaffold** (`exercises/stage8/latest_booking.sql`, same text in `originals/stage8/latest_booking.sql`)

```sql
-- Exercise: Each guest's latest booking
--
-- Support opens a chat and wants the guest's last booking. One guest clicked
-- twice in the same second.
--
-- Task:
--   Return one row per user who has bookings: the most recently created
--   booking. If two were created at the same moment, take the higher id.
--   Columns: user_id, booking_id, created_at.
--
-- Check it: press v in sql-learn. Expect 27 rows.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage8/latest_booking.sql`)

```sql
WITH numbered AS (
    SELECT user_id, id AS booking_id, created_at,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
    FROM bookings
)
SELECT user_id, booking_id, created_at
FROM numbered
WHERE n = 1;
```

First rows (user_id, booking_id, created_at): (12, 131, 2020-03-02 17:37:00); (20, 226, 2020-05-21 15:39:00); (4, 232, 2020-05-23 14:33:00). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 27 rows as the solution, in any order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): ties return two rows.

  ```sql
  SELECT b.user_id, b.id AS booking_id, b.created_at FROM bookings b JOIN (SELECT user_id, MAX(created_at) AS m FROM bookings GROUP BY user_id) x ON x.user_id=b.user_id AND x.m=b.created_at;
  ```

- Also fails (tested): oldest booking.

  ```sql
  WITH n AS (SELECT user_id, id AS booking_id, created_at, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at, id) AS n FROM bookings) SELECT user_id, booking_id, created_at FROM n WHERE n=1;
  ```

**Hints**

1. Number each user's bookings from newest to oldest. Which number do you keep?
2. `PARTITION BY user_id ORDER BY created_at DESC, id DESC`. The second part settles the double click.
3. ```sql
   ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
   ```

   Put it in a CTE and keep `n = 1`. In DuckDB you can also write `QUALIFY ROW_NUMBER() OVER (...) = 1`.

### 48. `running_lag`: Running totals and LAG

- **Type:** lesson
- **Goal:** Add up over time and compare a row with the one before it.

**Outline**

1. **Running total.** `SUM(revenue) OVER (ORDER BY day)` adds everything up to the current row. The `ORDER BY` inside `OVER` makes it run.
2. **Equal rows count together.** Rows with the same `ORDER BY` value get the same total. Reduce to one row per day first, or add `ROWS UNBOUNDED PRECEDING` and a tie-breaker in `ORDER BY`.
3. **LAG(x)** reads the value from the row before. `LEAD(x)` reads the row after. The first row has no row before it, so it gets NULL.
4. **Growth.** `100.0 * (bookings - previous) / previous`.
5. **Two steps.** Group to one row per month in a CTE, then apply the window to that result.

**Diagram:** Six month rows with an arrow from each bookings value down to the next row's `previous` column, and NULL in the first. Highlight the NULL.

**Worked example**

```sql
WITH monthly AS (
    SELECT CAST(date_trunc('month', signed_up_on) AS DATE) AS month, COUNT(*) AS signups
    FROM users
    GROUP BY 1
)
SELECT month, signups,
       SUM(signups) OVER (ORDER BY month) AS total_so_far,
       LAG(signups) OVER (ORDER BY month) AS previous
FROM monthly
ORDER BY month;
```

```text
┌────────────┬─────────┬──────────────┬──────────┐
│   month    │ signups │ total_so_far │ previous │
│    date    │  int64  │    int128    │  int64   │
├────────────┼─────────┼──────────────┼──────────┤
│ 2019-10-01 │      22 │           22 │     NULL │
│ 2019-11-01 │      18 │           40 │       22 │
└────────────┴─────────┴──────────────┴──────────┘
```

**Common mistakes**

- Leaving `ORDER BY` out of `OVER`: every row shows the grand total.
- The final `ORDER BY` sorts the output. The one inside `OVER` sets the order of the calculation. You usually need both.

### 49. `running_revenue`: Running revenue in January

- **Type:** exercise
- **Goal:** Build a running total on top of a daily sum.
- **Lesson page:** `lessons/stage8/running_lag.html`

**Task and scaffold** (`exercises/stage8/running_revenue.sql`, same text in `originals/stage8/running_revenue.sql`)

```sql
-- Exercise: Running revenue in January
--
-- Did January reach the target, and on which day?
--
-- Task:
--   Use the payments with the status paid that were created in January 2020.
--   Return one row per day that has any, in date order, with these columns:
--     - day
--     - revenue: the sum of amount on that day
--     - running_revenue: the sum from the start of January up to and including
--       that day
--
-- Check it: press v in sql-learn. Expect 23 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage8/running_revenue.sql`)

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

First rows (day, revenue, running_revenue): (2020-01-01, 446.60, 446.60); (2020-01-03, 105.00, 551.60); (2020-01-04, 42.00, 593.60).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 23 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): no ORDER BY in OVER.

  ```sql
  WITH d AS (SELECT created_at::DATE AS day, SUM(amount) AS revenue FROM payments WHERE status='paid' AND created_at>='2020-01-01' AND created_at<'2020-02-01' GROUP BY 1) SELECT day, revenue, SUM(revenue) OVER () AS running_revenue FROM d ORDER BY day;
  ```

- Also fails (tested): December included in the total.

  ```sql
  WITH d AS (SELECT created_at::DATE AS day, SUM(amount) AS revenue FROM payments WHERE status='paid' GROUP BY 1), r AS (SELECT day, revenue, SUM(revenue) OVER (ORDER BY day) AS running_revenue FROM d) SELECT * FROM r WHERE day BETWEEN '2020-01-01' AND '2020-01-31' ORDER BY day;
  ```

**Hints**

1. Two steps. First one row per day with its revenue. Then a running total over those rows.
2. Step one is a CTE with `GROUP BY` the day and the safe January range from Stage 7. Step two is `SUM(revenue) OVER (ORDER BY day)`.
3. ```sql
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

### 50. `month_over_month`: Month over month

- **Type:** exercise
- **Goal:** Compare each month with the one before.
- **Lesson page:** `lessons/stage8/running_lag.html`

**Task and scaffold** (`exercises/stage8/month_over_month.sql`, same text in `originals/stage8/month_over_month.sql`)

```sql
-- Exercise: Month over month
--
-- Linh asks the question every founder asks: are we growing?
--
-- Task:
--   Return one row per month in which bookings were created, oldest first,
--   with these columns:
--     - month: the first day of the month
--     - bookings: the number of bookings created
--     - previous: the number in the month before (NULL for the first month)
--     - change_pct: the change from the month before in percent, rounded to 1
--       decimal (NULL for the first month)
--
-- Check it: press v in sql-learn. Expect 6 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage8/month_over_month.sql`)

```sql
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
```

First rows (month, bookings, previous, change_pct): (2019-12-01, 38, NULL, NULL); (2020-01-01, 47, 38, 23.7); (2020-02-01, 43, 47, -8.5).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 6 rows as the solution, in the same order.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): divided by this month.

  ```sql
  WITH m AS (SELECT date_trunc('month', created_at) AS month, COUNT(*) AS bookings FROM bookings GROUP BY 1), p AS (SELECT *, LAG(bookings) OVER (ORDER BY month) AS previous FROM m) SELECT month, bookings, previous, ROUND(100.0*(bookings-previous)/bookings,1) AS change_pct FROM p ORDER BY month;
  ```

- Also fails (tested): LEAD instead of LAG.

  ```sql
  WITH m AS (SELECT date_trunc('month', created_at) AS month, COUNT(*) AS bookings FROM bookings GROUP BY 1), p AS (SELECT *, LEAD(bookings) OVER (ORDER BY month) AS previous FROM m) SELECT month, bookings, previous, ROUND(100.0*(bookings-previous)/previous,1) AS change_pct FROM p ORDER BY month;
  ```

**Hints**

1. You wrote the first step in Stage 7: bookings per month. Put it in a CTE.
2. `LAG(bookings) OVER (ORDER BY month)` is the month before. Give it a name in a second CTE so you can use it in the percentage.
3. ```sql
   with_previous AS (
       SELECT month, bookings, LAG(bookings) OVER (ORDER BY month) AS previous
       FROM monthly
   )
   SELECT month, bookings, previous,
          ROUND(100.0 * (bookings - previous) / previous, 1) AS change_pct
   FROM with_previous
   ORDER BY month;
   ```

### Quiz topics: `quiz/stage8.yaml`

- How a window differs from GROUP BY
- What PARTITION BY does
- ROW_NUMBER, RANK and DENSE_RANK on a tie
- Why a window function cannot stand in WHERE
- Why the latest-row pattern needs a tie-breaker
- What ORDER BY inside OVER changes
- What LAG returns on the first row
- Where QUALIFY works

## Stage 9 — Query plans and a final report

### 51. `query_plans`: Reading a query plan

- **Type:** lesson
- **Goal:** Read EXPLAIN from the bottom up and spot the two problems that matter most.

**Outline**

1. **A plan** is the list of steps the database chose. `EXPLAIN SELECT ...` shows it with estimates. `EXPLAIN ANALYZE SELECT ...` runs the query and shows the real row counts.
2. **Read from the bottom up.** Data starts at the scans and flows to the top step. `EXPLAIN ANALYZE` draws a `Summary` box above it, which is not a step.
3. **The steps to know.** Scan (reads a table: `Seq Scan` in EXPLAIN, `Table Scan` in EXPLAIN ANALYZE), Hash Join, Hash Group By, Top N, Cross Product.
4. **Inside a scan.** `Projections` are the columns it passes up. A column used only in a filter is read too, but may not be listed. `Filters` are the conditions tested while reading. Fewer columns and earlier filters mean less work. In a warehouse that charges by data read, they also mean a smaller bill.
5. **Problem 1: Cross Product.** Every row meets every row. It almost always means a forgotten join condition.
6. **Problem 2: a filter the scan cannot skip with.** A plain range on `created_at` lets the database skip blocks of rows by their minimum and maximum. A test on text made from the date does not.
7. **DuckDB helps you.** It rewrites `CAST(created_at AS DATE) = ...` and `date_trunc('month', created_at) = ...` into ranges by itself. It cannot do that for `strftime`. Not every database does this, so write the range yourself.
8. **Size matters.** 240 rows are instant either way. Compare the steps, not the times: times change from run to run.

**Diagram:** The Hash Join plan below redrawn by hand, arrows going up, with the row counts on them (183 and 22 into the join, 183 out). Highlight `Filters`.

**Worked example**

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

`Filters: id <= 22` on listings is DuckDB's own idea: no booking has a listing_id above 22.

**Common mistakes**

- Judging a query by its time on a tiny table.
- Reading the estimates (`~80 rows`) as facts. Use `EXPLAIN ANALYZE` for real counts.

### 52. `read_plan`: Read a plan

- **Type:** exercise
- **Goal:** Find the join type and the real row counts in a plan.
- **Lesson page:** `lessons/stage9/query_plans.html`

**Task and scaffold** (`exercises/stage9/read_plan.sql`, same text in `originals/stage9/read_plan.sql`)

```sql
-- Exercise: Read a plan
--
-- You cannot fix a plan you cannot read.
--
-- Task:
--   Run this file in your second tab. Its first statement prints the plan of a
--   query that counts the active listings per city.
--   Then replace the three NULLs in the last statement with what you read:
--     - join_step: the name of the join step, as text in single quotes,
--       exactly as in the plan
--     - listing_rows: how many rows come out of the scan of listings
--     - result_rows: how many rows come out of the step at the top
--
-- Check it: press v in sql-learn. Expect 1 row.

EXPLAIN ANALYZE
SELECT c.name, COUNT(*)
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id
WHERE l.is_active
GROUP BY c.name;

-- TODO: replace each NULL with what the plan shows.
SELECT NULL AS join_step,
       NULL AS listing_rows,
       NULL AS result_rows;
```

**Solution** (`solutions/stage9/read_plan.sql`)

```sql
SELECT 'Hash Join' AS join_step, 21 AS listing_rows, 6 AS result_rows;
```

First row (join_step, listing_rows, result_rows): (Hash Join, 21, 6).

**Verifier**

- `query_result`: same column names and the same 1 row as the solution, in any order.
- Untouched scaffold fails: its one row holds three NULLs.
- Also fails (tested): the full table size instead of the filtered rows.

  ```sql
  SELECT 'Hash Join' AS join_step, 24 AS listing_rows, 6 AS result_rows;
  ```

**Hints**

1. Read from the bottom. Each scan box names its table on the `Table:` line and ends with its row count.
2. The join box sits above the two scans. Its title is the answer to the first question. The top step is the box just below `Summary`. Its row count shows how many cities came out.
3. The join step is `'Hash Join'`. The `listings` scan ends with the number of active listings, and the top step with the number of cities that have one. Check both with a `COUNT` if you are unsure.

### 53. `cross_product`: Find the missing join

- **Type:** exercise
- **Goal:** Use the plan to find and repair a cross product.
- **Lesson page:** `lessons/stage9/query_plans.html`

**Task and scaffold** (`exercises/stage9/cross_product.sql`, same text in `originals/stage9/cross_product.sql`)

```sql
-- Exercise: Find the missing join
--
-- Every confirmed booking shows up once per city. Run the query with EXPLAIN
-- in front and look for Cross Product.
--
-- Task:
--   Repair the query so it returns one row per confirmed booking with the city
--   of its listing.
--   Columns: booking_id, city.
--   The plan must no longer contain a cross product.
--
-- Check it: press v in sql-learn. Expect 21 rows.

-- This query runs, but every booking appears 8 times. Repair it.
SELECT b.id AS booking_id, c.name AS city
FROM bookings AS b, listings AS l, cities AS c
WHERE l.id = b.listing_id
  AND b.status = 'confirmed';
```

**Solution** (`solutions/stage9/cross_product.sql`)

```sql
SELECT b.id AS booking_id, c.name AS city
FROM bookings AS b
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
```

First rows (booking_id, city): (198, Da Lat); (204, Da Lat); (209, Da Nang). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 21 rows as the solution, in any order.
- `plan_lacks`: pattern `CROSS_PRODUCT`. Message: "The plan still has a Cross Product. Give every joined table an ON condition."
- Untouched scaffold fails: it returns 168 rows: 21 bookings times 8 cities.
- Also fails (tested): cities joined to the wrong key.

  ```sql
  SELECT b.id AS booking_id, c.name AS city FROM bookings b JOIN listings l ON l.id=b.listing_id JOIN cities c ON c.id=b.listing_id WHERE b.status='confirmed';
  ```

- Also fails (tested): DISTINCT instead of a join.

  ```sql
  SELECT DISTINCT b.id AS booking_id, c.name AS city FROM bookings b, listings l, cities c WHERE l.id=b.listing_id AND b.status='confirmed';
  ```

**Hints**

1. The tables are listed with commas, and the join conditions sit in `WHERE`. Three tables need two join conditions. Count them.
2. Nothing connects `cities` to `listings`. Write the joins with `JOIN ... ON`, so a forgotten condition cannot hide.
3. ```sql
   FROM bookings AS b
   JOIN listings AS l ON l.id = b.listing_id
   JOIN cities AS c ON c.id = l.city_id
   WHERE b.status = 'confirmed';
   ```

### 54. `range_filter`: Give the scan a range

- **Type:** exercise
- **Goal:** Rewrite a filter so the scan can use it.
- **Lesson page:** `lessons/stage9/query_plans.html`

**Task and scaffold** (`exercises/stage9/range_filter.sql`, same text in `originals/stage9/range_filter.sql`)

```sql
-- Exercise: Give the scan a range
--
-- The query below is right but turns every timestamp into text first. On a
-- billion rows that is slow and expensive.
--
-- Task:
--   Rewrite the WHERE so the query returns the same rows without strftime.
--   Compare created_at itself with two dates.
--   Columns: id, listing_id.
--   The scan's Filters line in EXPLAIN must show a range on created_at.
--
-- Check it: press v in sql-learn. Expect 34 rows.

-- This query is correct. Rewrite its WHERE as a range.
SELECT id, listing_id
FROM bookings
WHERE strftime(created_at, '%Y-%m') = '2020-04';
```

**Solution** (`solutions/stage9/range_filter.sql`)

```sql
SELECT id, listing_id
FROM bookings
WHERE created_at >= '2020-04-01' AND created_at < '2020-05-01';
```

First rows (id, listing_id): (164, 19); (165, 6); (166, 3). The order is not part of the check.

**Verifier**

- `query_result`: same column names and the same 34 rows as the solution, in any order.
- `plan_matches`: pattern `created_at >= '2020-04-01[^)]*\) AND \(created_at <`. DuckDB always prints the lower bound first. Message: "Right rows, but not a plain range on created_at yet. Compare created_at itself, with >= the first day and < the first day of the next month."
- Untouched scaffold fails: the rows are right, so `query_result` passes, but `plan_matches` fails: the scan's filter is the `strftime` test.
- Also fails (tested): BETWEEN loses April 30.

  ```sql
  SELECT id, listing_id FROM bookings WHERE created_at BETWEEN '2020-04-01' AND '2020-04-30';
  ```

- Also fails (tested): text function kept.

  ```sql
  SELECT id, listing_id FROM bookings WHERE left(CAST(created_at AS VARCHAR), 7) = '2020-04';
  ```

- Also fails (tested): a lower bound, but the text function still does the rest.

  ```sql
  SELECT id, listing_id FROM bookings WHERE created_at >= '2020-04-01' AND strftime(created_at, '%Y-%m') = '2020-04';
  ```

**Hints**

1. Run the query with `EXPLAIN` in front and read the `Filters` line. It holds the text function.
2. You wrote a safe month range in Stage 7. Which two dates enclose April 2020?
3. ```sql
   WHERE created_at >= '2020-04-01' AND created_at < '2020-05-01';
   ```

### 55. `city_report`: The founder's report

- **Type:** exercise
- **Goal:** Combine joins, CTEs, zeros, money and ranking in one correct query.
- **Lesson page:** `lessons/stage9/query_plans.html`

**Task and scaffold** (`exercises/stage9/city_report.sql`, same text in `originals/stage9/city_report.sql`)

```sql
-- Exercise: The founder's report
--
-- Linh's last question of the month: how is each city doing? This uses every
-- stage.
--
-- Task:
--   Return one row per city, all 8 of them, sorted by revenue_rank and then by
--   city. Columns:
--     - city: the city name
--     - bookings: the number of its bookings that are not cancelled, 0 if
--       there are none
--     - paid_revenue: the sum of its payments with the status paid, 0 if there
--       are none
--     - revenue_rank: its rank by paid_revenue, highest first; equal cities
--       share a rank and the next rank is skipped (RANK)
--
-- Check it: press v in sql-learn. Expect 8 rows, in the order asked for.

-- TODO: write your query below this line.
```

**Solution** (`solutions/stage9/city_report.sql`)

```sql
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
```

First rows (city, bookings, paid_revenue, revenue_rank): (Da Nang, 42, 8357.80, 1); (Da Lat, 36, 5806.50, 2); (Hanoi, 43, 5549.45, 3).

**Verifier**

- `query_result`, `ordered: true`: same column names and the same 8 rows as the solution, in the same order.
- `sql_matches`: pattern `\brank\s*\(`. Message: "Right numbers. Now rank the cities with RANK(), as the task asks." The only tie is in last place, so the rows alone cannot tell RANK from DENSE_RANK.
- Untouched scaffold fails: it holds only comments, so there is no statement to run.
- Also fails (tested): payments joined directly: fan-out.

  ```sql
  WITH x AS (SELECT c.name AS city, COUNT(b.id) AS bookings, COALESCE(SUM(p.amount),0) AS paid_revenue FROM cities c LEFT JOIN listings l ON l.city_id=c.id LEFT JOIN bookings b ON b.listing_id=l.id AND b.status<>'cancelled' LEFT JOIN payments p ON p.booking_id=b.id AND p.status='paid' GROUP BY c.name) SELECT *, RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank FROM x ORDER BY revenue_rank, city;
  ```

- Also fails (tested): inner joins lose two cities.

  ```sql
  WITH y AS (SELECT booking_id, SUM(amount) AS paid FROM payments WHERE status='paid' GROUP BY 1), x AS (SELECT c.name AS city, COUNT(b.id) AS bookings, COALESCE(SUM(y.paid),0) AS paid_revenue FROM cities c JOIN listings l ON l.city_id=c.id JOIN bookings b ON b.listing_id=l.id AND b.status<>'cancelled' LEFT JOIN y ON y.booking_id=b.id GROUP BY c.name) SELECT *, RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank FROM x ORDER BY revenue_rank, city;
  ```

- Also fails (tested): DENSE_RANK in place of RANK.

  ```sql
  WITH y AS (SELECT booking_id, SUM(amount) AS paid FROM payments WHERE status='paid' GROUP BY 1), x AS (SELECT c.name AS city, COUNT(b.id) AS bookings, COALESCE(SUM(y.paid),0) AS paid_revenue FROM cities c LEFT JOIN listings l ON l.city_id=c.id LEFT JOIN bookings b ON b.listing_id=l.id AND b.status<>'cancelled' LEFT JOIN y ON y.booking_id=b.id GROUP BY c.name) SELECT *, DENSE_RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank FROM x ORDER BY revenue_rank, city;
  ```

**Hints**

1. Build it in steps and run each one: paid money per booking (Stage 6), one row per city with zeros (Stage 4), then the rank (Stage 8).
2. First CTE: `payments` summed to one row per booking. Second CTE: `cities` with three `LEFT JOIN`s, the not-cancelled test in `ON`, `COUNT(b.id)` and `COALESCE(SUM(...), 0)`.
3. ```sql
   FROM cities AS c
   LEFT JOIN listings AS l ON l.city_id = c.id
   LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status <> 'cancelled'
   LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
   GROUP BY c.name
   ```

   Then select from that CTE with `RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank`.

### 56. `next_steps`: Where to go next

- **Type:** lesson
- **Goal:** Know what you can do now and which course comes next.

**Outline**

1. **What you can do.** One line per stage, as a checklist to test yourself against.
2. **Five habits.** State the grain. Count before and after a join. Ask what NULL does. Use half-open date ranges. Break ties.
3. **What this course left out.** Changing data (`INSERT`, `UPDATE`, `DELETE`), creating tables, set operators (`UNION`), JSON and recursive CTEs. Name them so the reader can look them up.
4. **Your next course.** Learn Python, then Learn Docker, then the tool courses. The Snowflake course (https://github.com/marks-mentorships/learn_snowflake) and the AI agents course (https://github.com/marks-mentorships/learn_ai_agents) both use the SQL from here.

**Diagram:** The learning path as a line of boxes: terminal, git, SQL (highlighted, ticked), Python, Docker, tool courses, capstone.

### Quiz topics: `quiz/stage9.yaml`

- The direction to read a plan in
- EXPLAIN compared with EXPLAIN ANALYZE
- What a Cross Product usually means
- What `Projections` and `Filters` tell you
- Why a range beats a function on the column
- Why times on a small table prove little
- Choosing tools for a report: CTE, LEFT JOIN, window
