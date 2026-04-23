const BASE = "/api";

async function get(path) {
  const r = await fetch(`${BASE}${path}`);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
}

export const api = {
  developers: () => get("/developers"),
  managers:   () => get("/managers"),
  ic:         (devId, month) => get(`/ic/${devId}?month=${encodeURIComponent(month)}`),
  icTrend:    (devId) => get(`/ic/${devId}/trend`),
  manager:    (mgrId, month) => get(`/manager/${mgrId}?month=${encodeURIComponent(month)}`),
};
