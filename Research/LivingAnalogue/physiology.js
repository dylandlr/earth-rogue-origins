/* Empirically anchored habitat priors, NOT measured physiological tolerance.
   AVONET range centroid × existing modern air grid; FishBase occurrence depth.
   Every physiological response width, O2 requirement and genotype offset is experimental. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoPhysiology=api;})(globalThis,()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=Number.isFinite,DAYSEC=86400;
function referenceClimate(a,d){const o=a?.observed,lat=o?.centroid_lat,lon=o?.centroid_lon;if(!finite(lat)||!finite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
 const y=clamp(Math.floor((90-lat)/2.5),0,71),x=clamp(Math.floor((lon+180)/2.5),0,143),i=y*144+x;
 const vals=d?.modern?.air?.map(m=>m[i]);if(vals?.length!==12||!vals.every(t=>finite(t)&&t>=-1000&&t<=700))return null;
 const t=vals.map(v=>v/10),relief=d.relief?.metres?.[i];return {lat,lon,gridLat:88.75-2.5*y,gridLon:-178.75+2.5*x,relief:finite(relief)?relief:null,mean:t.reduce((a,b)=>a+b,0)/12,min:Math.min(...t),max:Math.max(...t)};
}
function profile(p,a,d){const h=p.habitat,o=a?.observed,water=h.medium==='water',bird=p.kind==='bird',clim=bird?referenceClimate(a,d):null;
 // Terrestrial centroid over ocean is not a defensible habitat temperature estimate.
 const centroidOK=!!clim&&(clim.relief===null?false:clim.relief>=0||/marine|coastal/i.test(o?.habitat||''));
 const occurrence=water&&finite(o?.depth_min_m)&&finite(o?.depth_max_m)&&o.depth_min_m>=0&&o.depth_max_m>=o.depth_min_m?{min:o.depth_min_m,max:o.depth_max_m,source:o.depth_source||a.record}:null;
 let centre=water?4+14*Math.exp(-Math.max(0,h.preferredDepth||0)/400):18,width=water?12:18,source='scenario prior; no thermal tolerance measurement';
 if(centroidOK){centre=clim.mean;width=Math.max(12,(clim.max-clim.min)/2+7);source='AVONET range centroid × modern monthly air climate (ambient proxy)';}
 else if(occurrence){centre=4+14*Math.exp(-Math.max(0,h.preferredDepth||0)/400);width=12;source='modeled thermocline at design preferred depth; documented occurrence depth only';}
 const oxygenMin=water?(p.kind==='medusa'||p.kind==='worm'?2:4):(bird?14:15);
 return {version:1,centre,width,source,climate:clim,centroidUsed:centroidOK,occurrence,oxygenMin,oxygenUnit:water?'mg/L':'kPa',oxygenSource:'experimental group prior, not measured',depthSource:occurrence?'reported occurrence envelope; not pressure tolerance':'scenario depth envelope',genotypeOffset:water?2:4,reference:a?.name??null};
}
function attach(plans,anchors,d){for(const p of plans)p.physiology=profile(p,Number.isInteger(p.anchor)?anchors?.[p.anchor]:null,d);return plans;}
function score(p,ph,g=0,z=null){const t=p.physiology||profile(p,null,null),water=p.habitat.medium==='water';if(!ph||ph.medium!==(water?'water':'air'))return {fit:0,temperature:0,oxygen:0,pressure:0,unknown:true,optimum:t.centre};
 const G=typeof module==='object'&&module.exports?require('./genetics.js'):globalThis.EcoGenetics;const optimum=t.centre+G.profile(g).thermal*t.genotypeOffset;
 const temperature=finite(ph.temperature_C)?1/(1+((ph.temperature_C-optimum)/t.width)**2):1;
 const o=water?ph.oxygen_mg_L:ph.oxygen_kPa,oxygen=finite(o)?clamp(o/t.oxygenMin,0,1):1;
 // Occurrence is a soft evidence penalty only outside its bounds; geometric envelope remains a separate guard.
 let pressure=1;if(water&&t.occurrence&&finite(z)){const d=-z,off=Math.max(0,t.occurrence.min-d,d-t.occurrence.max),scale=Math.max(100,(t.occurrence.max-t.occurrence.min)*.1);pressure=1/(1+(off/scale)**2);}
 return {fit:temperature*oxygen*pressure,temperature,oxygen,pressure,optimum,unknown:!finite(ph.temperature_C)||!finite(o)};
}
function allocate(n,v){const names=['temperature','oxygen','pressure','other'],w=v?[1-v.temperature,1-v.oxygen,1-v.pressure,0]:[0,0,0,1],sum=w.reduce((a,b)=>a+b,0);if(!sum)w[3]=1;const total=w.reduce((a,b)=>a+b,0),f=w.map(x=>n*x/total),out=f.map(Math.floor),left=n-out.reduce((a,b)=>a+b,0);const order=[0,1,2,3].sort((a,b)=>(f[b]-out[b])-(f[a]-out[a])||a-b);for(let i=0;i<left;i++)out[order[i%4]]++;return Object.fromEntries(names.map((k,i)=>[k,out[i]]));}
function localHazard(fit,seconds){return -Math.expm1(Math.log1p(-.28*(1-clamp(fit,0,1)))*seconds/(30*DAYSEC));}
return {profile,attach,score,allocate,referenceClimate,localHazard};});
