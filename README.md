# Verdant

<p align="center"><img src="assets/verdant-logo.png" width="150" alt="Verdant terrarium logo"></p>

[Play Verdant](https://ilevytate.github.io/Verdant/) · [Download game ZIP](https://github.com/iLevyTate/Verdant/archive/refs/heads/main.zip) · [Social preview image](assets/verdant-social-botanical.jpg)

A mobile-first, procedural 3D terrarium game. Build a planted landscape with soil, stone, driftwood, and water, then follow the Garden Journey. Bees, butterflies, ladybugs and fireflies visit suitable plants as the light and weather change.

**Plain HTML, CSS, and JavaScript. No Jekyll, Ruby, framework, compilation, or backend is required to host the game.** The Babylon.js engine and environment lighting are bundled locally, and the interface uses device fonts with no external font requests.

## Start playing

**Play demo** opens a practice garden. Find a spot, plant a wildflower, mist it and harvest its seeds. Use **Back** to repeat a step or **Exit demo** to return at any time. Practice never spends your seeds or changes your saved garden. For a first visit, the last demo button previews a free spot in your own world. Use **Plant here** or the leaf pin to confirm, or cancel without spending seeds. Replay it from **How to play** (the question mark) or **Tools → Play demo** on a phone.

Choose **Try moss** in a new woodland or **Try succulent** in a desert. The leaf pin marks an open spot. Shuffle to see alternatives or cancel to keep exploring. **Plant here** spends the displayed seeds. To pick your own plant, choose it in **Build** and tap soil, or use **Find a spot**. Each suggestion considers local moisture, light, discoveries, roots and room to grow inside the glass. The phone view shows a short planting tip alongside current light and moisture. Passing showers dim the meter without changing a plant’s usual sunlight preference.

For the soil chapter, **Raise soil** marks an open patch when one is available. Shuffle or cancel for free. Choose **Raise here** or the mountain pin to make a hill, or tap the soil yourself. Undo restores the landscape and keeps chapter credit. The regular terrain brushes are still available in **Build**.

The journal shows your next action. On phones, look just above the bottom controls. Progress carries over between chapters, so a habitat you discovered early still counts later. Self-sustaining care is the default and you can leave at any time. For unlimited planting, tap the seed balance and switch to **Free build**.

After planting, tap **View** on the sprout or open **My plants** beneath the garden name. Choose a specimen to see its growth, seed readiness and soil moisture. **Full garden** brings you back. The guided harvest picks only enough ripe plants to meet the chapter goal when possible, starting with your own. You can still harvest everything from the seed balance. **My plants** also lists your latest chapter and discovery rewards for this session.

After chapter eight, choose **Garden plans** to try any of three collections for your biome. Existing plantings count. You can switch plans or stop following one at any time without losing plants. There is no deadline.

### How the garden changes

The garden clock controls growth and weather even when the display stays in daylight. Passing clouds soften the light, and wind moves the leaves, falling rain and pond surface in the same direction. Soil loses water through evaporation and plant uptake. Shade slows evaporation, and roots take up less water as the soil dries. These relationships draw on [FAO’s overview of soil and water](https://www.fao.org/4/S2022E/s2022e02.htm). The rates are tuned for a forgiving, accelerated game and have no real-world watering units.

**Unwind** hides the editing controls. On phones it’s in **Tools**. On a keyboard, press **H** to enter and **Esc** to return. Slow orbit and sound are optional. Dragging stops the orbit, and reduced motion keeps the camera still. With sound enabled, rain, planting and discoveries have soft audio cues.

New gardens have a revised planting layout and graded pond banks in woodland and rainforest. Existing saves keep their terrain and specimens. Rain now lands on soil or water, pond impacts create ripples, and runoff transfers moisture between cells according to their area. These are simplified game simulations.

## Garden fixes

Completed planting and editing actions, including grass, now save immediately with storage confirmation. Continuous soil and sunlight gestures batch their work and save when released. The existing save key, garden format, named slots, plant identities and archived animals are retained.

When supplies fall below 9 seeds, tap the seed balance for a free refill to 12. If no plants are ready to harvest, the garden's harvest button offers the refill directly. Refills grant no XP or harvest rewards. Free build is available from the same panel for unlimited planting without resetting progress.

Ferns have fuller fronds, and new woodland and tropical gardens include additional understory ferns. For an existing garden, use **Settings → Garden → Add ferns** to plant up to three in clear dry spots at the displayed seed cost. This action checks mature glass/solid clearance, keeps current specimens and terrain, and supports one-step Undo. Updates do not insert plants into saved gardens automatically.

Phone settings use Garden / Display / Files tabs with a scrolling content area and a fixed **Back to terrarium** button. Settings, inspection and options dialogs hand off to one another, and successful coordinate planting returns to the garden. The first tap on uncovered soil dismisses settings and performs the selected edit.

## Living terrarium polish

- **Seamless studio:** the 3D background is solved through the renderer's exposure, tone mapping, gamma and contrast, so it displays exactly the page color. The gray box behind the terrarium is gone, and at night the page darkens with the scene.
- **A real cross-section:** drainage stones packed against the glass (river stones in the woodland, clay pebbles in the rainforest, pea gravel in the desert), a thin charcoal layer, then substrate with perlite and bark. The glass gains a faint green edge at grazing angles.
- **Fuller plants:** junipers carry flat foliage pads that stay green at a distance, and moss grows as lumpy, fuzzy cushions with lighter new growth on the crests.
- **Care you can see:** plants wilt and yellow when their local soil drops below what their species prefers, and recover within seconds of misting. Misting beads condensation on the glass. Venting sends a gust through the foliage and clears it. These effects read the simulation and never change saved data.
- **Touch:** hovering over or touching plants bends them aside on a soft spring, inspecting or harvesting a plant makes it sway, and new plantings emerge from the soil. With reduced motion, wilting appears without animation and these movements are off.
- **First visit:** the first offline download no longer opens an "Update Verdant?" prompt.

Checked in Chromium with WebGL2 on software rendering (SwiftShader), including day, night, all three biomes, Cinematic and Performance, and a phone layout. Appearance on physical GPUs still needs device acceptance. The new `tests/living.test.cjs` suite covers wilting, recovery, condensation, touch springs, reduced motion and emergence.

## Version 4 refinements

Device preferences now follow you between gardens. Named slots, storage health, specimen search, coordinate placement, numeric transforms, individual bonsai branches, camera buttons, battery mode and scene PNG export are available in Settings/inspection. Scoped Undo keeps later growth and progress. One editing tab owns saves where Web Locks is available; updates verify offline bytes and preserve assets used by older tabs.

Plants use projected-size detail and local leaf motion. Soil responds to slope and wetness, Cinematic adds pond reflections, and four compressed color maps have offline decoders plus JPEG fallback. The dense phone fixture references 1,162,036 plant triangles versus the audit's 2,889,300 (1,131,924 before juniper foliage pads were added). This measures geometry, not GPU speed. Existing gardens and archived animals remain preserved.

See the [complete implementation record](docs/IMPLEMENTATION_4.md) for all fourteen recommendations, controls, data semantics and verification limits. Babylon.js remains the engine; physical-device graphics and native lifecycle/accessibility acceptance are still required.

## Botanical focus release

- **Desktop workspace and reliable settings:** a collapsible build panel, centered editing dock, readable right-side panels, direct Terrarium access, and Garden / Display / Files settings groups. Settings show a persistent saved status. Focused dropdown choices survive UI refreshes, display preferences save immediately, and terrarium changes apply only after a verified save. See [desktop verification](DESKTOP_QA.md) for layout and reload evidence.
- **Choose your terrarium:** Care & display → **Shape, size & base** offers a round bowl, glass cylinder, tall jar, or oval garden; Compact, Standard, and Roomy growing areas; and limestone, dark slate, or glass-only bases. The same choices are available in New world. Changing an existing vessel keeps its terrain edits, plants, and progress, saves a restore point first, and supports Undo/Redo. Footprint changes map active plants to the same relative ground positions without stretching their models; archived animals remain untouched. A transparent circular contact shadow replaces the visible gray square beneath the pot.
- **Graphics and interaction audit:** faster canopy fitting with the same glass clearance, identical procedural texture pixels with less generation work, shared rain geometry, and soil color updates without rebuilding terrain. Camera framing follows panel sizes and device safe areas; photo view uses the full safe viewport. Primary touch controls are larger, secondary text is clearer, and phones open in Observe mode. Startup recovery can download the original save and check for updates when 3D rendering cannot start. See [quality audit](QUALITY_AUDIT.md) for evidence and remaining device checks.
- **Placement and camera refinement:** previews now use the exact next specimen's variant, starting size, health, pruning, and terrain adjustment. Individual clover, grass, flower, and mushroom stems meet local ground heights while keeping their shapes. Close-ups follow growth and pruning, survive phone rotation and graphics changes, and reset to the complete terrarium. Photo mode prevents planting/sculpting taps; mouse ray queries and previews are coalesced to one display frame.
- **Rendering follow-up:** corrected inward-facing botanical and soil surfaces, continuous branch geometry and bark UVs, correctly oriented driftwood cuts, single-layer glass geometry, and water/background color processing. The new rendering regression suite checks these cases and repeated graphics switching without changing saved worlds.
- **Visiting insects** arrive on their own. Older placeable animals remain archived. Every animal record in an existing save remains intact, including identity, position, variant, size, health, and paid seeds. No save key or terrain data is reset.
- **All nine plant models have been rebuilt:** arching fern fronds, fine moss shoots on an irregular cushion, clover leaflets, curved daisy petals and stamens, detailed mushroom caps/gills, branched juniper sprays, ribbed/spined cacti, solid waxy succulent leaves, and folded grass blades. Bark, foliage, and flower parts use separate physically based surfaces with UVs and fine surface detail. Groundcover conforms to local slopes.
- **Scanned soil, bark, stone, and desert sand:** twelve bundled 1K maps provide color, normal detail, and ambient-occlusion/roughness/metal channels. Mineral grit and leaf litter add small real geometry. All maps are included in offline/PWA downloads. See [asset credits](assets/ATTRIBUTION.md).
- **More natural light and water:** restrained color grading, leaf translucency, directional contact shadows, depth-tinted clear water, subtle ripples, and a quieter photographic view. Decorative pollen, bloom, and always-visible seed rings are disabled. The harvest control and inspection still expose seed readiness.
- **Detail choices:** Cinematic uses the complete botanical geometry; Auto balances phone/desktop detail; Performance uses fewer shoots and surface segments. Switching refreshes the models without changing saved entities. Glass-free view, close-ups, calm motion, rapid growth, and sculpting remain available.
- **A plant-only journey:** groundcover diversity replaces the animal objective. Meadow and damp-moss discoveries replace animal-dependent goals. Existing mission indices, rewards, and earned discoveries are retained.
- **Reliable saves and updates:** persistent save-failure alerts, export/import, dated restore points, safe update checkpoints, manual update checks, and the persistent ready Update button remain active. Choose **Save & update now** when prompted; **Later** keeps the update accessible.

The engine remains Babylon.js, with revised geometry, materials, and lighting. Automated checks cover geometry, UVs, material configuration, offline assets, phone camera framing, and save compatibility. The cloud browser cannot create WebGL contexts; final real-device GPU appearance and performance still require device acceptance.

## Host on GitHub Pages, without Jekyll

The standalone repository has `index.html` and `.nojekyll` at its root. Assets use relative paths, so both a domain root and a Pages project URL work.

### GitHub Pages from main

This repository is prepared for **Deploy from a branch → main → / (root)**. The root .nojekyll marker bypasses Jekyll, and the game files are served directly without a build. The included Game checks workflow tests changes and does not run a second deployment.

### Repository logo and social preview

- The transparent logo is at [assets/verdant-logo.png](assets/verdant-logo.png).
- The current botanical social preview is [assets/verdant-social-botanical.jpg](assets/verdant-social-botanical.jpg), **1280 × 640**, 198,152 bytes.
- To set the repository card, open **Settings → General → Social preview → Edit → Upload an image**, choose that JPG, and save. The botanical key art is promotional; the earlier animal-containing art is retained as a historical asset.
- Launcher icons and the game header use the new emblem. See [BRANDING.md](BRANDING.md) for source artwork and generation notes.

### Other static hosts

Publish the folder containing `index.html`. There is no build command. Keep `assets/`, `vendor/`, all JavaScript and CSS files, `sw.js`, and `manifest.webmanifest` beside it. Serve over HTTPS for PWA installation and offline support. The bundled server on localhost also supports PWA development. No account service or API credentials are needed for gameplay.

## Play locally

With Node 22 or newer:

```
npm start
```

Open `http://localhost:8080`. Installing npm dependencies is not required simply to serve and play the bundled game. An HTTP server is needed because browsers restrict loading environment textures through `file://` URLs.

## Install and play offline

1. Open [Verdant](https://ilevytate.github.io/Verdant/) while connected. Use **Get app** for installation instructions or **Download game files (.zip)** for a copy of the current `main` branch. You can play offline in a supported browser without installing.
2. Open **Care & display → Files & tools**. Wait for **Ready to play offline** and the verified file count before disconnecting. If a file is missing, reconnect and choose **Retry offline setup**. The game checks the files again when connectivity returns.
3. Reopen the same link in the same browser on the same device. Your garden saves locally as you play, including when you switch apps. If the main save is missing or unreadable, use the recovery prompt to restore a verified backup.

Keep an **Export world** file before clearing site data, changing devices or switching browsers. Private sessions and some in-app browsers discard local storage when closed. If you see a save warning, retry saving or export your world before leaving.

The offline download is about 15 MiB. Updates and garden backups need additional storage. The service worker verifies the game's static files against the release hashes and leaves downloads and unrelated URLs alone. A waiting update keeps its own files until it activates. After changing game files, run `npm run release:cache` before committing. `npm run check` rejects stale fingerprints.

## Mobile controls

- Phones open in Observe. Open Build, choose Plants or Terrain, then tap the soil to place an element. Swipe the tray horizontally to see more choices.
- Drag to orbit and pinch to zoom. Observe collapses the tray. The handle reopens it.
- Use the sliders icon for **Care & display**: mist, vent, sunlight, weather, growth speed, lighting lock, glass visibility, and graphics quality.
- Inspect a plant or landscape element to harvest, move, remove, or open its **Close-up** view. Junipers also offer **Trim bonsai** and **Let regrow**. Reset the camera to return to the complete terrarium.
- A gold ring marks the selected plant when its seeds are ready. The tray's harvest button collects every ready plant.
- The sun/moon button cycles Daylight locked → Natural cycle → Moonlight locked. This changes the view rather than skipping time.
- Pause freezes the procedural simulation. Garden care needs follow real time while playing and rest while the game is closed. Growth speed and lighting remain independent of the 1×, 5×, and 20× simulation clock.

Desktop shortcuts: Space pauses, M mists, I inspects, R rotates, −/+ changes element size, H hides the UI, Escape selects Observe, and Ctrl/Command Z or Ctrl/Command Shift Z undo and redo.

## Garden memories and returning to play

Open **Tools → Memories** on a phone or **Settings → Files & tools → Open memories** on desktop. You can also reach the album from **My plants**. Automatic photos follow garden days and changes to the planting. Use **Save memory** for an extra photo. Once two are available, drag the timeline or play the time-lapse. The time-lapse uses the photos and leaves the live garden alone.

Each photo has a matching local restore point. **Restore a garden from a memory** keeps the current save for recovery first. Older backups get a top-down preview in **Backups & restore**. The album keeps the latest 12 memories per garden and 36 overall in IndexedDB. The oldest rotate out as new ones arrive. This feature works offline and sends no photos or saves anywhere. If the browser blocks photo storage, the regular save and backups still operate separately.

- **Planting** shows local soil moisture and light. With mature previews on, a ring marks the projected spread of the grown plant. Try another spot for free.
- **Wild growth** allows seedlings and occasional amber mushrooms near damp driftwood or golden flowers by sunlit clover and grass. Woodland groundcover changes colour in autumn. Evergreen junipers keep their foliage.
- **Visiting insects** can be turned off in Memories. Movement respects reduced motion, and performance and battery modes limit the number of simultaneous visitors.
- **Unwind** controls fade while you watch. Tap or move the pointer to reveal them again. Sound and slow orbit are optional.

On desktop, the top-bar **Settings** button opens Garden, Display, and Files sections. **Terrarium** opens shape, growing area, and base choices directly. Click a plant while in Observe to inspect it. Keys **1–9** choose plants; the left panel's arrow collapses the building tools. **Saved on this device** confirms a completed write; use **Save settings** to retry explicitly. Storage failures keep export/retry controls visible.

## The living landscape

Seeded woodland, rainforest, and desert terrain includes hills, valleys, creeks, islands, dunes, and oases. Weather follows the seed, time, and biome-specific seasons. A saved soil-moisture grid responds to rain, evaporation, slopes, shorelines, moss, and canopy shelter. Wet slopes gradually transport soil downhill. Healthy plants can self-seed in suitable, uncrowded soil.

Trees soften local light, organic matter feeds nearby growth, and varied flowering patches complete the meadow discovery. The **Living landscape** setting controls self-seeding and erosion. There are nine active plant species, eight journey chapters, five plant/terrain discoveries, and seven ranks. The seven archived animal types are retained only for save compatibility and future work. Free build removes planting costs while keeping the simulation and progression.

This is an illustrative game, not a biological or fluid-dynamics model.

## Saves and settings

App updates reuse `verdant-world-v1`; they do not regenerate the landscape or clear browser storage. Saving keeps the previous valid world, and accepting an update creates a separate checkpoint before activation. If loading fails, Verdant offers a raw download, backup restoration, retry, or import of a previously exported world. The unreadable original is preserved during an explicit recovery. Conflicting saves from another tab stop the stale write and ask you to export or reload. These protections do not replace exporting important worlds or prevent browser/OS storage eviction.

If the loading screen stalls, wait for its recovery buttons or open `recovery.html` under the same Verdant site and browser profile. Download the original world and the optional archive of local save slots, backups, and device settings before attempting an update. The archive is for safekeeping, not a directly importable world or a backup of the photo album. Close any other Verdant windows after exporting their unsaved changes, check for an update and explicitly apply it. Use `?graphics=basic` for a session with reduced mesh detail, no downloaded surfaces, no post-processing or environment map, and no dynamic shadow rendering. Basic mode still requires WebGL and does not change the saved graphics preference. Return to the normal URL to use it again. Do not clear site data, uninstall the app, or reset a garden to troubleshoot loading.


Worlds save automatically in the current browser. New world offers JSON export and validated import for moving between devices or hosting domains. Earlier saved layouts are preserved and gain the rapid-growth and daylight-lock defaults if those settings are missing.

After five minutes away, an unpaused garden grows a little on return, up to half a garden day. The elapsed time calculation ignores fast-forward. Both care modes rest while the game is hidden or closed. Rain can soak the soil during a break, while erosion waits until you resume playing. Plants can gain health while you are away and never lose it. Earlier saves default to Self-sustaining to avoid retroactive neglect. The scene limit is 220 visible elements, and natural spreading is capped at thirty offspring. Up to 220 archived animals can be retained separately without consuming planting or self-seeding capacity.

## Development and checks

```
npm ci
npm run release:cache
npm run check
npm test
npm run test:scene
npm run bench:scene
```

The scene test uses Babylon's official NullEngine and `@napi-rs/canvas` to validate all biome scenes, botanical geometry/UVs/materials, archived-animal invisibility and preservation, rendered-triangle terrain, frame-independent rain, mature previews, and full-object close-ups on four phone layouts without a GPU. The production HTML and `game.js`/`pwa.js` also receive DOM interaction checks using LinkeDOM with a substituted renderer: touch placement, trimming/Undo, settings, saving errors, backups, deferred updates, and save-before-update consent. These checks do not measure CSS layout, GPU output, heat, battery, or native install dialogs; physical-device acceptance remains necessary.

`node scripts/prepare-pages.mjs` prepares the static `_site/` directory. In an editing checkout that has `dist/`, the server and packaging helpers use that folder. In the standalone repository, they use the root game files.

## Credits

- Rendering engine: Babylon.js 9.40.0, Apache License 2.0. See `vendor/BABYLON-LICENSE.md`.
- Studio environment: Babylon.js Assets contributors, Creative Commons Attribution 4.0. The environment is unchanged apart from its filename. See `assets/ATTRIBUTION.md` and `assets/BABYLON-ASSETS-LICENSE.txt`.
- Plant meshes, archived animals, terrain, and audio are generated from this project's source code. Brand artwork was generated with OpenAI image generation. No external model downloads are needed to play. Scanned surface maps from Poly Haven are CC0 and bundled locally.
