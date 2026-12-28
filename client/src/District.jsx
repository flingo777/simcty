import React from "react";
import {
  ArrowUpRight,
  BusFront,
  Trees,
  Power,
  TriangleAlert,
  ZapOff,
  LoaderCircle,
  CarFront,
  Wind,
  Zap,
  Smile,
  House,
  Building2,
  Factory,
  TreePine,
} from "lucide-react";

const districtIcons = {
  residential: House,
  commercial: Building2,
  industrial: Factory,
  green: TreePine,
};

export const metrics = [
  { key: "happiness", label: "Happiness", Icon: Smile },
  {
    key: "avgTraffic",
    label: "Avg. traffic",
    field: "traffic",
    Icon: CarFront,
  },
  { key: "avgPower", label: "Avg. power", field: "power", Icon: Zap },
  {
    key: "avgPollution",
    label: "Avg. pollution",
    field: "pollution",
    Icon: Wind,
  },
];
export const level = (n) => (n < 40 ? "low" : n < 70 ? "medium" : "high");
export const jam = (d) => d.activeEvent?.type === "TRAFFIC_JAM";
export const eventName = (d) => (jam(d) ? "Traffic jam" : "Power outage");
export function elapsed(d, now) {
  const sec = Math.max(0, Math.floor((now - d.activeEvent.startedAt) / 1000));
  if (sec >= 3600)
    return Math.floor(sec / 3600) + "h " + Math.floor((sec % 3600) / 60) + "m";
  return (sec >= 60 ? Math.floor(sec / 60) + "m " : "") + (sec % 60) + "s";
}

function Warning({ d, now }) {
  if (d.activeEvent)
    return (
      <span className="warning">
        <TriangleAlert size={14} />
        {eventName(d)}
        <span>·</span>
        <time>{elapsed(d, now)}</time>
      </span>
    );
  return (
    !d.powerOn && (
      <span className="warning">
        <ZapOff size={14} />
        Power off
      </span>
    )
  );
}

export function District({ d, now, open, controls, detail = false }) {
  const { act, busy, notice } = controls;
  const DistrictIcon = districtIcons[d.id];
  const Scene = detail ? "div" : "button";
  return (
    <article
      className={[
        "district",
        d.id,
        !d.powerOn ? "off" : "",
        notice?.id === d.id ? "flash" : "",
        d.activeEvent ? "incident" : "",
      ].join(" ")}
      onClick={open}
    >
      <Scene
        className="scene"
        aria-label={detail ? undefined : "Inspect " + d.name}
        aria-describedby={detail ? undefined : d.id + "-status"}
      >
        <strong>
          <DistrictIcon size={22} />
          {d.name}
        </strong>
        {!detail && <ArrowUpRight className="expand" size={18} />}
        <span className="condition" id={detail ? undefined : d.id + "-status"}>
          <Warning d={d} now={now} />
          {jam(d) && !d.powerOn && <ZapOff aria-label="Power off" size={15} />}
        </span>
      </Scene>
      <div className="readings">
        {metrics.slice(1).map(({ field, Icon }) => (
          <div key={field} className={"reading " + level(d[field])}>
            <Icon size={16} />
            <span>{field}</span>
            <div className="track">
              <div style={{ width: d[field] + "%" }} />
            </div>
            <b title={level(d[field])}>
              {d[field]}
              <em>%</em>
            </b>
          </div>
        ))}
      </div>
      <div className="actions" onClick={(e) => e.stopPropagation()}>
        {[
          [BusFront, "Add bus", "add_bus"],
          [Trees, "Plant trees", "plant_trees"],
          [Power, d.powerOn ? "Power off" : "Power on", "toggle_power"],
        ].map(([Icon, label, action]) => {
          const working = busy?.id === d.id && busy.action === action;
          return (
            <button
              aria-label={label}
              disabled={!!busy}
              aria-busy={working}
              key={action}
              onClick={() => act(d.id, action)}
              title={label + " · " + d.name}
            >
              {working ? (
                <LoaderCircle size={16} className="spin" />
              ) : (
                <Icon size={16} />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

export function CityMap({ districts, visible, now, show, notice }) {
  return (
    <div className="map panel">
      <StreetPlan />
      {districts.map((d) => (
        <div
          key={d.id}
          className={[
            "zone",
            d.id,
            !d.powerOn ? "off" : "",
            !visible.includes(d) ? "hidden" : "",
          ].join(" ")}
        >
          {visible.includes(d) && (
            <button
              className={notice?.id === d.id ? "flash" : ""}
              onClick={() => show(d.id)}
            >
              <strong>
                {d.name}
                <ArrowUpRight size={15} />
              </strong>
              <span className="mapvalues">
                {metrics.slice(1).map(({ field, Icon }) => (
                  <span title={field} key={field} className={level(d[field])}>
                    <Icon size={14} aria-label={field} />
                    {d[field]}
                  </span>
                ))}
              </span>
              <Warning d={d} now={now} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

// A schematic of the four districts. Only the status and readings come from the API.
function StreetPlan() {
  return (
    <svg
      className="streets"
      viewBox="0 0 1000 420"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="blocks"
          width="76"
          height="54"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-23)"
        >
          <path
            d="M0 0H76V54H0Z M38 0V54 M0 18H76 M0 36H76"
            stroke="#788598"
            strokeWidth="1.5"
            fill="none"
          />
        </pattern>
        <pattern
          id="avenues"
          width="90"
          height="76"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(14)"
        >
          <path
            d="M0 0H90V76H0Z M30 0V76 M60 0V76 M0 38H90"
            stroke="#788598"
            strokeWidth="2"
            fill="none"
          />
        </pattern>
        <path
          id="water"
          d="M350 -20 Q360 56 440 80 T510 210 Q468 300 582 331 T646 450"
        />
        <path
          id="road"
          d="M-15 139 Q160 132 244 185 T474 202 Q574 180 705 217 T1020 144 M116 -20 L187 136 Q219 199 279 239 L498 436 M716 -8 L668 170 Q656 209 696 238 L953 440 M-12 390 L269 278 Q344 244 437 284 L571 330 M554 14 Q692 115 787 99 L1010 30 M2 60 L219 0"
        />
      </defs>
      <g opacity=".32">
        <rect width="1000" height="420" fill="url(#blocks)" />
        <path d="M350 0H1000V420H640L510 204Z" fill="#11151a" />
        <path d="M350 0H1000V420H640L510 204Z" fill="url(#avenues)" />
        <path
          d="M704 420 Q709 365 778 343 T912 248 L1000 214V420Z"
          fill="#345e50"
        />
        <use href="#water" stroke="#486383" strokeWidth="44" fill="none" />
        <use href="#water" stroke="#142c4f" strokeWidth="38" fill="none" />
        <use href="#road" stroke="#030609" strokeWidth="10" fill="none" />
        <use href="#road" stroke="#c0c9d5" strokeWidth="3" fill="none" />
      </g>
    </svg>
  );
}
