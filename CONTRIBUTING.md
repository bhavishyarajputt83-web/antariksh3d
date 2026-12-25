# Contributing to Antariksh3D

Thanks for helping! / धन्यवाद!

- **Factual changes** (planet data, moon counts, facts) must cite a reliable source
  such as NASA, the IAU, or ISRO in the PR description.
- Keep the zero-dependency rule: no CDN scripts, no build step. The app must keep
  working offline once served.
- Visual scale is intentionally compressed; do not "fix" it to true scale without
  discussing first — the info-panel numbers are the real ones.
- Hindi text should use standard terms (e.g. बुध, शुक्र, पृथ्वी). Both Hindi and
  English strings must be updated together.
- Run `npm test` before opening a PR; add tests for new orbit-math behaviour.
- Be kind — see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
