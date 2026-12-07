/* Stage-structured development. Reference: Myhrvold et al. 2015, Ecology 96:3109,
 DOI 10.1890/15-0846R.1. Extracted exact-binomial matches from mirror
 https://github.com/emmagarrison2/CoastalBirdsUPDATE/blob/master/Data/amniote.csv
 blob a58b7dbf8b7d1d8820a8b40c7956add89de753cd. Null = unreported.
 Column order: female maturity d, clutch, clutches/y, adult g, max longevity y,
 hatch g, egg g, incubation d, fledging d, fledging g. No max-longevity-to-hazard conversion. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EcoLife=api;})(globalThis,()=>{
'use strict';
const records={"Elanoides forficatus":[null,2,1,442.625,null,null,36.75,28,40.5,null],"Coragyps atratus":[2921,2,1,2080.5,25.5,70,103,36.5,75,null],"Sagittarius serpentarius":[null,2,1.25,3900,18.6,56,130,43.5,83.5,null],"Dendrocygna viduata":[null,8,1,674,15,22,36,27,null,null],"Chauna torquata":[908.67,4,null,3450,null,null,160,44,67.5,null],"Chalcostigma stanleyi":[null,null,null,5.525,null,null,null,null,null,null],"Ocyceros gingalensis":[null,3.5,null,238,null,null,22.4,null,null,null],"Chunga burmeisteri":[null,null,null,1303.75,null,null,null,null,null,null],"Onychoprion aleuticus":[null,1.87,1,120,null,null,19.05,21,null,null],"Recurvirostra andina":[null,4,1,361,null,null,38.5,null,null,null],"Ephippiorhynchus senegalensis":[null,3,1,6162.5,36,null,146,32.5,85,null],"Colius striatus":[363.468,3.3,null,52.5,null,null,3.2,12.5,17.5,null],"Patagioenas cayennensis":[null,1,null,229.1666667,null,null,14.1,null,null,null],"Todiramphus leucopygius":[null,null,null,49.6,null,null,null,null,null,null],"Merops orientalis":[null,4.5,1,16.375,null,null,3.1,null,null,null],"Coua coquereli":[null,2,null,160,null,null,null,null,null,null],"Eurypyga helias":[null,2,null,222.75,15,null,28.5,27,21,null],"Rhynochetos jubatus":[726.936,1,null,860,null,null,70,35,null,null],"Falco severus":[null,3.75,null,210.25,null,null,22,25,35,null],"Megapodius geelvinkianus":[null,12.5,null,643.5,null,null,117,42,null,null],"Coturnix coturnix":[364.234,10.30487805,1.25,98.75,14.58333333,5.5,8.2,17.25,null,null],"Gavia immer":[1093.968,2,1,4400,24.08333333,83.7,167,27.5,75.25,null],"Grus monacha":[1040,2,1,3702.5,40,89.3,154.5,null,75,null],"Leptosomus discolor":[null,null,null,260.75,null,null,null,null,null,null],"Mesitornis variegatus":[null,1.7,null,null,null,null,null,null,null,null],"Tauraco erythrolophus":[null,null,null,267.5,null,null,null,null,null,null],"Opisthocomus hoazin":[null,3,null,793,null,null,29.35,28,null,null],"Houbaropsis bengalensis":[null,1.7,1,2025,null,null,72,30,null,null],"Chlorospingus flavopectus":[null,2,1.5,23.1,null,null,2.77,14,13,null],"Vermivora bachmanii":[null,3.85,null,null,null,null,1.27,null,null,null],"Tigrisoma lineatum":[1090.404,2,null,813,null,null,59,32.5,null,null],"Platalea flavipes":[null,3.025,null,1842.5,28.6,null,81,null,null,null],"Phaethon lepturus":[null,1,1.4,347,null,30,45,41,75.5,null],"Phoenicopterus chilensis":[1825,1,1.5,2615,50,85,142,29.75,68.5,null],"Podilymbus podiceps":[null,5.945,2,440,null,null,21.05,23,null,null],"Calyptorhynchus banksii":[1453.872,1,null,723.6833334,45.4,null,33.5,29,80,null],"Neophema chrysostoma":[363.468,5,null,46.1,21,null,4.2,18,30,null],"Pterocles lichtensteinii":[null,2.45,null,224,null,null,16,null,null,null],"Ninox natalis":[null,null,null,190,null,null,null,null,null,null],"Tyto glaucops":[365,5.15,1.75,381.6,34,14.85,20.7,31.9,54,null],"Phalacrocorax capillatus":[null,3,null,2848.2,null,null,54,null,null,null],"Morus capensis":[1272.138,1,1,2652.75,8,null,105,44,97,null]};
const labels=['Adult','Newborn / hatchling','Juvenile'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function profile(plan,tr){
 const r=records[plan.referenceName]||null, bird=tr.bird,fish=tr.fish,fast=['worm','mysid','medusa'].includes(plan.kind);
 const earlyPrior=bird?45:fish?60:fast?30:60, maturityPrior=bird?365:fish?365:fast?90:240;
 const earlyDays=r?.[8]??earlyPrior,maturityDays=Math.max(earlyDays+30,r?.[0]??maturityPrior),juvenileDays=maturityDays-earlyDays;
 const hatchRatio=r?.[5]&&r?.[3]?clamp(r[5]/r[3],.001,.35):bird?.05:fish?.01:.04;
 const juvenileRatio=r?.[9]&&r?.[3]?clamp(r[9]/r[3],hatchRatio+.01,.99):.5;
 const clutch=r?.[1]??(bird?3:fish?20:fast?8:6),clutches=r?.[2]??(bird?1:2);
 // Not literal eggs or larvae for high-fecundity taxa: effective recruited newborn cohort proxy.
 const birthRate=clamp(.5*clutch*clutches*30/365,0,2);
 return {referenceName:plan.referenceName??null,record:r,earlyDays,maturityDays,juvenileDays,hatchRatio,juvenileRatio,clutch,clutches,birthRate,maxLongevityYears:r?.[4]??null,
 source:{early:r?.[8]!=null?'reference fledging age':'scenario prior',maturity:r?.[0]!=null?'reference female maturity':'scenario prior',hatch:r?.[5]!=null&&r?.[3]!=null?'reference hatch/adult mass ratio':'scenario prior',clutch:r?.[1]!=null?'reference clutch':'effective-recruit scenario prior',frequency:r?.[2]!=null?'reference annual clutches':'scenario prior'},
 ratios:[1,hatchRatio,juvenileRatio],natural:[.025,.06,.035]};
}
function stageTrait(adult,life,stage,U){const ratio=life.ratios[stage];const mass=adult.mass*ratio;return U.profile({...adult,mass});}
function transitionChance(life,stage){return stage===1?Math.min(1,30/life.earlyDays):stage===2?Math.min(1,30/life.juvenileDays):0;}
function nextStage(stage){return stage===1?2:0;}
return {records,labels,profile,stageTrait,transitionChance,nextStage};
});
