"""Verify original sprite preservation, all generated SVG structure and a stratified raster sample."""
import sys,json,base64,io,collections
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from lxml import etree
import cairosvg
R=Path(__file__).parent;base=json.loads(Path(sys.argv[1]).read_text());new=json.loads((R/'data.json').read_text());assert all(new[k]==base[k] for k in ('data','catalog','vertical'))
refined=0;raster=0
for k,old in base['sprites'].items():
 n=new['sprites'][k];assert n['dorsal']==old['dorsal']
 if old['originalView']=='lateral':assert n==old
 else:assert n['lateral']!=old['lateral'];refined+=1
 for view in ['lateral','dorsal']+(['elevated'] if old['originalView']=='dorsal' else []):
  im=Image.open(io.BytesIO(base64.b64decode(n[view].split(',')[1]))).convert('RGBA');im.load();assert im.getbbox() and im.width>0 and im.height>0;raster+=1
assert refined==37
kinds=collections.defaultdict(list)
for q in new['vertical']['plans']:kinds[q['kind']].append(q['id'])
selected={q for ids in kinds.values() for q in [ids[0],ids[len(ids)//2],ids[-1]]}
views={};count=0;rasters=0
for l in (R/'procedural-projections.ndjson').open():
 q=json.loads(l);tree=etree.fromstring(q['svg'].encode());assert tree.tag=='{http://www.w3.org/2000/svg}svg';assert not tree.xpath('//*[local-name()="script"]');count+=1
 if q['id'] in selected:
  im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=q['svg'].encode(),output_width=320,output_height=320))).convert('RGBA');assert im.getbbox();views.setdefault(q['id'],{})[q['view']]=im;rasters+=1
assert count==2000 and rasters==78 and raster==245
# Representative procedural anatomy pairs rendered by the actual SVG code.
W=1020;rh=148;sheet=Image.new('RGB',(W,50+rh*((len(kinds)+1)//2)),'#edeee4');dr=ImageDraw.Draw(sheet);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15);dr.rectangle((0,0,W,50),fill='#223b35');dr.text((12,17),'Procedural anatomical projections  /  representative of each body-plan type',fill='white',font=font)
for i,(k,ids) in enumerate(kinds.items()):
 x=(i%2)*510;y=50+i//2*rh;dr.rectangle((x,y,x+510,y+rh),fill='#e0e5d9' if i%4<2 else '#f2f1e7');dr.text((x+10,y+5),k+' · '+ids[0],fill='#2b443b',font=font)
 for j,v in enumerate(['lateral','dorsal']):
  a=views[ids[0]][v];a=a.crop(a.getbbox());sc=min(235/a.width,103/a.height);a=a.resize((max(1,round(a.width*sc)),max(1,round(a.height*sc))),Image.Resampling.LANCZOS);sheet.paste(a,(x+j*255+(255-a.width)//2,y+28+(103-a.height)//2),a);dr.text((x+j*255+10,y+130),v,fill='#47665a')
sheet.save(R/'procedural-pairs.png')
checks={'dorsalAssetsByteIdentical':104,'authoredLateralAssetsByteIdentical':67,'refinedReferenceLateral':37,'newElevated':37,'rasterAssetsDecoded':raster,'proceduralSVGsParsed':count,'proceduralRasterSample':rasters,'bodyPlanTypes':len(kinds),'environmentAndPlanDataUnchanged':True,'browserFullCatalogueDecode':'Timed out; separate normal habitat browser test passed.'};(R/'lateral-tests.json').write_text(json.dumps(checks,indent=2));print(checks)
