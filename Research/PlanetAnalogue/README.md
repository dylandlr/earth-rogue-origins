# Planet Analogue — Earth: Rogue Origins

Independent browser research prototype. It imports the existing Matched Anatomy simulator's earthData, catalog and verticalData JSON blocks without executing its scripts. The existing Unity project and main branch are not modified.

## Run
Open index.html from this folder in a desktop browser and import your existing Matched Anatomy HTML, or a compatible data.json. To build a self-contained offline HTML, run:

    python package.py /path/to/Earth-Rogue-Origins-Matched-Anatomy.html
    node test.cjs /path/to/Earth-Rogue-Origins-Matched-Anatomy.html

The packager requires Python 3 and creates data.json plus a compressed standalone HTML in the parent directory. These generated assets and the original datasets are not checked in; review their source licenses before redistribution. The HTML uses the browser DecompressionStream API.

## Model
- 72 × 36 cells, 5-degree source grid; seeded, spatially correlated coordinate warp.
- Resamples relief, land/sea status, temperature and precipitation together from exact-age source records; present lithology/ecoregion codes retained.
- A new world is an Earth-derived analogue, not a physically computed planet or plate-tectonic history.
- No invented values in missing source fields. Unresolved temperature/rainfall cells are disabled for ecological introduction.
- All introduced designs have simplified medium compatibility and generic resource demand. Producer, detritus and nutrient stocks are normalized scenario units, not measured biomass or an elemental cycle.
- No species-specific food webs, migration, mutation, speciation, vertical habitats or individual anatomy renderers integrated in this prototype yet. Changing seed or source age starts a new scenario rather than continuing geological evolution.

## Validation
The engine and browser source were tested against the existing simulator data: 111 resolved-surface ages from present to 540 Ma and 1,104 creature-design labels. Some ages lack climate fields entirely. Determinism, variation by seed, source-mode identity, grid validation, incompatible introductions, rejection of unresolved 1.8 Ga geography, and 365-day normalized stock conservation passed. Chromium set_content interaction tests passed for import/initialization, placement, advancing 30 days, reseeding and selecting 540 Ma; direct file navigation was blocked by the test environment, so native ChatGPT preview remains unverified.

## Next integration
Merge the Earth analogue geography provider into the existing global cohort and vertical habitat engines; map existing scientific artwork and procedural terrain to the new environmental state. Add empirical depth-resolved and atmospheric fields, coherent tectonics and erosion, biogeochemical budgets, and validation against independent observations. Keep measured/reconstructed, inferred and purely procedural values distinct.
