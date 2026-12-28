import { readFileSync } from "node:fs";
import { build } from "vite";

// Reuse the starter simulation without bundling Node's HTTP transport.
const source = readFileSync(
  new URL("../server/index.js", import.meta.url),
  "utf8",
);
const start = source.indexOf("const rand =");
const end = source.indexOf("// ---------- HTTP");
if (start < 0 || end <= start)
  throw new Error("Check the starter simulation boundaries");

await build({
  base: "/living-city/",
  define: { "import.meta.env.VITE_PAGES_DEMO": "true" },
  plugins: [
    {
      name: "pages-simulation",
      resolveId(id) {
        if (id === "virtual:simulation") return "\0" + id;
      },
      load(id) {
        if (id === "\0virtual:simulation")
          return (
            source.slice(start, end) +
            `
        reset();
        setInterval(tick, 1000);
        export { city, getEvents, runAction, history };
      `
          );
      },
    },
  ],
});
