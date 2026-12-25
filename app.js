'use strict';
/* Antariksh3D — custom canvas 3D renderer (no CDN, works offline once served).
   Visual sizes/distances are compressed for visibility, NOT to real scale. */
(function () {
  const O = window.AntarikshOrbit;
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  const STR = {
    hi: {
      tagline: 'इंटरैक्टिव 3D सौरमंडल — ग्रह पर क्लिक करो, जानकारी जानो',
      scale: '⚠️ आकार और दूरी असली अनुपात में नहीं हैं — देखने में आसानी के लिए छोटे-बड़े किए गए हैं।',
      pause: '⏸ रोकें', play: '▶ चलाएँ', speed: 'गति', orbits: 'कक्षा रेखाएँ', labels: 'नाम',
      pluto: 'प्लूटो (बौना ग्रह)', hint: 'खींचकर घुमाओ • स्क्रॉल से ज़ूम • ग्रह पर क्लिक करो',
      pick: 'कोई ग्रह चुनो',
      pickBody: 'किसी ग्रह पर क्लिक करने से उसकी जानकारी यहाँ आएगी — व्यास, सूर्य से दूरी, परिक्रमा समय, चंद्रमा और एक मज़ेदार तथ्य।',
      diameter: 'व्यास', distance: 'सूर्य से दूरी', period: 'परिक्रमा समय', moons: 'चंद्रमा',
      km: 'किमी', au: 'AU', days: 'पृथ्वी-दिन', years: 'पृथ्वी-वर्ष', toggle: 'English',
      loadError: 'डेटा लोड नहीं हुआ। कृपया local server से खोलें (npm run serve) या GitHub Pages पर देखें।'
    },
    en: {
      tagline: 'Interactive 3D solar system — click a planet to learn about it',
      scale: '⚠️ Sizes and distances are NOT to real proportion — compressed so everything stays visible.',
      pause: '⏸ Pause', play: '▶ Play', speed: 'Speed', orbits: 'Orbit lines', labels: 'Labels',
      pluto: 'Pluto (dwarf planet)', hint: 'Drag to rotate • Scroll to zoom • Click a planet',
      pick: 'Pick a planet',
      pickBody: 'Click any planet to see its diameter, distance from the Sun, orbital period, moons and one interesting fact.',
      diameter: 'Diameter', distance: 'Distance from Sun', period: 'Orbital period', moons: 'Moons',
      km: 'km', au: 'AU', days: 'Earth days', years: 'Earth years', toggle: 'हिंदी',
      loadError: 'Could not load data. Please open via a local server (npm run serve) or on GitHub Pages.'
    }
  };

  let lang = 'hi';
  let planets = [];
  let selected = null;
  let paused = false;
  let simDays = 0;
  let yaw = 0.4, pitch = 0.95, zoom = 1;
  const stars = Array.from({ length: 420 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.3, a: Math.random() * 0.7 + 0.3
  }));
  let screenPlanets = [];

  const $ = (id) => document.getElementById(id);

  function visiblePlanets() {
    return planets.filter((p) => $('plutoToggle').checked || p.id !== 'pluto');
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(320, rect.width) * dpr;
    canvas.height = Math.max(420, rect.height) * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
    const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
    const b = Math.min(255, Math.round((n & 255) * f));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawSphere(x, y, r, color) {
    const grad = ctx.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.1, x, y, r * 1.15);
    grad.addColorStop(0, shade(color, 1.55));
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, shade(color, 0.32));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawRings(x, y, r, front) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32);
    ctx.scale(1, Math.max(0.18, Math.abs(Math.cos(pitch)) * 0.55));
    ctx.beginPath();
    if (front) ctx.arc(0, 0, r * 1.9, 0.05 * Math.PI, 0.95 * Math.PI);
    else ctx.arc(0, 0, r * 1.9, 1.05 * Math.PI, 1.95 * Math.PI);
    ctx.strokeStyle = 'rgba(227,207,158,0.85)';
    ctx.lineWidth = r * 0.42;
    ctx.stroke();
    ctx.beginPath();
    if (front) ctx.arc(0, 0, r * 2.25, 0.05 * Math.PI, 0.95 * Math.PI);
    else ctx.arc(0, 0, r * 2.25, 1.05 * Math.PI, 1.95 * Math.PI);
    ctx.strokeStyle = 'rgba(200,180,140,0.45)';
    ctx.lineWidth = r * 0.22;
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (!frame.last) frame.last = now;
    const dt = Math.min(0.05, (now - frame.last) / 1000);
    frame.last = now;
    if (!paused) {
      const speedVal = Number($('speed').value);
      const daysPerSecond = 0.4 * Math.pow(1.085, speedVal); // ~0.4 to ~140 days/s
      simDays += daysPerSecond * dt;
    }

    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = s.a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const cx = w / 2, cy = h / 2;
    const cameraDistance = 900;
    const focal = 620 * zoom * Math.min(w, h) / 640;

    const items = visiblePlanets().map((p) => {
      const orbitR = O.visualOrbitRadius(p.distanceAu);
      const angle = O.angleAt(p.orbitalPeriodDays, simDays, p.order * 2.39996);
      const pos3 = O.orbitPosition(orbitR, angle);
      const rot = O.rotate(pos3, yaw, pitch);
      const proj = O.project(rot, cameraDistance, focal, cx, cy);
      return { p, orbitR, proj, radius: Math.max(2.5, O.visualPlanetRadius(p.diameterKm) * proj.scale * 0.55) };
    });

    if ($('orbitsToggle').checked) {
      ctx.strokeStyle = 'rgba(120,150,220,0.28)';
      ctx.lineWidth = 1;
      for (const it of items) {
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const rot = O.rotate(O.orbitPosition(it.orbitR, a), yaw, pitch);
          const pr = O.project(rot, cameraDistance, focal, cx, cy);
          if (i === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y);
        }
        ctx.stroke();
      }
    }

    // Sun with glow, at centre.
    const sunR = 26 * zoom * Math.min(w, h) / 640 + 8;
    const glow = ctx.createRadialGradient(cx, cy, sunR * 0.4, cx, cy, sunR * 3.2);
    glow.addColorStop(0, 'rgba(255,200,60,0.55)');
    glow.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, sunR * 3.2, 0, Math.PI * 2); ctx.fill();
    drawSphere(cx, cy, sunR, '#ffb52e');
    if ($('labelsToggle').checked) {
      ctx.fillStyle = '#ffd97a';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'hi' ? 'सूर्य' : 'Sun', cx, cy - sunR - 8);
    }

    // Planets far-to-near so nearer ones overlap correctly.
    const sorted = items.slice().sort((a, b) => b.proj.depth - a.proj.depth);
    screenPlanets = [];
    for (const it of sorted) {
      if (it.p.rings) drawRings(it.proj.x, it.proj.y, it.radius, false);
      drawSphere(it.proj.x, it.proj.y, it.radius, it.p.color);
      if (it.p.rings) drawRings(it.proj.x, it.proj.y, it.radius, true);
      if (selected && selected.id === it.p.id) {
        ctx.beginPath();
        ctx.arc(it.proj.x, it.proj.y, it.radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#f5c542';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if ($('labelsToggle').checked) {
        ctx.fillStyle = '#e8ecf6';
        ctx.font = '600 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lang === 'hi' ? it.p.nameHi : it.p.nameEn, it.proj.x, it.proj.y - it.radius - 7);
      }
      screenPlanets.push({ planet: it.p, x: it.proj.x, y: it.proj.y, r: it.radius });
    }
  }

  function fmt(n) { return n.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-US'); }

  function showInfo(p) {
    selected = p;
    const t = STR[lang];
    $('infoTitle').textContent = (lang === 'hi' ? p.nameHi : p.nameEn) + ' · ' + (lang === 'hi' ? p.nameEn : p.nameHi);
    $('infoBody').textContent = lang === 'hi' ? p.factHi : p.factEn;
    const period = p.orbitalPeriodDays >= 1000
      ? fmt(Math.round(p.orbitalPeriodDays / 365.25 * 10) / 10) + ' ' + t.years + ' (' + fmt(p.orbitalPeriodDays) + ' ' + t.days + ')'
      : fmt(p.orbitalPeriodDays) + ' ' + t.days;
    $('infoFacts').innerHTML =
      '<dt>' + t.diameter + '</dt><dd>' + fmt(p.diameterKm) + ' ' + t.km + '</dd>' +
      '<dt>' + t.distance + '</dt><dd>' + p.distanceAu + ' ' + t.au + '</dd>' +
      '<dt>' + t.period + '</dt><dd>' + period + '</dd>' +
      '<dt>' + t.moons + '</dt><dd>' + fmt(p.moons) + '</dd>';
    document.querySelectorAll('#planetList button').forEach((b) => {
      b.classList.toggle('active', b.dataset.id === p.id);
    });
  }

  function buildPlanetList() {
    const nav = $('planetList');
    nav.innerHTML = '';
    for (const p of visiblePlanets()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = p.id;
      b.textContent = lang === 'hi' ? p.nameHi : p.nameEn;
      if (selected && selected.id === p.id) b.classList.add('active');
      b.addEventListener('click', () => showInfo(p));
      nav.appendChild(b);
    }
  }

  function applyLang() {
    const t = STR[lang];
    document.documentElement.lang = lang;
    $('tagline').textContent = t.tagline;
    $('scaleNote').textContent = t.scale;
    $('pauseBtn').textContent = paused ? t.play : t.pause;
    $('speedLabel').textContent = t.speed;
    $('orbitsLabel').textContent = t.orbits;
    $('labelsLabel').textContent = t.labels;
    $('plutoLabel').textContent = t.pluto;
    $('hint').textContent = t.hint;
    $('langToggle').textContent = t.toggle;
    if (selected) showInfo(selected);
    else { $('infoTitle').textContent = t.pick; $('infoBody').textContent = t.pickBody; $('infoFacts').innerHTML = ''; }
    buildPlanetList();
  }

  $('langToggle').addEventListener('click', () => { lang = lang === 'hi' ? 'en' : 'hi'; applyLang(); });
  $('pauseBtn').addEventListener('click', () => { paused = !paused; $('pauseBtn').textContent = paused ? STR[lang].play : STR[lang].pause; });
  $('plutoToggle').addEventListener('change', buildPlanetList);

  // Drag to rotate; click (small movement) to pick a planet.
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    yaw += dx * 0.006;
    pitch = Math.max(0.08, Math.min(1.5, pitch + dy * 0.006));
    drag.x = e.clientX; drag.y = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (drag && drag.moved < 6) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let best = null, bestDist = Infinity;
      for (const sp of screenPlanets) {
        const d = Math.hypot(sp.x - mx, sp.y - my);
        if (d < sp.r + 10 && d < bestDist) { best = sp.planet; bestDist = d; }
      }
      if (best) showInfo(best);
    }
    drag = null;
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.45, Math.min(3.2, zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
  }, { passive: false });

  fetch('data/planets.json')
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((data) => {
      const errors = O.validateDataset(data);
      if (errors.length) console.warn('Antariksh3D data warnings:', errors);
      planets = data.planets.concat(data.dwarfPlanets || []);
      resize();
      applyLang();
      const earth = planets.find((p) => p.id === 'earth');
      if (earth) showInfo(earth);
      requestAnimationFrame(frame);
    })
    .catch((err) => {
      console.error(err);
      $('infoTitle').textContent = '⚠️';
      $('infoBody').textContent = STR[lang].loadError;
    });
})();
