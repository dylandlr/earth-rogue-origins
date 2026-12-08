# Earth: Rogue Origins — Diploid Evolution (v9)

## Launch and reproduce

Extract the complete `Diploid-Evolution-Offline` package. Double-click `Launch Earth.cmd` or open `index.html` in Chrome/Edge. Keep the `runtime` folder beside the page. This edition needs no internet, installation, or local server. The native ChatGPT preview is not the target. Rebuild using `python build_offline.py` from this source directory with local `data.json`. Run `node test.cjs`, `node compare-diploid.cjs` and `python test_offline.py` (Playwright and Chromium). The managed browser blocked direct file navigation; the fallback executed the exact packaged CSS and scripts inline. It did not test the Windows CMD launcher itself. `build.py` remains an optional standalone HTML generator; the offline package is the tested distribution. The data bundle (SHA-256 `e29c16b1e3501f1f3caf5dc7ae98b43ed22b93cba6d43fa9a9dc7c522256723e`) and rendered assets are not redistributed on public Git pending license review. Prior checkpoints are rejected because genotype keys and the reproduction ledger changed. Reseed in v9. Historical experiments require their matching release checkout; v8 baseline commit `13bab11691a64ecf46ab9aca0b942767a064892b`.

## Model

- One homologous chromosome pair, eight linked biallelic loci, two per trait. Unordered phased pairs of 256 haplotypes give 32,896 unique genotype codes; swapping homologs does not create a new genotype. The first 16 IDs preserve the homozygous phenotype extremes of v8, but full checkpoints are incompatible.
- Two distinct surviving adults of the same design, cell and stratum contribute gametes. A partner is sampled by adult abundance, excluding the initiating individual, not other identical-genotype adults. No compatible second adult means no birth. Sex roles are implicit in the recruitment model; no individual sexes, mating behaviors, explicit pedigrees, selfing, sex chromosomes, or hybridization are modeled. No mature organism is duplicated by local observation.
- Each gamete samples a parental homolog and has an experimental 25% probability of one uniformly positioned crossover between adjacent loci. Recombination metrics count gametes distinct from both parental haplotypes, not all attempted crossover events. Each offspring has a 1% chance of one random allele flip. Seeded randomness is checkpointed. See OpenStax Biology 2e [Meiosis](https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis), [Inheritance](https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance). These are mechanism references, not measured rates or genetic maps.
- Additive derived-allele dosage ranges from zero to four per trait. Thermal offset multiplier = dosage/2 - 1. Respiratory and transport capacity each = 1 + 0.075 × dosage; assimilation = 1 + 0.0375 × dosage, subject to the existing cap. Maintenance multiplier = 1 + 0.03 × respiratory dosage + 0.03 × transport dosage + 0.02 × assimilation dosage. Five genetic dosage levels per trait, not continuous allelic variation or a molecular developmental model. All numerical effects are scenario priors. Population accounting, local observation, life-stage transitions, migration, functional organs and demand-capped resource allocation retain the new genotype.
- UI reports derived allele frequencies per locus using two copies per individual, heterozygosity, mean trait modifiers, genotype richness, sexual recruitment, recombinant gametes and blocked recruitment. Local inspector displays both chromosome sequences. Sparse cohorts avoid allocating all possible genotypes to every design and habitat. Catalog and artwork unchanged; anatomical evolution, regulatory networks, speciation and geological evolution are not yet implemented.

## Verification and experiments

43 engine checks passed: 33 retained regression checks plus 10 genetics/selection checks. All 32,896 codes round-trip uniquely. 20,000 F2 offspring with mutation and recombination disabled gave 4,950 baseline homozygotes, 10,062 heterozygotes and 4,988 derived homozygotes. 20,000 gamete trials gave 4,987 recombinants from fully heterozygous parents; 20,000 mutation trials yielded 209 offspring with exactly one flipped allele. Of 100 geographically isolated adults, 49 recruitment attempts were blocked and none reproduced. The integrated 2,000-adult mixed genotype test generated 2,477 sexual births, 613 recombinant gametes and 33 mutations, with 74 represented genotypes. Browser interaction checks passed using the exact packaged runtime loaded with set_content: 1,104 designs, 1,000,000 founders, day-30 population 676,688 after five introductions, local observation, chromosome inspection, newborn stage observation and checkpoint round trip; zero uncaught errors. File navigation and Windows launch remain unverified.

`compare-diploid.cjs`: 12 experiments (3 seeds × 2 oxygen overrides × 2 sampled areas), 2,000 quail-inspired adults per experiment (500 baseline homozygotes, 1,000 heterozygotes, 500 enhanced homozygotes), no guild predation, 180 days, initial derived respiratory allele frequency 50%. Results are unweighted seed means of per-run adult frequencies and whole-population counts:

| Oxygen (kPa) | Sampled area (ha) | Adult respiratory allele frequency | Living individuals |
|---:|---:|---:|---:|
| 5 | 100 | 53.782% | 1,800 |
| 5 | 1 | 52.399% | 244 |
| 21 | 100 | 50.012% | 6,305 |
| 21 | 1 | 48.569% | 346 |

All 84 checkpoints are retained in `diploid-comparison.json`. Largest absolute energy residual in this comparison: 0.00031900406 MJ. Abundant-resource hypoxia favors respiratory alleles, whereas normoxic scarcity penalizes their modeled maintenance costs. These are simulated scenarios, not empirical quail survival predictions. No full-million multi-seed deep-time benchmark was run.

## Next phase

Regulatory genetics (bounded GRN with independently testable activation and inhibition), then developmental morphogenesis linking expression to tissues/organ geometry, anatomical evolution, reproductive compatibility and speciation. Continue empirical environment calibration in parallel. No claim of emergent anatomical structures from this genetic model alone.

---

## Previous release documentation (historical)

# Earth: Rogue Origins — Heritable Anatomy (v8)

This release continues Refined Lateral Anatomy, preserving the original 1,104 body designs, sprites, data and ecosystem features. It is a browser research runtime, not a Unity port.

## Run and reproduce

Open `Earth-Rogue-Origins-Heritable-Anatomy.html` in Chrome or Edge. To rebuild from the offline kit, run `python build.py` in `source/`; run `node test.cjs`, `node compare-genetics.cjs`, and optionally `python browser.py` (Playwright with Chromium). The browser test falls back to set_content because file navigation is blocked by the test environment. The bundled `data.json` is excluded from public Git pending redistribution review. Older checkpoints are intentionally rejected; reseed for the new 16-state genotype representation.

## Experimental genetic model

Four binary loci encode temperature preference, respiratory extraction, internal delivery, and digestive assimilation. The last three increase capacities by 30%, 30%, and 15% respectively, with 12%, 12%, and 8% additive maintenance penalties. Assimilation is capped at 95%; none of these numerical coefficients is an empirical allelic effect. Parent genotype is retained except for stochastic-rounded 1% of newborns, allocated across one-bit flips. There is no recombination, diploidy, sex, gene regulatory network, individual genome sequence, genetic change in external geometry, or speciation. This is a bounded multilocus model, not a fully polygenic architecture.

Genotype persists in the sparse planetary cohort key, newborn inheritance, vertical and horizontal movement, life-stage transitions, local reservation, and checkpoints. The observer uses the same physiology, assimilation and maintenance coefficients; local energy reserves and monthly cohort rationing remain different abstractions. Baseline founders and new introductions carry only original thermal alleles by default; enhanced organ alleles arise via mutation or controlled fixture initialization. Global ledger reports variant count and allele frequencies; individual inspector displays its genotype and trait modifiers. The 16-state limit prevents unbounded combinatorial genotype expansion.

Scarce shared-resource allocation uses maintenance-normalized weights and caps all claims at requested gross intake, with exact stock reconciliation. This does not claim empirical foraging competitiveness or a complete food-web model. It corrects the previous demand-proportional subsidy to costly traits; reproduction demand, prey availability and other claim inputs may still affect allocation. See `genetics.js` for the capped allocation formula. A capacity benefit may saturate at rest, even while its maintenance cost persists. Organ respiratory and delivery constraints remain dimensionless modeled relative capacities.

## Verification

38 engine checks passed, including all 33 retained checks, 16-state key uniqueness and local reservation round-trip, mutation count conservation, heritable organ effects, emergence of variants and demand-capped food allocation. Browser tests passed with zero uncaught errors, including inspection of inherited traits, one-million founders, deep-water introductions, newborn observation and checkpoint restoration. Native ChatGPT preview and file:// launch were not verified. Data SHA-256 unchanged from the previous kit: `e29c16b1e3501f1f3caf5dc7ae98b43ed22b93cba6d43fa9a9dc7c522256723e`.

`compare-genetics.cjs` runs 12 controlled 90-day trials: three world seeds × two oxygen levels (5 and 21 kPa, experimental overrides for atmospheric oxygen) × two sampled areas (1 and 100 ha). Each trial starts with 2,000 adult Coturnix coturnix-inspired morphotypes in a resolved terrestrial cell, half baseline and half enhanced respiratory allele. Predation is disabled. The final adult respiratory allele frequencies (three-seed means) are 53.455%, 53.642%, 48.945%, and 50.009% for 5 kPa/1 ha, 5 kPa/100 ha, 21 kPa/1 ha, and 21 kPa/100 ha respectively. The adult counts include maturation, not individually tracked founders. Largest absolute full energy accounting residual in these runs: 0.0003190041 MJ; relative ledger tolerance used at large stock sizes. This is verification of selection under an imposed environment, not validation against real quail survival. A prior draft of this experiment showed essentially no normoxic scarcity penalty because of the resource claim subsidy; the corrected implementation and results replace that draft. Full-million multi-seed long-run tests are not performed for this release. Refined assets remain byte-identical.

## Next milestone

Calibrate empirical productivity and oxygen, model diploid quantitative inheritance with recombination, and integrate anatomical development with genetic regulatory rules. Evaluate population health using age structure, biomass, diversity, and selection under independently measured environmental data.

---

## Previous release documentation (historical)

# Earth: Rogue Origins — Functional Anatomy (v7)

This release adds group-informed functional respiratory, transport, and digestive profiles to the v6 stage-structured planetary research runtime. It retains all 1,104 designs and the existing environmental data. It is not an anatomical reconstruction of internal organs, a calibrated physiological model, or a change to the Unity game.

## Run and reproduce

Open `Earth-Rogue-Origins-Functional-Anatomy.html` in a desktop browser. Rebuild with `python build.py`, run `node test.cjs`, and optionally `python browser.py` (Playwright/Chromium). A local `data.json` is required for rebuilding; it is included in the offline kit but excluded from Git pending redistribution review. The kit includes the v6 baseline in `earth_life` for `node compare-organs.cjs ../earth_life 42,43,44 90`. Baseline Git commit: `b1aa041ed9cb4702c26190e94e4240e872ccf8b3`. The v7 checkpoint schema rejects v6 and older states; reseed rather than silently change the accounting model. The older comparison scripts and archived results are version-specific; use the corresponding historical checkout to reproduce those runs.

## Mechanisms and evidence

- `organ-systems.js` assigns taxon-level analogues of respiratory, transport and digestive systems; fictional founder internal anatomy remains explicitly unresolved except the insect-inspired tracheal inference. These are functional profiles, not separately simulated organ geometry, valves, fluid flows or tissue cells. Organ topologies follow comparative anatomy: OpenStax *Biology 2e*, [Systems of Gas Exchange](https://openstax.org/books/biology-2e/pages/39-1-systems-of-gas-exchange) and [Overview of the Circulatory System](https://openstax.org/books/biology-2e/pages/40-1-overview-of-the-circulatory-system).
- Ventilation and internal delivery capacity are dimensionless scenario ratios relative to net maintenance. Oxygen extraction varies with the existing modeled ambient oxygen and the earlier group reference threshold. Delivery is the minimum of extraction and transport; oxygen fit is the delivery-to-demand ratio capped at one. The previous oxygen factor is replaced, not multiplied twice. Developmental capacity factors are 0.90 and 0.97 for newborns and juveniles. Local flight activity increases demand and insufficient delivery slows horizontal movement. Missing oxygen remains unknown, with a neutral extraction scenario; neither atmospheric nor ocean oxygen fields are empirical paleoreconstructions. Capacity values are not measured, and no oxygen mass balance is claimed.
- Food uptake is gross MJ, constrained by diet, available stock, net energy requirement, stage-specific modeled intake capacity, and the shared prey budget. Daily gross capacity is a multiple of modeled net daily maintenance; factors are 0.85 and 0.95 for newborns and juveniles. Assimilation coefficients: general producer 0.45, specialized seed/fruit/nectar producer 0.78, omnivorous producer 0.55, plankton 0.65, insect 0.78, detritus 0.25, animal prey 0.80. These are experimental approximations informed by the diet-dependent assimilation discussion in [Representing the acquisition and use of energy by individuals in agent-based models of animal populations](https://doi.org/10.1111/2041-210x.12002), not measured species-level coefficients. The producer pool still conflates distinct plants and edible plant tissues.
- Assimilated net energy pays maintenance first, and remaining energy supports growth or birth with the existing retention efficiency. All unassimilated modeled food energy is transferred to detritus, an experimental assumption rather than measured egestion. The ledger checks gross food and prey ingestion = assimilation + digestive waste, independently of the existing body, population and resource balances. Cumulative intake includes repeated consumption of recycled organic matter, not unique energy input.
- Local agents use the same diet efficiencies and physiology capacities. Waste from local feeding is returned exactly once to the shared resource ledger; local viewing still pauses global time and individual reserves are not themselves global conserved stocks. No local reproduction, developmental transition or actual blood/gas flow is simulated. The anatomy inspector exposes source labels, functional topology, oxygen extraction/transport and assimilation, not a 3D internal organ mesh.

## Verification and matched experiment

33 automated engine checks passed, including the 28 inherited v6 checks and five added organ/digestion checks. The avian test profile delivered 1.65 times maintenance in normoxia versus 0.385714 in hypoxia (scenario ratios), and a transport ceiling of 1.65 under elevated oxygen; a demand of twice maintenance had oxygen adequacy 0.825. In the controlled quail ingestion test, 8,629.134115 MJ gross reconciled to 6,730.724610 MJ assimilated and 1,898.409505 MJ returned waste. The local transfer test confirms repeat synchronization does not duplicate waste. Chromium interaction checks passed, including organ inspection, resident observation, introduction, return, monthly advance, newborn observation, checkpoint restoration, and missing-data rejection; zero uncaught browser errors. Direct file navigation was administratively blocked, so Chromium used set_content. Native ChatGPT HTML preview remains unverified.

The paired comparison uses three seeds (42,43,44), a v6-derived common founder census per seed (one million adults), modern data, 1 ha effective sampled footprint per cell, 90 days, no intervention or local observation. `organs-comparison.json` contains all 18 monthly records. Rounded three-seed means:

| Metric | v6 | v7 |
|---|---:|---:|
| Day 30 population | 694,659 | 670,769 |
| Day 60 population | 563,733 | 513,465 |
| Day 90 population | 473,964 | 439,258 |
| Day 90 biomass kg | 325,184 | 323,872 |
| Cumulative births | 175,093 | 149,409 |
| Cumulative maturation | 3,967 | 2,130 |
| Cumulative oxygen-attributed deaths | 2,371 | 718 |
| Cumulative starvation deaths | 405,487 | 425,956 |
| Day 90 represented designs | 1,104 | 1,104 |

Mean v7 gross ingestion 9,613,233.274397 MJ, assimilation 4,398,560.618268 MJ, digestive waste 5,214,672.656128 MJ. Max absolute energy residual across comparison checkpoints 1.523644e-6 MJ, max digestive residual 4.069880e-7 MJ. These are internal accounting validations, not evidence of calibrated real-world rates. The combined model change does not isolate organ capacity from new digestion rules; reduced modeled oxygen mortality is not necessarily improved realism. The lower maturation and higher starvation rates warrant targeted diet, throughput and retention-efficiency sensitivity tests. Remaining priorities: empirical NPP and ocean chemistry, calibrated ontogeny, functional organ geometry, heritable multi-trait physiology, speciation and geological evolution.

---

# Historical v6 documentation (archived; v7 overrides conflicting model and build statements)

# Earth: Rogue Origins — Life Cycles (v6)

The browser research runtime now models newborn, juvenile, and mature-adult cohorts with stage-dependent masses, metabolic demand and energy-constrained maturation. Unity and the full historical Earth viewer are unchanged.

## Run and reproduce

Open `Earth-Rogue-Origins-Life-Cycles.html` in Chrome or Edge. The offline package includes the data bundle and v5 comparison engine. Rebuild in `earth_life` (or `Research/LivingAnalogue`) using `python build.py`; test with `node test.cjs`; optionally use `python browser.py` with Playwright and Chromium. Run `node compare-life.cjs ../earth_physiology 42 360` to replicate the three arms. Additional seeds (comma-separated) and horizon (positive multiple of 30 days) are supported; long runs are CPU-intensive. Only complete comparable arms are included in `life-comparison.json`; `life-sweep-partial.json` records the incomplete sweep. Browser tests used Chromium set_content because file navigation was blocked. Native ChatGPT HTML preview is not verified. Older checkpoints require reseeding.

## Model and evidence

- Cohorts are keyed by geographic cell, design, thermal genotype, vertical stratum, and stage. Normal founders and explicitly introduced individuals start as adults. Local observation reserves existing residents by selected stage, maintains their mass and genotype, and returns survivors without duplication. Time is monthly globally; local viewing pauses this clock and does not simulate maturation.
- Newborn mass fractions use hatch/adult mass ratios from reference data where both fields exist, or documented group priors. Juveniles use 50% of modeled adult mass unless a suitable fledging mass exists. Stage mass drives metabolic expenditure and prey yield. The same artwork is scaled by the cube root of relative mass; this is **not** anatomically accurate ontogeny.
- Only mature adults reproduce. The monthly birth candidate rate is half the reference clutch times annual clutches times 30/365 (assumed reproductive sex ratio), capped at 2; missing inputs use group priors. For high-fecundity taxa these represent effective recruited newborns, not literal eggs. No seasonality, mating, gestation, incubation, parental provisioning, or larval habitat shift is modeled. Avian newborns must occupy land/ground cells; open-ocean reproduction is excluded. Newborns cannot reproduce, migrate or fly, and cannot progress directly to adult in one step. Two stochastic stage transitions use probabilities min(1,30/mean duration); early stage duration is anchored to reported fledging age and juvenile duration to reported female maturity minus early duration, when available. These are mean-stage scenario targets, not fixed minimum ages or individual age tracking. The 30-day step cannot resolve shorter stages. Monthly natural hazards are adult 2.5%, newborn 6%, juvenile 3.5%; not fitted to longevity observations.
- Feeding claims cover maintenance plus candidate birth/growth cost. Progress is capped by surviving candidates, fit and surplus intake times the assumed 0.5 tissue-retention efficiency. Growth transfers existing individuals to the next stage and adds only the incremental modeled body energy. No maturation creates additional individuals. Energy ledger includes retained growth energy separately from birth energy. The same normalized nutrient and chemical-energy limitations of v5 remain.
- Life-history records: Myhrvold, Baldridge, Chan, Sivam, Freeman & Ernest (2015), *An amniote life-history database to perform comparative analyses with birds, mammals, and reptiles*, Ecology 96:3109. https://doi.org/10.1890/15-0846R.1. Exact binomial matches from the public mirror https://github.com/emmagarrison2/CoastalBirdsUPDATE/blob/master/Data/amniote.csv (Git blob a58b7dbf8b7d1d8820a8b40c7956add89de753cd). Open Traits Network lists the dataset as CC-BY: https://opentraits.org/datasets/myhrvold-2015.html. Only matched rows and relevant fields were extracted. Null denotes missing, never zero. Of 1,104 designs, 420 have a matching avian reference record, 130 have female maturity, 360 clutch size, 180 clutch frequency, 90 hatch/adult mass ratio, 170 fledging time, 140 reported maximum longevity; coverage overlaps. These are measurements compiled for reference species, not generated variants. Maximum longevity is metadata, not a mortality hazard or mean lifespan.

## Verification and results

28 automated engine checks passed. Chromium interaction checks include explicit newborn observation, stage-sized rendering, introduction, return, checkpoint restoration and no uncaught errors. Engine tests verify stage-only reproduction, no instant adult newborns, food-constrained maturation, growth ledger, stage-preserving local death and checkpoint, offshore nursery rejection. The 1-ha controlled quail adult-founder test produced 45 offspring; 100 newborns produced zero offspring and 55 juveniles; 100 juveniles produced 7 maturations in ample resources and zero in the restricted footprint test. These are model outputs, not observed biology.

One complete seed (42), modern data, one million matched adult founders, 360 ecological days; no local intervention. Additional seeds timed out, so do not interpret the result as a multi-seed mean or claim statistical significance. V5 baseline commit `0f08d899b1e58b8b0d3f1d6b3d441496d0b18d39`. V6 changes several mechanisms together, so the v5–v6 comparison is not an isolated maturation ablation. Day 360: v5 1 ha 193,580 total/adults, 35,185.69 kg; v6 1 ha 425,797 total, 183,495 adults, 95,263 newborns, 147,039 juveniles, 42,866.04 kg, 146,017 maturations; v6 10 ha 1,146,319 total, 463,090 adults, 271,740 newborns, 411,489 juveniles, 263,531.94 kg, 398,521 maturations. Max absolute energy residual across recorded complete checkpoints 3.928e-5 MJ. Survival and count alone cannot establish ecological calibration. Many rates, all legacy masses, marine recruitment and maturity priors, juvenile shape, growth energetics, disease, reproduction, physiology and primary productivity remain uncertain or simplified. Next priorities: empirical NPP and ocean data, parameter calibration, stage-specific morphology, functional internal organs and heritable developmental traits.

---

# Historical v5 documentation (archived; v6 overrides conflicting model and build statements)

# Earth: Rogue Origins — Physiological Ecology (v5)

This browser research runtime extends Energy Ecology v4 with reference-linked environmental priors, shared physiological suitability, and source-attributed stress accounting. The dimensioned, deliberately provisional energy and adult-equivalent biomass model is retained. It does not change the Unity project or replace the full historical Earth viewer.

## Run, rebuild, verify

Open `Earth-Rogue-Origins-Physiological-Ecology.html` in Chrome or Edge. The HTML is self-contained; no server or network connection is required. If the native ChatGPT preview cannot open it, download the file and launch it in a desktop browser. Python 3 and Node.js are required only to rebuild and run tests; Playwright and Chromium are optional for browser tests.

From the `Research/LivingAnalogue` directory (or the kit's `earth_physiology` folder), with the locally prepared `data.json` present:

```sh
python build.py
node test.cjs
python browser.py
node compare-physiology.cjs /path/to/v4/Research/LivingAnalogue
```

The v4 baseline is available at Git commit `0d51a6a2445c33fc44d6e24e9905a2db9e795884`; retain `coupled-world.js`, `coupled-adapter.js`, `vertical-engine.js`, `energy.js`, and `ecology.js` together. The offline kit includes this baseline subset as `earth_energy`, so `node compare-physiology.cjs` also works without a Git checkout. To regenerate the local data bundle, supply the previously downloaded anatomy and lightweight habitat HTMLs to `build.py`, in that order. No network requests are made during packaging. Scientific data and third-party art are not included in Git pending source-specific redistribution review; the offline kit contains the local data bundle. Browser tests used Chromium with `set_content` after administrative policy blocked `file://`; native ChatGPT preview and direct file launch are not verified in the test environment.

## Spatial and ecological interpretation

- 2,592 geographical cells, 111 source-surface ages (98 with usable cells for modern mapping seed 42), 1,104 creature designs and up to 1,000,000 founders. Thirteen source ages have no usable cells. A selected cell represents an **effective sampled habitat footprint**, not a complete 5-degree geographical cell. The selectable sizes are 0.1, 1 and 10 ha; 1 ha is an experimental default, not an empirically fitted area. Population map values are counts, not density estimates.
- Source-cell climate and relief are copied together using the existing seeded coordinate warp; this is not tectonic evolution or reconstructed ocean circulation. Missing or sign-inconsistent source fields disable placement. Monthly ecological steps are distinct from geological age selection.
- Local habitat observations lease resident individuals and MJ food patches from the global ledger. Local observation pauses planetary time. New introductions, deaths, returns and consumption reconcile with the global state. Local reserves are a simplified one-day metabolic-condition proxy, not a separately conserved chemical-energy stock. Local movement scenery is schematic; its displayed physical dimensions are not the effective planetary sample footprint. Direct local hunting and growth remain incomplete.
- The original 104 creature designs retain placeholder mass; 500 bird morphotypes use reference-derived model masses, and 500 marine morphotypes use inferred ellipsoid volume with 1,000 kg/m³ density. No claim is made that these are measured masses for every organism. Births are fixed adult-equivalent organisms, without juvenile growth stages. All current lifespan, temperature fit, encounter and reproductive-rate coefficients remain provisional.

## Dimensioned energy model

`energy.js` defines the model inputs and conversions. Terrestrial potential primary production uses the Lieth Miami relationship (g dry matter/m²/year):

- Temperature term: `3000 / (1 + exp(1.315 - 0.119*T))`.
- Precipitation term: `3000 * (1 - exp(-0.000664*P))`.
- Take the minimum, where T is mean annual °C and P is annual precipitation in mm. The current scenario uses mean annual potential spread uniformly over 365 days; it does not represent measured monthly production. Older land-plant age gates are simplified assumptions inherited from the earlier world model.
- Marine potential productivity is an illustrative 0.38 g carbon/m²/day baseline (approximately 50 Pg C/year if applied uniformly across modern ocean area), with a 1.5 coastal multiplier. This is not an observed marine NPP field. The 0.45 dry-matter carbon fraction and 18 MJ/kg dry-matter conversion are scenario values; accessible input fractions are 20% for land and 50% for ocean. Nutrient limitation may reduce realized input further.
- Producer stocks receive accessible NPP in MJ. Secondary consumers draw from producer stock, with 20% retained as secondary production, 20% entering detritus and 60% lost from the modeled energy boundary. These fractions, stock initialization, turnover, sinking and decomposition are scenario choices, not fitted ecosystem parameters. Detrital transfers do not create chemical energy. The nutrient index remains dimensionless rather than a closed carbon, nitrogen or phosphorus cycle.
- Bird field metabolic expenditure is based on the published 10.5 * (mass_g)^0.681 kJ/day relationship (group-level, not species-specific). Fish and other organism rates are explicit experimental allometries. Gross maintenance demand uses an assumed assimilation fraction of 0.65. Adult-equivalent embodied energy is modeled as 5 MJ/kg wet body mass. Reproduction is limited by food intake above maintenance, a 0.5 retention efficiency, and the existing demographic cap. These conversions and coefficients are not direct calorimetry or taxon-specific measurements.
- Living biomass is calculated from surviving counts and fixed model mass. Predation transfers dead body energy to intake or detritus; other deaths transfer body energy to detritus. Births add body energy retained from intake. The aggregate conservation invariant tracks stored stock + embodied body energy = initial stocks + initial bodies + introduced body energy + realized primary production - dissipated/unretained energy. The independently reconciled body ledger tracks initial + introduced + births - deaths. Dissipated energy includes unmodeled exports and maintenance losses; it is not measured heat. The accounting does not track individual reserves, gases, nutrient elements or ATP.
- Version 5 checkpoints include the footprint, energy ledger and physiological mortality attribution; older or incompatible versions must reseed. Settings and conservation are checked on restore.

## Sources and evidence boundary

- FAO, *Global Soil Organic Carbon Sequestration Potential Map*, datasets and inputs, Miami model, Eq. 6.6–6.8: https://github.com/FAO-SID/GSOCseq/blob/master/06.Datasets_and_inputs.rmd. Original Lieth productivity model; temperature and precipitation equations estimate dry matter, not carbon.
- Field et al. (1998), *Primary Production of the Biosphere: Integrating Terrestrial and Oceanic Components*, https://doi.org/10.1126/science.281.5374.237. Global marine productivity scale, not a per-cell dataset.
- Nagy, Girard & Brown (1999), *Energetics of free-ranging mammals, reptiles, and birds*, https://doi.org/10.1146/annurev.nutr.19.1.247; Nagy (2005), *Field metabolic rate and body size*, https://doi.org/10.1242/jeb.01553. Avian field metabolic relationship; other taxon coefficients are scenario approximations.
- Tobias et al. (2022), AVONET, https://doi.org/10.1111/ele.13898. Reference-derived avian morphometrics.

No new gridded NPP observation product was ingested in v4. Existing climate, relief, marine geometry and ecoregion data are retained. Empirical MOD17 terrestrial NPP and ocean NPP observations remain a calibration priority; distinguish empirical observations, historical reconstructions and modeled extrapolations.

## Historical v4 verification and matched experiment

In the archived v4 experiment, 17 engine checks passed, including local/global food transfer, energy-limited reproduction, independent body ledger reconciliation, no secondary production without primary input, checkpoint equivalence, prior habitat selection guards and sample area scaling. Browser interaction checks passed with zero uncaught errors using Chromium `set_content`. The v4 raw outputs are retained in the Git history. The current `tests.json` and `browser-tests.json` record v5 results.

Three seeds (42, 43, 44), one million initial founders each, shared census per seed, 90 days, no climate interventions or local sessions. Each arm used the same founder placement and prior physiological/encounter rules, but the v4 model differs from v3 in multiple mechanisms; the v3–v4 contrast cannot isolate the effect of any single change. Within v4 the footprint is the changed parameter.

| Arm | Day 30 | Day 60 | Day 90 | Cumulative starvation deaths |
|---|---:|---:|---:|---:|
| v3 scenario units | 755,977 | 604,882 | 476,439 | 338,355 |
| v4 0.1 ha | 548,798 | 360,847 | 234,480 | 518,424 |
| v4 1 ha (default) | 631,126 | 449,945 | 338,354 | 418,265 |
| v4 10 ha | 827,817 | 703,136 | 629,941 | 198,982 |

Values are rounded three-seed means. All 1,104 designs remained represented at day 90 in these runs, but their abundance and biomass distributions are not calibrated to observations. The maximum absolute modeled energy residual across the nine v4 runs and their monthly checkpoints was 1.032e-5 MJ. This measures bookkeeping consistency, not biological validity. Increased survival with area does not establish an appropriate carrying capacity. Physiological stress remains substantial even at 10 ha. The next priorities are observed productivity calibration, species-specific physiology, real reproduction and growth schedules, explicit chemical cycles and geological change, and integration with the Unity game.


## v5 physiological profile construction

`physiology.js` constructs profiles for all 1,104 existing designs. No new organism measurement dataset is claimed: the profiles reuse AVONET range centroids, the existing 2.5-degree modern monthly air temperature grid, and the five existing depth-reference records. The centroids represent range geometry, not optimal thermal conditions, and the air grid is not a microclimate measurement. A centroid is used for avian designs only when the climate has 12 valid monthly values and the grid cell is on land or the source habitat is coastal/marine. Thirty-eight avian taxa (380 designs) pass these guards; the other 12 avian taxa use the scenario prior. Five marine reference taxa (50 designs) have documented depth envelopes (four FishBase records, one STRI record; two of these are supplementary depth records on MOBS anchors). The other 674 designs have scenario-only thermal profiles. Actual lethal limits, respiratory capacity, acclimation and pressure tolerance measurements remain absent. All oxygen thresholds are experimental group priors. Modern atmospheric composition, lapse rate, water thermocline and oxygen minimum are illustrative, not paleoclimate oxygen reconstructions or WOA observations.

For genotype g, the ambient temperature prior is the annual mean at the source centroid where usable, otherwise 18°C in air or a scenario thermocline evaluated at the preferred depth. Response width is at least 12°C for a supported avian prior (half seasonal amplitude + 7°C), 18°C for other air profiles, and 12°C for water profiles. Thermal variants offset this center by ±4°C in air or ±2°C in water. Thermal fit is 1/(1+((T-center_g)/width)^2), multiplied by the bounded ambient oxygen-to-reference ratio and a soft penalty for depth outside the reported occurrence envelope. Within documented depth ranges the depth-evidence score is 1; this does not establish physiological safety. The existing hard geometric depth/altitude envelope remains separate. Unknown values are flagged and are not interpreted as measured tolerance. At the sea surface the intended organism medium now determines which side of the interface is sampled.

Population survival, vertical and horizontal habitat choices, and specialized founder sampling use the same suitability function. The monthly physiology-death count is apportioned among temperature, oxygen, depth evidence and other stress according to normalized component deficits and largest-remainder rounding. This is model attribution, not a diagnostic cause of death. Local agents retain their reserved cohort genotype and use a time-scaled physiology hazard and an illustrative stress cost multiplier. Local observation still pauses global time; local deaths are recorded once in the separate observation ledger, and individual energy reserves are not part of the global conserved stock. Global physiology affects mortality/reproduction/movement, not the monthly maintenance allometry; metabolic equivalence across scales is incomplete.

## v5 verification and sensitivity experiments

23 engine checks passed, including 6 additional physiology checks (source guards, directional responses, depth evidence, water/air interface, local genotype/score consistency, and attribution/checkpoint/hazard composition). Chromium tests passed with zero uncaught page errors through `set_content`; `file://` navigation was administratively blocked. The native ChatGPT HTML preview remains unverified. Rebuild using `python build.py`, run `node test.cjs` and `python browser.py`, and reproduce the paired comparison with `node compare-physiology.cjs ../earth_energy`. The engine and comparison output are committed; the data bundle and generated art stay outside Git pending redistribution review.

All four comparison configurations use three seeds (42–44), one million initial founders, 1 ha effective footprint per cell, 90 simulated days, no climate intervention or local observation. The first three configurations reuse the v4 census for each seed; the fourth uses revised specialized founder sampling. Scenario-only versus reference-linked v5 profiles isolate the effect of the available reference priors within the matched census; v4 versus v5 also changes oxygen handling, migration and thermal-response parameters, so the contrast cannot isolate one mechanism.

| Configuration | Day 30 | Day 60 | Day 90 | Cumulative physiology deaths | Cumulative starvation deaths |
|---|---:|---:|---:|---:|---:|
| v4 universal physiology | 631,126 | 449,945 | 338,354 | 184,642 | 418,265 |
| v5 scenario-only priors, matched founders | 647,999 | 463,532 | 346,675 | 157,698 | 432,122 |
| v5 reference priors, matched founders | 637,280 | 452,879 | 337,995 | 174,162 | 424,754 |
| v5 reference priors + fitted placement | 642,881 | 460,227 | 345,199 | 167,607 | 425,677 |

Rounded means; all 1,104 design labels are represented at day 90 for each run. `physiology-comparison.json` stores all 36 monthly checkpoints. Maximum absolute energy accounting residual was 1.1884e-6 MJ. For the default fitted-placement arm, the modeled day-90 physiology deaths average 165,264 attributed to temperature, 2,343 to oxygen, zero to depth evidence and zero to other; no depth-evidence deaths are expected when the geometric range already constrains positions. The new default is retained for its transparent evidence linkage, not because it maximizes survival. Starvation remains dominant, and the reference-linked profile does not improve day-90 survival on the matched census relative to scenario-only priors. This is a counterexample to treating survival alone as a measure of realism. More independent empirical validation, species-specific tolerance measurements, productivity rasters, reproductive schedules, lifecycle stages and geological evolution are still necessary.

## Additional reference sources

- Tobias et al. (2022), AVONET, https://doi.org/10.1111/ele.13898. Source of geography and morphology, not thermal tolerance.
- The depth record URLs are retained in the local `vertical.anchors` data and physiological profile occurrence provenance. FishBase: https://www.fishbase.se/; STRI Tropical Eastern Pacific fish database: https://biogeodb.stri.si.edu/sftep/en/thefishes/species/4513.
- NOAA World Ocean Atlas 2023: https://www.ncei.noaa.gov/access/world-ocean-atlas-2023/. Candidate source for subsequent empirical depth-resolved ocean temperature and dissolved oxygen ingestion; not ingested in v5.

## Refined lateral anatomy (v7 visual revision)

The 37 original-dorsal designs now use a component-guided textured relief with closed dorsal/ventral surfaces, inferred ventral pigment, an appendage pose field, and tucked three-pair legs for Vitritextala. The 104 existing dorsal assets and 67 authored lateral assets are byte-identical; no environmental, ecological or biological plan data changed. The 1,000 procedural designs use a shared inferred wing/pectoral-fin pose, fixed 3-D surface landmarks and rounded edge-on membranes. Elevated profiles help inspect occluded features, but these are still inferred illustrations, not validated 3-D anatomy.

Reproduce from the original local data.json and Coupled World HTML: `python refine_lateral.py BASE_DATA.json Earth-Rogue-Origins-Coupled-World.html data.json`, then `python build.py`. Requires Python numpy, scipy, Pillow and numba. Run `node validate_projections.cjs` then `python validate_assets.py BASE_DATA.json` (lxml, cairosvg). The output NDJSON and image assets are generated locally, not redistributed on GitHub. All 33 engine regressions and the regular Chromium habitat interaction tests passed. All 245 raster assets decoded and 2,000 procedural SVGs parsed; a stratified 78-view raster sample passed. The exhaustive Chromium decode timed out; the regular browser tests passed via set_content, not direct file navigation. Prior checkpoints remain compatible because engine and underlying plan data did not change.


## v10 — Regulatory Morphogenesis research lab

The v9 planetary engine, diploid checkpoint schema, reference data and anatomical
sprites are unchanged. This release adds an independently accounted developmental
experiment reachable from the main dashboard or from a selected creature in the
vertical habitat. The second entry copies the actual individual's genotype and
uses its local modeled oxygen availability relative to its scenario reference;
missing oxygen defaults to the nominal laboratory condition. Neither entry alters
planetary headcount, biomass, anatomy or fitness. Development Lab.html in the
offline distribution is a small stand-alone experiment with no planetary data.

### Reproduce

    node test.cjs
    node test-development.cjs
    node compare-development.cjs
    python build_offline.py
    python test_offline.py

The comparative script writes development-comparison.json (full histories),
development-summary.json (committed compact endpoints), and local display
snapshots. Full histories and snapshots are included in the offline development
kit, rather than in the public source branch. Keep data.json and generated asset bundles outside public Git pending
redistribution-license review. No previous Unity GRN source is required; this is
a new hand-parameterized recurrent regulatory lattice, not a trained NCA or a
port of an earlier Unity network.

### Model and provenance

A 41 × 41 lattice starts with one cell, a finite substrate field, no organizer
signal, and one v9 diploid genotype shared by descendants. Three pairs of loci
(respiration, transport, assimilation) bias the exchange, transport and digestive
programs; the thermal loci are displayed but not used in this subsystem. Four
bounded gene expression channels update from previous expression, local neighbor
expression, density, environmental oxygen/food gradients, and a diffusing,
decaying organizer signal. Self-activation and cross-inhibition are controlled
by a switch. A cell's dominant expression above threshold after a minimum age
assigns an illustrative fate, otherwise progenitor. The environmental gradients
are imposed experimental boundary conditions; a final body silhouette or spatial
cell-type map is not prescribed.

Material is conserved: initial substrate + initial cell biomass + initial reserve
= remaining substrate + living cell biomass + reserve + cumulative waste. Units
are dimensionless material equivalents, not joules or molecular mass. Substrate
diffusion is symmetric with no-flux boundaries. Maintenance transfers reserves
to a waste ledger. Local oxygen adequacy limits uptake and proliferation; it is
a supply proxy, not oxygen mass conservation. Division creates one neighboring
cell by spending one material unit, then sharing the remaining reserve. Dead or
ablated cells return biomass and reserves to waste. No waste recycling, true
vascular mass flow, adhesion mechanics, tissue-level homeostasis, apoptosis
regulation, validated developmental timings, real gene identities, or 3D organ
geometry are implemented. No de novo organisms are added to the 1,104 design
catalog. No claim of learned GRN weights, exact biology, or validated organ
function. The support fate has no mechanical role yet.

Mechanistic references (not parameter calibration):
- Kicheva & Briscoe, Control of Tissue Development by Morphogens (2023),
  https://doi.org/10.1146/annurev-cellbio-020823-011522.
- Mordvintsev et al., Growing Neural Cellular Automata (2020),
  https://doi.org/10.23915/distill.00023.

### Results

43 inherited engine checks and 9 developmental checks passed. The browser test
loaded all 1,104 designs, initialized one million founders, advanced the existing
planet, and verified the laboratory in isolation and when opened from a real
reserved individual (copied genotype and unchanged population), intervention
controls, and checkpoint restoration. Managed Chromium blocks file:// navigation;
the fallback test inlines the exact packaged scripts and CSS. Actual Windows
launcher execution and native ChatGPT preview are not verified.

33 matched developmental runs (11 conditions × 3 seeds, 200 ticks) and three
matched lesion/sham pairs are saved in development-comparison.json. The derived
genotype averaged 270.67 cells: 25.33 progenitors, 79.67 exchange, 37.33 transport,
109 digestion and 19.33 support. Disabling organizer signaling removed the
transport fate in all three seeds; removing individual genes removes their target
fates and changes other fate distributions. This is model-internal causal evidence,
not a biological gene knockout prediction. Hypoxia (0.3 normalized oxygen) averaged
72.67 cells; anoxia produced no divisions and no surviving cells at tick 200.
Maximum absolute material residual in the comparison was 3.55e-11 scenario units.

Limitations / counterexamples: the baseline tissue expands into a sparse ring
as core substrate is depleted, and shows considerable cell turnover. Lesion/sham
runs show poor restoration of local occupancy (0–1 cells in the damaged patch by
200 ticks; sham patches also depleted to zero). Aggregate population recovery is
not evidence of regeneration. Removing support increased total headcount in
these experiments: faster proliferation does not demonstrate greater functionality.
The next milestone is conserved cell-to-cell resource relay, stable tissue
connectivity and mechanical homeostasis, followed by phenotype/geometry coupling
and only then organism-level selection on developmental programs.
