"""sql-learn: Learn SQL on local DuckDB."""

from pathlib import Path

from learn_engine import Course, Hooks, run
from verifier.sql import SqlVerifier

ROOT = Path(__file__).resolve().parent.parent


def delete_database(course: Course, yes: bool) -> None:
    for name in ("homestay.duckdb", "homestay.duckdb.wal"):
        (course.root / name).unlink(missing_ok=True)


app = run(
    ROOT,
    name="sql-learn",
    verifiers={"sql": SqlVerifier},
    hooks=Hooks(reset_steps=[delete_database]),
    reset_warning="It also deletes homestay.duckdb. You build it again in Stage 0.",
)

if __name__ == "__main__":
    app()
