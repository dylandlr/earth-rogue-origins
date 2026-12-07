# Earth: Rogue Origins — Ecological Ledger

An integration of the prior Planet Analogue geographic provider with the stratified global population engine, vertical habitat observer, matched anatomical projections and procedural terrain scenery. This is an independent browser research runtime; it does not modify the Unity project. All rates are experimental and not calibrated to actual prehistoric ecosystems.

## Build and test

Python 3, Node.js 22 (tested), and optional Playwright + Chromium are required for packaging and verification; the resulting HTML requires only a current desktop browser with DecompressionStream support. From this directory:

```
python build.py /path/to/Earth-Rogue-Origins-Matched-Anatomy.html /path/to/Earth-Rogue-Origins-Matched-Habitat-Lite.html
node test.cjs
python browser.py
```

The prior supplied HTML files are used only to extract local scientific data and creature thumbnail assets. All runtime code, HTML template and CSS are now checked in. If you already have a compatible data.json, run `python build.py` without arguments. Open the generated `../Earth-Rogue-Origins-Ecological-Ledger.html` directly in Chrome or Edge. The browser test tries file:// first, falls back to set_content when blocked, and records that distinction. The test machine blocked file://. Native ChatGPT preview is not verified.

`data.json`, the generated HTML, saved checkpoints and third-party data/art assets are excluded from Git until source-specific redistribution rights are established. The offline kit contains locally prepared copies; the public repository is code and test results only. The prior full historical Earth simulator is not replaced by this mode.

## Architecture and verification

- 72 x 36 cells, 5-degree resolution, 111 source-surface ages from modern to 540 Ma. Exact source pairs are copied by a seeded coordinate warp. This is not physical tectonics; remapping can repeat source cells. 98 ages had usable cells for seed 42. Thirteen have none because strict climate/relief requirements are not met.
- Preserve original relief values. Do not silently reverse sign, impute missing climate or use a nonexistent coastline. Source-air temperature is not measured sea-surface temperature. Subsurface water temperature, oxygen and winds/currents remain modeled.
- The adapter evolves regional regeneration potential and wetness; the shared CoupledWorld ledger owns actual edible stocks. These are scenario units, not chemically calibrated biomass.
- All 1,104 plans participate in founding selection if a physically compatible, resolved cell exists. Weighted and random-compatible modes are supported. Habitat affinity is a soft weight; pressure/thermal tolerance is not empirically validated. Cohort allocations use up to 24 groups per design, not a million concurrently materialized agents.
- The sparse initialization path is checked by physical layer and integer demography. Empty-world start is supported. Local observation leases population and food; new introductions add to the ledger once; local deaths reconcile once. Local observation pauses the planet. Saved checkpoints resume deterministically. World checkpoint version 3 records ecological settings and rejects old/mismatched checkpoints; reseed from the existing planet.
- The tested modern-derived seed 42 has 2,418 usable cells, 174 disabled, 2,176 distinct source cells, 48,690 founder cohorts, exactly 1,000,000 founders and 1,104 represented designs, none in unresolved strata. Twelve engine checks and browser interaction tests passed (see tests.json, browser-tests.json). Mortality remains high; it demonstrates an uncalibrated ecology, not realistic extinction prediction.
- Ground and near-seafloor scenes reuse the procedural environment painter. The map is a coarse equirectangular cell map rather than a 3D globe; original authored creature images are compact thumbnails, and new morphotypes use parametric projections. Scenery is not an extra food supply. Deep water without seafloor uses the existing low-light background.

## Next

Add empirical marine oxygen, salinity, temperature and productivity by depth; source-linked atmospheric conditions; allometric demand, realistic reproductive schedules, species-specific diets and cross-medium foraging. Validate against independent modern biomes and population observations. Then implement persistent changing geography with conservative remapping and geologically meaningful time steps, polygenic physiology/speciation, fully articulated anatomy and Unity integration.

## Ecological Ledger experiment (v3)

The former engine treated all individuals as equal consumers and restricted feeding to their current vertical band. The new global model uses model mass, allometric demand, shared stock claims, accessible feeding layers, and bounded guild predation. Existing rates for baseline deaths, temperature fit and reproduction are unchanged. Death causes are assigned by sequential stochastic rounding of the existing additive hazards; attribution is model-internal rather than biological diagnosis.

- `ecology.js` exposes pure trait and route functions. 500 birds have reference-derived model mass (AVONET); 500 marine morphotypes use inferred ellipsoid volume at 1,000 kg/m³, not measured mass; 104 original designs use an explicit 0.1 kg scenario placeholder. Exponents 0.681 for birds and 0.80 for fish are research-informed; 0.75 for other taxa is an approximation. Demand multipliers, mass floors/ceilings and food stocks are relative scenario units, not kJ or kg.
- References: Nagy (2005), *Field metabolic rate and body size*, doi:10.1242/jeb.01553; Clarke and Johnston (1999), *Scaling of metabolic rate with body mass and temperature in teleost fish*, doi:10.1046/j.1365-2656.1999.00337.x; Tobias et al. (2022), AVONET, doi:10.1111/ele.13898. These justify scaling relationships, not absolute resource rates.
- Generic guild predators are restricted to modeled prey 1–50% of their mass and a shared stochastic encounter budget of 5% of each starting prey cohort per 30-day step in expectation. Explicit legacy prey links bypass the size restriction, not the budget. These limits are scenario choices, not fitted estimates. Randomized seeded predator ordering reduces fixed insertion-order priority. Predation removes live prey once, and unused modeled yield becomes detritus. Living biomass is not part of the resource-stock conservation invariant.
- Local habitat still uses the earlier individual feeding/energy behavior; shared food, births/deaths and reservation ledger is preserved, but local direct predation and cross-medium feeding are not equivalent to cohort rules yet. No claim of full multiscale physiological consistency.
- `compare.cjs` runs a paired comparison with the v2 engine (obtain from commit d8a6e80e2aa80efa528a116fb67d69efa8bafc35 at Research/LivingAnalogue/coupled-world.js). Usage: `node compare.cjs /path/to/v2/coupled-world.js`. Seeds 42, 43, 44; one million founders each; no local sessions; baseline climate for 90 days; four configurations. High-cap arm changes both the cap and minimum prey-size ratio; the experiment does not separately isolate their effects.

| Configuration | Mean living day 30 | Day 60 | Day 90 |
|---|---:|---:|---:|
| v2 previous | 663,540 | 499,738 | 413,349 |
| Allometric/foraging + explicit prey | 772,994 | 630,580 | 505,134 |
| Allometric/foraging + high prey cap (20%, no min mass ratio) | 692,845 | 512,212 | 374,753 |
| Allometric/foraging + bounded guild prey (5%, 1% min ratio; default) | 755,977 | 604,882 | 476,439 |

Higher survival is not a calibration target. The bounded guild model preserves a predator channel but remains uncalibrated; starvation is the largest modeled cause of cumulative mortality. Next: empirical productivity and species-specific metabolic/reproduction rates, independently evaluated food-web calibration, then physically constrained vertical ecology. Native ChatGPT preview is unverified; direct file navigation was blocked by the browser test environment.
