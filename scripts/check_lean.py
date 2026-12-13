"""Type-check the published Lean 4 examples with an installed Lean binary."""
import json
from pathlib import Path
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
raw = (root / 'study-data.js').read_text(encoding='utf8')
lessons = json.loads(raw[raw.index('['):raw.rindex(']') + 1])
lean = sys.argv[1] if len(sys.argv) > 1 else 'lean'
subprocess.run([lean, '--version'], check=True)
source = []
for lesson in lessons:
    if lesson['track'] != 'lean':
        continue
    blocks = [part for _, p in lesson['sections']
              for part in re.findall(r'^```lean\n(.*?)^```', p, re.M | re.S)]
    # Physics lessons have Python examples. Only the fenced lean blocks there
    # are core Lean source. Unlabelled Mathlib sketches are excluded.
    proofs = lesson.get('proofSteps')
    if not proofs and not blocks and lesson['id'] not in ('phys4', 'phys5', 'phys6'):
        continue
    examples = [lesson['example'], lesson['solution']] if proofs else []
    snippets = blocks + examples
    if not blocks or any(re.search(r'\b(sorry|admit|axiom)\b', s) for s in snippets):
        raise ValueError(f"{lesson['id']}: missing code or incomplete proof")
    for cmd, _ in (proofs or [])[1:]:
        if cmd not in lesson['example']:
            raise ValueError(f"Unknown step: {cmd}")
    ns = 'Lesson_' + lesson['id']
    source.extend(['namespace ' + ns, *snippets, 'end ' + ns])
    print(f"{ns}: {len(blocks)} reading + {len(examples)} worked examples")
if not source:
    raise ValueError('No Lean lessons')
subprocess.run([lean, '--stdin'], input='\n\n'.join(source), text=True, check=True)
