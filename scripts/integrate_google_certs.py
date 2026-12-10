"""Idempotent integrator script for the 9 Google Career Certificates lessons.

Run this on `main` AFTER merging `feat/google-certs` (and any other parallel
AI branches):
    python scripts/integrate_google_certs.py

It appends any missing lessons from `scripts/google-certs-lessons.json` into
`scripts/study-data.orig.js` and then runs `scripts/build_rewrite.py` to
regenerate `study-data.js` and `glossary.js`.
"""

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORIG_PATH = ROOT / "scripts" / "study-data.orig.js"
BUNDLE_PATH = ROOT / "scripts" / "google-certs-lessons.json"


def main() -> None:
    raw = ORIG_PATH.read_text(encoding="utf-8")
    start = raw.index("[")
    end = raw.rstrip().rstrip(";").rindex("]") + 1
    existing = json.loads(raw[start:end])
    existing_ids = {item["id"] for item in existing}

    bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
    added = []
    for lesson in bundle:
        if lesson["id"] not in existing_ids:
            existing.append(lesson)
            existing_ids.add(lesson["id"])
            added.append(lesson["id"])

    if added:
        ORIG_PATH.write_text(
            "window.STUDY = " + json.dumps(existing, ensure_ascii=False) + ";\n",
            encoding="utf-8",
            newline="\n",
        )
        print(f"Registered {len(added)} lessons into study-data.orig.js: {', '.join(added)}")
    else:
        print("All Google Career Certificates lessons are already registered.")

    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_rewrite.py")], check=True)


if __name__ == "__main__":
    main()
