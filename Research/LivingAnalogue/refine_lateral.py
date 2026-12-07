#!/usr/bin/env python3
"""Texture-constrained profile reconstruction from the original authored dorsal plates.
Requires numpy, scipy, pillow, numba. No network. Usage:
  python refine_lateral.py BASE_DATA.json MATCHED_OR_COUPLED.html [output.json]
The original dorsal and authored lateral images in BASE_DATA remain byte-identical.
Hidden ventral pigments and poses are inferred, not measured.
"""
import base64, io, json, math, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, gaussian_filter, maximum_filter, binary_fill_holes, binary_closing
from numba import njit

def block(s,key):return json.loads(re.search(r'<script[^>]*id="'+key+r'"[^>]*>(.*?)</script>',s,re.S)[1])
def decode(u):return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
def encode(im):
    b=io.BytesIO();im.save(b,'WEBP',quality=94,method=4);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()

@njit(cache=True)
def tri(p0,p1,p2,c0,c1,c2,buf,zbuf):
 h,w=zbuf.shape;x0,y0,d0=p0;x1,y1,d1=p1;x2,y2,d2=p2
 den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
 if abs(den)<1e-8:return
 for y in range(max(0,int(math.floor(min(y0,y1,y2)))),min(h,int(math.ceil(max(y0,y1,y2)))+1)):
  for x in range(max(0,int(math.floor(min(x0,x1,x2)))),min(w,int(math.ceil(max(x0,x1,x2)))+1)):
   a=((y1-y2)*(x+.5-x2)+(x2-x1)*(y+.5-y2))/den;b=((y2-y0)*(x+.5-x2)+(x0-x2)*(y+.5-y2))/den;c=1-a-b
   if min(a,b,c)<-.0001:continue
   d=a*d0+b*d1+c*d2
   if d<zbuf[y,x]:continue
   alpha=a*c0[3]+b*c1[3]+c*c2[3]
   if alpha<18:continue
   zbuf[y,x]=d
   for k in range(4):buf[y,x,k]=max(0,min(255,a*c0[k]+b*c1[k]+c*c2[k]))
@njit(cache=True)
def mesh(pt,colors,mask,buf,zbuf):
 h,w=mask.shape
 for i in range(h-1):
  for j in range(w-1):
   if not(mask[i,j] or mask[i+1,j] or mask[i,j+1] or mask[i+1,j+1]):continue
   tri(pt[i,j],pt[i+1,j],pt[i,j+1],colors[i,j],colors[i+1,j],colors[i,j+1],buf,zbuf)
   tri(pt[i+1,j+1],pt[i+1,j],pt[i,j+1],colors[i+1,j+1],colors[i+1,j],colors[i,j+1],buf,zbuf)

def anatomy_surface(uri, model):
 orig=decode(uri).transpose(Image.Transpose.ROTATE_270);bb=orig.getbbox();orig=orig.crop(bb);orig.thumbnail((320,320),Image.Resampling.LANCZOS)
 a=np.pad(np.array(orig).astype(np.float32),((3,3),(3,3),(0,0)))
 mask=a[:,:,3]>90; outer=a[:,:,3]>8; H,W=mask.shape
 yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx-(W-1)/2;Y=yy-(H-1)/2
 # Estimate a closed relief from silhouette thickness and blueprint component ratios.
 dt=distance_transform_edt(mask).astype(np.float32);inside=dt>=2.2
 if not inside.any():inside=mask
 ix=distance_transform_edt(~inside,return_distances=False,return_indices=True)
 pigments=a[ix[0],ix[1],:3].copy()
 # Never sample transparent/white antialiasing pixels for the flank or underside.
 a[:,:,:3]=pigments
 local=maximum_filter(dt,size=15);rounded=np.sqrt(np.maximum(0,dt*(2*local-dt)))
 parts=model['parts'];family=model['family'];core=next((p for p in parts if p['id'] in ('body','back','keel','shell','thorax','trunk','torso','disc')),parts[0]);ratio=np.clip(core['radii'][2]/max(.01,core['radii'][1]),.24,1.15)
 # The blueprint units are normalized against actual silhouette width and length.
 # Independent per-axis scale accommodates the old artist's nonmetric plates.
 ext=np.array([[p['center'][i]+s*p['radii'][i] for i in range(2)] for p in parts for s in (-1,1)]);mins,maxs=ext.min(0),ext.max(0);scaleX=(W-6)/max(1,maxs[0]-mins[0]);scaleY=(H-6)/max(1,maxs[1]-mins[1]);unit=min(scaleX,scaleY)
 # Component envelopes provide local appendage pose fields. Thin wing membranes
 # are kept thin; dorsal ears and sensory horns rise above the head, not forward.
 weights=np.zeros_like(dt);height=np.zeros_like(dt);ratios=np.zeros_like(dt)
 for p in parts:
  cx=(p['center'][0]-mins[0])*scaleX+3;cy=(p['center'][1]-mins[1])*scaleY+3
  rx=max(2,p['radii'][0]*scaleX);ry=max(2,p['radii'][1]*scaleY)
  w=np.exp(-2.4*((xx-cx)/rx)**2-2.4*((yy-cy)/ry)**2).astype(np.float32)
  z=p['center'][2]*unit; r=float(np.clip(p['radii'][2]/max(p['radii'][1],.1),.10,1.4))
  if p['slot'] in ('flight','wing','sail'):r=min(r,.17)
  if p['slot'] in ('senses','eyestalk','eyes'): z=max(z,core['radii'][2]*unit*.55)
  weights+=w;height+=w*z;ratios+=w*r
 base=np.divide(height,weights,out=np.zeros_like(height),where=weights>.0001)*.65
 localratio=np.divide(ratios,weights,out=np.full_like(ratios,ratio),where=weights>.0001)
 # Preserve the central body volume rather than reducing it to a wafer near the wing roots.
 central=np.exp(-(Y/max(3,H*.13))**4)
 flying=family in {'hastipenna','noctipallium','vitritextala','alipallium','silvavelum'}
 if flying:
  localratio=localratio*(1-central)+ratio*central
  # Near and far wings occupy a modest downstroke pose, preserving visible veining.
  wingDrop=np.maximum(0,np.abs(Y)-H*.12)*.32
  forward=np.clip((xx-W*.64)/(W*.19),0,1)
  base=base-wingDrop*(1-central)*(1-.85*forward)
  if family in {'noctipallium','alipallium'}:
   # Dorsal ears / sensory sails extend anteriorly in the source illustration.
   # Pivot them upward around the head, rather than turning them into a beak.
   start=.70 if family=='noctipallium' else .73
   ear=np.clip((xx/W-start)/(1-start),0,1)*np.exp(-(Y/max(2,H*.20))**6)
   X=X-ear*W*(.12 if family=='noctipallium' else .08)
   base+=ear*H*(.19 if family=='noctipallium' else .11)
 elif family=='litoricursor':
  # Use a restrained stance: source pincers and each walking leg remain separate.
  center=np.exp(-(Y/max(2,H*.19))**6)
  front=np.clip((xx/W-.73)/.18,0,1)
  base=-np.maximum(0,np.abs(Y)-H*.18)*.46*(1-.75*front)+base*.22
  localratio=.52+.31*center
 elif family=='velirana':
  center=np.exp(-(Y/max(2,H*.20))**6)
  base=-np.maximum(0,np.abs(Y)-H*.18)*.37+base*.22
  localratio=.46+.42*center
 elif family=='filistella':base+=1.2*np.sin(X*.09)*np.clip(np.abs(Y)/(H/2),0,1)
 thick=gaussian_filter(rounded*np.clip(localratio,.13,1.05),.7)*mask
 thick*=np.clip((distance_transform_edt(outer)-1)/1.8,0,1)
 base=gaussian_filter(base,1.0)
 # Slightly flatter belly prevents mirrored eye patterns and identical dorsal/ventral humps.
 top=base+thick;bottom=base-.68*thick
 top=np.where(outer,top,base);bottom=np.where(outer,bottom,base)
 dy,dx=np.gradient(top);norm=np.sqrt(1+dx*dx+dy*dy);lam=np.clip((-.15*dx-.33*dy+.93)/norm,0,1)
 light=.78+.22*lam
 # Use exact dorsal texture only on the upper surface. Infer continuous flank/ventral
 # pigmentation from a masked local average; keep no duplicated eyes, veins or spots.
 smoothw=gaussian_filter(mask.astype(np.float32),3.0)
 blur=np.stack([gaussian_filter(pigments[:,:,k]*mask,3.0)/np.maximum(smoothw,1e-4) for k in range(3)],axis=2)
 blur=np.where(smoothw[:,:,None]>.01,blur,pigments)
 blend=np.clip(dt/3.5,0,1)[:,:,None]
 seam=np.clip(blur*.80,0,255)
 ct=a.copy();cb=a.copy();ct[:,:,:3]=blend*np.clip(pigments*light[:,:,None],0,255)+(1-blend)*seam
 cb[:,:,:3]=blend*np.clip(blur*.75+np.array([8,7,3]),0,255)+(1-blend)*seam
 # Solid, opaque perimeter at the mesh join. Antialias in the final downsample.
 ct[:,:,3]=cb[:,:,3]=np.where(outer,255,0)
 # Three jointed leg pairs are not visible in the original dorsal insect artwork.
 # Infer a tucked flight pose using the existing three paired limb components.
 legs=[]
 if family=='vitritextala':
  limb_parts=[p for p in parts if p['id'].startswith('leg')]
  for p in limb_parts:
   pair=int(p['id'][3]);sign=-1 if p['id'].endswith('left') else 1
   u=.63-pair*.074;xi=int(np.clip(u*W,0,W-1));yi=H//2;root=float(bottom[yi,xi]);x=float(X[yi,xi]);y=sign*H*.045
   length=max(H*.055,min(H*.10,p['radii'][1]*unit*.58));offset=(pair-1)*length*.38
   points=[(x,y,root+H*.014),(x+offset-length*.16,sign*H*.075,root-length*.38),(x+offset+length*.20,sign*H*.11,root-length*.73),(x+offset+length*.37,sign*H*.12,root-length*.70)]
   color=tuple(int(v) for v in np.clip(pigments[yi,xi]*.86,0,255));legs.append((points,color,max(1.1,H*.009)))
 return X,Y,top,bottom,ct,cb,outer,legs

def render(surface,angle):
 X,Y,top,bottom,ct,cb,outer,legs=surface;sa,ca=math.sin(math.radians(angle)),math.cos(math.radians(angle))
 # Viewer lies on the negative-y side, above the horizontal plane for elevated view.
 def project(Z):return np.stack([X,-Y*sa-Z*ca,-Y*ca+Z*sa],axis=-1)
 pt,pb=project(top),project(bottom);v=np.concatenate([pt[outer],pb[outer]],axis=0)
 legproject=[(np.array([[x,-y*sa-z*ca,-y*ca+z*sa] for x,y,z in pts]),color,r) for pts,color,r in legs]
 if legproject:v=np.concatenate([v]+[p for p,_,_ in legproject],axis=0)
 lo=v.min(0);hi=v.max(0)
 sc= min(2.3,650/max(1,hi[0]-lo[0],hi[1]-lo[1]));w=max(24,int(math.ceil((hi[0]-lo[0])*sc))+22);h=max(24,int(math.ceil((hi[1]-lo[1])*sc))+22)
 for q in (pt,pb):q[:,:,0]=(q[:,:,0]-lo[0])*sc+11;q[:,:,1]=(q[:,:,1]-lo[1])*sc+11
 buf=np.zeros((h,w,4),np.uint8);z=np.full((h,w),-1e10,np.float32)
 mesh(pb,cb,outer,buf,z);mesh(pt,ct,outer,buf,z)
 # Close subpixel gaps along the two mesh halves and fill small interior holes.
 alpha=buf[:,:,3]>20;closed=binary_closing(alpha,iterations=1)|alpha;filled=binary_fill_holes(closed)
 # Only tiny enclosed gaps: do not fill genuine spaces between limbs or wings.
 from scipy.ndimage import label
 lab,nlabels=label(filled & ~alpha);areas=np.bincount(lab.ravel());holes=(lab>0)&(areas[lab]<=max(18,int(sc*sc*8)))
 if holes.any():
  nearest=distance_transform_edt(~alpha,return_distances=False,return_indices=True);buf[holes]=buf[nearest[0][holes],nearest[1][holes]]
 im=Image.fromarray(buf)
 if legproject:
  back=Image.new('RGBA',im.size);draw=ImageDraw.Draw(back)
  for p,c,r in sorted(legproject,key=lambda q:np.mean(q[0][:,2])):
   xy=[(float((x-lo[0])*sc+11),float((y-lo[1])*sc+11)) for x,y,_ in p];width=max(2,round(r*sc));edge=tuple(max(0,int(t*.65)) for t in c)
   draw.line(xy,fill=edge+(255,),width=width+2,joint='curve');draw.line(xy,fill=c+(255,),width=width,joint='curve')
   for x,y in xy[1:-1]:draw.ellipse((x-width/2,y-width/2,x+width/2,y+width/2),fill=c+(255,))
  back.alpha_composite(im);im=back
 bb=im.getbbox();im=im.crop(bb) if bb else im
 # Antialias and keep a transparent margin. Avoid stretching thin benthic profiles.
 im.thumbnail((430,430),Image.Resampling.LANCZOS);o=Image.new('RGBA',(im.width+12,im.height+12));o.paste(im,(6,6));return o

def main():
 base,src,out=map(Path,sys.argv[1:4]);data=json.loads(base.read_text());s=src.read_text();models=block(s,'anatomyData');cat={p['id']:p for p in block(s,'catalog')};stats=[];previews=[]
 for k,sp in data['sprites'].items():
  if sp['originalView']!='dorsal':continue
  old=decode(sp['lateral']);dorsal=decode(sp['dorsal']);surface=anatomy_surface(cat[k]['image'],models[k]);side=render(surface,0);oblique=render(surface,32)
  sp['lateral']=encode(side);sp['elevated']=encode(oblique);sp['projectionMethod']='Component-guided closed relief; dorsal texture, inferred ventral pigment and appendage pose';stats.append({'id':k,'lateral':list(side.size),'elevated':list(oblique.size),'parts':len(models[k]['parts'])});previews.append((k,dorsal,old,side,oblique))
 out.write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False));out.with_name('lateral-checks.json').write_text(json.dumps(stats,indent=2));font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
 def sheet(rows,path):
  W=1160;rh=142;im=Image.new('RGB',(W,46+rh*len(rows)),'#edece0');dr=ImageDraw.Draw(im);dr.rectangle((0,0,W,46),fill='#213a35');
  for j,t in enumerate(('Dorsal reference','Previous lateral','Refined lateral','Elevated profile')):dr.text((j*290+12,14),t,font=font,fill='#e8f0e8')
  for i,(k,*imgs) in enumerate(rows):
   y=46+i*rh;dr.rectangle((0,y,W,y+rh),fill='#e2e6d9' if i%2==0 else '#f2f0e6');dr.text((8,y+4),k.replace('-',' ',1),font=font,fill='#203b33')
   width=min(266,108*min(imgs[1].width/imgs[1].height,imgs[2].width/imgs[2].height))
   for j,a in enumerate(imgs):
    a=a.copy();sc=min(266/a.width,108/a.height) if j not in (1,2) else width/a.width
    a=a.resize((max(1,round(a.width*sc)),max(1,round(a.height*sc))),Image.Resampling.LANCZOS);im.paste(a,(j*290+(290-a.width)//2,y+26+(108-a.height)//2),a)
  im.save(path)
 sheet(previews,out.with_name('all-lateral-comparison.png'));sample={'vitritextala-cornuta','hastipenna-hamata','noctipallium-auritum','velirana-scutata','litoricursor-cristatus','alipallium-auritum','silvavelum-pictum','tideglass-skimmer'};sheet([v for v in previews if v[0] in sample],out.with_name('lateral-comparison.png'))
 print('refined',len(stats),'reference-derived lateral plates; preserved',len(data['sprites'])-len(stats),'authored lateral plates')
if __name__=='__main__':main()
