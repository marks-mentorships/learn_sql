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
