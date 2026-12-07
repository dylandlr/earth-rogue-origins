/* Usage: node compare.cjs /path/to/previous/coupled-world.js [seed,...] */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),A=require('./worldgen.js'),C=require('./coupled-adapter.js'),E=require('./vertical-engine.js'),G=require('./coupled-world.js'),T=require('./ecology.js');
const old=require(path.resolve(process.argv[2]||'../earth_ecology/coupled-world.js'));
const data=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8')),catalog=data.catalog,v=data.vertical;
const originals=catalog.map(d=>{const land=d.affinity.some(i=>i<=2),fly=/fliers|Glasswing insects/.test(d.family),med=land||fly?'air':'water';return {id:d.id,scientific:d.scientific,translation:d.translation,legacy:true,kind:'original',metrics:{body_length_m:.3},habitat:{medium:med,mode:fly?'fly':land?'ground':d.movement==='settled'?'bottom':'swim',minDepth:0,maxDepth:med==='water'?200:0,preferredDepth:35,maxAGL:fly?800:0,preferredAGL:fly?65:0,marineFlight:false,diet:d.diet.join(' '),speed_m_s:fly?6:land?2:.8,vertical_m_s:fly?1:land?0:.3}};});for(const p of v.plans)p.referenceName=v.anchors[p.anchor].name;
const plans=[...originals,...v.plans],M=C.create(A,data.data),W=G.create(M,catalog,plans,E),B=old.create(M,catalog,plans,E),H=G.create(M,catalog,plans,E,{areaM2:100000}),F=G.create(M,catalog,plans,E,{areaM2:1000}),results=[];
for(const seed of (process.argv[3]||'42,43,44').split(',').map(Number)){
 const p=M.generate({seed}),census=C.founders(M,W,E,p,plans,catalog,{count:1000000});
 for(const [mode,engine] of [['previous scenario units',B],['energy 0.1 ha',F],['energy 1 ha',W],['energy 10 ha',H]]){
  const q=M.restore(M.save(p)),s=engine.start(census,q);for(let day=30;day<=90;day+=30){M.advance(q,30);engine.step(s,q);const st=engine.stats(s);assert.equal(engine.audit(s),1000000+s.births-s.deaths);const row={seed,mode,day,total:st.total,richness:st.richness,births:s.births,deaths:s.deaths,predation:s.predation,causes:s.deathCauses||null,food:s.foodConsumed,foodUnit:engine.auditEnergy?"MJ":"scenario units",resourceError:engine.auditResources(s).error,areaM2:engine.settings?.areaM2??null,biomassKg:st.biomassKg??null,primaryInputMJ:engine.auditEnergy?s.regenerated:null,secondaryTransferMJ:s.trophicTransfer??null,birthEnergyMJ:s.birthEnergy??null,energyResidualMJ:engine.auditEnergy?engine.auditEnergy(s).error:null};results.push(row);console.log(JSON.stringify(row));}
 }
}
fs.writeFileSync(__dirname+'/comparison.json',JSON.stringify(results,null,2));
