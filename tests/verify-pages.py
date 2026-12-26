"""Compare each published media response to its working copy."""
import json, sys, urllib.request, concurrent.futures, pathlib
base=sys.argv[1].rstrip('/')+'/'
def verify(path):
    with urllib.request.urlopen(base+path, timeout=50) as response:
        data=response.read()
    match=data==pathlib.Path(path).read_bytes()
    if not match:
        raise RuntimeError(path+' unexpected response')
    print(path,len(data))
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    list(pool.map(verify,[*json.loads(pathlib.Path('out/files.json').read_text()).values(),'art_source/review_sheets/review.html']))
