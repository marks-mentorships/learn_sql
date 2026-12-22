"""Every wrong query listed under "Also fails" in SPEC.md must run without an error and still be rejected."""

import re
from pathlib import Path

import pytest

import verifier.sql as sql_verifier

ROOT = Path(__file__).resolve().parent.parent


def wrong_queries():
    """(exercise path, what is wrong, SQL) for every "Also fails" in SPEC.md."""
    for section in re.split(r"^### ", (ROOT / "SPEC.md").read_text(), flags=re.M):
        exercise = re.search(r"\*\*Task and scaffold\*\* \(`([^`]+)`", section)
        for what, sql in re.findall(r"^- Also fails \(tested\): (.*?)\n\n  ```sql\n(.*?)^  ```", section, re.S | re.M):
            yield exercise[1], what, sql


WRONG = list(wrong_queries())


def test_every_wrong_query_was_read():
    assert len(WRONG) == (ROOT / "SPEC.md").read_text().count("- Also fails (tested)") > 0


@pytest.mark.parametrize("exercise, what, sql", WRONG, ids=[f"{Path(e).stem}: {w}" for e, w, _ in WRONG])
def test_wrong_query_fails(course, monkeypatch, exercise, what, sql):
    monkeypatch.setattr(sql_verifier, "ROOT", course)
    # A query that breaks would be rejected for the wrong reason.
    assert sql_verifier.run_sql(sql_verifier.fresh_database(), sql) is not None
    (course / exercise).write_text(sql)
    assert not sql_verifier.SqlVerifier().verify(str(course / exercise)).passed
