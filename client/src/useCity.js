import { useState, useEffect, useRef, useCallback } from "react";
const API = import.meta.env.VITE_API_URL || "http://localhost:4000";
export const hosted = import.meta.env.MODE === "pages";
async function request(path, options) {
  const res = await fetch(API + "/api/" + path, {
    signal: AbortSignal.timeout(6000),
    ...options,
  });
  if (!res.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Waiting for the city server");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}
export function useCity() {
  const [data, setData] = useState({ events: [], history: [] });
  const [offline, setOffline] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, notify] = useState(null);
  const current = useRef(null);
  const firstLoad = useRef(true);
  const refresh = useCallback(async (force = false) => {
    if (current.current && !force) return;
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(hosted && firstLoad.current ? 75000 : 5500),
    ]);
    const results = await Promise.allSettled(
      ["city", "events", "city/history?limit=100"].map((path) =>
        request(path, { signal }),
      ),
    );
    if (controller.signal.aborted) return;
    current.current = null;
    if (results[0].status === "fulfilled") firstLoad.current = false;
    setData((old) => ({
      city: results[0].value ?? old.city,
      events: results[1].value?.reverse() ?? old.events,
      history: results[2].value ?? old.history,
    }));
    const failed = results.find((r) => r.status === "rejected");
    setOffline(failed?.reason.message || false);
  }, []);
  useEffect(() => {
    refresh();
    const t = setInterval(() => refresh(), 2000);
    return () => {
      clearInterval(t);
      current.current?.abort();
    };
  }, [refresh]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(null), 3500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  async function act(id, action) {
    if (busy) return;
    setBusy({ id, action });
    notify(null);
    try {
      const { message } = await request("districts/" + id + "/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      notify({ id, message });
      await refresh(true);
    } catch (e) {
      notify({ error: true, message: e.message });
      refresh(true);
    } finally {
      setBusy(false);
    }
  }
  return { ...data, offline, busy, notice, act };
}
