/* node compare-life.cjs /path/to/Physiological-Ecology-directory [42] [360] */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),A=require('./worldgen.js'),C=require('./coupled-adapter.js'),E=require('./vertical-engine.js'),G=require('./coupled-world.js'),P=require('./physiology.js');
const oldDir=path.resolve(process.argv[2]||'../earth_physiology'),Old=require(path.join(oldDir,'coupled-world.js')),OldE=require(path.join(oldDir,'vertical-engine.js'));
const payload=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8')),catalog=payload.catalog,v=payload.vertical;
const originals=catalog.map(d=>{const land=d.affinity.some(i=>i<=2),fly=/fliers|Glasswing insects/.test(d.family),med=land||fly?'air':'water';return {id:d.id,scientific:d.scientific,translation:d.translation,legacy:true,kind:'original',metrics:{body_length_m:.3},habitat:{medium:med,mode:fly?'fly':land?'ground':d.movement==='settled'?'bottom':'swim',minDepth:0,maxDepth:med==='water'?200:0,preferredDepth:35,maxAGL:fly?800:0,preferredAGL:fly?65:0,marineFlight:false,diet:d.diet.join(' '),speed_m_s:fly?6:land?2:.8,vertical_m_s:fly?1:land?0:.3}};});for(const p of v.plans)p.referenceName=v.anchors[p.anchor].name;
const plans=P.attach([...originals,...v.plans],v.anchors,payload.data),M=C.create(A,payload.data),rows=[],horizon=Number(process.argv[4]||360);if(!Number.isInteger(horizon)||horizon<30||horizon%30)throw Error('Choose a positive multiple of 30 days');
for(const seed of (process.argv[3]||'42').split(',').map(Number)){
 const p=M.generate({seed}),W=G.create(M,catalog,plans,E),B=Old.create(M,catalog,plans,OldE),H=G.create(M,catalog,plans,E,{areaM2:100000});
 const census=C.founders(M,W,E,p,plans,catalog,{count:1000000});
 for(const [mode,engine] of [['v5 instant adults / 1 ha',B],['v6 staged / 1 ha',W],['v6 staged / 10 ha',H]]){
  const q=M.restore(M.save(p)),s=engine.start(census,q);
  for(let day=30;day<=horizon;day+=30){M.advance(q,30);engine.step(s,q);const st=engine.stats(s);assert.equal(engine.audit(s),1000000+s.births-s.deaths);if(![30,90,180,360,horizon].includes(day))continue;const r={seed,mode,day,total:st.total,richness:st.richness,births:s.births,deaths:s.deaths,causes:{...s.deathCauses},physiologyCauses:{...s.physiologyCauses},predation:s.predation,biomassKg:st.biomassKg,stages:st.stages??[st.total,0,0],developed:s.developed??0,maturations:s.maturations??0,growthMJ:s.growthEnergy??0,birthMJ:s.birthEnergy,energyResidualMJ:engine.auditEnergy(s).error};rows.push(r);fs.writeFileSync(__dirname+'/life-comparison.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(r));}
 }
}
fs.writeFileSync(__dirname+'/life-comparison.json',JSON.stringify(rows,null,2));
