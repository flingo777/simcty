import React, { useId, useState } from "react";

// Use horizontal tangents at changes in direction so the line never overshoots a sample.
function trace(points) {
  return points.reduce((path, [x, y], i) => {
    if (!i) return "M" + x + " " + y;
    const [px, py] = points[i - 1];
    const bend = (x - px) * 0.37;
    return path + ` C${px + bend} ${py} ${x - bend} ${y} ${x} ${y}`;
  }, "");
}

export function Line({ history, field, label, mini = false }) {
  const id = useId();
  const [hover, setHover] = useState(null);
  const values = history.map((h) => h[field]);
  if (!values.length)
    return mini ? null : <div className="empty">Waiting for readings…</div>;
  const min = Math.min(...values),
    max = Math.max(...values);
  const step = Math.min(25, Math.max(2, Math.ceil((max - min + 2) / 4)));
  const lo = mini
    ? min - 1
    : Math.min(
        100 - step * 4,
        Math.max(0, Math.round((min + max) / 2) - 2 * step),
      );
  const hi = mini ? max + 1 : lo + step * 4;
  const start = history[0].timestamp;
  const duration = history.at(-1).timestamp - start;
  const points = values.map((v, i) => [
    duration ? ((history[i].timestamp - start) / duration) * 100 : 100,
    (100 * (hi - v)) / (hi - lo),
  ]);
  const path = trace(points);
  const index =
    hover === null
      ? points.length - 1
      : points.reduce(
          (best, pt, i) =>
            Math.abs(pt[0] - hover) < Math.abs(points[best][0] - hover)
              ? i
              : best,
          0,
        );
  const [x, y] = points[index];
  const time = (i) => new Date(history[i].timestamp).toTimeString().slice(0, 8);
  const timeLabels =
    values.length < 5
      ? Array.from(values.keys())
      : Array.from({ length: 5 }, (_, i) =>
          Math.round((i * (values.length - 1)) / 4),
        );
  return (
    <div
      className={mini ? "mini" : "graph"}
      aria-hidden={mini}
      role={mini ? undefined : "img"}
      aria-label={
        mini
          ? undefined
          : `${label} ranged from ${min} to ${max} over ${values.length} readings`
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
        onPointerMove={
          mini
            ? undefined
            : (e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setHover(((e.clientX - r.left) * 100) / r.width);
              }
        }
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".25" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {duration > 0 && (
          <path d={path + " L100 100 L0 100Z"} fill={"url(#" + id + ")"} />
        )}
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={mini ? 1.6 : 2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <i style={{ left: x + "%", top: y + "%" }} />
      {!mini && (
        <>
          {hover !== null && (
            <div
              className="tip"
              style={{ left: Math.min(80, Math.max(20, x)) + "%" }}
            >
              {time(index)} · {values[index]}
            </div>
          )}
          <div className="times">
            {timeLabels.map((i) => (
              <span key={i}>{time(i)}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
