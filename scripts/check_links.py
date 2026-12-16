"""Check reference URLs of course lessons (run in CI where the network is open).
Usage: python scripts/check_links.py [track|all]"""
import json, sys, re, concurrent.futures, urllib.request, urllib.error, ssl, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
track = sys.argv[1] if len(sys.argv) > 1 else 'ai'
text = (root / 'study-data.js').read_text(encoding='utf8')
lessons = json.loads(text[text.index('['):text.rstrip().rstrip(';').rindex(']') + 1])
urls = {}
for l in lessons:
    if track != 'all' and l['track'] != track:
        continue
    for title, url in l.get('refs', []):
        urls.setdefault(url, []).append(l['id'])
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
ctx = ssl.create_default_context()
def check(url):
    for method in ('HEAD', 'GET'):
        try:
            req = urllib.request.Request(url, method=method, headers={'User-Agent': UA, 'Accept': 'text/html,application/pdf,*/*'})
            with urllib.request.urlopen(req, timeout=25, context=ctx) as r:
                return url, r.status, r.geturl()
        except urllib.error.HTTPError as e:
            if method == 'HEAD' and e.code in (403, 404, 405, 429, 500, 501, 503):
                continue
            return url, e.code, ''
        except Exception as e:
            if method == 'HEAD':
                continue
            return url, 'ERR ' + type(e).__name__, str(e)[:80]
    return url, 'ERR', ''
with concurrent.futures.ThreadPoolExecutor(16) as ex:
    results = list(ex.map(check, urls))
bad = [(u, s, x) for u, s, x in results if not (isinstance(s, int) and s < 400)]
print(f'checked {len(results)} urls, {len(bad)} problems')
for u, s, x in sorted(bad, key=lambda t: str(t[1])):
    print(f'PROBLEM\t{s}\t{u}\t{",".join(urls[u])}\t{x}')
(root / 'link-report.json').write_text(json.dumps([{'url': u, 'status': s, 'detail': x, 'lessons': urls[u]} for u, s, x in results], ensure_ascii=False, indent=1), encoding='utf8')
