/* Experimental developmental lattice. Mechanisms inspired by Kicheva & Briscoe
 * (2023), doi:10.1146/annurev-cellbio-020823-011522, and local cellular update
 * rules in Mordvintsev et al. (2020), doi:10.23915/distill.00023.
 * No trained neural CA, molecular rate measurements, tissue segmentation data,
 * or real organism anatomy claimed. All parameters below are scenario priors.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoDevelopment=api;})(globalThis,()=>{
'use strict';
const G=()=>typeof module==='object'&&module.exports?require('./genetics.js'):globalThis.EcoGenetics;
const NAMES=Object.freeze(['Exchange','Transport','Digestion','Support']);
const FATES=Object.freeze(['Progenitor',...NAMES]);
const COLORS=Object.freeze(['#b2a9bc','#62b9bd','#d78479','#d9b665','#7ca591']);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sum=a=>a.reduce((s,x)=>s+x,0),sig=x=>1/(1+Math.exp(-x));
function draw(s){let t=s.random=(s.random+0x6D2B79F5)>>>0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
function config(o={}){
 const {size=41,genotype=0,seed=42,oxygen=1,nutrient=1,knockout=-1,regulation=true,signals=true}=o;
 if(!Number.isInteger(size)||size<15||size>65||size%2!==1||!G().valid(genotype)||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isFinite(oxygen)||oxygen<0||oxygen>1||!Number.isFinite(nutrient)||nutrient<0||nutrient>2||!Number.isInteger(knockout)||knockout< -1||knockout>3||typeof regulation!=='boolean'||typeof signals!=='boolean')throw Error('Invalid developmental experiment parameters');
 return Object.freeze({size,genotype,seed,oxygen,nutrient,knockout,regulation,signals});
}
function neighbors(i,n){const x=i%n,y=Math.floor(i/n),a=[];if(x>0)a.push(i-1);if(x<n-1)a.push(i+1);if(y>0)a.push(i-n);if(y<n-1)a.push(i+n);return a;}
function create(options={}){
 const cfg=config(options),n=cfg.size,len=n*n,substrate=new Float64Array(len),organizer=new Float64Array(len),cells=Array(len).fill(null),mid=(len-1)/2;
 // An initial finite substrate bath, enriched at the lower boundary; not measured tissue chemistry.
 for(let i=0;i<len;i++)substrate[i]=cfg.nutrient*(.9+.6*Math.floor(i/n)/(n-1));
 cells[mid]={id:1,parent:null,age:0,reserve:1.2,genes:[.2,.2,.2,.2],fate:0};
 if(cfg.knockout>=0)cells[mid].genes[cfg.knockout]=0;
 return {cfg,random:cfg.seed,tick:0,serial:2,cells,substrate,organizer,waste:0,births:0,deaths:0,ablated:0,initial:sum(substrate)+2.2,adj:Array.from({length:len},(_,i)=>neighbors(i,n))};
}
// Symmetric pairwise diffusion. Each edge is processed once; no flux through the boundary.
function diffuse(a,adj,rate){const next=a.slice();for(let i=0;i<a.length;i++)for(const j of adj[i])if(j>i){const flux=rate*(a[i]-a[j]);next[i]-=flux;next[j]+=flux;}return next;}
function expression(s,i,c,old){
 const n=s.cfg.size,ns=s.adj[i],occupied=ns.filter(j=>old[j]),crowd=occupied.length/4,exposure=1-crowd,y=Math.floor(i/n)/(n-1),oxygen=s.cfg.oxygen*(1-.65*y),food=.35+.65*y;
 const signal=s.cfg.signals?s.organizer[i]:0,local=occupied.length?NAMES.map((_,g)=>sum(occupied.map(j=>old[j].genes[g]))/occupied.length):[0,0,0,0];
 const d=G().profile(s.cfg.genotype).dose.map(v=>v/4),prev=c.genes;
 // Local sensing + recurrent self-activation and cross-inhibition; no target image,
 // absolute tissue coordinates, cell-type assignment table or fitness reward.
 const z=[-1.9+3.0*exposure+2.1*oxygen-1.2*food+1.4*(d[1]-.5),
          -2.0+2.9*signal+1.7*crowd+1.4*(d[2]-.5),
          -1.8+2.8*exposure+2.5*food-1.5*oxygen+1.4*(d[3]-.5),
          -.45+2.5*crowd-2.7*signal+.6*(1-oxygen)];
 return z.map((v,g)=>g===s.cfg.knockout?0:clamp(.55*prev[g]+.45*sig(v+(s.cfg.regulation?1.5*prev[g]-.70*(sum(prev)-prev[g])-.30*local[g]:0))));
}
function step(s){
 const old=s.cells,n=s.cfg.size,len=old.length;
 // Signal synthesis is local and density-dependent, with weak positive feedback
 // from transport expression. Decay is explicit; this dimensionless signal is not biomass.
 const field=diffuse(s.organizer,s.adj,.13);
 for(let i=0;i<len;i++){const c=old[i],density=c?s.adj[i].filter(j=>old[j]).length/4:0;field[i]=clamp(field[i]*.91+(c&&s.cfg.signals?.095*density*(.6+.4*c.genes[1]):0));}
 s.organizer=field;s.substrate=diffuse(s.substrate,s.adj,.16);
 const next=old.map((c,i)=>{if(!c)return null;const genes=expression(s,i,c,old),age=c.age+1,m=Math.max(...genes),fate=age<5||m<.45?0:1+genes.indexOf(m);return {...c,age,genes,fate};});
 // Substrate uptake is local and limited by the actual available stock. Higher
 // expression carries a maintenance burden; differentiation is not free.
 for(let i=0;i<len;i++){const c=next[i];if(!c)continue;
  const nearby=s.adj[i].filter(j=>old[j]),access=1-nearby.length/4,transport=nearby.length?sum(nearby.map(j=>old[j].genes[1]))/nearby.length:0;
  const exchange=nearby.length?sum(nearby.map(j=>old[j].genes[0]))/nearby.length:0;
  const external=s.cfg.oxygen*(1-.65*Math.floor(i/n)/(n-1));
  // Dimensionless oxygen delivery proxy: expression improves access, never creates oxygen.
  c.oxygen=clamp(external*(.65+.8*access+.65*exchange+.75*transport));
  const take=Math.min(s.substrate[i],(.11+.075*access+.05*transport+.025*c.genes[2])*c.oxygen,Math.max(0,2.2-c.reserve));s.substrate[i]-=take;c.reserve+=take;
  const maintenance=.009+.004*sum(c.genes);const paid=Math.min(c.reserve,maintenance);c.reserve-=paid;s.waste+=paid;
  if(paid+1e-12<maintenance){s.waste+=1+c.reserve;next[i]=null;s.deaths++;}
 }
 // Randomize the order deterministically; each existing cell can divide at most
 // once per tick, and newborns cannot themselves divide during that tick.
 const order=old.flatMap((c,i)=>c&&next[i]?[i]:[]);for(let i=order.length-1;i>0;i--){const j=Math.floor(draw(s)*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 for(const i of order){const c=next[i];if(!c||c.age<3||c.reserve<1.12)continue;const space=s.adj[i].filter(j=>!next[j]);if(!space.length||draw(s)>=c.oxygen)continue;
  // No prescribed body outline. Growth is limited by contact, substrate and maturation.
  const j=space[Math.floor(draw(s)*space.length)],remaining=c.reserve-1,childReserve=remaining*.45;c.reserve=remaining-childReserve;
  next[j]={id:s.serial++,parent:c.id,age:0,reserve:childReserve,genes:c.genes.slice(),fate:0};s.births++;
 }
 s.cells=next;s.tick++;return s;
}
function ablate(s,x,y,r=2){if(![x,y,r].every(Number.isFinite)||r<0)throw Error('Invalid lesion');let count=0;for(let i=0;i<s.cells.length;i++){const c=s.cells[i];if(c&&Math.hypot(i%s.cfg.size-x,Math.floor(i/s.cfg.size)-y)<=r){s.waste+=1+c.reserve;s.cells[i]=null;count++;}}s.ablated+=count;return count;}
function stats(s){const counts=Array(5).fill(0),genes=Array(4).fill(0),centres=Array.from({length:5},()=>[0,0]);let reserve=0,living=0,perimeter=0,interior=0,contacts=0,same=0,exchangeBoundary=0,transportInterior=0,links=0;
 for(let i=0;i<s.cells.length;i++){const c=s.cells[i];if(!c)continue;living++;counts[c.fate]++;reserve+=c.reserve;centres[c.fate][0]+=i%s.cfg.size;centres[c.fate][1]+=Math.floor(i/s.cfg.size);c.genes.forEach((x,g)=>genes[g]+=x);const nn=s.adj[i].filter(j=>s.cells[j]),edge=nn.length<4;perimeter+=Number(edge);interior+=Number(!edge);exchangeBoundary+=Number(edge&&c.fate===1);transportInterior+=Number(!edge&&c.fate===2);for(const j of nn)if(j>i){contacts++;same+=Number(c.fate===s.cells[j].fate);links+=Number((c.fate===1&&s.cells[j].fate===2)||(c.fate===2&&s.cells[j].fate===1));}}
 const substrate=sum(s.substrate),material=substrate+living+reserve+s.waste;
 return {tick:s.tick,living,counts,meanGenes:genes.map(x=>living?x/living:0),centres:centres.map((a,i)=>counts[i]?a.map(v=>v/counts[i]):null),perimeter,interior,exchangeBoundary,transportInterior,exchangeTransportContacts:links,adjacentFateAgreement:contacts?same/contacts:0,substrate,reserve,waste:s.waste,material,residual:material-s.initial,populationResidual:living-(1+s.births-s.deaths-s.ablated),births:s.births,deaths:s.deaths,ablated:s.ablated};}
return {NAMES,FATES,COLORS,create,step,ablate,stats};});
