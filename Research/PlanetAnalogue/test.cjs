const assert=require("node:assert/strict"),fs=require("node:fs"),A=require("./worldgen.js");
const input=process.argv[2];let d;
if(input){const s=fs.readFileSync(input,"utf8");const m=s.match(/<script[^>]*id="earthData"[^>]*>([\s\S]*?)<\/script>/);const p=JSON.parse(m?m[1]:s);d=p.data||p;}else{
d={geography:{ages:[{ma:0,landMask:"1".repeat(1296)+"0".repeat(1296)},{ma:1800,kind:"blocks"}]},relief:{metres:Array(10368).fill(500)},modern:{air:Array.from({length:12},()=>Array(10368).fill(200)),rain:Array.from({length:12},()=>Array(10368).fill(300)),eco:Array(10368).fill(42)},geology:{rock:Array(10368).fill(2)}};
}
const ages=A.ages(d),a=A.generate(d,{seed:42}),b=A.generate(d,{seed:43}),earth=A.generate(d,{mode:"earth"});
assert.deepEqual(a,A.generate(d,{seed:42}));
assert.notDeepEqual(a.cells.map(c=>c.sourceIndex),b.cells.map(c=>c.sourceIndex));
assert.ok(earth.cells.every((c,i)=>c.sourceIndex===i));
let minKnown=2592;
for(const age of ages){const w=A.generate(d,{age,seed:42});assert.equal(w.cells.length,2592);assert.ok(w.cells.every(c=>c.medium==="land"||c.medium==="sea"));minKnown=Math.min(minKnown,w.cells.filter(c=>c.known).length);}
assert.throws(()=>A.generate(d,{age:1800}));
const i=a.cells.findIndex(c=>c.known&&c.medium==="land");
A.introduce(a,i,{id:"test",medium:"land",count:1000});
assert.throws(()=>A.introduce(a,i,{id:"test",medium:"sea",count:1}));
for(let day=0;day<365;day++)A.step(a);
assert.ok(a.cells.every(c=>[c.producer,c.detritus,c.nutrient].every(v=>Number.isFinite(v)&&v>=0)&&Math.abs(c.producer+c.detritus+c.nutrient-(c.known?1:0))<1e-9));
console.log(JSON.stringify({status:"passed",source:input?"existing Earth datasets":"synthetic fixture",ages:ages.length,oldest:ages[0],minKnown,day:a.day,survivors:a.cells[i].cohorts.test},null,2));
