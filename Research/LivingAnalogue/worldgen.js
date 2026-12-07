"use strict";
// Earth-derived analogue worlds, browser and Node.
const EarthAnalogue = (function createAPI(){
  "use strict";
  const W=72,H=36,N=W*H,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=(v,n)=>((v%n)+n)%n;
  const finite=v=>typeof v==="number"&&Number.isFinite(v);
  function rng(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^(x>>>15),x|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
  const ages=d=>[...new Set([0,...(d.geography?.ages||[]).filter(a=>a.landMask?.length===N).map(a=>a.ma),...(d.paleorelief?.ages||[]).filter(a=>a.metres?.length===N).map(a=>a.ma)])].sort((a,b)=>b-a);
  function generate(d,{age=0,seed=42,mode="synthetic"}={}){
    if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295||!["synthetic","earth"].includes(mode))throw Error("Invalid seed or mode");
    if(!ages(d).includes(age))throw Error("No resolved source surface at this age; choose a covered age.");
    const mask=d.geography?.ages?.find(a=>a.ma===age)?.landMask;
    const relief=age===0?d.relief?.metres:d.paleorelief?.ages?.find(a=>a.ma===age)?.metres;
    const tc=d.paleoclimate?.ages?.find(a=>a.ma===age)?.temperatureC;
    const rp=d.paleoclimate?.precipitationAges?.find(a=>a.ma===age)?.precipitationMmPerDay;
    const r=rng(seed),p=[r()*6.283185307,r()*6.283185307,r()*6.283185307],shift=Math.floor(r()*W);
    const cells=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const theta=x/W*2*Math.PI,phi=y/(H-1)*Math.PI;
      const sx=mode==="earth"?x:wrap(Math.round(x+shift+7*Math.sin(phi*2+p[0])+3*Math.sin(theta*2+p[1])*Math.sin(phi)),W);
      const sy=mode==="earth"?y:clamp(Math.round(y+3*Math.sin(theta+p[2])*Math.sin(phi)),0,H-1);
      const i=sy*W+sx,k=(sy*2+1)*144+sx*2+1;
      const h=relief?.[age===0?k:i],m=mask?.[i];
      const medium=m==="1"||m===1?"land":m==="0"||m===0?"sea":finite(h)?(h>0?"land":"sea"):null;
      if(!medium)throw Error("Missing resolved source cell "+i);
      const elevation=finite(h)?(medium==="land"?Math.max(1,Math.abs(h)):-Math.max(1,Math.abs(h))):null;
      const t=age===0?d.modern?.air?.map(a=>finite(a[k])?a[k]/10:null):Array(12).fill(finite(tc?.[i])?tc[i]:null);
      const rain=age===0?d.modern?.rain?.map(a=>finite(a[k])?a[k]/100:null):Array(12).fill(finite(rp?.[i])?rp[i]:null);
      const rock=age===0?d.geology?.rock?.[k]??null:null;
      const eco=age===0?d.modern?.eco?.[k]??null:null;
      const known=finite(t?.[0])&&(medium==="sea"||finite(rain?.[0]));
      const wet=finite(rain?.[0])?clamp(rain[0]/5,0,1):null;
      cells.push({x,y,sourceIndex:i,sourceModernIndex:age===0?k:null,medium,elevation,sourceElevation:finite(h)?h:null,rock,eco,
        temperatures:t||Array(12).fill(null),precipitation:rain||Array(12).fill(null),
        wet,producer:known?0.2:0,detritus:known?0.05:0,nutrient:known?0.75:0,known,cohorts:{}});
    }
    return {schema:"ero/analogue/1",mode,age,seed,day:0,width:W,height:H,cells,events:[],
      provenance:{geography:"Exact source age, paired 5-degree resampling; modern fields sampled at a 2.5-degree source centre",
        climate:age===0?"NCEP/NCAR and GPCP monthly normals":"Exact-age paleoclimate annual values repeated monthly; missing stays null",
        relief:"ETOPO5 or PaleoDEM; source elevation retained; simulation relief sign reconciled to medium",
        synthetic:"Seeded periodic coordinate warp, not a physical tectonic or climate reconstruction",
        ecology:"Normalized experimental stock model, not empirical biomass or validated carrying capacity"}};
  }
  function introduce(w,index,{id,medium,count=1}){
    const c=w.cells[index];if(!c||!c.known||medium!==c.medium||typeof id!=="string"||!id||!Number.isSafeInteger(count)||count<1||count>100000||["__proto__","prototype","constructor"].includes(id))throw Error("Invalid or incompatible introduction");
    c.cohorts[id]=(c.cohorts[id]||0)+count;w.events.push({day:w.day,index,id,count,type:"introduction"});
  }
  function step(w,{warming=0,rainMultiplier=1}={}){
    if(!finite(warming)||!finite(rainMultiplier)||rainMultiplier<0)throw Error("Invalid scenario");
    const month=Math.min(11,Math.floor((w.day%365)*12/365));
    for(const c of w.cells){
      const t=c.temperatures[month],rain=c.precipitation[month];
      if(!finite(t)||(c.medium==="land"&&!finite(rain)))continue;
      if(c.medium==="land")c.wet=clamp((c.wet??0)*0.94+rain*rainMultiplier*0.025,0,1);
      const thermal=clamp(1-Math.abs(t+warming-20)/40,0,1),water=c.medium==="sea"?1:c.wet;
      const growth=Math.min(c.nutrient,0.04*thermal*water*(1-c.producer));
      c.producer+=growth;c.nutrient-=growth;
      const senescence=c.producer*0.008;c.producer-=senescence;c.detritus+=senescence;
      const recycling=c.detritus*0.025*thermal;c.detritus-=recycling;c.nutrient+=recycling;
      const n=Object.values(c.cohorts).reduce((a,b)=>a+b,0),demand=n*0.0002,food=Math.min(c.producer,demand);
      c.producer-=food;c.detritus+=food;
      const ratio=demand?food/demand:1;
      for(const [id,pop] of Object.entries(c.cohorts)){
        const deaths=Math.min(pop,Math.floor(pop*(0.001+0.04*(1-ratio))));
        const births=Math.floor(pop*0.005*ratio*thermal);
        c.cohorts[id]=pop-deaths+births;
      }
    }
    w.day++;return w;
  }
  return {generate,ages,introduce,step};
})();
if(typeof module==="object"&&module.exports) module.exports=EarthAnalogue;
if(typeof globalThis==="object")globalThis.EarthAnalogue=EarthAnalogue;
