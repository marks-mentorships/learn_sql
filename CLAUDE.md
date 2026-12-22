# learn_sql: authoring guide

An interactive, rustlings-style CLI course for SQL on local DuckDB (`sql-learn`). It runs on **Mac** (zsh) and on **Windows through WSL** (Ubuntu, bash). Learners have finished [learn_terminal](https://github.com/marks-mentorships/learn_terminal) and know no SQL. Do not teach `cd`, `source` or how to install `uv` again; link back when needed.

Read `SPEC.md` before you write anything. It holds the goal, outline, task text, scaffold, solution, checks and hints of every item, the data, and the verifier. Copy scaffolds and solutions from it exactly. If you must change one, change `SPEC.md` too.

The course runs on the shared engine (`learn_engine`). Only `verifier/sql.py` belongs to this course. The clone lives at `~/learn_sql`.

## Files for one item

| What | Path |
|---|---|
| Lesson page | `lessons/stageN/<id>.md` (one per `type: lesson` item) |
| Exercise file | `exercises/stageN/<id>.sql`: the task in comments, then the scaffold |
| Original | `originals/stageN/<id>.sql`: byte for byte the same as the exercise file |
| Solution | `solutions/stageN/<id>.sql`: the verifier runs it for the expected result |
| Hints | `hints/stageN/<id>.md`: exactly 3 `## Hint N` sections |
| Check rules | `sql_checks.rules` on the item in `curriculum.yaml` |
| Drawings | `drawings/src/stageN/<id>/NN_name.js`, rendered to `images/stageN/<id>/NN_name.png` |
| Quiz | `quiz/stageN.yaml`, attached to the stage's last item |

An exercise has no page of its own. Its `lesson:` points at the lesson page that teaches it, so one lesson page serves one to four exercises. `build_database` has no solution file.

Lessons are written in Markdown and built to HTML. Never edit `.html` by hand. Build with `uv run python build_lessons.py lessons/stageN/<id>.md`.

`build_lessons.py`, `drawings/` (helpers and renderer) and `tests/` are not in this repo yet. They come from the course template, or from learn_git_github, before the stages are written. The paths and commands here are the ones that course uses.

## Item format

```yaml
      - id: top_listings
        title: "The five most expensive listings"
        type: exercise
        lesson:   lessons/stage1/select_from.html
        exercise: exercises/stage1/top_listings.sql
        original: originals/stage1/top_listings.sql
        hints:    hints/stage1/top_listings.md
        verifier: sql
        sql_checks:
          rules:
            - type: query_result
              expected: solutions/stage1/top_listings.sql
              ordered: true
```

The rule types are in `SPEC.md`, "Verifier design".

## Writing style

- Short, plain sentences. Active voice. One idea per sentence. Bold a term the first time you define it.
- Show the query, then its real result, then say what each part does.
- No filler words, no hype, no em dashes.
- Write SQL keywords in upper case, names in lower case. One clause per line. End with `;`. Give tables a short alias as soon as there are two.
- Use the course's tables in every example. Never invent a table.
- People: **Linh** (founder, asks the questions), **Hoa** (marketing, counts paid money), **Bao** (sales, counts paid and pending money). The learner is "you".
- Teach SQL that works in most databases. When something is DuckDB only, or differs in Postgres or Snowflake, say so in the same paragraph.
- Do not use a feature before the item that teaches it. The order is: SELECT and WHERE, NULL and CASE, GROUP BY, joins, subqueries and CTEs, fan-out, dates, windows, plans. If an earlier example needs a date filter, use `status` or `id` instead.

**Lesson page:** `# Title`, short `##` sections in the order of the outline, at least one drawing next to the text it explains, the worked example with its result, `## Common mistakes`, and a last line: `Press \`n\` to move on.`

**Exercise file:** the header comment in this order: title, why it matters, `Task:`, an optional `Tip:`, `Check it:` with the expected number of rows. Name every output column in the task. If the order matters, say so, and give a tie-breaker.

**Hints:** Hint 1 says where to look. Hint 2 names the tool. Hint 3 shows the decisive lines.

## Show real output

Never type a result by hand. Run the query and paste what the shell prints:

```bash
env -u AI_AGENT duckdb -no-agent -readonly homestay.duckdb -c "SELECT ..."
```

**Coding agents: `-no-agent` is required.** DuckDB 2 sees agent environment variables such as `AI_AGENT` and then prints Markdown tables when its output is not a terminal. Learners get box tables. Do not paste the Markdown form into a lesson.

Facts of DuckDB 2.0.1 that are easy to get wrong:

- `/` always gives a decimal number: `7 / 2` is `3.5`. `//` divides whole numbers. `1 / 0` is `inf`, not an error.
- `ORDER BY` puts NULLs last, for `ASC` and for `DESC`.
- `date_trunc('month', x)` returns a TIMESTAMP, even for a DATE. So does `DATE + INTERVAL`.
- DATE minus DATE is a number of days. TIMESTAMP minus TIMESTAMP is an interval.
- `generate_series` over dates returns TIMESTAMPs and includes the last day.
- `=` and `LIKE` are case-sensitive for text. Table and column names are not.
- `WHERE` may use a column alias in DuckDB. Many databases do not allow it, so do not teach it.
- `EXPLAIN` calls a scan `Seq Scan`, `EXPLAIN ANALYZE` calls it `Table Scan`, and the JSON plan `SEQ_SCAN`.
- The optimizer turns `CAST(ts AS DATE) = ...` and `date_trunc(...) = ...` into ranges. It does not do so for `strftime`.

If you write a new claim about behaviour, run it first.

## The data

- `data/make_data.py` writes the five CSV files. They are committed. Do not edit them by hand.
- Many exercises depend on planted rows. The list is in `SPEC.md`, "The data". Changing the seed or the generator changes nearly every number in the course.
- Never use `current_date`, `now()` or `random()` in an exercise or a solution. The result must be the same every day.

## Check rules

- `query_result` is the main check. It compares results, so any correct query passes.
- Every exercise must fail on its untouched scaffold.
- Every exercise needs at least one typical wrong query that runs and still fails. If the data does not catch it, change the task, not the data.
- Use `sql_matches` only if the task tells the learner to use that tool.
- Plan rules look for operator names and filter text, never for times or estimated rows.
- Every rule with a pattern has a `message` that says the fix in one sentence.

## Tests

```bash
uv run pytest                    # everything
uv run pytest -k "top_listings"  # one exercise
```

The tests must run every exercise three ways: the untouched scaffold fails, the solution passes, and each wrong query listed under "Also fails" in `SPEC.md` fails.

## Quizzes

One file per stage, 8 to 12 questions, on the topics listed at the end of each stage in `SPEC.md`. Format as in `learn_terminal/quiz/stage7.yaml`: `multiple_choice` with options `a` to `d` or True/False, an `explanation`, and a `related_item` that names an item id from this stage.

- The correct option must not be the longest one.
- Spread the correct answers across a, b, c and d.
- Prefer "what does this query return?" to "what is the definition of?". Run each query before you write its answer.

## Drawings

Render one with `uv run python drawings/render.py drawings/src/stageN/<id>/NN_name.js`, and link it in the lesson as `![what the picture shows](../../images/stageN/<id>/NN_name.png)`.

Use the hub's hand-drawn style: ink on white, one violet highlight on the point, at most one blue accent. Each lesson needs at least one drawing; `SPEC.md` describes it. Draw real rows with real values. The alt text says what the picture shows. Open every rendered PNG and check for cut-off text, overlaps and wrong data.

## Rules for agents working in parallel

- Touch only your own stage's files: `lessons/stageN/`, `exercises/stageN/`, `originals/stageN/`, `solutions/stageN/`, `hints/stageN/`, `quiz/stageN.yaml`, and its drawings and images.
- Do not edit `curriculum.yaml`, `data/`, `verifier/` or the tests. If something there is wrong, say so in your report.
- Do not commit or push unless your task says so.
- Do not link to private repos of the organisation (the dbt, Airflow and Spark courses).
