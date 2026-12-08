#!/usr/bin/env python3
"""Package the checked-in engine and local scientific data into offline HTML.
Usage: python build.py [PATH/Matched-Anatomy.html PATH/Matched-Habitat-Lite.html]
Without arguments, reuse a locally prepared data.json. No network requests.
"""
from pathlib import Path
import sys, json, re, gzip, base64
R=Path(__file__).parent

def block(s,key):
    m=re.search(r'<script[^>]*id="'+key+r'"[^>]*>(.*?)</script>',s,re.S)
    if not m: raise ValueError('Missing '+key)
    return m[1]

if len(sys.argv)==3:
    full=Path(sys.argv[1]).read_text(encoding='utf-8')
    lite=Path(sys.argv[2]).read_text(encoding='utf-8')
    d=json.loads(block(full,'earthData'))
    data={k:d[k] for k in ['geography','relief','modern','paleoclimate','paleorelief','geology']}
    data['geography']={**data['geography'],'ages':[{k:a[k] for k in ('ma','kind','source','landMask') if k in a} for a in data['geography']['ages']]}
    catalog=[{k:v for k,v in a.items() if k!='image'} for a in json.loads(block(full,'catalog'))]
    vertical=json.loads(block(full,'verticalData'))
    small=json.loads(gzip.decompress(base64.b64decode(block(lite,'packed'))))
    payload={'data':data,'catalog':catalog,'vertical':vertical,'sprites':small['sprites']}
    raw=json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode()
    (R/'data.json').write_bytes(raw)
elif len(sys.argv)==1:
    raw=(R/'data.json').read_bytes()
    payload=json.loads(raw)
else:
    raise SystemExit(__doc__)
assert len(payload['catalog'])==104 and len(payload['vertical']['plans'])==1000 and len(payload['sprites'])==104
scripts=[(R/n).read_text(encoding='utf-8') for n in ['worldgen.js','coupled-adapter.js','vertical-engine.js','ecology.js','energy.js','physiology.js','life-history.js','genetics.js','development.js','development-ui.js','organ-systems.js','coupled-world.js','planet-ground.js','vertical-ui.js','living-ui.js']]
for x in scripts: assert '</script' not in x.lower()
css=(R/'habitat.css').read_text(encoding='utf-8')
html=(R/'index.html').read_text(encoding='utf-8').replace('<!--HABITAT_CSS-->','<style>'+css+'</style>').replace('<!--SCRIPTS-->','\n'.join('<script type="text/plain" data-runtime>'+s+'</script>' for s in scripts)).replace('<!--PAYLOAD-->',base64.b64encode(gzip.compress(raw,compresslevel=9,mtime=0)).decode())
out=R.parent/'Earth-Rogue-Origins-Regulatory-Morphogenesis.html';out.write_text(html,encoding='utf-8');print(out,len(html),len(raw),len(payload['catalog'])+len(payload['vertical']['plans']))
