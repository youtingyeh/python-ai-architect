"""Cache only verified public-domain reproductions; keep other images as links."""
import json, pathlib, urllib.request, subprocess, concurrent.futures
out=pathlib.Path("_site/art-exhibition")
out.mkdir(parents=True,exist_ok=True)
assets=out/"images"
assets.mkdir(exist_ok=True)
raw=pathlib.Path("art-exhibition/data.js").read_text(encoding="utf-8")
decoder=json.JSONDecoder()
works=decoder.raw_decode(raw[raw.index("["):])[0]
def cache(a):
    if a.get("backupLicense")!="Public Domain Mark 1.0" or not a.get("backupPhoto","").startswith("https://upload.wikimedia.org/"):
        return None
    p=assets/(a["id"]+".jpg")
    try:
        subprocess.run(["curl","-fLsS","--max-time","25","--retry","1","--user-agent","FubonArtStudy/1.0 (educational image reference; github.com/youtingyeh/python-ai-architect)","-o",str(p),a["backupPhoto"]],check=True)
        if p.stat().st_size<1000 or p.open("rb").read(3)!=b"\xff\xd8\xff":
            raise ValueError("not a valid JPEG")
        print("Cached public-domain image",a["id"],p.stat().st_size,flush=True)
        return a["id"],"images/"+p.name
    except Exception as e:
        p.unlink(missing_ok=True)
        print("Cache unavailable",a["id"],str(e),flush=True)
        return None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    results=list(pool.map(cache,works))
mapping=dict(x for x in results if x)
(out/"image-cache.js").write_text("window.ART_IMAGE_CACHE = "+json.dumps(mapping)+";\n",encoding="utf-8")
print("Local image cache:",len(mapping),"/",sum(a.get("backupLicense")=="Public Domain Mark 1.0" for a in works))
