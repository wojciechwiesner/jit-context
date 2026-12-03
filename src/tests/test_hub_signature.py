"""Hub freshness signature: audit-inbox planning files are inputs, so their edits trigger a rebuild."""

import os
from pathlib import Path

from hub.signature import PLANNING_FILES, compute_signature


def touch_newer(path: Path, text: str) -> None:
    """Write `text` and push the mtime forward, so the change is visible on any mtime resolution."""
    path.write_text(text, encoding="utf-8")
    stat = path.stat()
    os.utime(path, ns=(stat.st_atime_ns, stat.st_mtime_ns + 2_000_000_000))


def test_audit_inbox_files_are_signature_inputs(tmp_path):
    planning = tmp_path / ".planning"
    planning.mkdir()
    assert "audit-inbox.json" in PLANNING_FILES
    assert "audit-inbox-evidence.json" in PLANNING_FILES
    touch_newer(planning / "audit-inbox.json", '{"schema_version": 1}')
    before = compute_signature(tmp_path)
    touch_newer(planning / "audit-inbox-evidence.json", '{"checked_at": null, "status": "unknown", "summary": ""}')
    assert compute_signature(tmp_path) != before

    before = compute_signature(tmp_path)
    touch_newer(planning / "audit-retests.json", '{"schema_version": 1, "results": []}')
    assert compute_signature(tmp_path) != before
