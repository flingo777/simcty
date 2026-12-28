# The Living City

A midnight dashboard for the [Living City starter](https://github.com/CodeChefVIT/living-city-starter). Monitor four districts, respond to incidents, and see how citywide happiness changes. The original server runs the simulation. The React client reads its state and sends management actions.

![City overview with illustrated districts, happiness history and event log](docs/dashboard.png)

## Hosted demo

[Open The Living City on GitHub Pages](https://flingo.is-a.dev/living-city/)

The **Demo** label identifies the static preview. Each tab runs its own simulation and refreshing starts a new city. GitHub Pages serves the files from the `gh-pages` branch. To reproduce the static build, run `npm ci` and `npm run build:pages` in `client`. The build reads the simulation functions from the starter without changing the server folder.

Use the regular **Live** build below to evaluate API polling, shared state and connection recovery.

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

- **City overview** polls every two seconds. The three averages and happiness come directly from the server. The chart displays up to 30, 60 or 100 one-second history samples. Hover or touch the line to inspect a reading.
- **Districts** show traffic, power and pollution. Green means 0–39, yellow means 40–69 and red means 70–100. Districts without power have darkened artwork and a power warning.
- **Grid and map** share the same filters. Select a card or map label to open live details, actions and recent activity. Press Escape to return.
- **Actions** lock while a submission is pending. The dashboard displays the server response and highlights the district on success.
- **Alerts** show the elapsed time since each incident started. The bell opens the active list. The log displays the latest 50 entries newest first, with local timestamps and distinct icons for incidents, actions and resolutions. Select **View all** to filter by type.

| Action | Effect |
| --- | --- |
| Add bus | Reduces traffic by up to 20 points and clears a traffic jam. |
| Plant trees | Reduces pollution by up to 15 points. Requires power. |
| Power off / on | Cuts or restores power. Restoring power resolves an outage. Power usage then recovers gradually. |

## More screenshots

![Interactive isometric district map](docs/map.png)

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

React, Vite, CSS and inline SVG charts. Instrument Sans is bundled through Fontsource. Icons are from Lucide. The district scenes and isometric map are original procedural pixel art. See [AI_USE.md](AI_USE.md) for AI assistance.
