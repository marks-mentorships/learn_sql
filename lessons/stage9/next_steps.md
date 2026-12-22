# Where to go next

You started with no SQL. You can now answer real questions from five tables, and check that the answer is right.

## What you can do

Test yourself. Can you do each of these without looking?

- Build a database from CSV files and run a query from a file.
- Choose, compute, filter and sort rows.
- Handle NULL, and turn values into labels with `CASE`.
- Count and sum per group, and filter groups with `HAVING`.
- Join tables, and keep the rows that have no match.
- Split a query into steps with subqueries and CTEs.
- Spot a fan-out before it doubles your money totals.
- Filter a month without losing its last day, and show days with nothing.
- Rank, pick the top N, and keep a running total with window functions.
- Read a query plan and spot a missing join.

If one feels unsure, go back to that stage.

## Five habits

1. **State the grain.** Say what one row stands for before you count or sum.
2. **Count before and after a join.** If the number of rows grew, find out why.
3. **Ask what NULL does.** In your filter, your count and your `CASE`.
4. **Use half-open date ranges.** `>=` the start and `<` the next start.
5. **Break ties.** Add an `ORDER BY` column that makes the order certain.

## What this course left out

Look these up when you need them:

- Changing data: `INSERT`, `UPDATE`, `DELETE`.
- Creating your own tables: `CREATE TABLE`.
- Set operators, such as `UNION`.
- Working with JSON.
- Recursive CTEs.

## Your next course

Take Learn Python next, then Learn Docker, then the tool courses. Two tool courses use the SQL from here right away:

- [Learn Snowflake](https://github.com/marks-mentorships/learn_snowflake)
- [Learn AI agents](https://github.com/marks-mentorships/learn_ai_agents)

![The learning path: terminal, git and SQL, where you are now, then Python, Docker, the tool courses and a capstone project](../../images/stage9/next_steps/01_learning_path.png)

Take the stage quiz to finish. Well done.

Press `n` to move on.
