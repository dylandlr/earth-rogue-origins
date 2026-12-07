# Earth: Rogue Origins — Living Analogue

An integration of the prior Planet Analogue geographic provider with the stratified global population engine, vertical habitat observer, matched anatomical projections and procedural terrain scenery. This is an independent browser research runtime; it does not modify the Unity project. All rates are experimental and not calibrated to actual prehistoric ecosystems.

## Build and test

Python 3, Node.js 22 (tested), and optional Playwright + Chromium are required for packaging and verification; the resulting HTML requires only a current desktop browser with DecompressionStream support. From this directory:

```
python build.py /path/to/Earth-Rogue-Origins-Matched-Anatomy.html /path/to/Earth-Rogue-Origins-Matched-Habitat-Lite.html
node test.cjs
python browser.py
```

The prior supplied HTML files are used only to extract local scientific data and creature thumbnail assets. All runtime code, HTML template and CSS are now checked in. If you already have a compatible data.json, run `python build.py` without arguments. Open the generated `../Earth-Rogue-Origins-Living-Analogue.html` directly in Chrome or Edge. The browser test tries file:// first, falls back to set_content when blocked, and records that distinction. The test machine blocked file://. Native ChatGPT preview is not verified.

`data.json`, the generated HTML, saved checkpoints and third-party data/art assets are excluded from Git until source-specific redistribution rights are established. The offline kit contains locally prepared copies; the public repository is code and test results only. The prior full historical Earth simulator is not replaced by this mode.

## Architecture and verification

- 72 x 36 cells, 5-degree resolution, 111 source-surface ages from modern to 540 Ma. Exact source pairs are copied by a seeded coordinate warp. This is not physical tectonics; remapping can repeat source cells. 98 ages had usable cells for seed 42. Thirteen have none because strict climate/relief requirements are not met.
- Preserve original relief values. Do not silently reverse sign, impute missing climate or use a nonexistent coastline. Source-air temperature is not measured sea-surface temperature. Subsurface water temperature, oxygen and winds/currents remain modeled.
- The adapter evolves regional regeneration potential and wetness; the shared CoupledWorld ledger owns actual edible stocks. These are scenario units, not chemically calibrated biomass.
- All 1,104 plans participate in founding selection if a physically compatible, resolved cell exists. Weighted and random-compatible modes are supported. Habitat affinity is a soft weight; pressure/thermal tolerance is not empirically validated. Cohort allocations use up to 24 groups per design, not a million concurrently materialized agents.
- The sparse initialization path is checked by physical layer and integer demography. Empty-world start is supported. Local observation leases population and food; new introductions add to the ledger once; local deaths reconcile once. Local observation pauses the planet. Saved checkpoints resume deterministically. Older checkpoint schemas are not interchangeable.
- The tested modern-derived seed 42 has 2,418 usable cells, 174 disabled, 2,176 distinct source cells, 48,690 founder cohorts, exactly 1,000,000 founders and 1,104 represented designs, none in unresolved strata. Nine engine tests and the browser interaction test passed (see tests.json, browser-tests.json). First 30-day mortality is high; it demonstrates an uncalibrated ecology, not realistic extinction prediction.
- Ground and near-seafloor scenes reuse the procedural environment painter. The map is a coarse equirectangular cell map rather than a 3D globe; original authored creature images are compact thumbnails, and new morphotypes use parametric projections. Scenery is not an extra food supply. Deep water without seafloor uses the existing low-light background.

## Next

Add empirical marine oxygen, salinity, temperature and productivity by depth; source-linked atmospheric conditions; allometric demand, realistic reproductive schedules, species-specific diets and cross-medium foraging. Validate against independent modern biomes and population observations. Then implement persistent changing geography with conservative remapping and geologically meaningful time steps, polygenic physiology/speciation, fully articulated anatomy and Unity integration.
