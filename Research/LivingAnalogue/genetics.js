/* Experimental bounded multilocus, single-parent inheritance. No empirical alleles or diploid mating claimed. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoGenetics=api;})(globalThis,()=>{
'use strict';
const names=Object.freeze(['Warm preference','Respiratory capacity','Transport capacity','Assimilation capacity']),COUNT=16;
const valid=g=>Number.isSafeInteger(g)&&g>=0&&g<COUNT;
const profiles=Object.freeze(Array.from({length:COUNT},(_,g)=>Object.freeze({warm:!!(g&1),respiration:g&2?1.30:1,transport:g&4?1.30:1,assimilation:g&8?1.15:1,maintenance:1+(g&2?.12:0)+(g&4?.12:0)+(g&8?.08:0)})));
function profile(g=0){if(!valid(g))throw Error('Invalid multilocus genotype');return profiles[g];}
function inherit(g,n,mutations,round){if(!valid(g)||!Number.isSafeInteger(n)||!Number.isSafeInteger(mutations)||mutations<0||mutations>n)throw Error('Invalid inheritance allocation');let remaining=mutations;const out=[[g,n-mutations]];for(let i=0;i<4;i++){const k=i===3?remaining:round(remaining/(4-i));if(k<0||k>remaining)throw Error('Invalid mutation split');if(k)out.push([g^(1<<i),k]);remaining-=k;}return out.filter(x=>x[1]);}
// Maintenance groups support demand-capped resource allocation. More costly organs
// do not automatically confer a larger share of scarce food.
const maintenanceGroups=Object.freeze([1,1.08,1.12,1.20,1.24,1.32]);
function group(g){const m=profile(g).maintenance;return maintenanceGroups.findIndex(x=>Math.abs(x-m)<1e-9);}
function allocation(groups,stock){let demand=0,weight=0;for(let i=0;i<maintenanceGroups.length;i++){demand+=groups[i];weight+=groups[i]/maintenanceGroups[i];}if(!demand)return {lambda:0,used:0};if(stock>=demand)return {lambda:maintenanceGroups.at(-1),used:demand};let remaining=stock,lambda=weight?remaining/weight:0;for(let i=0;i<maintenanceGroups.length;i++){if(lambda<=maintenanceGroups[i]||i===maintenanceGroups.length-1)break;remaining-=groups[i];weight-=groups[i]/maintenanceGroups[i];lambda=weight?Math.max(0,remaining)/weight:maintenanceGroups.at(-1);}const used=groups.reduce((n,v,i)=>n+v*Math.min(1,lambda/maintenanceGroups[i]),0);return {lambda,used};}
function describe(g=0){const p=profile(g);return `${g.toString(2).padStart(4,'0')} · ${p.warm?'warm':'cold'} · respiratory ×${p.respiration.toFixed(2)} · transport ×${p.transport.toFixed(2)} · assimilation ×${p.assimilation.toFixed(2)} · maintenance ×${p.maintenance.toFixed(2)}`;}
return {COUNT,names,valid,profile,inherit,describe,maintenanceGroups,group,allocation};});
