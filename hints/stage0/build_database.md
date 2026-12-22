## Hint 1

The file is built by one command in your second tab. Check that `pwd` ends in `learn_sql` and that your prompt shows the virtual environment.

## Hint 2

The command is `duckdb`, then the database file to create, then `-f` and the SQL file to run. The SQL file is `data/load.sql`.

## Hint 3

```bash
cd ~/learn_sql
source .venv/bin/activate
duckdb homestay.duckdb -f data/load.sql
```
