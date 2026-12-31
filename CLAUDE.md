@AGENTS.md

Everything below is the authoring guide: it applies only when a maintainer asks you to change the course itself, not when you help a learner.

# learn_sql: authoring guide

An interactive, rustlings-style CLI course for SQL on local DuckDB (`sql-learn`). It runs on **Mac** (zsh) and on **Windows through WSL** (Ubuntu, bash). Learners have finished [learn_terminal](https://github.com/marks-mentorships/learn_terminal) and know no SQL. Do not teach `cd`, `source` or how to install `uv` again; link back when needed.

Read `SPEC.md` before you write anything. It holds the goal, outline, task text, scaffold, solution, checks and hints of every item, the data, and the verifier. The scaffolds, originals and solutions already in this repo were copied from it exactly. Do not write them again. If you must change one, change `SPEC.md` too.

The course runs on the shared engine (`learn_engine`). This repo holds only content, `verifier/sql.py` and a short `cli/main.py`. The clone lives at `~/learn_sql`. Words are defined in [GLOSSARY.md](GLOSSARY.md): use them the same way in the lessons.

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
env -u AI_AGENT .venv/bin/duckdb -no-agent -readonly homestay.duckdb -c "SELECT ..."
```

If `homestay.duckdb` does not exist yet, build it once with `.venv/bin/duckdb homestay.duckdb -f data/load.sql`. After that, always open it with `-readonly`: several agents can read it at the same time.

**Coding agents: `-no-agent` is required.** DuckDB 2 sees agent environment variables such as `AI_AGENT` and then prints Markdown tables when its output is not a terminal. Learners get box tables. Do not paste the Markdown form into a lesson.

Facts of DuckDB 2.0.1 that are easy to get wrong:

- `/` always gives a decimal number: `7 / 2` is `3.5`. `//` divides whole numbers. `1 / 0` is `inf`, not an error.
- `ORDER BY` puts NULLs last, for `ASC` and for `DESC`.
- `date_trunc('month', x)` returns a TIMESTAMP, even for a DATE. So does `DATE + INTERVAL`.
- DATE minus DATE is a number of days. TIMESTAMP minus TIMESTAMP is an interval.
- `generate_series` over dates returns TIMESTAMPs and includes the last day.
- `=` and `LIKE` are case-sensitive for text. Table and column names are not.
- A later `SELECT` column may use an alias from the same `SELECT` in DuckDB. If the alias is also the name of the table, DuckDB takes the whole row instead. Do not ask for such a column name when the task calculates with it, unless its lesson teaches a CTE for that step.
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
uv run --no-sync pytest -q                     # everything, about 1.5 minutes
uv run --no-sync pytest -q -k "top_listings"   # one exercise
uv run --no-sync sql-learn lint                # curriculum, files and quizzes agree
```

- `tests/test_engine_smoke.py` walks every exercise through the real CLI: the untouched scaffold fails and the solution passes.
- `tests/test_sql_exercises.py` reads each wrong query under "Also fails (tested)" in `SPEC.md`. Each one must run without an SQL error and still fail the check. Keep that wording and the indented `sql` block when you add one.

Every test works in its own temporary copy, so tests of several agents can run at the same time.

## Quizzes

One file per stage, 8 to 12 questions, on the topics listed at the end of each stage in `SPEC.md`. Format as in `learn_git_github/quiz/stage1.yaml`: `multiple_choice` with options `a` to `d` or True/False, an `explanation`, and a `related_item` that names an item id from this stage.

- The correct option must not be the longest one.
- Spread the correct answers across a, b, c and d.
- The engine shuffles the options. In an explanation write "option b" for the option with key `b`. Never write "the first option" or "all of the above".
- Prefer "what does this query return?" to "what is the definition of?". Run each query before you write its answer.

## Building lessons and drawings

**Lessons.** The source is `lessons/stageN/<id>.md`, where `<id>` is the item id in `curriculum.yaml`. The build writes `<id>.html` next to it. Commit both. Never edit `.html` by hand. Build one page, from the repo root:

```bash
uv run --no-sync python build_lessons.py lessons/stageN/<id>.md
```

Always name the file. Without a path it rebuilds every page, also those of other agents.

**Drawings.** The source is `drawings/src/stageN/<lesson id>/NN_name.js` (`01_`, `02_` in the order of the page). It renders to `images/stageN/<lesson id>/NN_name.png`. Commit both. Render one, from the repo root:

```bash
~/.nvm/versions/node/v22.23.2/bin/node drawings/render.mjs drawings/src/stageN/<id>/NN_name.js
```

It needs Node 20 or newer; the path above is Node 22 on the author's Mac. Always name the file here too. On a new machine, first run `npm ci` and `npx playwright install chromium-headless-shell` in `drawings/`.

A drawing file starts with these comments. The renderer reads the size and the output path from them:

```js
// size: 2000x1100
// out: images/stageN/<id>/NN_name.png
// Reader gets: <one sentence: what the reader understands at a glance>
```

The rest is plain JavaScript with the helpers of `render.mjs`: `rect ell line curve arrow highlight text lines cyl frame person signature`, and the colours `INK`, `GREY`, `BLUE`, `VIOLET`. `W` and `H` are the canvas size. Start from `drawings/src/stage0/welcome/01_table_row_column.js`.

Link it in the lesson with alt text that says what the picture shows:

```markdown
![what the picture shows](../../images/stageN/<id>/NN_name.png)
```

Style:

- Canvas 2000 wide, 900 to 1200 tall. The page shows it at about 812 px, so keep text at 34 px or bigger (code 36 to 44).
- Hand-drawn rough.js ink on white. Every word in the handwriting font.
- At most one violet `highlight()`, behind the thing to see first, drawn before the ink. At most one `BLUE` accent. Everything else is black or grey.
- Real rows with real values from `homestay.duckdb`, not icons and no logos.
- `signature()` at the end, with nothing over it.

Each lesson needs at least one drawing; `SPEC.md` describes it. Open every rendered PNG and check for cut-off text, overlaps and wrong data.

## Rules for agents working in parallel

- Touch only your own stage's files: `lessons/stageN/`, `exercises/stageN/`, `originals/stageN/`, `solutions/stageN/`, `hints/stageN/`, `quiz/stageN.yaml`, and its drawings and images.
- Do not edit `curriculum.yaml`, `data/`, `cli/`, `verifier/`, `build_lessons.py`, `drawings/render.mjs`, `GLOSSARY.md` or the tests. If something there is wrong, say so in your report.
- Do not run the `sql-learn` session or `sql-learn verify` in a shared checkout: they write the same `progress.txt`. Use `pytest -k <id>`. `sql-learn reset` deletes `homestay.duckdb` for everybody.
- Use `uv run --no-sync`, so agents do not rebuild `.venv` at the same time.
- Do not commit or push unless your task says so.
- All agents share one git index. Commit only your own paths: `git add <paths>`, then `git commit -m "..." -- <paths>`. Retry if the index is locked. Never use `git add -A` or `git commit -a`.
- Do not link to private repos of the organisation (the dbt, Airflow and Spark courses).
