/* Functional organ abstractions; all numerical capacity ratios are experimental.
 * Respiratory/circulatory topology: OpenStax Biology 2e, sections 39.1, 40.1.
 * Diet-dependent assimilation: https://doi.org/10.1111/2041-210x.12002.
 * No measured organ dimensions, blood flow, or tissue oxygen capacity claimed. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoOrgans=api;})(globalThis,()=>{
'use strict';
const G=()=>typeof module==='object'&&module.exports?require('./genetics.js'):globalThis.EcoGenetics;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),cache=new WeakMap();
function profile(p){if(cache.has(p))return cache.get(p);const k=p.kind,water=p.habitat.medium==='water',d=String(p.habitat.diet||'').toLowerCase();let respiratory='Unresolved respiratory anatomy',circulatory='Unresolved transport anatomy',ventilation=1.0,transport=1.25,gut=5,digestive='Generic dietary processing';
 if(k==='bird'){respiratory='Lungs + air sacs (avian analogue)';circulatory='Closed, four-chambered heart (avian analogue)';ventilation=1.35;transport=1.65;gut=4;digestive='Gut + gizzard (avian analogue)';}
 else if(['fish','cusk','flatfish','angler','fangtooth'].includes(k)){respiratory='Gills (teleost analogue)';circulatory='Closed, single circuit (teleost analogue)';ventilation=1.3;transport=1.5;gut=4;digestive='Vertebrate digestive tract';}
 else if(p.legacy&&p.family==='Glasswing insects'){respiratory='Tracheal tubes (insect-inspired inference)';circulatory='Direct tracheal oxygen delivery; open hemolymph nutrient transport';ventilation=1.25;transport=1.4;gut=4.5;digestive='Insect-like digestive tract (inferred)';}
 else if(k==='medusa'){respiratory='Surface diffusion';circulatory='Gastrovascular distribution, no heart';ventilation=1.15;transport=1.2;gut=4;digestive='Gastrovascular cavity';}
 else if(k==='worm'){respiratory='Surface diffusion (nematode analogue)';circulatory='Body fluid diffusion, no heart';ventilation=1.1;transport=1.15;gut=6;digestive='Through-gut (nematode analogue)';}
 else if(k==='mysid'){respiratory='Aquatic respiratory surfaces (mysid analogue)';circulatory='Open circulation';ventilation=1.2;transport=1.3;gut=5;digestive='Crustacean gut';}
 else if(['snail','limpet','bivalve','nudibranch'].includes(k)){respiratory=k==='nudibranch'?'External gills / body surface (analogue)':'Mantle / gill surfaces (analogue)';circulatory='Open circulation (molluscan analogue)';ventilation=1.2;transport=1.25;gut=6;digestive=k==='bivalve'?'Filter-feeding digestive tract':'Molluscan digestive tract';}
 // The fictional founder designs do not specify internal organs. Do not invent named organs for them.
 const plant=/granivor|nectarivor|seed|frugivor/.test(d)?.78:/omnivor/.test(d)?.55:.45;
 const efficiencies=[plant,.65,.78,.25,.8];
 const r=Object.freeze({respiratory,circulatory,digestive,ventilation,transport,gut,efficiencies:Object.freeze(efficiencies),water,source:p.legacy?(p.family==='Glasswing insects'?'Fictional insect-inspired founder; inferred organ topology':'Unresolved founder anatomy; generic scenario capacities'):'Taxon-level analogue; numerical capacities are scenario priors',capacitySource:'Dimensionless reserve ratios relative to modeled maintenance; not organ measurements'});cache.set(p,r);return r;}
function efficiency(p,pool,g=0){const e=profile(p).efficiencies[pool];if(!(e>0&&e<=1))throw Error('Unknown food energy channel');return Math.min(.95,e*G().profile(g).assimilation);}
function grossCapacity(p,tr,days,stage=0){const f=stage===1?.85:stage===2?.95:1;return tr.netDayMJ*days*profile(p).gut*f;}
function score(p,ph,g=0,z=null,stage=0,activity=1){const P=typeof module==='object'&&module.exports?require('./physiology.js'):globalThis.EcoPhysiology;const base=P.score(p,ph,g,z),o=profile(p),gene=G().profile(g),prior=p.physiology||P.profile(p,null,null),valid=ph&&ph.medium===(o.water?'water':'air');if(!valid)return {...base,ventilationSupply:0,transportSupply:0,oxygenDelivery:0,activity};
 const observed=o.water?ph.oxygen_mg_L:ph.oxygen_kPa,stageFactor=stage===1?.9:stage===2?.97:1;
 // Missing oxygen remains unknown; do not synthesize a measurement. Neutral scenario supply is used only for the missing term.
 const supply=Number.isFinite(observed)?Math.max(0,observed)/prior.oxygenMin*o.ventilation*stageFactor*gene.respiration:activity;
 const transport=o.transport*stageFactor*gene.transport,delivery=Math.min(supply,transport),oxygen=clamp(delivery/Math.max(1e-9,activity),0,1);
 return {...base,oxygen,fit:base.temperature*oxygen*base.pressure,ventilationSupply:supply,transportSupply:transport,oxygenDelivery:delivery,activity};}
return {profile,efficiency,grossCapacity,score};});
