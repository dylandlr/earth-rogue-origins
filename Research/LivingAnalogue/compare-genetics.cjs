// Historical v8 experiment: use the v8 release checkout.
if(require('./genetics.js').COUNT!==16)throw Error('v8 experiment: check out the v8 engine, or run compare-diploid.cjs for v9');
const assert=require('node:assert/strict'),fs=require('node:fs'),A=require('./worldgen.js'),C=require('./coupled-adapter.js'),E=require('./vertical-engine.js'),G=require('./coupled-world.js');
const payload=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8')),catalog=payload.catalog,v=payload.vertical;
const originals=catalog.map(d=>{const land=d.affinity.some(i=>i<=2),fly=/fliers|Glasswing insects/.test(d.family),med=land||fly?'air':'water';return {id:d.id,scientific:d.scientific,translation:d.translation,legacy:true,family:d.family,kind:'original',metrics:{body_length_m:.3},habitat:{medium:med,mode:fly?'fly':land?'ground':d.movement==='settled'?'bottom':'swim',minDepth:0,maxDepth:med==='water'?200:0,preferredDepth:35,maxAGL:fly?800:0,preferredAGL:fly?65:0,marineFlight:false,diet:d.diet.join(' '),speed_m_s:fly?6:land?2:.8,vertical_m_s:fly?1:land?0:.3}};});for(const p of v.plans)p.referenceName=v.anchors[p.anchor].name;
const P=require('./physiology.js'),plans=P.attach([...originals,...v.plans],v.anchors,payload.data),M=C.create(A,payload.data),Genes=require('./genetics.js');
const f=plans.findIndex(p=>p.referenceName==='Coturnix coturnix'),rows=[];
for(const seed of [42,43,44])for(const oxygen of [5,21])for(const areaM2 of [10000,1000000]){
 const p=M.generate({seed}),Econtrolled={...E,physical(z,e,medium){const ph=E.physical(z,e,medium);return {...ph,oxygen_kPa:ph.medium==='air'?oxygen:ph.oxygen_kPa};}},W=G.create(M,catalog,plans,Econtrolled,{areaM2,guildPredation:false});
 const cell=p.cells.find(c=>c.usable&&c.medium==='land'&&W.stageOK(f,0,W.env(p,c.i).e,0)&&P.score(plans[f],E.physical(W.env(p,c.i).e.ground,W.env(p,c.i).e,'air'),0).temperature>.95);
 assert(cell);const state=W.start({ageMa:0,key:'oxygen-selection',mode:'test',placed:2000,sparse:[[cell.i,f,0,0,1000],[cell.i,f,2,0,1000]]},p);
 for(let day=30;day<=90;day+=30){M.advance(p,30);W.step(state,p);const q=W.stats(state),adult=[0,0];for(const [key,n] of state.cohorts){const [c,i,g,l,a]=W.decodeCohort(key);if(a===0)adult[(g&2)?1:0]+=n;}rows.push({seed,oxygen_kPa:oxygen,areaM2,day,adultsBaselineRespiration:adult[0],adultsEnhancedRespiration:adult[1],enhancedAdultFraction:adult[1]/Math.max(1,adult[0]+adult[1]),total:q.total,births:state.births,mutations:state.mutations,oxygenDeaths:state.physiologyCauses.oxygen,starvation:state.deathCauses.starvation,residual:W.auditEnergy(state).error});}
}
fs.writeFileSync(__dirname+'/genetics-comparison.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.filter(r=>r.day===90),null,2));
