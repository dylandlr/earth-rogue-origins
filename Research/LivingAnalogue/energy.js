/* ERO dimensioned chemical-energy accounting. All coefficients other than the
 * documented Miami relationship and avian FMR allometry are scenario parameters. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoEnergy=api;})(globalThis,()=>{
'use strict';
const DAYS=30,DAYSEC=86400,DRY_MJ_KG=18,CARBON_FRACTION=.45,BODY_MJ_KG=5,ASSIMILATION=.65,REPRODUCTION_EFFICIENCY=.5,MAX_BIRTH_RATE=.17;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function miami(tempC,rainMmYear){if(!Number.isFinite(tempC)||!Number.isFinite(rainMmYear)||rainMmYear<0)return null;return Math.min(3000/(1+Math.exp(1.315-.119*tempC)),3000*(-Math.expm1(-.000664*rainMmYear)));}
function profile(tr){const m=tr.mass, grams=m*1000;
 // Nagy et al. (1999) avian FMR regression in kJ/day; non-avian rates are scenario proxies.
 const netDayMJ=(tr.bird?10.5*grams**.681:tr.fish?.45*grams**.8:.3*grams**.75)/1000;
 const bodyMJ=m*BODY_MJ_KG,maintenanceMJ=netDayMJ*DAYS/ASSIMILATION;
 const reproductionMJ=MAX_BIRTH_RATE*bodyMJ/REPRODUCTION_EFFICIENCY;
 return {...tr,netDayMJ,bodyMJ,maintenanceMJ,reproductionMJ,demand:maintenanceMJ+reproductionMJ,preyYield:bodyMJ,metabolismSource:tr.bird?'avian FMR allometry; not species-specific':'scenario ectotherm metabolism proxy'};
}
function productivity(c,p,d,e,areaM2){
 if(!e||!c.usable)return {annualDryGM2:0,potentialMJ:0,inputMJ:0};
 const land=e.medium==='land';
 const mean=c.temperatures.reduce((a,b)=>a+b,0)/12+p.warming;
 const rain=land?c.precipitation.reduce((a,b)=>a+b,0)/12*365*p.rainMultiplier:0;
 // Marine production uses a spatially simplified modern-scale reference, not SST or an observed raster.
 // 0.38 g C m^-2 day^-1 ~= 50 Pg C/yr over 361 million km² of ocean.
 const marineCarbonDay=.38*(d.coast?1.5:1);
 const annualDryGM2=land?(p.ageMa>470?0:miami(mean,rain)*(p.ageMa>385?.35:1)):(p.ageMa>3500?0:marineCarbonDay*365/CARBON_FRACTION*(p.ageMa>635?.45:1));
 const potentialMJ=annualDryGM2/1000*areaM2*DRY_MJ_KG*DAYS/365;
 return {annualDryGM2,potentialMJ,inputMJ:potentialMJ*(land?.2:.5)};
}
function reproductionLimit(intakeMJ,n,tr,fit,food){const surplus=Math.max(0,intakeMJ-n*tr.maintenanceMJ);return Math.max(0,Math.floor(surplus*REPRODUCTION_EFFICIENCY/tr.bodyMJ+1e-12));}
return {DAYS,DAYSEC,DRY_MJ_KG,CARBON_FRACTION,BODY_MJ_KG,ASSIMILATION,REPRODUCTION_EFFICIENCY,MAX_BIRTH_RATE,miami,profile,productivity,reproductionLimit};
});
