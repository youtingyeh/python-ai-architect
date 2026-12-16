"""Split study-data.js into a small index plus one body file per lesson.

study-data.js stays the complete source of truth (tests and other tools read it).
The web page loads only:
  study-index.js   every lesson's title, headings, answer keys and precomputed
                   reading metrics (no prose, code or question text)
  lessons/<id>.js  one lesson's full prose, code, walkthrough and quiz; loaded
                   when the reader opens that lesson
  study-search.js  the prose used by full-text search; loaded on the first search
Run directly, or let build_rewrite.py call it after writing study-data.js.
"""
import hashlib, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEAVY = ('example', 'solution', 'walkthrough')
# Characters JavaScript's String.prototype.trim() removes (WhiteSpace + LineTerminator).
JS_WS = set('\t\n\v\f\r          '
            '        　﻿')


def u16(s):
    """String length as JavaScript counts it (UTF-16 code units)."""
    return len(s.encode('utf-16-le')) // 2


def js_trim(s):
    a, b = 0, len(s)
    while a < b and s[a] in JS_WS:
        a += 1
    while b > a and s[b - 1] in JS_WS:
        b -= 1
    return s[a:b]


def metrics(l):
    """The numbers study.js's readingStats() and lessonCharCount() need."""
    for item in l.get('walkthrough') or []:
        assert isinstance(item, str), (l['id'], 'walkthrough item is not a string')
    for q in l['quiz']:
        assert all(isinstance(o, str) for o in q['options']), (l['id'], 'option is not a string')
    ex, sol = l.get('example') or '', l.get('solution') or ''
    return {
        't': sum(u16(h) + u16(p) for h, p in l['sections']),
        'w': u16(''.join(l.get('walkthrough') or [])),
        'e': u16(ex),
        's': u16(sol),
        'q': sum(u16(str(q['prompt'])) + u16(''.join(q['options'])) + u16(str(q['explanation'])) for q in l['quiz']),
        'c': sum(1 for line in (ex + '\n' + sol).split('\n') if js_trim(line)),
    }


def dump(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


def short_hash(text):
    return hashlib.sha256(text.encode('utf8')).hexdigest()[:10]


def main(root=ROOT):
    src = open(os.path.join(root, 'study-data.js'), encoding='utf8').read()
    lessons = json.loads(src[src.index('=') + 1:].rstrip().rstrip(';'))
    out_dir = os.path.join(root, 'lessons')
    os.makedirs(out_dir, exist_ok=True)
    index, search, wanted = [], {}, set()
    for l in lessons:
        lid = l['id']
        assert lid.replace('-', '').replace('_', '').isalnum(), lid
        body = {k: l[k] for k in HEAVY if k in l}
        body['sections'] = l['sections']
        body['quiz'] = l['quiz']
        text = 'window.__studyBody&&window.__studyBody(' + dump(lid) + ',' + dump(body) + ');\n'
        name = lid + '.js'
        wanted.add(name)
        path = os.path.join(out_dir, name)
        old = open(path, encoding='utf8').read() if os.path.exists(path) else None
        if old != text:
            open(path, 'w', encoding='utf8', newline='\n').write(text)
        light = {k: v for k, v in l.items() if k not in HEAVY}
        case = l.get('caseIndex')
        light['sections'] = [[h, p if i == case else ''] for i, (h, p) in enumerate(l['sections'])]
        light['quiz'] = [{**({'id': q['id']} if 'id' in q else {}), 'answer': q['answer'], 'options': [''] * len(q['options'])} for q in l['quiz']]
        light['m'] = metrics(l)
        light['lazy'] = short_hash(text)
        index.append(light)
        search[lid] = ' '.join(h + ' ' + p for h, p in l['sections'])
    for name in os.listdir(out_dir):
        if name.endswith('.js') and name not in wanted:
            os.remove(os.path.join(out_dir, name))
    search_text = 'window.STUDY_SEARCH = ' + dump(search) + ';\n'
    lazy = {'base': 'lessons/', 'search': 'study-search.js?v=' + short_hash(search_text)}
    index_text = 'window.STUDY = ' + dump(index) + ';\nwindow.STUDY_LAZY = ' + dump(lazy) + ';\n'
    for name, text in (('study-index.js', index_text), ('study-search.js', search_text)):
        open(os.path.join(root, name), 'w', encoding='utf8', newline='\n').write(text)
    print(f'split: study-index.js {len(index_text.encode()):,} bytes, '
          f'study-search.js {len(search_text.encode()):,} bytes, {len(wanted)} lesson files')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else ROOT)
