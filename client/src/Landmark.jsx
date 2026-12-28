import React, { memo, useEffect, useRef } from "react";

// Draw once at high resolution. Only the small orbiting lights need to move.
function draw(canvas, id) {
  const c = canvas.getContext("2d");
  if (!c) return;
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.clearRect(0, 0, 300, 112);
  let seed = 712;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = (x, y, a = 1, r = 0.62) => {
    c.fillStyle = "rgba(190,222,255," + a + ")";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  function line([x, y], [u, v], a = 1, step = 2) {
    const n = Math.ceil(Math.hypot(x - u, y - v) / step);
    for (let i = 0; i < n; i++)
      dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, a);
  }
  function face(points, a) {
    c.fillStyle = "#0e1928";
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
    points.forEach((p, i) => line(p, points[(i + 1) % points.length], a));
  }
  function block(x, y, w, h, roof = 0) {
    const t = y - h,
      d = w * 0.26;
    for (const side of [-1, 1]) {
      const end = x + side * w;
      const a = side === 1 ? 0.56 : 1;
      face(
        [
          [x, y],
          [end, y - d],
          [end, t - d],
          [x, t],
        ],
        a,
      );
      for (let i = 3; i < w - 1; i += 3.6)
        for (let j = 3; j < h - 1; j += 3.6)
          dot(x + side * i, t + j - i * 0.26, a * (0.15 + rand() ** 2), 0.86);
    }
    if (roof) {
      face(
        [
          [x, t],
          [x - w, t - d],
          [x - w / 2, t - d / 2 - roof],
        ],
        1,
      );
      face(
        [
          [x, t],
          [x + w, t - d],
          [x + w / 2, t - 1.5 * d - roof],
          [x - w / 2, t - d / 2 - roof],
        ],
        0.86,
      );
      for (let i = 2; i < w; i += 2)
        line(
          [x + i, t - i * 0.26],
          [x - w / 2 + i, t - d / 2 - roof - i * 0.26],
          0.48,
        );
    } else {
      face(
        [
          [x, t],
          [x - w, t - d],
          [x, t - 2 * d],
          [x + w, t - d],
        ],
        0.96,
      );
      for (let i = 2; i < w; i += 2)
        line([x - i, t - i * 0.26], [x + w - i, t - d - i * 0.26], 0.46);
    }
  }
  function pine(x, y, h) {
    line([x, y], [x, y - h], 0.9);
    for (let i = 0; i < 3; i++) {
      const r = h * (0.21 - i * 0.04),
        b = y - h * (0.11 + i * 0.215);
      face(
        [
          [x - r, b],
          [x, b - h * 0.45],
          [x + r, b],
          [x, b + r * 0.28],
        ],
        0.8,
      );
      for (let j = 0; j < r * 5; j++) {
        const v = Math.sqrt(rand());
        dot(x + (rand() * 2 - 1) * v * r, b - (1 - v) * h * 0.43, rand() * 0.8);
      }
    }
  }
  for (let i = 0; i < 1200; i++) {
    const a = rand() * Math.PI * 2,
      r = Math.sqrt(rand());
    dot(
      150 + Math.cos(a) * r * 147,
      82 + Math.sin(a) * r * 26,
      rand() * (1 - r * 0.65),
      rand() * 0.68 + 0.2,
    );
  }
  for (let i = 0; i < 115; i++)
    dot(rand() * 300, rand() * 80, rand() * 0.65, rand() * 0.74);
  if (id === "commercial") {
    for (const [x, y, w, h] of [
      [74, 79, 10, 27],
      [106, 78, 15, 46],
      [144, 76, 17, 63],
      [177, 75, 12, 48],
      [213, 79, 13, 37],
      [238, 83, 8, 20],
      [127, 88, 12, 30],
      [162, 93, 14, 43],
      [191, 89, 11, 23],
      [90, 87, 12, 18],
    ]) {
      block(x, y, w, h);
      if (h > 40) {
        block(x, y - h - w * 0.2, w * 0.48, 4);
        line([x, y - h - w * 0.4], [x, y - h - w * 0.4 - 9]);
      }
    }
  } else if (id === "residential") {
    pine(79, 78, 35);
    pine(168, 72, 49);
    pine(228, 79, 30);
    block(122, 74, 23, 23, 18);
    block(196, 79, 22, 20, 16);
    block(95, 89, 20, 17, 14);
    block(151, 94, 27, 24, 19);
    pine(120, 92, 24);
    pine(213, 92, 31);
    pine(61, 86, 22);
  } else if (id === "industrial") {
    for (const x of [117, 138, 159]) {
      block(x, 74, 6, 49);
      block(x, 27, 7, 5);
      for (let i = 0; i < 80; i++) {
        const t = rand();
        dot(
          x + t * 32 + rand() * 9,
          18 - t * 13 + rand() * 7,
          (1 - t) * rand() * 0.7,
        );
      }
    }
    block(192, 77, 18, 30);
    block(192, 45, 10, 5);
    block(99, 86, 23, 20);
    block(143, 92, 26, 25);
    block(177, 91, 17, 15);
    for (const x of [65, 228]) {
      line([x, 45], [x - 9, 84]);
      line([x, 45], [x + 9, 84]);
      for (let i = 0; i < 3; i++) {
        line([x - 11, 52 + 8 * i], [x + 11, 52 + 8 * i]);
        line([x - 6, 52 + 8 * i], [x + 6, 60 + 8 * i]);
      }
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const x = 55 + rand() * 192;
      pine(x, 76 + rand() * 4, 15 + rand() * 27);
    }
    for (const [x, y, h] of [
      [100, 83, 47],
      [140, 86, 72],
      [186, 81, 55],
      [212, 87, 34],
      [166, 93, 44],
      [116, 92, 32],
      [78, 89, 26],
    ])
      pine(x, y, h);
  }
}
export const Landmark = memo(function Landmark({ id }) {
  const ref = useRef(null);
  useEffect(() => draw(ref.current, id), [id]);
  return (
    <span className="landmark" aria-hidden="true">
      <canvas width="900" height="336" ref={ref} />
      <span className="orbit">
        <i />
      </span>
    </span>
  );
});
