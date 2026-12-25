'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const O = require('../src/orbit.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'planets.json'), 'utf8'));

test('dataset validates cleanly with 8 planets + Pluto', () => {
  assert.deepStrictEqual(O.validateDataset(data), []);
  assert.strictEqual(data.planets.length, 8);
  assert.strictEqual(data.dwarfPlanets.length, 1);
  assert.strictEqual(data.dwarfPlanets[0].id, 'pluto');
});

test('planet order and Hindi names are correct', () => {
  assert.deepStrictEqual(data.planets.map(p => p.id),
    ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']);
  assert.deepStrictEqual(data.planets.map(p => p.nameHi),
    ['बुध','शुक्र','पृथ्वी','मंगल','बृहस्पति','शनि','अरुण','वरुण']);
});

test('well-known facts are accurate', () => {
  const byId = Object.fromEntries(data.planets.map(p => [p.id, p]));
  assert.strictEqual(byId.earth.distanceAu, 1.0);
  assert.strictEqual(byId.earth.moons, 1);
  assert.strictEqual(byId.mars.moons, 2);
  assert.strictEqual(byId.mercury.moons, 0);
  assert.strictEqual(byId.venus.moons, 0);
  assert.ok(byId.jupiter.diameterKm > byId.saturn.diameterKm);
  assert.ok(byId.saturn.rings === true);
});

test('angleAt completes one revolution per orbital period', () => {
  assert.ok(Math.abs(O.angleAt(365.25, 365.25, 0) - 2 * Math.PI) < 1e-9);
  assert.ok(Math.abs(O.angleAt(88, 44, 0) - Math.PI) < 1e-9);
});

test('orbitPosition stays on the circle', () => {
  for (const a of [0, 1, 2.5, 5]) {
    const p = O.orbitPosition(100, a);
    assert.ok(Math.abs(Math.hypot(p.x, p.z) - 100) < 1e-9);
    assert.strictEqual(p.y, 0);
  }
});

test('rotate with zero angles is identity; pitch tilts orbit plane', () => {
  assert.deepStrictEqual(O.rotate({x:1,y:2,z:3}, 0, 0), {x:1,y:2,z:3});
  const tilted = O.rotate({x:0,y:0,z:100}, 0, Math.PI/2);
  assert.ok(Math.abs(tilted.y + 100) < 1e-9);
});

test('project puts centre at screen centre and nearer points scale larger', () => {
  const c = O.project({x:0,y:0,z:0}, 900, 620, 400, 300);
  assert.strictEqual(c.x, 400); assert.strictEqual(c.y, 300);
  const near = O.project({x:10,y:0,z:200}, 900, 620, 400, 300);
  const far = O.project({x:10,y:0,z:-200}, 900, 620, 400, 300);
  assert.ok(near.scale > far.scale);
});

test('visual scales are monotonic but compressed', () => {
  assert.ok(O.visualOrbitRadius(30.07) > O.visualOrbitRadius(0.387));
  assert.ok(O.visualOrbitRadius(30.07) / O.visualOrbitRadius(0.387) < 5); // real ratio ~78
  assert.ok(O.visualPlanetRadius(139820) > O.visualPlanetRadius(4879));
  assert.ok(O.visualPlanetRadius(139820) / O.visualPlanetRadius(4879) < 6); // real ratio ~29
});

test('validatePlanet catches bad records', () => {
  assert.ok(O.validatePlanet({}).length > 0);
  assert.ok(O.validateDataset({planets:[data.planets[0], data.planets[0]]}).length > 0);
});
