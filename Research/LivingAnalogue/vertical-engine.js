/* Earth: Rogue Origins | continuous vertical habitat sandbox.  SI units.
   Experimental locomotion/energy model; not a physiological prediction. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.VerticalEngine=api;})(globalThis,()=>{
'use strict';
const G=9.80665,RHO=1025,P0=101325,DT=5,WIDTH=1600,HEIGHT=1000,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const OCEAN=[{name:'Epipelagic / sunlight',lo:0,hi:200},{name:'Mesopelagic / twilight',lo:200,hi:1000},{name:'Bathypelagic / midnight',lo:1000,hi:4000},{name:'Abyssopelagic',lo:4000,hi:6000},{name:'Hadopelagic / trench',lo:6000,hi:11000}];
function zone(z,ground=0){return z>=0?(z-ground<=1?'Surface':z-ground<=50?'Near surface':z-ground<=500?'Low air':z-ground<=2500?'High air':'Upper flight envelope'):(OCEAN.find(q=>-z<q.hi)?.name||OCEAN[4].name);}
function flow(z,e){const lat=e.location?.lat??0,lon=e.location?.lon??0,t=lat*Math.PI/180,w=z<0&&e.medium==='sea',d=Math.max(0,-z);return {u:w?.18*Math.cos(t)*Math.exp(-d/1800)+.025:3*Math.cos(2*t)+Math.min(5,Math.max(0,z-e.ground)/600),v:w?.06*Math.sin(lon*Math.PI/180):1.2*Math.sin(t),oxygen_mg_L:w?Math.max(1.5,7.5-4.8*Math.exp(-Math.pow((d-650)/480,2))):null};}
function physical(z,env,organismMedium=null){
 const water=(z<0||z===0&&organismMedium==='water')&&env.medium==='sea';
 if(water){const d=-z;return {medium:'water',pressure_kPa:(P0+RHO*G*d)/1000,light:d>=1000?0:Math.exp(-d/42),temperature_C:env.surfaceTemp===null?null:4+(env.surfaceTemp-4)*Math.exp(-d/400),oxygen_kPa:null,oxygen_mg_L:env.coupled?flow(Math.min(z,-.000001),env).oxygen_mg_L:null,oxygen_note:env.coupled?'Illustrative dissolved oxygen profile (not measured)':'Dissolved oxygen profile unavailable',density_kg_m3:RHO,zone:zone(z)};}
 // Standard atmosphere approximation in troposphere; fixed composition assumed (modern dry air).
 const h=clamp(z,0,11000),ratio=Math.pow(1-0.0065*h/288.15,5.25588),temperature=env.surfaceTemp===null?null:env.surfaceTemp-.0065*Math.max(0,z-env.ground);
 return {medium:'air',pressure_kPa:P0*ratio/1000,light:1,temperature_C:temperature,oxygen_kPa:P0*ratio*.2095/1000,oxygen_note:'Modern dry-air assumption; not reconstructed paleo O₂',density_kg_m3:1.225*Math.pow(1-0.0065*h/288.15,4.25588),zone:zone(z,env.ground)};
}
function makeEnv(opt){const medium=opt.medium;if(!['sea','land'].includes(medium))throw Error('Choose land or sea; ancient relief is unresolved.');const raw=opt.relief==null?NaN:Number(opt.relief);const observed=Number.isFinite(raw)&&(medium==='sea'?raw<0:raw>=0);const depth=medium==='sea'?(observed?clamp(-raw,1,11000):clamp(Number(opt.depth)||4000,1,11000)):0;const ground=medium==='land'?(observed?clamp(raw,0,8800):clamp(Number(opt.ground)||0,0,8800)):0;return {medium,depth,ground,surfaceTemp:opt.temp!=null&&Number.isFinite(Number(opt.temp))?Number(opt.temp):null,source:observed?(opt.sourceLabel||'Geological grid relief'):'Experimental relief (user/scenario assumption)',location:opt.lat!=null&&opt.lon!=null?{lat:opt.lat,lon:opt.lon,ageMa:opt.ageMa??0}:null,scenario:!observed};}
function rnd(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;}
function makeState(env,seed=42){return {version:1,env,seed:seed>>>0,tick:0,time:0,agents:[],nextId:1,events:[],food:[],nextFood:1};}
function ranges(p,env){const h=p.habitat;if(h.medium==='water'){if(env.medium!=='sea')return null;const lo=Math.max(0,h.minDepth),hi=Math.min(env.depth,h.maxDepth);if(lo>hi||hi<=0||h.mode==='bottom'&&env.depth>h.maxDepth)return null;return h.mode==='bottom'?[-env.depth,-env.depth]:[-hi,-lo];}
 if(env.medium==='sea'&&(!h.marineFlight||h.mode==='ground'))return null;
 const floor=env.medium==='land'?env.ground:0;return [floor,Math.min(11000,floor+Math.max(0,h.maxAGL))];}
function event(s,a,kind,detail,extra={}){s.events.push({time:s.time,id:a.id,plan:a.plan,kind,detail,z:a.z,...extra});if(s.events.length>4000)s.events.shift();}
function introduce(s,p,count=1,preferred=null){if(!Number.isInteger(count)||count<1||count>24)throw Error('Introduce 1–24 individuals.');const r=ranges(p,s.env);if(!r)throw Error('This design is not compatible with the selected habitat or seafloor depth.');if(preferred!==null&&(!Number.isFinite(preferred)||preferred<r[0]||preferred>r[1]))throw Error('Requested elevation is outside the design’s modeled envelope.');const h=p.habitat,ids=[];for(let i=0;i<count;i++){if(s.agents.length>=500)break;const target=h.medium==='water'?-h.preferredDepth:r[0]+h.preferredAGL;const z=clamp(preferred??(target+(rnd(s)-.5)*(r[1]-r[0])*.07),r[0],r[1]);const a={id:s.nextId++,plan:p.id,x:WIDTH*(.15+.7*rnd(s)),y:HEIGHT*(.15+.7*rnd(s)),z,heading:rnd(s)*Math.PI*2,energy:75+20*rnd(s),alive:true,action:'Introduced',targetZ:z,targetId:null,phase:rnd(s)*Math.PI*2};s.agents.push(a);ids.push(a.id);event(s,a,'introduce','Introduced within modeled vertical envelope.');}return ids;}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);}
function feedRadius(p){const l=p.metrics?.body_length_m??.25;return Math.max(.08,l*2.5);}
function edible(p,f){const diet=String(p.habitat.diet||'').toLowerCase();if(f.kind==='detritus')return /detrit|scaveng|omnivor|plankton/.test(diet);if(f.kind==='plankton')return /plankton|aquatic|invertebr|invertivor|omnivor|fish/.test(diet);if(f.kind==='plant')return /herbivor|frugivor|granivor|nectarivor|omnivor|seed|foliage|algae/.test(diet);return /carnivor|invertivor|vertivor|invertebr|predator|omnivor|fish/.test(diet);}
function refill(s){if(s.coupled||s.food.length>220)return;const e=s.env;for(let i=0;i<6;i++){let z,kind,amount;if(e.medium==='sea'){
  if(i<2){z=-rnd(s)*Math.min(200,e.depth);kind='plankton';amount=20;}
  else if(i<5){z=-rnd(s)*e.depth;kind='detritus';amount=8*Math.exp(-(-z)/1200)+1;}
  else {z=-e.depth;kind='detritus';amount=5;}
 }else {z=e.ground+(i===5?rnd(s)*30:0);kind=i<3?'plant':'insect';amount=12;}
 s.food.push({id:s.nextFood++,x:WIDTH*rnd(s),y:HEIGHT*rnd(s),z,kind,amount});}}
function pickFood(s,a,p,r){let best=null,dist=Infinity;for(const f of s.food){if(f.amount<=0||!(s.physicalEnergy?(typeof module==='object'&&module.exports?require('./ecology.js'):globalThis.EcoTraits).profile(p).food.includes(['plant','plankton','insect','detritus'].indexOf(f.kind)):edible(p,f))||f.z<r[0]-0.5||f.z>r[1]+0.5)continue;const d=distance(a,f);if(d<dist){dist=d;best=f;}}return best;}
function step(s,byId,ticks=1){const T=s.physicalEnergy?(typeof module==='object'&&module.exports?require('./ecology.js'):globalThis.EcoTraits):null,U=s.physicalEnergy?(typeof module==='object'&&module.exports?require('./energy.js'):globalThis.EcoEnergy):null;for(let tick=0;tick<ticks;tick++){s.tick++;s.time=s.tick*DT;if(s.tick===1||s.tick%8===0)refill(s);const daytime=(s.time%86400)/86400;for(const a of s.agents){if(!a.alive)continue;const p=byId.get(a.plan);if(!p)throw Error('Missing plan '+a.plan);const newbornBird=s.physicalEnergy&&a.stage===1&&p.kind==='bird',h=newbornBird?{...p.habitat,mode:'ground',speed_m_s:Math.min(.2,p.habitat.speed_m_s),vertical_m_s:0,preferredAGL:0}:p.habitat,r=newbornBird?[s.env.ground,s.env.ground]:ranges(p,s.env);if(!r){a.alive=false;a.action='Habitat inaccessible';event(s,a,'death','Habitat inaccessible');continue;}const oldAction=a.action,oldZ=a.z;const phy=physical(a.z,s.env,h.medium);const hungry=a.energy<72;const needRest=h.mode==='fly'&&a.energy<28&&(!s.physicalEnergy||a.z>(s.env.medium==='sea'?0:s.env.ground)+1);let target=null;const floor=s.env.medium==='sea'?0:s.env.ground;let goal=h.medium==='water'?-h.preferredDepth:floor+h.preferredAGL;
  if(h.mode==='swim'&&r[1]-r[0]>250&&/plankton/.test(h.diet)){const night=daytime<.25||daytime>.75;goal+=night?Math.min(200,(r[1]-r[0])*.2):-Math.min(100,(r[1]-r[0])*.1);}
  if(needRest){goal=floor;a.action='Descending to rest';}
  else if(hungry){target=pickFood(s,a,p,r);if(target){goal=target.z;a.action='Approaching '+target.kind;}else a.action='Searching for food';}
  else a.action=h.mode==='fly'?'Flying':h.mode==='bottom'?'Moving along substrate':h.mode==='ground'?'Walking':'Swimming';
  goal=clamp(goal,r[0],r[1]);a.targetZ=goal;const vmax=h.vertical_m_s||0;const dz=clamp(goal-a.z,-vmax*DT,vmax*DT);a.z=clamp(a.z+dz,r[0],r[1]);
  if(target){const dx=target.x-a.x,dy=target.y-a.y;if(Math.hypot(dx,dy)>.00001)a.heading=Math.atan2(dy,dx);}
  else a.heading+=(rnd(s)-.5)*.24;
  const horiz=h.speed_m_s*(a.sizeScale??1)*(needRest?.55:1),stepLength=horiz*DT;let dx=Math.cos(a.heading)*stepLength,dy=Math.sin(a.heading)*stepLength;
  if(target){const dxy=Math.hypot(target.x-a.x,target.y-a.y);if(dxy<stepLength){dx=target.x-a.x;dy=target.y-a.y;}}
  if(s.coupled&&h.mode!=='ground'&&h.mode!=='bottom'&&(h.medium==='water'||a.z>floor+1)){const f=flow(a.z,s.env);dx+=f.u*DT;dy-=f.v*DT;}a.x+=dx;a.y+=dy;if(a.x<0||a.x>WIDTH){a.x=clamp(a.x,0,WIDTH);a.heading=Math.PI-a.heading;}if(a.y<0||a.y>HEIGHT){a.y=clamp(a.y,0,HEIGHT);a.heading=-a.heading;}
  // Energy in relative units, not metabolic joules. Air costs increase in thin air.
  const P=typeof module==='object'&&module.exports?require('./physiology.js'):globalThis.EcoPhysiology;const physiological=s.physicalEnergy&&p.physiology&&P?P.score(p,physical(a.z,s.env,h.medium),a.genotype??0,a.z):null;if(physiological)a.physiologicalFit=physiological.fit;
  const inFlight=h.mode==='fly'&&a.z>floor+1;const thin=inFlight?Math.max(0,1-phy.density_kg_m3/1.225):0;
  if(s.physicalEnergy){const base=T.profile(p),tr=U.profile({...base,mass:a.massKg??base.mass}),reserveMJ=tr.netDayMJ;const cost=tr.netDayMJ*DT/U.DAYSEC*(inFlight?1.5:1)*(physiological?1+.5*(1-physiological.fit):1);a.energy=clamp(a.energy-cost/reserveMJ*100,0,100);}else a.energy=clamp(a.energy-DT*(.0015+(inFlight?.004+thin*.005:.0008)+Math.abs(dz)/DT*.001+(s.coupled&&phy.oxygen_mg_L!=null?Math.max(0,4-phy.oxygen_mg_L)*.002:0)),0,100);
  if(target&&distance(a,target)<=feedRadius(p)*(a.sizeScale??1)&&target.amount>0){const base=s.physicalEnergy?T.profile(p):null,tr=s.physicalEnergy?U.profile({...base,mass:a.massKg??base.mass}):null,take=s.physicalEnergy?Math.min(target.amount,(100-a.energy)/100*tr.netDayMJ/U.ASSIMILATION):Math.min(target.amount,(100-a.energy)/2+1,8);target.amount-=take;a.energy=clamp(a.energy+(s.physicalEnergy?take*U.ASSIMILATION/tr.netDayMJ*100:take*2),0,100);a.action='Feeding';event(s,a,'feed','Consumed a modeled '+target.kind+' patch.',{distance_m:distance(a,target),range_m:feedRadius(p)*(a.sizeScale??1),amount:take});}
  if(needRest&&a.z<=floor+1&&s.env.medium==='land'){a.action='Resting on ground';if(!s.physicalEnergy)a.energy=clamp(a.energy+DT*.015,0,100);}
  if(a.energy<=0){a.alive=false;a.action='Energy exhausted';event(s,a,'death','Energy reserve exhausted.');}
  else if(physiological&&rnd(s)<P.localHazard(physiological.fit,DT)){a.alive=false;a.action='Physiological stress';event(s,a,'death','Modeled physiological stress.');}
  else if(oldAction!==a.action)event(s,a,'action',a.action,{from_z:oldZ});
  if(s.tick%60===0)event(s,a,'position','Periodic position record.',{x:a.x,y:a.y,energy:a.energy});
 }
 // Food patches are only available at their own depth; do not teleport food across layers.
 if(!s.coupled&&s.tick%20===0)s.food=s.food.filter(f=>f.amount>.05);
}return s;}
return {DT,WIDTH,HEIGHT,OCEAN,flow,physical,zone,makeEnv,makeState,ranges,introduce,step,distance,feedRadius};
});
