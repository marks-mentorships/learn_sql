# Course card: Learn SQL

SQL on a local DuckDB database, for complete beginners. The learner writes one query per
`.sql` file. The course runs it and compares its rows with the expected rows.

- **Command:** `sql-learn`, installed in the course's `.venv`. From your shell, run it as
  `.venv/bin/sql-learn`. If `.venv` is missing, the learner has not installed the course yet:
  send them to "Start" in `README.md`.
- **Stages and place:** `.venv/bin/sql-learn list`. `>>` marks the item the course is on. Its
  id is the first line of `progress.txt` after the warning (no file yet: the first item).
- **Files of an item:** exercise `exercises/stageN/<id>.sql`, with the task in the comment at
  the top. Hints `hints/stageN/<id>.md`. Lesson pages `lessons/stageN/*.md` (not the `.html`).
- **Check:** `.venv/bin/sql-learn verify`. It checks only the item the course is on. It exits
  with 0 on a fail too: read the `PASS` and `FAIL` lines. A pass is saved in the learner's
  progress.
- **See the rows of a query:**
  `.venv/bin/duckdb -no-agent -readonly homestay.duckdb -f exercises/stageN/<id>.sql`.
  The learner types it without `.venv/bin/` and `-no-agent`, in their second terminal tab.
- **Must be running:** nothing. `homestay.duckdb` exists once the learner did item 3, "Build
  the database".
- **Move to another item:** the learner types `sql-learn --go <number from list>` in the
  course tab. Do not run it yourself: it opens the course screen. A jump is safe once Stage 0
  is done.
- **Skill map:** the 10 stages from `list`, one line each.
- **Closed, never open:** `solutions/`, `SPEC.md`, `curriculum.yaml`, `tests/`, and the
  `answer` and `explanation` lines in `quiz/`.
- **Your eyes only, never show or reword:** `hints/` (Hint 3 is the solution) and the quiz
  prompts. Read prompts only with `grep "prompt:" quiz/stageN.yaml`, and change the numbers
  when you use one.
- **Open:** `README.md`, `GLOSSARY.md`, `lessons/`, `exercises/`, `originals/` (the untouched
  exercise files), `data/` (the tables are created in `data/load.sql`).
