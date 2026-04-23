import express from "express";
import cors from "cors";
import { developers, availableMonths } from "./data/rawData.js";
import { icSnapshot, managerRollup } from "./services/metricsService.js";
import { interpret } from "./services/interpretationEngine.js";

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "dev-productivity-api" }));

// List developers (for the picker)
app.get("/api/developers", (_req, res) => {
  res.json({ developers, months: availableMonths });
});

// IC view — metrics + interpretation in one payload
app.get("/api/ic/:devId", (req, res) => {
  const { devId } = req.params;
  const month = req.query.month || availableMonths[availableMonths.length - 1];

  const snapshot = icSnapshot(devId, month);
  if (!snapshot) return res.status(404).json({ error: `Developer ${devId} not found` });

  const interpretation = interpret(snapshot);
  res.json({ ...snapshot, interpretation });
});

// Trend — both months side-by-side for a sparkline
app.get("/api/ic/:devId/trend", (req, res) => {
  const { devId } = req.params;
  const points = availableMonths.map(m => {
    const snap = icSnapshot(devId, m);
    return snap ? { month: m, ...snap.metrics } : null;
  }).filter(Boolean);
  res.json({ points });
});

// Manager rollup — bonus view
app.get("/api/manager/:mgrId", (req, res) => {
  const { mgrId } = req.params;
  const month = req.query.month || availableMonths[availableMonths.length - 1];
  const data = managerRollup(mgrId, month);
  if (!data) return res.status(404).json({ error: `Manager ${mgrId} not found` });
  res.json(data);
});

// List managers (for the picker)
app.get("/api/managers", (_req, res) => {
  const seen = new Set();
  const managers = developers
    .filter(d => !seen.has(d.manager_id) && seen.add(d.manager_id))
    .map(d => ({ manager_id: d.manager_id, manager_name: d.manager_name, team_name: d.team_name }));
  res.json({ managers });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✓ Dev-Productivity API listening on http://localhost:${PORT}`));
