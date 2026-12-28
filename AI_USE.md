# AI use

OpenAI Codex was used throughout this submission. It inspected the starter API, planned the interface, implemented the React client and CSS, wrote the SVG charts, and generated the district artwork and isometric map with procedural drawing scripts. It also wrote the README and this disclosure.

Codex used Chromium and Playwright to exercise the dashboard against the starter server, test responsive layouts, simulate a network interruption, and capture the screenshots. It adjusted the event log and alert layout after reviewing the screenshots and ran the production build.

The server is unchanged. The dashboard uses the simulation API for its readings, history, event log and action results. No AI service is needed at runtime.

Codex initially created a browser-only preview for GitHub Pages. It then deployed the original server on Render and replaced the preview with a live dashboard that uses the shared API. Both hosted and local builds now rely on the server for the simulation.
