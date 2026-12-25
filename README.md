# Antariksh3D — अंतरिक्ष 3D

![Antariksh3D banner](assets/banner.svg)

**Free, open-source interactive 3D solar system explorer in Hindi + English.**
**मुफ़्त, ओपन-सोर्स इंटरैक्टिव 3D सौरमंडल — हिंदी और English में।**

Drag to rotate the solar system, scroll to zoom, and click any planet to see its
diameter, distance from the Sun, orbital period, moons, and one interesting fact —
in Hindi or English. Made for students, teachers, and curious minds.

## Features

- ☀️ Sun + all 8 planets orbiting in correct order, with Saturn's rings and a starfield
- 🖱️ Drag to rotate (true 3D projection), scroll to zoom, click a planet for its info panel
- ⏯️ Pause/play and orbit-speed control
- 🔭 Toggles: orbit lines, labels, and dwarf planet Pluto
- 🌐 Hindi / English interface toggle (बुध, शुक्र, पृथ्वी, मंगल, बृहस्पति, शनि, अरुण, वरुण)
- 📦 Zero dependencies and **no CDN** — the 3D rendering is custom canvas code in this repo,
  so it works offline once served and loads fast anywhere

> ⚠️ **Scale note:** planet sizes and distances are compressed for visibility and are
> **not to real proportion** (at true scale the inner planets would be invisible dots).
> The numbers in the info panel, however, are real.

## Data accuracy

Planet data lives in [`data/planets.json`](data/planets.json): mean diameter (km), mean
distance from the Sun (AU), orbital period (Earth days), and recognised moon counts,
based on NASA planetary fact sheets. Moon counts for Saturn (274) and Uranus (28) are
the counts recognised by the IAU in 2025 and may change as new moons are confirmed.
Corrections with a reliable source are welcome via issues/PRs.

## Run it

The app fetches `data/planets.json`, so serve it over HTTP (opening `index.html`
directly as a file will not load the data):

```bash
npm run serve        # python3 -m http.server 8000
# then open http://localhost:8000
```

Or deploy as-is on GitHub Pages — no build step.

## Tests

```bash
npm test             # node --test, 9 tests: orbit math, projection, data validation
```

## Project structure

```
index.html        app shell        app.js          canvas 3D renderer + UI
style.css         styles           src/orbit.js    orbit math + data validation (Node + browser)
data/planets.json planet facts     test/           unit tests
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Factual changes must cite a reliable source
(NASA, IAU, ISRO). Hindi translations and accessibility improvements are very welcome.

## License

MIT © Bhavishya Rajput — see [LICENSE](LICENSE).
