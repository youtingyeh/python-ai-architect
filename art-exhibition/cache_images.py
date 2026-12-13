"""Cache verified public-domain reproductions and a specifically credited CC BY image."""
import json, pathlib, urllib.request, subprocess, concurrent.futures
out=pathlib.Path("_site/art-exhibition")
out.mkdir(parents=True,exist_ok=True)
assets=out/"images"
assets.mkdir(exist_ok=True)
raw=pathlib.Path("art-exhibition/data.js").read_text(encoding="utf-8")
decoder=json.JSONDecoder()
# Read all explicit JSON artwork arrays, without executing JavaScript.
import re
works=decoder.raw_decode(raw[raw.index("["):])[0]
for match in re.finditer(r"window\.EXTENDED_ART\s*=\s*(?:window\.EXTENDED_ART\.concat\()?\s*(\[)",raw):
    works.extend(decoder.raw_decode(raw[match.start(1):])[0])
# Individually verified public-domain museum images.
verified_museum_images={
    "hiroshige-rain":"https://collectionapi.metmuseum.org/api/collection/v1/iiif/37386/131706/main-image",
}
# Prepack these Wikimedia thumbnails for listening on metered connections.
# Sources, photographer credit and license links are in data.js and sourceCaption.
audio_images={"2231", "2225", "2224"}
def permitted_url(a):
    if a.get("backupLicense")=="Public Domain Mark 1.0" and a.get("backupPhoto","").startswith("https://upload.wikimedia.org/"):
        return a["backupPhoto"]
    if a["id"] in verified_museum_images and verified_museum_images[a["id"]]==a.get("photo"):
        return a["photo"]
    return None
def cache(a):
    if a["id"] in audio_images:
        if a["id"]=="2225":
            assert a["backupCredit"]=="Sailko" and a["backupLicense"]=="CC BY 3.0"
        else:
            assert a["backupLicense"]=="Public Domain Mark 1.0"
        assert a["backupSource"].startswith("https://commons.wikimedia.org/wiki/File:")
        name=a["id"]+".jpg"
        src=pathlib.Path("art-exhibition/public-artwork")/("commons-"+name)
        (assets/name).write_bytes(src.read_bytes())
        return a["id"],"images/"+name
    url=permitted_url(a)
    if not url:
        return None
    p=assets/(a["id"]+".jpg")
    # A museum or Commons may respond with a long Retry-After. A failed
    # refresh should neither block deployment nor evict a previously cached copy.
    previous="https://youtingyeh.github.io/python-ai-architect/art-exhibition/images/"+p.name
    for source in (url,previous):
        try:
            subprocess.run([
                "curl","-fLsS","--connect-timeout","6","--max-time","20",
                "--user-agent","FubonArtStudy/1.0 (educational image reference; github.com/youtingyeh/python-ai-architect)",
                "-o",str(p),source
            ],check=True,timeout=25)
            if p.stat().st_size<1000 or p.open("rb").read(3)!=b"\xff\xd8\xff":
                raise ValueError("not a valid JPEG")
            print("Cached licensed image",a["id"],p.stat().st_size,flush=True)
            return a["id"],"images/"+p.name
        except (OSError,ValueError,subprocess.SubprocessError) as e:
            p.unlink(missing_ok=True)
            print("Cache unavailable",a["id"],str(e),flush=True)
    return None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    results=list(pool.map(cache,works))
mapping=dict(x for x in results if x)
(out/"image-cache.js").write_text("window.ART_IMAGE_CACHE = "+json.dumps(mapping)+";\n",encoding="utf-8")
print("Local image cache:",len(mapping),"/",sum(a["id"] in audio_images or bool(permitted_url(a)) for a in works))
