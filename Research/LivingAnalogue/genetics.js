/* Experimental phased diploid model, eight linked biallelic loci on one chromosome pair.
 * Two additive loci per trait. Founder codes 0..15 retain v8 homozygous phenotypes.
 * Biological mechanism: OpenStax Biology 2e §§11.1, 12.3. All effect sizes and rates are priors. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoGenetics=api;})(globalThis,()=>{
'use strict';
const LOCI=8,H=1<<LOCI,COUNT=H*(H+1)/2,CROSSOVER=.25,MUTATION=.01;
const names=Object.freeze(['Thermal A','Thermal B','Respiration A','Respiration B','Transport A','Transport B','Assimilation A','Assimilation B']);
const valid=g=>Number.isSafeInteger(g)&&g>=0&&g<COUNT;
const validH=h=>Number.isSafeInteger(h)&&h>=0&&h<H;
const rank=(a,b)=>Math.max(a,b)*(Math.max(a,b)+1)/2+Math.min(a,b);
const codes=new Uint16Array(COUNT),pairs=new Uint16Array(COUNT);codes.fill(65535);
let next=0;function register(a,b){const r=rank(a,b);codes[r]=next;pairs[next++]=a*H+b;}
for(let g=0;g<16;g++){let h=0;for(let i=0;i<4;i++)if(g&(1<<i))h|=3<<(2*i);register(h,h);}
for(let b=0;b<H;b++)for(let a=0;a<=b;a++)if(codes[rank(a,b)]===65535)register(a,b);
function encode(a,b){if(!validH(a)||!validH(b))throw Error('Invalid haplotype');return codes[rank(a,b)];}
function chromosomes(g){if(!valid(g))throw Error('Invalid diploid genotype');const p=pairs[g];return [p>>>LOCI,p&(H-1)];}
const profiles=Array(COUNT);function profile(g=0){if(!valid(g))throw Error('Invalid diploid genotype');if(profiles[g])return profiles[g];const [a,b]=chromosomes(g),copies=names.map((_,i)=>((a>>>i)&1)+((b>>>i)&1)),dose=Array.from({length:4},(_,i)=>copies[2*i]+copies[2*i+1]);return profiles[g]=Object.freeze({copies:Object.freeze(copies),dose:Object.freeze(dose),heterozygous:copies.filter(x=>x===1).length,thermal:dose[0]/2-1,warm:dose[0]>2,respiration:1+.30*dose[1]/4,transport:1+.30*dose[2]/4,assimilation:1+.15*dose[3]/4,maintenance:(100+3*dose[1]+3*dose[2]+2*dose[3])/100,group:3*dose[1]+3*dose[2]+2*dose[3]});}
// One gamete per parent, with at most one crossover. Phase is retained, parent-of-origin is not.
function gamete(g,rng,crossover=CROSSOVER){if(!(crossover>=0&&crossover<=1))throw Error('Invalid crossover rate');const [a,b]=chromosomes(g),first=rng()<.5?a:b,second=first===a?b:a;let h=first;if(rng()<crossover){const cut=1+Math.floor(rng()*(LOCI-1)),mask=(1<<cut)-1;h=(first&mask)|(second&(~mask&(H-1)));}return {h,recombinant:h!==a&&h!==b};}
function cross(g1,g2,rng,{crossover=CROSSOVER,mutation=MUTATION}={}){if(!(mutation>=0&&mutation<=1))throw Error('Invalid mutation rate');const a=gamete(g1,rng,crossover),b=gamete(g2,rng,crossover);let x=a.h,y=b.h,mutated=false;if(rng()<mutation){const i=Math.floor(rng()*2*LOCI);if(i<LOCI)x^=1<<i;else y^=1<<(i-LOCI);mutated=true;}return {genotype:encode(x,y),mutated,recombinantGametes:Number(a.recombinant)+Number(b.recombinant)};}
// A local pool contains surviving adults, including distinct adults with identical genotypes.
// Sampling excludes the initiating adult, not all adults of its genotype.
function matingPool(rows){const counts=new Map();for(const [g,n] of rows){if(!valid(g)||!Number.isSafeInteger(n)||n<1)throw Error('Invalid adult mating count');counts.set(g,(counts.get(g)||0)+n);}let total=0;const starts=new Map(),entries=[];for(const [g,n] of counts){starts.set(g,total);total+=n;entries.push([g,total]);}return {total,starts,entries};}
function mate(pool,g,rng){if(!pool.starts.has(g))throw Error('Initiating parent missing from adult pool');if(pool.total<2)return null;let index=Math.floor(rng()*(pool.total-1));if(index>=pool.starts.get(g))index++;let lo=0,hi=pool.entries.length-1;while(lo<hi){const m=(lo+hi)>>1;if(index<pool.entries[m][1])hi=m;else lo=m+1;}return pool.entries[lo][0];}
const maintenanceGroups=Object.freeze(Array.from({length:33},(_,i)=>(100+i)/100));
const group=g=>profile(g).group;
function allocation(groups,stock){let demand=0,weight=0;for(let i=0;i<maintenanceGroups.length;i++){demand+=groups[i];weight+=groups[i]/maintenanceGroups[i];}if(!demand)return {lambda:0,used:0};if(stock>=demand)return {lambda:maintenanceGroups.at(-1),used:demand};let remaining=stock,lambda=weight?remaining/weight:0;for(let i=0;i<maintenanceGroups.length;i++){if(lambda<=maintenanceGroups[i]||i===maintenanceGroups.length-1)break;remaining-=groups[i];weight-=groups[i]/maintenanceGroups[i];lambda=weight?Math.max(0,remaining)/weight:maintenanceGroups.at(-1);}const used=groups.reduce((n,v,i)=>n+v*Math.min(1,lambda/maintenanceGroups[i]),0);return {lambda,used};}
function describe(g=0){const p=profile(g),chr=chromosomes(g).map(h=>h.toString(2).padStart(LOCI,'0').split('').reverse().join(''));return `Chromosomes ${chr.join(' / ')} · thermal ${p.thermal.toFixed(2)} · respiratory ×${p.respiration.toFixed(3)} · transport ×${p.transport.toFixed(3)} · assimilation ×${p.assimilation.toFixed(3)} · maintenance ×${p.maintenance.toFixed(2)}`;}
return {LOCI,H,COUNT,CROSSOVER,MUTATION,names,valid,encode,chromosomes,profile,gamete,cross,matingPool,mate,describe,maintenanceGroups,group,allocation};});
