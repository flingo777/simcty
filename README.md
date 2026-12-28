# The Living City

A midnight dashboard for the [Living City starter](https://github.com/CodeChefVIT/living-city-starter). Monitor four districts, respond to incidents, and see how citywide happiness changes. The original server runs the simulation. The React client reads its state and sends management actions.

![City overview with district controls, happiness history and event log](docs/dashboard.png)

## Live dashboard

[Open The Living City](https://flingo.is-a.dev/living-city/) · [Inspect live API data](https://living-city-api.onrender.com/api/city)

GitHub Pages serves the frontend. Render runs the original Node server on a free web service in Singapore. **All visitors share one city.** Actions affect everyone, and restarting the server resets the in-memory simulation. After 15 minutes without traffic the server can sleep. Allow about a minute for the first request to wake it.

To reproduce the Pages build, run `npm ci` and `npm run build:pages` in `client`. Vite reads the public API address from `client/.env.pages` and builds for the `/living-city/` path. The `gh-pages` branch serves the contents of `client/dist` with a `.nojekyll` file.

The API uses the `server` directory on `main`, with `node --check index.js` for the build, `node index.js` for startup and `/api/city` for health checks. Both deployments are manual.

## Run locally

Use Node.js 22.12 or newer and npm. Clone the repository and open two terminals in its root.

Start the simulation in the first terminal.

```sh
git clone https://github.com/flingo777/living-city.git
cd living-city
npm --prefix server start
```

In the second terminal, run these commands from the cloned repository.

```sh
cd client
npm ci
npm run dev
```

Open the local URL printed by Vite. The API defaults to `http://localhost:4000`. To point the browser at a different server, set `VITE_API_URL` in `client/.env` to its base URL without a trailing slash and restart Vite.

For a production build, run `npm run build` in `client`. Run `npm run preview` there to inspect the build while the API is running.

## Using the dashboard

The WebGL 2 background draws a rotating point-cloud globe, satellites and drifting stars using custom GLSL shaders. Move the pointer to shift the perspective. The pause button remembers your preference on this device. Motion starts paused when the system requests reduced motion. Without WebGL 2, the dashboard keeps its solid midnight background.

- **City overview** polls every two seconds. The three averages and happiness come directly from the server. Select any summary number to see its history, latest reading and range. The chart displays up to 30, 60 or 100 one-second history samples. Hover or touch the line to inspect a reading.
- **Districts** show traffic, power and pollution. Green means 0–39, yellow means 40–69 and red means 70–100. Districts without power have darkened artwork and a power warning.
- **Grid and map** share the same filters. Select a card or map label to open live details, actions and recent activity. Press Escape to return.
- **District landmarks** are drawn with Canvas 2D and dim when power goes out. The animated paths illustrate connections, not measured traffic. The globe’s pause button also stops the orbiting lights, map signals and chart pulses.
- **Actions** lock while a submission is pending. The dashboard displays the server response and highlights the district on success.
- **Alerts** show the elapsed time since each incident started. The bell opens the active list. The log displays the latest 50 entries newest first, with local timestamps and distinct icons for incidents, actions and resolutions. Select **View all** to filter by type.

| Action | Effect |
| --- | --- |
| Add bus | Reduces traffic by up to 20 points and clears a traffic jam. |
| Plant trees | Reduces pollution by up to 15 points. Requires power. |
| Power off / on | Cuts or restores power. Restoring power resolves an outage. Power usage then recovers gradually. |

## More screenshots

![Interactive street map with live district readings](docs/map.png)

![Active incident and elapsed time](docs/alerts.png)

<details>
<summary>Mobile layout</summary>

<img src="docs/mobile.png" width="390" alt="Single-column mobile dashboard">

</details>

## Check failure handling

1. Turn off power in a district and try **Plant trees**. The server error appears. Restore power and retry.
2. Stop the API while the dashboard is open. The connection banner appears and the last readings remain visible. Restart the API to reconnect automatically. Restarting resets the in-memory simulation.
3. For intermittent failures, start the server with `npm --prefix server run start:chaos` from the project root. Failed reads retry on the polling cycle. The client does not automatically repeat management actions.

## Implementation

React, Vite, CSS and inline SVG charts. The interface uses Instrument Sans and Lucide icons. Numeric readings use a locally installed Nothing NDot font when available, with a bold rounded [Doto](https://github.com/oliverlalan/Doto) fallback bundled through Fontsource. The SVG street plan is schematic. District data comes from the API. Motion respects the system’s reduced motion preference. See [AI_USE.md](AI_USE.md) for AI assistance.
