# Learn SQL

An interactive course that teaches SQL in your terminal, from your first `SELECT` to window functions and query plans. You write queries in `.sql` files, and the course checks the rows they return. Everything runs on your own computer with [DuckDB](https://duckdb.org/). No account, no server, no Docker.

You are the first analyst at a small homestay booking company. The founder asks questions, and you answer them from five tables: cities, users, listings, bookings and payments.

## Who it is for

Complete beginners in SQL who want to become a data analyst, analytics engineer or data engineer. You should be able to move around in a terminal and edit a file. If not, take [learn_terminal](https://github.com/marks-mentorships/learn_terminal) first.

## What you'll be able to do

- Pick, filter and sort rows, and handle missing values (NULL) without losing data
- Group and count, and tell `WHERE` from `HAVING`
- Join tables, keep the rows without a match, and spot a join that counts money twice
- Split a long query into steps with CTEs
- Filter a month without losing its last day, and show the days on which nothing happened
- Rank, compare and add up over time with window functions
- Read a query plan and find a missing join

## What you need

- **Mac**, or **Windows with WSL** (Ubuntu)
- **git**
- **uv**, the tool that installs Python packages. learn_terminal installs it. Check with `uv --version`. If it is missing:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then close the terminal and open it again. uv can also install Python for you; the course needs 3.11 or newer.

The course installs DuckDB 2.0.1 inside its own folder. It does not touch any other DuckDB on your computer.

## Start

```bash
cd ~
git clone https://github.com/marks-mentorships/learn_sql.git
cd learn_sql
uv venv --python 3.13
source .venv/bin/activate
uv pip install -e .
sql-learn
```

Next time, only this:

```bash
cd ~/learn_sql
source .venv/bin/activate
sql-learn
```

The course remembers where you stopped.

## How it works

The course runs in one terminal tab. Open a second tab for your queries (Mac: **Cmd + T**, Windows Terminal: **Ctrl + Shift + D**). The course is controlled with one-letter keys. Press Enter after each one.

1. Press `l` to read the lesson in your browser.
2. Open the exercise file in your editor. The task is at the top of the file.
3. Write your query, save, and run it in the second tab:

```bash
cd ~/learn_sql
source .venv/bin/activate
duckdb -readonly homestay.duckdb -f exercises/stage1/pick_columns.sql
```

4. Press `v` in the course tab to check it. Press `n` when it passes.

You build `homestay.duckdb` yourself in Stage 0.

| Key | Action |
| --- | --- |
| `l` | Open the lesson in your browser |
| `v` | Check your query |
| `h` | Show the hints |
| `n` / `p` | Next / previous item |
| `s` | Skip an exercise you already know |
| `c` | Open the full curriculum |
| `x` | Reset this exercise file |
| `r` | Start over from the first item |
| `q` | Quit |

A quiz follows each stage. Type the letter of your answer and press Enter. If you mistype or press Enter without a letter, the question is asked again. Type `s` to skip it: a skipped question does not count in your score. `sql-learn quiz` asks the questions of every stage again, and `sql-learn quiz --stage 2` asks only those of Stage 2.

## Study with an AI tutor

If you use an AI coding agent (Claude Code, Codex, Copilot, Cursor or Gemini CLI), the course has a tutor for it. Open the agent in the course folder and type:

```
tutor me
```

- The tutor asks a few questions to see what you already know. Then it teaches with one question at a time.
- Say `I'm stuck` when an exercise does not pass. The tutor checks your file with the course's own check and helps you find the mistake. It does not hand you the solution.
- Say `resume` next time. The tutor keeps your skill map in `tutor-state.md`, a private file that git ignores.
- Say `just tell me` if you want the answer to one question anyway.

You do not need an agent for the course. Everything works without one.

## Stages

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

## Where this course fits

1. [learn_terminal](https://github.com/marks-mentorships/learn_terminal): the terminal
2. [learn_git_github](https://github.com/marks-mentorships/learn_git_github): Git and GitHub
3. **Learn SQL**: this course
4. Learn Python
5. Learn Docker
6. The tool courses, such as [learn_snowflake](https://github.com/marks-mentorships/learn_snowflake) and [learn_ai_agents](https://github.com/marks-mentorships/learn_ai_agents)
7. The capstone project

You can start this course right after the terminal course. Git helps, but no exercise needs it beyond the `git clone` above.

## For contributors

`CLAUDE.md` is the authoring guide. `SPEC.md` is the design of every lesson and exercise, the data and the verifier.
