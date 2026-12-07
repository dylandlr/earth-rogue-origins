/* node compare-physiology.cjs /path/to/Energy-Ecology-directory [42,43,44]
   Compare matched founders; separately test reference-linked founding placement and remove empirical priors. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),A=require('./worldgen.js'),C=require('./coupled-adapter.js'),E=require('./vertical-engine.js'),G=require('./coupled-world.js'),P=require('./physiology.js');
const oldDir=path.resolve(process.argv[2]||'../earth_energy'),Old=require(path.join(oldDir,'coupled-world.js')),OldE=require(path.join(oldDir,'vertical-engine.js')),OldC=require(path.join(oldDir,'coupled-adapter.js'));
const payload=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8')),catalog=payload.catalog,v=payload.vertical;
const originals=catalog.map(d=>{const land=d.affinity.some(i=>i<=2),fly=/fliers|Glasswing insects/.test(d.family),med=land||fly?'air':'water';return {id:d.id,scientific:d.scientific,translation:d.translation,legacy:true,kind:'original',metrics:{body_length_m:.3},habitat:{medium:med,mode:fly?'fly':land?'ground':d.movement==='settled'?'bottom':'swim',minDepth:0,maxDepth:med==='water'?200:0,preferredDepth:35,maxAGL:fly?800:0,preferredAGL:fly?65:0,marineFlight:false,diet:d.diet.join(' '),speed_m_s:fly?6:land?2:.8,vertical_m_s:fly?1:land?0:.3}};});for(const p of v.plans)p.referenceName=v.anchors[p.anchor].name;
const plans=P.attach([...originals,...v.plans],v.anchors,payload.data),unanchored=P.attach(structuredClone(plans),[],payload.data),M=C.create(A,payload.data),W=G.create(M,catalog,plans,E),B=Old.create(M,catalog,plans,OldE),U=G.create(M,catalog,unanchored,E),rows=[];
for(const seed of (process.argv[3]||'42,43,44').split(',').map(Number)){
 const p=M.generate({seed}),legacy=OldC.founders(M,B,OldE,p,plans,catalog,{count:1000000}),fitted=C.founders(M,W,E,p,plans,catalog,{count:1000000});
 for(const [mode,engine,census] of [['v4 universal physiology',B,legacy],['v5 scenario-only priors, matched founders',U,legacy],['v5 reference priors, matched founders',W,legacy],['v5 reference priors + fitted placement',W,fitted]]){
  const q=M.restore(M.save(p)),s=engine.start(census,q);for(let day=30;day<=90;day+=30){M.advance(q,30);engine.step(s,q);const st=engine.stats(s);assert.equal(engine.audit(s),1000000+s.births-s.deaths);const r={seed,mode,day,total:st.total,richness:st.richness,births:s.births,deaths:s.deaths,causes:{...s.deathCauses},physiologyCauses:s.physiologyCauses?{...s.physiologyCauses}:null,predation:s.predation,biomassKg:st.biomassKg,energyResidualMJ:engine.auditEnergy(s).error};rows.push(r);console.log(JSON.stringify(r));}
 }
}
fs.writeFileSync(__dirname+'/physiology-comparison.json',JSON.stringify(rows,null,2));
