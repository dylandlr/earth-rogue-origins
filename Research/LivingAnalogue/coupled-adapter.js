/* Earth-derived world provider for the existing stratified population engine.
 * Climate fields are source-derived; local capacity, behavior and fluxes are modeled.
 * A missing field or inconsistent coastline/relief disables placement, not just display. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;root.AnalogueCoupling=a;})(globalThis,()=>{
'use strict';
const W=72,H=36,N=W*H,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),finite=Number.isFinite,wrap=x=>((x+180)%360+360)%360-180;
const centres=Array.from({length:N},(_,i)=>({lat:87.5-5*Math.floor(i/W),lon:-177.5+5*(i%W)}));
const cell=(lat,lon)=>clamp(Math.floor((90-lat)/5),0,H-1)*W+clamp(Math.floor((wrap(lon)+180)/5),0,W-1);
const month=day=>Math.min(11,Math.floor(day%365*12/365));
const potential=(age,land)=>land?(age>470?0:age>385?.35:1):(age>3500?0:age>635?.45:1);
function create(A,data){
 const ages=A.ages(data);
 function generate({age=0,seed=42,mode='synthetic'}={}){
  const source=A.generate(data,{age,seed,mode});
  const cells=source.cells.map((c,i)=>{
   const h=c.sourceElevation,reliefOK=finite(h)&&(c.medium==='land'?h>=0&&h<=8800:h<0&&h>=-11000);
   const climateOK=c.temperatures.length===12&&c.temperatures.every(finite)&&(c.medium==='sea'||c.precipitation.length===12&&c.precipitation.every(x=>finite(x)&&x>=0));
   const reason=!reliefOK?'Missing or sign-inconsistent source relief':!climateOK?'Missing source climate':'Resolved';
   const rock=age===0&&c.rock>0&&c.rock!==15?data.geology?.classes?.[c.rock]??null:null;
   const eco=age===0&&c.eco>0?data.modern?.regions?.[c.eco]??null:null;
   const wet=c.medium==='sea'?1:climateOK?clamp(c.precipitation[0]/(c.precipitation[0]+2.4)):0;
   const land=c.medium==='land',prod=reliefOK&&climateOK?potential(age,land)*.24*(land?wet+.17:1):0;
   const forest=/forest|mangrove/i.test(eco?.[1]||'');
   return {...c,i,relief:h,reliefOK,climateOK,usable:reliefOK&&climateOK,reason,rockName:rock,ecoregion:eco,wet,capacity:land&&forest&&reliefOK&&climateOK?Math.max(prod,.47+.22*wet):prod,woody:land&&forest&&reliefOK&&climateOK?.46+.26*wet:0,litter:reliefOK&&climateOK?.13:0,nutrientIndex:reliefOK&&climateOK?.67:0};
  });
  return {schema:'ero/coupled-analogue/1',ageMa:age,seed,mode,day:0,warming:0,rainMultiplier:1,cells,provenance:{...source.provenance,relief:"Source ETOPO5/PaleoDEM relief retained unchanged; sign-inconsistent cells disabled",ecology:"Vegetation potential plus a dimensioned, experimental stratified energy ledger; not observed biomass"}};
 }
 function coast(p,i){const x=i%W,r=i-x;return [r+(x+W-1)%W,r+(x+1)%W,i-W,i+W].some(j=>j>=0&&j<N&&p.cells[j].medium!==p.cells[i].medium);}
 function describe(p,lat,lon){const i=cell(lat,lon),c=p.cells[i],land=c.medium==='land',m=month(p.day),temp=c.temperatures[m],rain=c.precipitation[m],shelf=coast(p,i),patch=land?(c.woody>.3?2:c.wet<.32||temp<2?0:1):shelf?4:c.relief>=-200?6:7;
  const label=land?(p.ageMa>470?'Mineral surface':temp+p.warming<=0?'Frozen ground':c.wet<.23?'Dry ground':c.woody>.3?'Woodland':c.wet>.73?'Wetland':'Open vegetation'):shelf?'Coastal water':patch===6?'Shelf water':'Open ocean';
  return {i,lat,lon,sourceIndex:c.sourceIndex,sourceLat:centres[c.sourceIndex].lat,sourceLon:centres[c.sourceIndex].lon,source:c.medium,medium:c.usable?c.medium:null,reason:c.reason,relief:c.relief,temp:finite(temp)?temp+p.warming:null,rain:finite(rain)?rain*p.rainMultiplier:null,sourceTemp:temp,sourceRain:rain,rock:c.rockName,wet:c.wet,producer:c.capacity,woody:c.woody,detritus:c.litter,nutrient:c.nutrientIndex,coast:shelf,patch,label,ageMa:p.ageMa,localEco:c.ecoregion,ts:'Source temperature + scenario offset',rs:'Source precipitation × scenario multiplier'};
 }
 function pools(d){if(!d.medium)return [0,0,0,0,0,0];const land=d.medium==='land',p=d.producer,n=d.nutrient,age=d.ageMa,food=potential(age,land)>0?1:0,light=d.temp< -4?.15:1,animal=age<=570?food:0;return [land&&age<=470?310*p*light:0,land&&age<=365?100*p*(.2+d.woody):0,animal*(land?120*p:75*(p+.07))*light,!land?200*p*food*light:0,!land?255*p*(.5+.5*n)*food*light:0,185*d.detritus*food];}
 function advance(p,days,{warming=p.warming,rainMultiplier=p.rainMultiplier}={}){
  if(!Number.isSafeInteger(days)||days<0||days>365||!finite(warming)||warming< -8||warming>12||!finite(rainMultiplier)||rainMultiplier<0||rainMultiplier>3)throw Error('Invalid climate intervention or day count');
  p.warming=warming;p.rainMultiplier=rainMultiplier;
  for(let j=0;j<days;j++){p.day++;const m=month(p.day);for(const c of p.cells){if(!c.usable)continue;const land=c.medium==='land',temp=c.temperatures[m]+warming,rain=(c.precipitation[m]??0)*rainMultiplier,life=potential(p.ageMa,land);
   const rock=c.rockName||'',drain=/siliciclastic|plutonic/i.test(rock)?1.15:/carbonate|volcanic/i.test(rock)?.85:1;
   const moisture=land?clamp(rain/(rain+Math.max(.65,1.3+(temp+10)*.052)*drain)):1;c.wet=clamp(c.wet+.081*(moisture-c.wet));
   const thermal=Math.exp(-((temp-(land?19:16))**2)/(land?490:690)),target=life*thermal*(land?c.wet:.76)*(.28+.72*c.nutrientIndex);
   // This is regeneration capacity, not a second edible stock; the coupled ledger owns food.
   c.capacity=clamp(c.capacity+.058*(target-c.capacity));const wood=land&&p.ageMa<=385&&c.wet>.36&&temp>0?clamp(c.capacity*1.5*c.wet):0;c.woody=clamp(c.woody+(wood-c.woody)*(wood>c.woody?.0035:.019));
   c.litter=clamp(c.litter+.004*c.capacity-c.litter*(.012+.022*thermal*c.wet));
  }}return p;
 }
 function save(p){return {schema:p.schema,ageMa:p.ageMa,seed:p.seed,mode:p.mode,day:p.day,warming:p.warming,rainMultiplier:p.rainMultiplier,fields:p.cells.map(c=>[c.wet,c.capacity,c.woody,c.litter,c.nutrientIndex])};}
 function restore(v){if(v?.schema!=='ero/coupled-analogue/1'||!Number.isSafeInteger(v.day)||v.day<0||!finite(v.warming)||v.warming< -8||v.warming>12||!finite(v.rainMultiplier)||v.rainMultiplier<0||v.rainMultiplier>3||v.fields?.length!==N||!v.fields.every(a=>Array.isArray(a)&&a.length===5&&a.every(x=>finite(x)&&x>=0&&x<=1)))throw Error('Invalid analogue checkpoint');const p=generate({age:v.ageMa,seed:v.seed,mode:v.mode});p.day=v.day;p.warming=v.warming;p.rainMultiplier=v.rainMultiplier;for(let i=0;i<N;i++){const c=p.cells[i];[c.wet,c.capacity,c.woody,c.litter,c.nutrientIndex]=v.fields[i];if(!c.usable&&c.capacity!==0)throw Error('Unresolved cell has a producer capacity');}return p;}
 return {ages,centres,cell,generate,describe,pools,advance,save,restore};
}
function founders(M,W,E,p,plans,catalog,{count=1000000,mode='specialized'}={}){
 if(!Number.isSafeInteger(count)||count<1||count>1000000||!['specialized','random'].includes(mode))throw Error('Founders: 1–1,000,000, specialized or random');
 const cells=M.centres.map((_,i)=>W.env(p,i)),eligible=[],excluded=[];let seed=p.seed>>>0;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let f=0;f<plans.length;f++){
  const plan=plans[f],h=plan.habitat,candidates=[];
  for(let i=0;i<cells.length;i++){
   const {e,d}=cells[i];if(!e)continue;const r=E.ranges(plan,e);if(!r)continue;
   const z=clamp(h.medium==='water'?-h.preferredDepth:e.ground+h.preferredAGL,r[0],r[1]),l=W.layer(z,plan,e),b=W.bounds(l,e);if(!b||Math.max(r[0],b[0])>Math.min(r[1],b[1]))continue;
   const aff=catalog[f]?.affinity;const compatible=!aff||aff.includes(d.patch)||(d.medium==='sea'&&d.coast&&d.patch===4&&aff.includes(5));
   const thermal=mode==='random'?1:W.physiology?((W.physiology(f,l,e,0)?.fit??0)+(W.physiology(f,l,e,1)?.fit??0))/2:Math.exp(-((d.temp-18)**2)/650);const weight=mode==='random'?1:(compatible?1:.08)*(.08+d.producer)*(.15+thermal)*Math.max(.03,Math.cos(d.lat*Math.PI/180));
   candidates.push({i,l,weight});
  }
  if(candidates.length){let total=0;for(const a of candidates){total+=a.weight;a.cumulative=total;}eligible.push({f,candidates,total});}else excluded.push(plan.id);
 }
 if(!eligible.length)throw Error('No climate- and relief-resolved compatible habitats at this source age');
 // Limit cohort fragmentation by sampling up to 24 location groups per design. Every
 // individual is counted exactly, but not individually materialized until observed.
 const rows=new Map();for(let k=0;k<eligible.length;k++){const {f,candidates,total}=eligible[k],n=Math.floor(count/eligible.length)+(k<count%eligible.length?1:0),groups=Math.min(24,n);for(let j=0;j<groups;j++){const value=rnd()*total;let a=0,b=candidates.length-1;while(a<b){const m=(a+b)>>1;if(candidates[m].cumulative>value)b=m;else a=m+1;}const {i,l}=candidates[a],n0=Math.floor(n/groups)+(j<n%groups?1:0),cold=Math.floor(n0/2)+(n0%2&&rnd()<.5?1:0);for(const [g,n1] of [[0,cold],[1,n0-cold]])if(n1){const key=[i,f,g,l].join('/'),r=rows.get(key);if(r)r[4]+=n1;else rows.set(key,[i,f,g,l,n1]);}}}
 const placed=[...rows.values()].reduce((n,r)=>n+r[4],0);if(placed!==count)throw Error('Founder accounting failed');return {key:['analogue',p.mode,p.seed,p.ageMa,count].join('/'),mode,ageMa:p.ageMa,placed,sparse:[...rows.values()],excluded,eligible:eligible.length};
}
return {create,founders};
});
