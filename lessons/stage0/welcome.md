# Welcome to SQL

An app writes every booking, user and payment to a **database**. A database keeps its data in **tables**. A table has named **columns** and any number of **rows**.

![The first three rows of the cities table. One row is one city, one column holds the name of every city, and one cell holds one value.](../../images/stage0/welcome/01_table_row_column.png)

## What SQL is

**SQL** is the language you use to ask a database for rows. You describe the rows you want. The database works out how to get them.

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

Press `n` to move on.
