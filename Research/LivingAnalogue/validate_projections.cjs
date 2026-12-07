// Pure rendering audit; no DOM/canvas required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=__dirname,p=JSON.parse(fs.readFileSync(R+'/data.json','utf8'));
const context=vm.createContext({VerticalEngine:{},document:{getElementById:()=>({textContent:JSON.stringify(p.vertical)})},AnatomyAtlas:{models:p.sprites,url:(id,v)=>p.sprites[id]?.[v]},console});
vm.runInContext(fs.readFileSync(R+'/vertical-ui.js','utf8')+'\nVerticalHabitat.installLegacy(catalog);',Object.assign(context,{catalog:p.catalog}));
const all=vm.runInContext('VerticalHabitat.getAll()',context),samples=new Map();assert.equal(all.length,1104);
const out=fs.createWriteStream(R+'/procedural-projections.ndjson');let count=0;
for(const plan of all){if(plan.legacy)continue;context.plan=plan;for(const view of ['lateral','dorsal']){context.view=view;const u=vm.runInContext('VerticalHabitat.svg(plan,view)',context);assert(u.startsWith('data:image/svg+xml'));const svg=decodeURIComponent(u.slice(u.indexOf(',')+1));assert(!/NaN|Infinity|undefined/.test(svg));out.write(JSON.stringify({id:plan.id,kind:plan.kind,view,svg})+'\n');count++;}if(!samples.has(plan.kind))samples.set(plan.kind,plan.id);}
out.end();console.log(JSON.stringify({proceduralViews:count,bodyPlanTypes:samples.size,samples:Object.fromEntries(samples)}));
