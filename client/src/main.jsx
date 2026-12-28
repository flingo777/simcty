import React, { useEffect, useLayoutEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu,
  Bell,
  Activity,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  History,
  LayoutGrid,
  Map,
  RefreshCw,
  SlidersHorizontal,
  TriangleAlert,
  WifiOff,
  X,
  ChevronRight,
  BusFront,
  Trees,
  Power,
} from "lucide-react";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/doto/full.css";
import "./style.css";
import { useCity, hosted } from "./useCity";
import {
  CityMap,
  District,
  metrics,
  jam,
  eventName,
  elapsed,
} from "./District";
import { Line } from "./Chart";
import Space from "./Space";
const time = (t) => new Date(t).toTimeString().slice(0, 8);
const date = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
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
function Header({ now, offline, city, modal, show, alerts, openAnalytics }) {
  const menu = useRef();
  const toggle = useRef();
  const links = (
    <>
      <a href="#overview" aria-current={!modal ? "page" : undefined}>
        Overview
      </a>
      <button
        onClick={openAnalytics}
        aria-current={modal === "analytics" ? "page" : undefined}
      >
        Analytics
      </button>
      <button
        onClick={() => show("log")}
        aria-current={modal === "log" ? "page" : undefined}
      >
        Event log
      </button>
    </>
  );
  return (
    <header>
      <div className="wrap">
        <a href="#overview" className="brand">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            {[3, 5, 4, 7, 5, 6, 3].map((rows, column) => (
              <g
                key={column}
                style={{ animationDelay: `${column * 0.21 - 2}s` }}
              >
                {Array.from({ length: rows }, (_, row) => (
                  <circle
                    key={row}
                    cx={2 + column * 6}
                    cy={32 - row * 5}
                    r="2"
                    fill="currentColor"
                  />
                ))}
              </g>
            ))}
          </svg>
          simcty
        </a>
        <nav aria-label="Dashboard">{links}</nav>
        <div className="utilities">
          <span
            title={city && !offline ? "Updates every 2 seconds" : undefined}
            className={"live " + (offline ? "bad" : city ? "" : "waiting")}
          >
            <i />
            {offline ? "Offline" : city ? "Live" : "Connecting"}
          </span>
          <time className="clock">{time(now)}</time>
          <button
            className="icon"
            aria-label="Active alerts"
            onClick={() => show("alerts")}
          >
            <Bell size={19} />
            {!!alerts.length && <i />}
          </button>
          <button
            ref={toggle}
            className="menu"
            popoverTarget="nav-menu"
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <nav
            aria-label="Mobile dashboard"
            id="nav-menu"
            ref={menu}
            popover="auto"
            onClick={() => {
              menu.current.hidePopover();
              toggle.current.focus();
            }}
          >
            {links}
          </nav>
        </div>
      </div>
    </header>
  );
}

function Summary({ history, city, inspect }) {
  return (
    <div className="stats panel">
      {metrics.map(({ key, label, Icon }) => (
        <button
          className="stat"
          data-wide={city.summary[key] === 100}
          key={key}
          onClick={() => inspect(key)}
          title={"View " + label.toLowerCase() + " history"}
        >
          <span className="stat-label">
            <Icon size={18} />
            {label}
          </span>
          <span className="amount">
            <b>{city.summary[key]}</b>
            {key === "happiness" ? <small>/ 100</small> : <small>%</small>}
          </span>
          <Line field={key} history={history.slice(-40)} mini />
        </button>
      ))}
    </div>
  );
}

function Analytics({
  history,
  field,
  changeField,
  period,
  range,
  expanded = false,
  open,
}) {
  const { key, label, Icon } = metrics.find((metric) => metric.key === field);
  const readings = history.slice(-Number(period));
  const samples = readings.map((item) => item[key]);
  const stats = {
    Latest: samples.at(-1),
    Low: Math.min(...samples),
    High: Math.max(...samples),
  };

  return (
    <section className="trend">
      <div className="row">
        {expanded ? (
          <Select
            label="Metric"
            values={Object.fromEntries(metrics.map((m) => [m.key, m.label]))}
            icon={Icon}
            value={key}
            onChange={changeField}
          />
        ) : (
          <h3>
            <Activity size={20} />
            Happiness trend
          </h3>
        )}
        <Select
          label="History range"
          values={{ 30: "30 sec", 60: "1 min", 100: "100 sec" }}
          value={period}
          onChange={range}
        />
        {!expanded && (
          <button
            className="plain"
            onClick={open}
            aria-label="Expand analytics"
          >
            <ArrowUpRight size={19} />
          </button>
        )}
      </div>
      {expanded && !!readings.length && (
        <div className="range">
          {Object.entries(stats).map(([name, value]) => (
            <span key={name}>
              {name}{" "}
              <b>
                {value}
                {key !== "happiness" && "%"}
              </b>
            </span>
          ))}
        </div>
      )}
      <Line history={readings} field={key} label={label} />
    </section>
  );
}
function Log({ events }) {
  return (
    <div className="entries">
      {events.length ? (
        events.map((e) => {
          const Icon =
            e.type === "RESOLVED"
              ? CircleCheck
              : e.type === "EVENT"
                ? TriangleAlert
                : e.message.startsWith("Bus")
                  ? BusFront
                  : e.message.startsWith("Trees")
                    ? Trees
                    : Power;
          return (
            <div key={e.id + "-" + e.timestamp} className={"entry " + e.type}>
              <span title={e.type}>
                <Icon size={16} aria-label={e.type} />
              </span>
              <div>{e.message}</div>
              <time>{time(e.timestamp)}</time>
            </div>
          );
        })
      ) : (
        <div className="empty">
          <History size={24} />
          No events yet
        </div>
      )}
    </div>
  );
}
function Modal({ close, title, children }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      opener?.focus({ preventScroll: true });
    };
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
  const [field, changeField] = useState("happiness");
  const inspect = (key = "happiness") => {
    changeField(key);
    show("analytics");
  };
  const banner = offline && (
    <div className="banner" role="alert">
      <WifiOff size={18} />
      Connection lost · Retrying automatically <span>{offline}</span>
    </div>
  );
  return (
    <div id="overview">
      <Header
        {...{ now, offline, city, modal, show, alerts }}
        openAnalytics={() => inspect()}
      />
      <main className="wrap">
        <section className="hero">
          <Space />
          <h1>City overview</h1>
          <div className="meta">
            <span>
              <CalendarDays size={16} />
              {date.format(now)}
            </span>
          </div>
        </section>
        {banner}
        {!city ? (
          <div className="panel loading" role="status">
            <RefreshCw className="spin" />
            <div>
              Loading city…
              {hosted && (
                <small>
                  The server can take about a minute to wake up after
                  inactivity.
                </small>
              )}
            </div>
          </div>
        ) : (
          <>
            <Summary {...{ city, history, inspect }} />
            <section className="districts">
              <div className="row heading">
                <h2>Districts</h2>
                <div className="alert-summary" role="alert">
                  {alerts.length > 0 && (
                    <button
                      className="alert-count"
                      onClick={() => show("alerts")}
                    >
                      <TriangleAlert size={14} />
                      {alerts.length} active{" "}
                      {alerts.length === 1 ? "alert" : "alerts"}
                    </button>
                  )}
                </div>
                <div className="tools">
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
                  <div className="views">
                    {[LayoutGrid, Map].map((Icon, i) => (
                      <button
                        key={i}
                        aria-label={i ? "Map view" : "Grid view"}
                        aria-pressed={map === Boolean(i)}
                        onClick={() => setMap(Boolean(i))}
                      >
                        <Icon size={17} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {!visible.length ? (
                <div className="empty panel">
                  No matching districts
                  <button onClick={() => change("all")}>
                    Show all districts
                  </button>
                </div>
              ) : map ? (
                <CityMap {...{ districts, visible, now, show, notice }} />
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
            </section>
            <div className="reports">
              <div className="panel">
                <Analytics
                  history={history}
                  field="happiness"
                  period={period}
                  range={range}
                  open={() => inspect()}
                />
              </div>
              <section className="panel log">
                <div className="row">
                  <h3>
                    <History size={19} />
                    Event log
                  </h3>
                  <button className="plain" onClick={() => show("log")}>
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>
                <Log events={events} />
              </section>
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
                : modal === "analytics"
                  ? "City analytics"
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
                  <TriangleAlert size={18} />
                  <span>
                    {eventName(d)} in {d.name}
                  </span>
                  <time>{elapsed(d, now)}</time>
                  <ChevronRight size={16} />
                </button>
              ))
            ) : (
              <div className="empty">
                <CircleCheck size={24} />
                No active alerts
              </div>
            )
          ) : modal === "analytics" ? (
            <Analytics
              expanded
              {...{ field, changeField, history, period, range }}
            />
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
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
