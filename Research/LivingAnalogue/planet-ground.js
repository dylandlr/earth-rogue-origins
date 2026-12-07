/* Seeded illustrative terrain for a planetary field plot. Its geology,
   substrate and biological cover come from the selected site environment.
   This layer supplies scenery only. Animals and food belong to the live model. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.PlanetGround=api;
})(globalThis,function(){
  'use strict';
  const W=930,H=564,TAU=2*Math.PI,cache=new Map();
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),unit=v=>clamp(v,0,1),mix=(a,b,t)=>a+(b-a)*t;
  const value=(n,fallback)=>Number.isFinite(n)?n:fallback;
  const rgb=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const shade=(a,d)=>'rgb('+a.map(v=>Math.round(clamp(v+d,0,255))).join(',')+')';
  function hash(v){let h=2166136261;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
  function generator(n){let a=n||77;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296;};}
  function layer(seed,nx,ny){
    const vals=new Float32Array((nx+1)*(ny+1)),r=generator(seed);
    for(let i=0;i<vals.length;i++)vals[i]=r()*2-1;
    return (u,v)=>{
      const x=clamp(u*nx,0,nx-.0001),y=clamp(v*ny,0,ny-.0001),ix=Math.floor(x),iy=Math.floor(y);
      const a=x-ix,b=y-iy,s=a*a*(3-2*a),t=b*b*(3-2*b),i=iy*(nx+1)+ix;
      return mix(mix(vals[i],vals[i+1],s),mix(vals[i+nx+1],vals[i+nx+2],s),t);
    };
  }
  const strata={
    volcanic:[[61,68,68],[115,119,106],[155,148,128]],
    plutonic:[[94,92,88],[150,139,126],[192,182,157]],
    metamorphic:[[85,88,88],[138,140,127],[169,165,145]],
    carbonate:[[111,122,113],[168,171,146],[198,194,164]],
    sandstone:[[122,98,75],[172,143,101],[201,173,130]],
    shale:[[80,91,92],[130,138,132],[160,164,144]],
    mixed:[[98,99,84],[150,145,118],[182,172,139]]
  };
  function material(rock){
    const s=String(rock||'').toLowerCase();
    if(/volcan|basalt|lava|mafic|andesit|pyroclast|komatiit|igneous extrusive/.test(s))return 'volcanic';
    if(/pluton|granite|graniti|intrusive|diorit|gabbro/.test(s))return 'plutonic';
    if(/metamor|gneiss|schist|quartzite|amphibolit|migmatit/.test(s))return 'metamorphic';
    if(/limestone|carbonat|dolomit|chalk|calcarenit/.test(s))return 'carbonate';
    if(/sandstone|siliciclast|arenite|conglomerat|clastic/.test(s))return 'sandstone';
    if(/shale|mudstone|slate|siltstone|pelite/.test(s))return 'shale';
    return 'mixed';
  }
  function parameters(e,seed){
    const q=(n,s)=>Math.round(n*s)/s,age=Math.max(0,value(e.ageMa,0));
    return {seed:hash(seed??1),water:e.medium==='sea',temp:q(value(e.temp,14),.5),wet:q(unit(value(e.wet,.5)),9),
      producer:q(unit(value(e.producer,0)),9),woody:q(unit(value(e.woody,0)),9),era:age>3800?'primordial':age>440?'mat':age>385?'low':age>66?'fern':'recent',
      relief:Number.isFinite(e.relief)?Math.round(e.relief/40)*40:null,rock:material(e.rock),coast:!!e.coast,
      wetland:/swamp|wetland|marsh|flooded|mangrove|bog/i.test(e.label||'')};
  }
  function ellipse(c,x,y,rx,ry,col,rot=0){
    c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,0,TAU);c.fillStyle=col;c.fill();
  }
  function blade(c,x,y,dx,dy,bend,w,col){
    const len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+.55*dx+nx*(bend+w),y+.55*dy+ny*(bend+w),x+dx,y+dy);
    c.quadraticCurveTo(x+.45*dx+nx*(bend-w*.78),y+.45*dy+ny*(bend-w*.78),x,y);
    c.fillStyle=col;c.fill();
  }
  function line(c,a,b,d,e,f,g,col,w){
    c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function stone(c,r,x,y,sz,palette,snow,wet){
    const n=7+Math.floor(r()*4),half=sz*(.50+r()*.33),points=[];
    c.save();c.translate(x,y);c.rotate(r()*TAU);
    for(let j=0;j<n;j++){const a=j*TAU/n,d=.80+r()*.31;points.push([Math.cos(a)*sz*d,Math.sin(a)*half*d]);}
    function face(dx,dy,scale,col){c.beginPath();points.forEach(([a,b],i)=>{const xx=dx+a*scale,yy=dy+b*scale;if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);});c.closePath();c.fillStyle=col;c.fill();}
    face(1,sz*.16,1.08,wet?'rgba(28,57,54,.32)':'rgba(45,44,35,.35)');
    const offset=r()*16-8;face(0,0,1,shade(palette[0],offset));face(-sz*.065,-half*.15,.88,shade(palette[1],offset));
    c.beginPath();c.moveTo(points[0][0]*.69,points[0][1]*.69);c.lineTo(-sz*.24,-half*.61);
    c.lineTo(-sz*.73,-half*.22);c.lineTo(-sz*.39,half*.06);c.closePath();c.fillStyle=shade(palette[2],offset-8);c.fill();
    if(snow>.42)face(-sz*.11,-half*.25,.76,shade([211,223,214],offset));
    if(sz>6){
      for(let k=0;k<4;k++){const a=(r()-.5)*sz,b=(r()-.5)*half;line(c,a,b,a+sz*.08,b-half*.14,a+sz*.21,b-half*.08,'rgba(232,226,195,.32)',.65);}
    }c.restore();
  }
  function rosette(c,r,x,y,size,low,mid,high,form,wet){
    const arms=form==='fern'?7:form==='wet'?7:5+Math.floor(r()*4);
    for(let j=0;j<arms;j++){
      const a=TAU*(j+r()*.65)/arms,L=size*(.46+r()*.66),dx=Math.cos(a)*L+(wet?L*.23:0),dy=Math.sin(a)*L*.82,
        bend=(r()-.5)*L*.62,col=j%3?mid:high;
      if(form==='fern'){
        line(c,x,y,x+dx*.44-bend*.2,y+dy*.48+bend*.15,x+dx,y+dy,low,Math.max(.65,L*.04));
        for(let i=2;i<8;i++){
          const t=i/8,s=Math.sin(Math.PI*t)*L*.22,bx=x+dx*t,by=y+dy*t;
          for(const sign of [-1,1]){
            const aa=a+sign*(.9-t*.26);blade(c,bx,by,Math.cos(aa)*s,Math.sin(aa)*s,.04*s,s*.18,col);
          }
        }
      }else{
        const wide=form==='tuft'?L*.052:form==='wet'?L*.089:L*.125;
        blade(c,x+1.1,y+1.8,dx,dy,bend,wide*1.06,wet?'rgba(29,63,57,.26)':'rgba(43,57,34,.29)');
        blade(c,x,y,dx,dy,bend,wide,col);
        if(L>8)blade(c,x,y,dx*.9,dy*.9,bend*.82,wide*.30,low);
      }
    }
  }
  function canopy(c,r,x,y,size,leaf,light,dark,ancient){
    if(ancient){
      // Radial fronds keep older forest structures distinct from broadleaf crowns.
      ellipse(c,x+3,y+5,size*.81,size*.61,'rgba(39,54,40,.26)');
      rosette(c,r,x,y,size,shade(dark,0),shade(leaf,0),shade(light,0),'fern',false);
      rosette(c,r,x,y,size*.64,shade(dark,6),shade(leaf,12),shade(light,-4),'fern',false);return;
    }
    ellipse(c,x+size*.15,y+size*.22,size*.89,size*.74,'rgba(38,52,37,.30)',-.31);
    const clusters=[];
    for(let j=0;j<12;j++){const a=j*2.399,d=Math.sqrt(j/12)*size*.57;
      clusters.push([x+Math.cos(a)*d,y+Math.sin(a)*d,size*(.24+.16*r())]);}
    for(const [xx,yy,s] of clusters){
      const tint=r()*21-10;ellipse(c,xx,yy,s,s*.94,shade(dark,tint));
      ellipse(c,xx-s*.12,yy-s*.17,s*.90,s*.77,shade(leaf,tint));
      for(let j=0;j<6;j++){
        const dx=(r()-.53)*s,dy=(r()-.6)*s;ellipse(c,xx+dx,yy+dy,s*(.09+.1*r()),s*.10,shade(light,tint+3*r()),r()*TAU);
      }
    }
  }
  function build(doc,p){
    const tile=doc.createElement('canvas');tile.width=W;tile.height=H;const c=tile.getContext('2d'),r=generator(p.seed^0x6753);
    const n1=layer(p.seed^0x871,4,3),n2=layer(p.seed^0x94121,14,9),n3=layer(p.seed^0x6cab,43,27);
    const rock=strata[p.rock],primordial=p.era==='primordial',microbial=p.era==='mat',trees=p.era==='fern'||p.era==='recent';
    const deep=p.water&&((p.relief!==null&&p.relief< -220&&!p.coast)||(p.relief===null&&!p.coast));
    const snow=p.water?0:unit((2-p.temp)/9),swamp=!p.water&&p.wet>.74&&p.temp>3&&(p.wetland||p.wet>=.89);
    const grass=primordial?0:p.producer,wood=trees?p.woody:0,ph=r()*TAU;
    const moss=rgb([169,147,91],[94,133,81],p.wet),
      verdure=rgb([139,126,79],[92,137,87],p.wet),
      dark=rgb([105,98,65],[45,85,63],p.wet);
    const spread=Math.max(0,p.wet-.18)*.6;
    const low=doc.createElement('canvas');low.width=512;low.height=310;const b=low.getContext('2d'),px=b.createImageData(low.width,low.height),data=px.data;
    const baseRock=rock[1],rockHi=rock[2],rockLo=rock[0],landLo=rgb(baseRock,[166,138,90],(1-p.wet)*.55),
      coastLo=rgb([170,157,115],baseRock,.22),waterShallow=p.temp<3?[115,158,163]:[123,168,139],
      waterDeep=p.temp<5?[27,75,98]:[27,88,105];
    const relief=p.relief||0,alpine=unit((relief-1900)/2500),banded=p.rock==='metamorphic'||p.rock==='sandstone'||p.rock==='shale';
    for(let yy=0;yy<low.height;yy++)for(let xx=0;xx<low.width;xx++){
      const u=xx/(low.width-1),v=yy/(low.height-1),a=n1(u,v),d=n2(u,v),e=n3(u,v),
        lith=unit(.45+.63*a+.37*d+.11*e),f=(Math.imul(xx,73856093)^Math.imul(yy,19349663)^p.seed)>>>24,grain=(f/255-.5)*6,
        channel=.47+.24*Math.sin(u*5.1-ph)+.07*a,dist=Math.abs(channel-v)+d*.035,
        ridge=Math.sin((u*.84+v*.37+.09*a+.038*d)*130+ph),
        lines=banded?Math.max(0,ridge-.65)*21:Math.min(0,.28-Math.abs(ridge))*.8;
      let color,variation;
      if(p.water){
        const salt=unit(.94-dist*2.28+d*.17+a*.10),depth=deep?.76+.17*lith:.12+salt*.82;
        color=rgb(waterShallow,waterDeep,depth);
        if(!deep){
          const shoal=unit((dist-.18)*1.9);
          color=rgb(color,coastLo,shoal*.56);
          if(!primordial)color=rgb(color,[64,99,67],unit((e*.20+a*.3+.21)*grass));
        }
        const fine=deep?0:1.8*Math.cos(dist*120+1.8*d+ph);
        variation=(deep?7:13)*a+(deep?3:8)*d+e*3+grain*.65+fine;
      }else{
        const outcrop=unit(.33+.73*a+.49*d+alpine*.26-grass*.22),
          vegetation=unit(grass*(.51+spread-a*.23+d*.27)*(microbial?.44:1));
        color=rgb(landLo,rockHi,lith*.38);color=rgb(color,moss,vegetation*.9);color=rgb(color,rockLo,outcrop*.38);
        if(swamp){
          const flood=unit((.35-dist)*3.1+.16*d)*unit((p.wet-.55)*2.3);
          color=rgb(color,[74,111,102],flood);
        }
        if(snow>0){const cover=unit(snow*1.6+.2-a*.37-d*.32);color=rgb(color,[213,226,221],cover*.96);}
        variation=10*a+7*d+6*e+grain+lines*outcrop*(1-snow);
      }
      const j=(yy*low.width+xx)*4;
      for(let k=0;k<3;k++)data[j+k]=color[k]+variation;data[j+3]=255;
    }
    b.putImageData(px,0,0);c.drawImage(low,0,0,W,H);
    c.lineCap='round';c.lineJoin='round';
    if(!deep){
      const pr=generator(p.seed^0xa013),sub=p.water;
      // Offsets, facets and all permanent ground coordinates use the site seed.
      for(let j=0;j<40;j++){
        const cx=pr()*W,cy=pr()*H,sh=15+pr()*38;
        for(let k=0;k<8;k++){
          const x=cx+(pr()-pr())*sh,y=cy+(pr()-pr())*sh*.73,
            s=(.8+pr()**2*(k<2?13:5))*(primordial?1.25:1);
          stone(c,pr,x,y,s,rock,snow,sub||swamp);
        }
      }
      for(let i=0;i<1050;i++){
        const x=pr()*W,y=pr()*H,s=.55+pr()**2*1.9,alpha=.04+pr()*.12;
        line(c,x,y,x+s*.40,y-s*.20,x+s,y-s*.22,'rgba(42,58,47,'+alpha+')',.65);
      }
    }
    if(!primordial&&grass>.015&&!deep){
      const plants=generator(p.seed^0x4732a),lowLeaf=shade(dark,-4),highLeaf=shade(rgb(verdure,[210,200,135],.35),3),
        midLeaf=shade(verdure,0);
      for(let n=0;n<210;n++){
        const x=plants()*W,y=plants()*H,size=3+plants()**2*(p.water?22:20),gate=plants(),local=unit(.71-.29*n1(x/W,y/H)+.19*n2(x/W,y/H));
        const seed=hash(p.seed+'|plant|'+n),q=generator(seed);
        if(gate>grass*local*(1-snow*.79))continue;
        if(microbial){
          const a=q()*TAU,col=rgb(baseRock,p.water?[87,131,98]:[108,122,80],.60);
          for(let j=0;j<7;j++){const f=j/7,xx=x+Math.cos(a+f*2.1)*size,yy=y+Math.sin(a+f*2.1)*size*.40;
            ellipse(c,xx,yy,size*(.35+.26*q()),size*(.12+.10*q()),shade(col,4*q()-5),a*.23);}
        }else{
          const form=p.water||swamp?'wet':p.era==='fern'||p.era==='low'?'fern':'tuft';
          rosette(c,q,x,y,size,lowLeaf,midLeaf,highLeaf,form,p.water||swamp);
          if(!p.water&&!swamp&&p.wet<.4&&size>9){
            for(let j=0;j<4;j++){const a=q()*TAU,dx=Math.cos(a)*size,dy=Math.sin(a)*size*.62;
              line(c,x,y,x+dx*.41,y+dy*.33,x+dx,y+dy,shade([126,110,73],q()*12),1.0);}
          }
        }
      }
      if(!p.water&&wood>.02){
        const tr=generator(p.seed^0x6d52),leaf=rgb([134,121,76],[74,115,73],p.wet);
        for(let n=0;n<145;n++){
          const x=tr()*W,y=tr()*H,z=(11+tr()**.70*33)*(.61+.59*wood),gate=tr(),
            stand=unit(.56+.78*n1(x/W,y/H)+.45*n2(x/W,y/H));
          if(gate>wood*stand*(1-snow*.67))continue;
          const grain=generator(hash(p.seed+'|crown|'+n));
          canopy(c,grain,x,y,z,leaf,rgb(leaf,[197,200,143],.56),rgb(leaf,[34,54,43],.64),p.era==='fern');
        }
      }
    }
    if(p.water){
      const gl=generator(p.seed^0x4771);
      for(let i=0;i<(deep?105:290);i++){
        const x=gl()*W,y=gl()*H,s=.45+gl()**2*(deep?2:4);
        if(deep)ellipse(c,x,y,s*.68,s*.42,'rgba(190,216,202,'+(.10+.30*gl())+')');
        else line(c,x-s*1.5,y,x,y-s*.21,x+s,y+s*.15,'rgba(219,233,192,'+(.10+.2*gl())+')',.68);
      }
    }
    const vignette=c.createRadialGradient(W*.47,H*.42,W*.19,W*.52,H*.5,W*.68);
    vignette.addColorStop(0,'rgba(17,39,31,0)');vignette.addColorStop(1,'rgba(16,38,32,.20)');
    c.fillStyle=vignette;c.fillRect(0,0,W,H);
    return tile;
  }
  function draw(context,rect,environment,time=0,seed=1){
    if(!context||!rect||!environment||!(rect.width>0)||!(rect.height>0))return;
    const p=parameters(environment,seed),key=JSON.stringify(p);
    let tile=cache.get(key);
    if(!tile){tile=build(context.canvas.ownerDocument||document,p);if(cache.size>=7)cache.delete(cache.keys().next().value);cache.set(key,tile);}
    context.drawImage(tile,rect.x,rect.y,rect.width,rect.height);
  }
  return {draw};
});
