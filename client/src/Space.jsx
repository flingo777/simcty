import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import vertex from "./space.vert?raw";
import fragment from "./space.frag?raw";

function scene(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const loc = (name) => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(
    [
      "viewport",
      "pointer",
      "density",
      "clock",
      "radius",
      "centerY",
      "count",
      "layer",
    ].map((name) => [name, loc(name)]),
  );
  let counts = [];
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const hero = canvas.parentElement;
    const density = Math.min(
      window.devicePixelRatio,
      1.75,
      Math.sqrt(2400000 / (width * height)),
    );
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.viewport, width, height);
    gl.uniform1f(uniforms.density, density);
    const radius = Math.min(hero.clientHeight * 0.41, width * 0.112);
    gl.uniform1f(uniforms.radius, radius);
    gl.uniform1f(
      uniforms.centerY,
      hero.clientHeight * (width < 760 ? 0.45 : 0.5),
    );
    counts = [
      Math.min(4800, Math.round((width * height) / 375)),
      Math.min(18000, Math.round(width * 10)),
      Math.round(radius * radius * 1.65),
      Math.round(radius * 54) * 3,
      210,
    ];
  }
  function draw(t, x, y) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uniforms.clock, t);
    gl.uniform2f(uniforms.pointer, x, y);
    counts.forEach((count, layer) => {
      gl.uniform1i(uniforms.layer, layer);
      gl.uniform1i(uniforms.count, count);
      gl.drawArrays(gl.POINTS, 0, count);
    });
  }
  return { draw, resize, dispose: () => gl.deleteProgram(program) };
}

function initialPause() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return true;
  try {
    return localStorage.getItem("city:motion") === "off";
  } catch {
    return false;
  }
}

export default function Space() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(initialPause);
  const playback = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    let sky = scene(canvas);
    if (!sky) return;
    let t = 0,
      x = 0,
      y = 0,
      targetX = 0,
      targetY = 0,
      frame,
      last = 0,
      visible = true,
      stopped = true;
    const paint = () => sky.draw(t, x, y);
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      const delta = Math.min((now - last) / 1000, 0.08);
      last = now;
      t += delta;
      const k = 1 - Math.exp(-delta * 3);
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      paint();
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!stopped && visible && !document.hidden && !skyLost) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    let skyLost = false;
    function resize() {
      if (!skyLost) {
        sky.resize();
        paint();
      }
    }
    function move(e) {
      if (e.pointerType === "mouse") {
        targetX = (2 * e.clientX) / window.innerWidth - 1;
        targetY = (2 * e.clientY) / window.innerHeight - 1;
      }
    }
    function lost(e) {
      e.preventDefault();
      skyLost = true;
      sync();
      setReady(false);
    }
    function restore() {
      const next = scene(canvas);
      if (next) {
        sky = next;
        skyLost = false;
        resize();
        sync();
        setReady(true);
      }
    }
    playback.current = (value) => {
      stopped = value;
      sync();
    };
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (motion.matches) setPaused(true);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    observer.observe(canvas.parentElement);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", move, { passive: true });
    motion.addEventListener("change", reduce);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    resize();
    setReady(true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      sky.dispose();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", move);
      motion.removeEventListener("change", reduce);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
    };
  }, []);
  useEffect(() => playback.current?.(paused), [paused]);
  function toggle() {
    setPaused(!paused);
    try {
      localStorage.setItem("city:motion", paused ? "on" : "off");
    } catch {
      /* Storage may be blocked in private browsing. */
    }
  }
  const label = paused
    ? "Play background animation"
    : "Pause background animation";
  return (
    <>
      <canvas className="space" ref={ref} aria-hidden="true" />
      {ready && (
        <button
          className="motion icon"
          data-playing={!paused}
          onClick={toggle}
          title={label}
          aria-label={label}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      )}
    </>
  );
}
