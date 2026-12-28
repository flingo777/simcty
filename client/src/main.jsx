import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Smile,
  CarFront,
  Zap,
  Wind,
  Power,
  Trees,
  BusFront,
  ChevronDown,
  Clock3,
  Bell,
  RefreshCw,
  TriangleAlert,
  CircleCheck,
  Activity,
  X,
  ArrowUpRight,
  Map,
  LayoutGrid,
  WifiOff,
  SlidersHorizontal,
  History,
  Maximize2,
  MousePointerClick,
} from "lucide-react";
import "@fontsource-variable/instrument-sans";
import "./style.css";
import { useCity, hosted } from "./useCity";

const metrics = [
  ["happiness", "Happiness", Smile, "#a58aff"],
  ["avgTraffic", "Avg. traffic", CarFront, "#5daaff", "traffic"],
  ["avgPower", "Avg. power", Zap, "#ffbe5c", "power"],
  ["avgPollution", "Avg. pollution", Wind, "#46d9bb", "pollution"],
];
const time = (t) => new Date(t).toTimeString().slice(0, 8);
const level = (n) => (n < 40 ? "low" : n < 70 ? "medium" : "high");
const jam = (d) => d.activeEvent?.type === "TRAFFIC_JAM";
const eventName = (d) => (jam(d) ? "Traffic jam" : "Power outage");
function elapsed(d, now) {
  const sec = Math.max(0, Math.floor((now - d.activeEvent.startedAt) / 1000));
  return (sec >= 60 ? Math.floor(sec / 60) + "m " : "") + (sec % 60) + "s";
}
function Select({ label, values, value, onChange, icon: Icon }) {
  return (
    <label className="select">
      {Icon && <Icon size={15} />}
      {values[value]}
      <ChevronDown size={14} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {Object.entries(values).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
function Line({ history, field, mini = false }) {
  const [hover, setHover] = useState(null);
  const values = history.map((h) => h[field]);
  if (!values.length) return null;
  const min = Math.min(...values),
    max = Math.max(...values);
  const step = Math.max(5, Math.ceil((max - min + 2) / 20) * 5);
  const lo = mini
    ? min - 1
    : Math.max(
        0,
        Math.min(
          100 - step * 4,
          Math.round((min + max) / 2 / 5) * 5 - 2 * step,
        ),
      );
  const hi = mini ? max + 1 : lo + 4 * step;
  const points = values.map((n, i) => [
    values.length === 1 ? 100 : (100 * i) / (values.length - 1),
    (100 * (hi - n)) / (hi - lo),
  ]);
  const id = field + (mini ? "Mini" : "Full");
  const index =
    hover === null
      ? values.length - 1
      : Math.round(hover * (values.length - 1));
  const [x, y] = points[index];
  return (
    <div
      className={mini ? "mini" : "graph"}
      aria-hidden={mini}
      role={mini ? undefined : "img"}
      aria-label={
        mini
          ? undefined
          : `Happiness ranged from ${min} to ${max} over ${values.length} readings`
      }
    >
      {!mini &&
        [0, 1, 2, 3, 4].map((i) => (
          <div className="axis" key={i} style={{ top: i * 25 + "%" }}>
            <span>{hi - step * i}</span>
          </div>
        ))}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        onPointerMove={(e) => {
          if (!mini) {
            const r = e.currentTarget.getBoundingClientRect();
            setHover(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)));
          }
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".32" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          points={"0,100 " + points.join(" ") + " 100,100"}
          fill={"url(#" + id + ")"}
        />
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {(!mini || values.length === 1) && (
        <i style={{ left: x + "%", top: y + "%" }} />
      )}
      {!mini && (
        <>
          {hover !== null && (
            <div
              className="tip"
              style={{ left: Math.min(80, Math.max(20, x)) + "%" }}
            >
              {time(history[index].timestamp)} · {values[index]}
            </div>
          )}
          <div className="times">
            {[
              ...new Set([0, Math.floor(values.length / 2), values.length - 1]),
            ].map((i) => (
              <span key={i}>{time(history[i].timestamp)}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
function District({ d, open, now, controls, detail = false }) {
  const { act, busy, notice } = controls;
  return (
    <article
      className={
        "panel district " +
        (!d.powerOn ? "off " : "") +
        (notice?.id === d.id ? "flash " : "") +
        (d.activeEvent ? "incident" : "")
      }
      onClick={detail ? undefined : open}
    >
      <button
        className="scene"
        disabled={detail}
        aria-label={"Inspect " + d.name}
      >
        <img src={import.meta.env.BASE_URL + d.id + ".png"} alt="" />
        <strong>{d.name}</strong>
        {!detail && <Maximize2 size={15} />}
      </button>
      <div className="inner">
        {(d.activeEvent || !d.powerOn) && (
          <div className="warning">
            <TriangleAlert size={15} />
            {d.activeEvent
              ? eventName(d) + " · " + elapsed(d, now)
              : "Power off"}
            {!d.powerOn && jam(d) && " · Power off"}
          </div>
        )}
        {metrics.slice(1).map(([key, label, Icon, , field]) => (
          <div key={key} className={"reading " + level(d[field])}>
            <Icon size={16} />
            <span>{label.slice(5)}</span>
            <div className="track">
              <div style={{ width: d[field] + "%" }} />
            </div>
            <b title={level(d[field])}>{d[field]}%</b>
          </div>
        ))}
        <div className="actions" onClick={(e) => e.stopPropagation()}>
          {[
            [BusFront, "Add bus", "add_bus"],
            [Trees, "Plant trees", "plant_trees"],
            [Power, d.powerOn ? "Power off" : "Power on", "toggle_power"],
          ].map(([Icon, label, action]) => (
            <button
              disabled={busy}
              key={action}
              onClick={() => act(d.id, action)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
function Log({ events }) {
  return (
    <div className="entries">
      {events.length ? (
        events.map((e) => {
          const Icon =
            {
              ACTION: MousePointerClick,
              RESOLVED: CircleCheck,
              EVENT: TriangleAlert,
            }[e.type] || Activity;
          return (
            <div key={e.id} className={"entry " + e.type}>
              <span title={e.type}>
                <Icon size={16} />
              </span>
              <div>
                {e.message}
                <small>{time(e.timestamp)}</small>
              </div>
            </div>
          );
        })
      ) : (
        <div className="empty">
          <History />
          No events yet
        </div>
      )}
    </div>
  );
}
function Modal({ close, title, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function App() {
  const model = useCity();
  const { city, offline, history, events, notice } = model;
  const [map, setMap] = useState(false);
  const [now, tick] = useState(Date.now),
    [filter, change] = useState("all"),
    [period, range] = useState("60"),
    [modal, show] = useState(""),
    [type, choose] = useState("all");
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const districts = city?.districts || [],
    alerts = districts.filter((d) => d.activeEvent),
    selected = districts.find((d) => d.id === modal);
  const visible =
    filter === "events"
      ? alerts
      : filter === "off"
        ? districts.filter((d) => !d.powerOn)
        : districts;
  const filtered = events.filter((e) => type === "all" || e.type === type);
  const toast = notice && (
    <div role="status" className={"toast " + (notice.error ? "error" : "")}>
      {notice.error ? <TriangleAlert /> : <CircleCheck />}
      {notice.message}
    </div>
  );
  const banner = offline && (
    <div className="banner" role="alert">
      <WifiOff size={18} />
      Connection lost · Retrying automatically <span>{offline}</span>
    </div>
  );
  return (
    <>
      <header>
        <div className="wrap">
          <img width="34" src={import.meta.env.BASE_URL + "city.svg"} alt="" />
          <h1>The Living City</h1>
          <span className={"live " + (offline ? "bad" : "")}>
            <i />
            {offline ? "Offline" : city ? "Live" : "Connecting"}
          </span>
          <span className="clock">
            <Clock3 size={16} />
            {time(now)}
          </span>
          <button
            className="icon"
            aria-label="Active alerts"
            onClick={() => show("alerts")}
          >
            <Bell size={19} />
            {!!alerts.length && <i />}
          </button>
        </div>
      </header>
      <main className="wrap">
        {banner}
        {!city ? (
          <div className="empty" role="status">
            <RefreshCw className="spin" />
            Loading city…
            {hosted && (
              <small>
                The server can take about a minute to wake up after inactivity.
              </small>
            )}
          </div>
        ) : (
          <>
            <div className="row overview">
              <h2>City overview</h2>
              <small>
                <RefreshCw size={14} />
                Updates every 2s
              </small>
            </div>
            <div className="stats">
              {metrics.map(([field, label, Icon, color]) => (
                <section
                  className="panel stat"
                  key={field}
                  style={{ "--accent": color }}
                >
                  <div>
                    <Icon size={19} />
                    {label}
                  </div>
                  <strong>
                    {city.summary[field]}
                    {field === "happiness" ? <small> / 100</small> : "%"}
                  </strong>
                  <Line history={history.slice(-40)} field={field} mini />
                </section>
              ))}
            </div>
            <div role="alert">
              {alerts.map((d) => (
                <button className="alert" key={d.id} onClick={() => show(d.id)}>
                  <TriangleAlert size={17} />
                  {eventName(d)} in {d.name} · {elapsed(d, now)}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
            <div className="workspace">
              <section>
                <div className="row heading">
                  <h2>Districts</h2>
                  <div className="views">
                    {[LayoutGrid, Map].map((Icon, i) => (
                      <button
                        key={i}
                        aria-label={i ? "Map view" : "Grid view"}
                        aria-pressed={map === Boolean(i)}
                        onClick={() => setMap(Boolean(i))}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>
                  <Select
                    label="Filter districts"
                    icon={SlidersHorizontal}
                    values={{
                      all: "All districts",
                      events: "Active events",
                      off: "Power off",
                    }}
                    value={filter}
                    onChange={change}
                  />
                </div>
                {map && visible.length > 0 ? (
                  <div className="map panel">
                    {districts.map((d) => (
                      <React.Fragment key={d.id}>
                        {(!d.powerOn || !visible.includes(d)) && (
                          <div className={"shade " + d.id} />
                        )}
                        {visible.includes(d) && (
                          <button className={d.id} onClick={() => show(d.id)}>
                            {d.name}
                            {d.activeEvent && (
                              <span className="mapalert">
                                {eventName(d)} · {elapsed(d, now)}
                              </span>
                            )}
                            {!d.powerOn && !d.activeEvent && (
                              <span className="mapalert">Power off</span>
                            )}
                            <span className="mapvalues">
                              {metrics
                                .slice(1)
                                .map(([key, label, Icon, , field]) => (
                                  <span
                                    title={field}
                                    key={key}
                                    className={level(d[field])}
                                  >
                                    <Icon size={13} />
                                    {d[field]}
                                  </span>
                                ))}
                            </span>
                          </button>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <div className="grid">
                    {visible.map((d) => (
                      <District
                        key={d.id}
                        d={d}
                        controls={model}
                        now={now}
                        open={() => show(d.id)}
                      />
                    ))}
                  </div>
                )}
                {!visible.length && (
                  <div className="empty">
                    No matching districts
                    <button onClick={() => change("all")}>
                      Show all districts
                    </button>
                  </div>
                )}
              </section>
              <aside>
                <section className="panel trend">
                  <div className="row">
                    <h3>
                      <Activity />
                      Happiness trend
                    </h3>
                    <Select
                      label="History range"
                      values={{ 30: "30 sec", 60: "1 min", 100: "100 sec" }}
                      value={period}
                      onChange={range}
                    />
                  </div>
                  <Line
                    field="happiness"
                    history={history.slice(-Number(period))}
                  />
                </section>
                <section className="panel log">
                  <div className="row">
                    <h3>
                      <History />
                      Event log
                    </h3>
                    <button className="link" onClick={() => show("log")}>
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <Log events={events} />
                </section>
              </aside>
            </div>
          </>
        )}
      </main>
      {modal ? (
        <Modal
          title={
            selected
              ? "District details"
              : modal === "alerts"
                ? "Active alerts"
                : "Event log"
          }
          close={() => show("")}
        >
          {banner}
          {selected ? (
            <>
              <District d={selected} controls={model} now={now} detail />
              {selected.activeEvent && (
                <p>
                  {jam(selected)
                    ? "Add a bus to clear the traffic jam."
                    : "Turn power on to resolve the outage."}
                </p>
              )}
              <h3>Recent activity</h3>
              <Log
                events={events.filter((e) => e.message.includes(selected.name))}
              />
            </>
          ) : modal === "alerts" ? (
            alerts.length ? (
              alerts.map((d) => (
                <button key={d.id} className="alert" onClick={() => show(d.id)}>
                  {eventName(d)} in {d.name} · {elapsed(d, now)}
                  <ArrowUpRight />
                </button>
              ))
            ) : (
              <div className="empty">No active alerts</div>
            )
          ) : (
            <>
              <Select
                label="Event type"
                value={type}
                onChange={choose}
                values={{
                  all: "All types",
                  EVENT: "Events",
                  ACTION: "Actions",
                  RESOLVED: "Resolved",
                }}
              />
              <Log events={filtered} />
            </>
          )}
          {toast}
        </Modal>
      ) : (
        toast
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
