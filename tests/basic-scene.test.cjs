// Real bundled Babylon NullEngine, not a GPU rendering or browser test.
const assert=require('node:assert/strict');
process.env.VERDANT_BASIC='1';
const {C,createWorld}=require('./headless.cjs');
const state=C.generate('basic-mode-preservation','woodland','sandbox');
state.graphics='cinematic';const original=JSON.stringify(state),world=createWorld(state);
assert.equal(world.graphicsMode,'performance');assert.equal(world.diagnostics().effectiveQuality,'performance');
assert.equal(world.diagnostics().quality,'cinematic');assert.equal(world.scene.shadowsEnabled,false);
assert.equal(world.scene.environmentTexture,null);assert(!world.pipeline);assert(!world.groundDetails);
assert(!world.terrain.material.albedoTexture);assert(!world.terrain.material.bumpTexture);
const foliage=window.VerdantGraphics.botanicalMaterial(world.scene,'tree').subMaterials[0];assert(!foliage.albedoTexture);assert(!foliage.bumpTexture);
assert(world.visuals.size>0);assert([...world.visuals.values()].every(v=>v.detail==='performance'));
world.setGraphics('cinematic');assert.equal(world.graphicsMode,'performance');world.animate();
assert.equal(JSON.stringify(state),original,'basic recovery must preserve the saved garden and quality preference');
world.dispose();
console.log('Passed: bundled Babylon basic scene, saved Cinematic override, lightweight geometry and surfaces, no post-processing or shadows, no saved-world mutation.');
