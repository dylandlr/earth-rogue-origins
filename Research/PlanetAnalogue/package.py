import base64, gzip, json, re, sys
from pathlib import Path
root = Path(__file__).parent
source = Path(sys.argv[1])
s = source.read_text(encoding='utf-8')
def block(key):
    return json.loads(re.search(r'<script[^>]*id="'+key+r'"[^>]*>(.*?)</script>',s,re.S).group(1))
d=block('earthData')
# Preserve relevant source metadata; exclude unused geometry and ancillary data.
data={k:d[k] for k in ['geography','relief','modern','paleoclimate','paleorelief','geology']}
data['geography']={**data['geography'],'ages':[{k:a[k] for k in ('ma','kind','source','landMask') if k in a} for a in data['geography']['ages']]}
old=block('catalog'); new=block('verticalData')
designs=[dict(id=p['id'],name=p['scientific']+' — '+p['translation'],media=['land'] if any(i<=2 for i in p['affinity']) or re.search('fliers|Glasswing insects',p['family']) else ['sea']) for p in old]
designs.extend(dict(id=p['id'],name=new['anchors'][p['anchor']]['name']+' — '+p['label']+' ('+p['id']+')',media=['sea'] if p['habitat']['medium']=='water' else ['land','sea'] if p['habitat'].get('marineFlight') else ['land']) for p in new['plans'])
payload=json.dumps({'data':data,'designs':designs},ensure_ascii=False,separators=(',',':')).encode()
(root/'data.json').write_bytes(payload)
packed=base64.b64encode(gzip.compress(payload,compresslevel=9,mtime=0)).decode()
html=(root/'index.html').read_text().replace('<script src="worldgen.js"></script>','<script>\n'+(root/'worldgen.js').read_text()+'\n</script>')
loader='''<script id="analoguePayload" type="application/octet-stream">'''+packed+'''</script><script>
(async()=>{try{const bytes=Uint8Array.from(atob(document.getElementById("analoguePayload").textContent),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));load(JSON.parse(await new Response(stream).text()));}catch(e){report("Embedded data could not be decoded. Import the provided data.json or existing simulator. "+e.message);}})();
</script>'''
html=html.replace('</body></html>',loader+'</body></html>')
out=root.parent/'Earth-Rogue-Origins-Planet-Analogue.html';out.write_text(html,encoding='utf-8')
print(out,len(html),len(payload),len(designs))
