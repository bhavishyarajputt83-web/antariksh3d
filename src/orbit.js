'use strict';
/**
 * Antariksh3D orbit math + data validation.
 * Works in Node (require) and in the browser (window.AntarikshOrbit).
 * NOTE: visual scale is compressed for visibility — not to real proportion.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AntarikshOrbit = api;
})(typeof self !== 'undefined' ? self : this, function () {
  /** Mean angular speed in radians per simulated Earth day. */
  function angularSpeed(orbitalPeriodDays) {
    if (!(orbitalPeriodDays > 0)) throw new Error('orbitalPeriodDays must be positive');
    return (2 * Math.PI) / orbitalPeriodDays;
  }

  /** Angle (radians) of a planet after `days` simulated days, from startAngle. */
  function angleAt(orbitalPeriodDays, days, startAngle) {
    return (startAngle || 0) + angularSpeed(orbitalPeriodDays) * days;
  }

  /**
   * 3D position on a circular orbit of radius `orbitRadius` (scene units)
   * in the XZ plane. Returns {x, y, z}.
   */
  function orbitPosition(orbitRadius, angle) {
    return { x: Math.cos(angle) * orbitRadius, y: 0, z: Math.sin(angle) * orbitRadius };
  }

  /**
   * Rotate a 3D point by yaw (around Y) then pitch (around X), in radians.
   * Used for drag-to-rotate camera.
   */
  function rotate(point, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const x1 = point.x * cy + point.z * sy;
    const z1 = -point.x * sy + point.z * cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y2 = point.y * cp - z1 * sp;
    const z2 = point.y * sp + z1 * cp;
    return { x: x1, y: y2, z: z2 };
  }

  /**
   * Perspective-project a rotated 3D point to 2D screen coordinates.
   * cameraDistance and focal in scene units; returns {x, y, scale, depth}.
   */
  function project(point, cameraDistance, focal, centerX, centerY) {
    const depth = cameraDistance - point.z;
    const scale = focal / Math.max(depth, 1);
    return { x: centerX + point.x * scale, y: centerY - point.y * scale, scale, depth };
  }

  /**
   * Compressed visual orbit radius from real distance in AU, so inner and
   * outer planets are both visible. Monotonic increasing; NOT to scale.
   */
  function visualOrbitRadius(distanceAu) {
    if (!(distanceAu > 0)) throw new Error('distanceAu must be positive');
    return 60 + 95 * Math.log10(1 + distanceAu * 2.2);
  }

  /**
   * Compressed visual planet radius (scene units) from real diameter in km.
   * Monotonic increasing; NOT to scale.
   */
  function visualPlanetRadius(diameterKm) {
    if (!(diameterKm > 0)) throw new Error('diameterKm must be positive');
    return 2.2 + 3.4 * Math.log10(diameterKm / 1000);
  }

  /** Validate one planet record; returns array of error strings (empty = ok). */
  function validatePlanet(p) {
    const errors = [];
    if (!p || typeof p !== 'object') return ['planet must be an object'];
    for (const field of ['id', 'nameEn', 'nameHi', 'factEn', 'factHi', 'color']) {
      if (!p[field] || typeof p[field] !== 'string') errors.push(field + ' must be a non-empty string');
    }
    if (!(p.diameterKm > 0)) errors.push('diameterKm must be positive');
    if (!(p.distanceAu > 0)) errors.push('distanceAu must be positive');
    if (!(p.orbitalPeriodDays > 0)) errors.push('orbitalPeriodDays must be positive');
    if (!Number.isInteger(p.moons) || p.moons < 0) errors.push('moons must be a non-negative integer');
    if (!Number.isInteger(p.order) || p.order < 1) errors.push('order must be a positive integer');
    return errors;
  }

  /** Validate the whole dataset: unique ids/orders, planets sorted by order, distances increasing. */
  function validateDataset(data) {
    const errors = [];
    if (!data || !Array.isArray(data.planets)) return ['data.planets must be an array'];
    const all = data.planets.concat(data.dwarfPlanets || []);
    const ids = new Set(), orders = new Set();
    for (const p of all) {
      errors.push.apply(errors, validatePlanet(p).map((e) => (p && p.id ? p.id : '?') + ': ' + e));
      if (ids.has(p.id)) errors.push('duplicate id: ' + p.id);
      ids.add(p.id);
      if (orders.has(p.order)) errors.push('duplicate order: ' + p.order);
      orders.add(p.order);
    }
    const sorted = data.planets.slice().sort((a, b) => a.order - b.order);
    for (let i = 1; i < sorted.length; i++) {
      if (!(sorted[i].distanceAu > sorted[i - 1].distanceAu)) {
        errors.push('distanceAu must increase with order: ' + sorted[i].id);
      }
      if (!(sorted[i].orbitalPeriodDays > sorted[i - 1].orbitalPeriodDays)) {
        errors.push('orbitalPeriodDays must increase with order: ' + sorted[i].id);
      }
    }
    return errors;
  }

  return { angularSpeed, angleAt, orbitPosition, rotate, project, visualOrbitRadius, visualPlanetRadius, validatePlanet, validateDataset };
});
