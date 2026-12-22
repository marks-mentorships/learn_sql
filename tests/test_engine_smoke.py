"""Walk the whole course with the real CLI: every untouched scaffold fails, every solution passes.

The solution for exercises/<path> is solutions/<path>. build_database is solved by its shell command.
It all runs in a temporary copy of the course.
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
from learn_engine import Course

ROOT = Path(__file__).resolve().parent.parent
EXERCISES = [i for i in Course(ROOT, name="smoke").items if i.type == "exercise"]


def cli(course: Path, *args: str) -> str:
    env = {**os.environ, "PYTHONPATH": str(course), "PYTHONDONTWRITEBYTECODE": "1", "COLUMNS": "200"}
    env.pop("STATE_DIR", None)
    env.pop("COURSE_ROOT", None)
    done = subprocess.run([sys.executable, "-m", "cli.main", *args], cwd=course, env=env,
                          capture_output=True, text=True, timeout=600)
    assert done.returncode == 0, done.stdout + done.stderr
    return done.stdout


def verify(course: Path, item_id: str) -> str:
    (course / "progress.txt").write_text(f"{item_id}\n", encoding="utf-8")
    return cli(course, "verify")


def build_database(course: Path) -> None:
    """The learner's command, with the shell from this environment."""
    duckdb = Path(sys.executable).parent / "duckdb"
    subprocess.run([duckdb, "homestay.duckdb", "-f", "data/load.sql"], cwd=course, check=True)


def test_every_exercise_is_covered():
    assert len(EXERCISES) == 36
    assert all(i.has_verifier for i in EXERCISES)


@pytest.mark.parametrize("item", EXERCISES, ids=lambda i: i.id)
def test_scaffold_fails_and_solution_passes(course, item):
    assert (ROOT / item.original).read_bytes() == (ROOT / item.exercise).read_bytes(), "exercise and original differ"

    before = verify(course, item.id)
    assert "FAIL" in before and "Exercise passed" not in before, f"scaffold must fail\n{before}"

    if item.id == "build_database":
        build_database(course)
    else:
        shutil.copyfile(course / item.exercise.replace("exercises/", "solutions/", 1), course / item.exercise)
    after = verify(course, item.id)
    assert "Exercise passed" in after, f"solution must pass\n{after}"


def test_reset_deletes_the_database_and_restores_exercises(course):
    build_database(course)
    exercise = course / "exercises/stage0/first_query.sql"
    exercise.write_text("SELECT 1;")
    cli(course, "reset", "--yes")
    assert not (course / "homestay.duckdb").exists()
    assert exercise.read_bytes() == (ROOT / "originals/stage0/first_query.sql").read_bytes()
