# Welcome to SQL

You will run queries yourself after the Stage 0 exercise **Build the database**. For now, read.

## What a database is

An app writes every booking, user and payment to a **database**. A database keeps its data in **tables**. A table has named **columns** and any number of **rows**. Each column also has a **type**, such as whole number, text or date.

![The first three rows of the cities table. One row is one city, one column holds the name of every city, and one cell holds one value.](../../images/stage0/welcome/01_table_row_column.png)

## What SQL is

**SQL** is the language you use to ask a database for rows. You describe the rows you want. The database works out how to get them.

One SQL statement that returns rows is a **query**. This query asks for the name and region of every city:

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

Read it word by word:

| Part | Meaning |
| --- | --- |
| `SELECT` | Give me these columns |
| `name, region` | The columns you want, in this order, with commas between them |
| `FROM` | Take them from this table |
| `cities` | The table |
| `;` | The query ends here |

The result has one line per row. Under each column name, DuckDB shows the type. `varchar` means text.

SQL keywords also work in lower case. This course writes them in upper case so you can tell them apart from names.

## DuckDB

**DuckDB** is the database in this course. It runs inside one program and keeps everything in one file. There is no server, no account and no password.

Most of the SQL you learn also works in Snowflake, BigQuery and Postgres. The lessons say so when something is DuckDB only or differs.

## Your job in this course

You are the first analyst at a small homestay booking company. A homestay is a room or a house that guests rent for a few nights. Linh, the founder, asks questions. You answer with queries.

## Common mistakes

**A missing comma does not always raise an error.** This query forgot the comma between `id` and `name`:

```sql
SELECT id name, region FROM cities;
```

```text
┌───────┬─────────┐
│ name  │ region  │
│ int32 │ varchar │
├───────┼─────────┤
│     1 │ North   │
│     2 │ South   │
│     3 │ Central │
│     4 │ Central │
│     5 │ Central │
│     6 │ Central │
│     7 │ North   │
│     8 │ North   │
└───────┴─────────┘
```

DuckDB read `id name` as "the column `id`, shown under the heading `name`". You get numbers where you wanted city names. Read the headings and the values of every result.

**A comma before `FROM`.** DuckDB accepts `SELECT name, region, FROM cities;`. Postgres and some other databases reject it. Leave out the comma after the last column.

Press `n` to move on.
