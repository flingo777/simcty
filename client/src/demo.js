import { city, getEvents, runAction, history } from "virtual:simulation";

export function demoRequest(path, options) {
  if (path === "city") return structuredClone(city());
  if (path === "events") return getEvents(null).body;
  if (path === "city/history?limit=100") return history.slice(-100);
  const action = path.match(/^districts\/(.+)\/action$/);
  if (!action) throw new Error("Unknown demo endpoint");
  const { body } = runAction(action[1], JSON.parse(options.body).action);
  if (body.error) throw new Error(body.error);
  return body;
}
