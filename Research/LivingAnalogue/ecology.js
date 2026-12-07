/* Experimental ecological trait bridge. Measured reference traits and modeled rates remain distinct. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoTraits=api;})(globalThis,()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fishKinds=new Set(['fish','cusk','flatfish','angler','fangtooth']);
function profile(p){
 const d=String(p.habitat.diet||'').toLowerCase(),m=p.metrics||{},bird=p.kind==='bird',fish=fishKinds.has(p.kind);
 // AVONET reference-derived model mass when available, otherwise a geometry proxy; legacy length is a placeholder.
 const direct=Number.isFinite(m.model_mass_kg)&&m.model_mass_kg>0;
 const complete=[m.body_length_m,m.body_width_m,m.body_height_m].every(x=>Number.isFinite(x)&&x>0);
 const mass=direct?m.model_mass_kg:complete?Math.PI/6*m.body_length_m*m.body_width_m*m.body_height_m*1000:0.1;
 const exponent=bird?.681:fish?.80:.75;
 const food=[];
 if(/herbivor|frugivor|granivor|nectarivor|omnivor|seed|foliage|algae/.test(d))food.push(0);
 if(p.habitat.medium==='water'&&/plankton|invertebrates|omnivor/.test(d))food.push(1);
 if(p.habitat.medium==='air'&&/invertivor|invertebrate|omnivor/.test(d))food.push(2);
 if(/detrit|scaveng|omnivor/.test(d))food.push(3);
 // Predation is a guild assumption, not a species-specific diet observation. Marine piscivores cannot eat plant stock.
 const hunts=/vertivor|aquatic predator|fish and invertebrates/.test(d);
 return {mass,source:direct?'reference-derived model mass':complete?'ellipsoid volume × 1000 kg/m³ (proxy)':'legacy 0.1 kg scenario placeholder',exponent,food,hunts,bird,fish,
  demand:clamp(Math.pow(mass/.1,exponent)*(bird?1:fish?.6:.4),.005,80),preyYield:clamp(mass/.1*.6,.000001,1000)};
}
// Foraging is permitted only within the physical range; aerial creatures may land or surface-feed.
// Pool IDs: 0 producer, 1 plankton, 2 terrestrial invertebrate, 3 detritus.
function routes(p,trait,l,e,feasible){
 const out=[];const push=(layer,pool)=>{if(!out.some(q=>q[0]===layer&&q[1]===pool))out.push([layer,pool]);};
 for(const j of trait.food){push(l,j);
  if(p.habitat.mode==='fly'&&e.medium==='land'){if(feasible(0))push(0,j);if(j===2)for(const k of [1,2])if(feasible(k))push(k,j);}
  if(p.habitat.mode==='bottom'&&e.medium==='sea'&&e.depth<=200&&(j===0||j===1))push(4,j);
  // A marine flyer must have access to the sea surface, not an arbitrary deep-water pool.
  if(p.habitat.mode==='fly'&&p.habitat.marineFlight&&e.medium==='sea'&&feasible(0)&&j===0)push(4,0);
 }
 return out;
}
function preyLayers(p,l,e,feasible){
 if(p.habitat.mode==='fly'){if(e.medium==='sea'&&p.habitat.marineFlight&&feasible(0))return [4];if(e.medium==='land'&&feasible(0))return [...new Set([l,0,1,2].filter(feasible))];}
 if(e.medium==='sea'&&l===9)return [9,e.depth<200?4:e.depth<1000?5:e.depth<4000?6:e.depth<6000?7:8];
 return [l];
}
return {profile,routes,preyLayers};});
