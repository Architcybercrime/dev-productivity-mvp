# Flow — Developer Productivity MVP

> A small full-stack MVP that helps an individual contributor move from raw metrics to **understanding** and **action**.

Built for the intern assignment brief: "A focused MVP that you can explain clearly is stronger than a broad unfinished product."

---

## The Problem (in one breath)

Developers can already see Lead Time, Cycle Time, Bug Rate, Deploy Frequency, and PR Throughput. The pain isn't visibility — it's **interpretation**. A number on a card doesn't tell you whether to change how you scope tickets, how you request reviews, or whether you're over-committing. This MVP turns five headline numbers into one of five clear patterns, a 3-sentence story about *why* those numbers look that way, and up to three ranked, specific next steps.

---

## What it does

### IC View (primary journey)
1. Pick a developer and a month.
2. See the 5 headline metrics, each with a quiet peer-comparison bar vs the team average.
3. Read "The Story" — a classified pattern (e.g. *Review delay*, *Quality watch*, *Healthy flow*) with a plain-English narrative.
4. Scan "Next Steps" — 1–3 concrete actions ranked by impact, each tied to the specific metric it improves.
5. Glance at month-over-month trend + supporting signals (avg review wait, PR size, hotfix ratio, escaped bugs).

### Manager View (bonus)
A lightweight team rollup. Team averages + per-developer table, sorted so the developers who might need a 1:1 surface first. Deliberately *not* a scoreboard — amber dots flag concerns, there are no rankings or star ratings.

---

## Tech Stack

| Layer     | Choice                           | Why                                                                                          |
|-----------|----------------------------------|----------------------------------------------------------------------------------------------|
| Frontend  | React 18 + Vite                  | Fast dev loop, zero config overhead, standard choice.                                        |
| Styling   | Tailwind CSS (custom palette)    | Warm cream + graphite + ember accent. Fraunces serif for display, IBM Plex Sans for body, JetBrains Mono for numbers. |
| Charts    | Recharts                         | Small, composable, good defaults.                                                            |
| Backend   | Node.js + Express                | Minimal surface area. The interesting logic is the interpretation engine, not the framework. |
| Data      | In-memory JS module (parsed Excel) | MVP scope — real product would swap in Postgres + sync jobs from Jira/GitHub/CI.              |

---

## Architecture at a glance

```
┌──────────────────────────────────┐       ┌────────────────────────────────┐
│  React (Vite)                    │       │  Node / Express                │
│  ┌────────────────────────────┐  │       │                                │
│  │ IC View                    │  │       │  GET /api/ic/:id?month=YYYY-MM │
│  │  ├ DeveloperSelector       │◄─┼──────►│   ↓                            │
│  │  ├ 5 × MetricCard          │  │       │  metricsService                │
│  │  ├ InterpretationPanel     │  │       │   (5 metric calcs + team avg)  │
│  │  ├ NextStepsPanel          │  │       │   ↓                            │
│  │  └ TrendChart + Signals    │  │       │  interpretationEngine          │
│  └────────────────────────────┘  │       │   (classify → narrate → act)   │
│  ┌────────────────────────────┐  │       │   ↓                            │
│  │ Manager View (rollup)      │  │       │  rawData.js  (parsed workbook) │
│  └────────────────────────────┘  │       └────────────────────────────────┘
└──────────────────────────────────┘
```

### The Interpretation Engine (the product's actual value)

`backend/services/interpretationEngine.js` is a small rule-based engine, **not** an LLM call. Why rules?

- **Auditability**: every recommendation is traceable to specific metric thresholds. You can point at any line of output and ask "why did it say that?" and there's an answer.
- **Testability**: rules are deterministic. Same input → same output. No hallucination risk.
- **Trust**: a developer is more likely to act on "your PRs wait 20h for review, try posting earlier in the day" (specific, falsifiable) than "AI says you should improve collaboration" (generic, unfalsifiable).

It has three stages:

1. **Classify** into one of 5 patterns: *Healthy flow*, *Quality watch*, *Flow bottleneck*, *Review delay*, *Needs review*. Mirrors the `pattern_hint` column in the workbook's `Metric_Examples` sheet.
2. **Narrate** — 3 sentences covering volume, speed, and quality, calibrated against team averages.
3. **Act** — up to 3 ranked next steps. Each action is only emitted when a specific supporting signal crosses a threshold (e.g. `avgReviewWait > 20h` → "shrink review wait"). No generic advice.

**A v2 could layer an LLM on top** to soften wording or phrase actions contextually — but the *decisions* should stay rule-based.

### Metric calculations

Follow the workbook's `Metric_Examples` sheet exactly, re-implemented in JS in `backend/services/metricsService.js`:

| Metric               | Calculation                                                       |
|----------------------|-------------------------------------------------------------------|
| Lead Time            | avg `lead_time_days` over successful prod deploys in month         |
| Cycle Time           | avg `cycle_time_days` over issues marked Done in month            |
| PR Throughput        | count of merged PRs in month                                      |
| Deployment Frequency | count of successful prod deploys in month                         |
| Bug Rate             | escaped prod bugs in month ÷ issues done in month                 |

Supporting signals (avg review wait, avg PR size, hotfix ratio, escaped bug details) come from the same fact tables and feed only the interpretation engine — they don't get headline cards so the UI stays focused.

---

## Running it locally

Requires Node 18+.

```bash
# 1. Install both workspaces
npm run install:all

# 2. Start the backend (terminal A)
npm run dev:backend
# → API on http://localhost:4000

# 3. Start the frontend (terminal B)
npm run dev:frontend
# → UI on http://localhost:5173
```

Try **DEV-002 (Noah Patel), April 2026** first — the engine correctly flags his review wait time and the one escaped bug.

---

## What I deliberately didn't build

- **Auth / multi-tenant**: not part of the brief, would dilute focus.
- **Charts for every metric**: one trend chart for the two most actionable metrics (lead time & cycle time) is enough. More charts = more noise.
- **Manager per-dev drilldown**: possible, but pulls the manager view toward scoreboarding — against the stated product principle.
- **Writable notes / goal tracking**: tempting, but outside the MVP. Would need auth + persistence.

---

## AI-use note (per assignment)

- **Used Claude** to summarise the workbook, sanity-check metric definitions against the `Metric_Examples` sheet, brainstorm the 5-pattern classification, and generate boilerplate for Tailwind config + Recharts setup.
- **Verified every metric formula manually** against the workbook's sample output before shipping (e.g. DEV-001 March → `avg lead_time_days` of deploys 001 & 002 = (2.9 + 1.9)/2 = 2.4 ✓ matches `Metric_Examples`).
- **Wrote the interpretation engine rules myself** — thresholds were tuned against the actual sample data so every developer produces a meaningful story. No LLM was asked to invent the rules.
- **Every recommendation is traceable** to a specific threshold in `interpretationEngine.js`. If I'm asked "why does it say this?" in the interview, I can point at the exact line.

---

## File map

```
dev-productivity/
├── backend/
│   ├── server.js                         # Express app + 5 routes
│   ├── data/rawData.js                   # Parsed workbook (devs, issues, PRs, deploys, bugs)
│   └── services/
│       ├── metricsService.js             # 5 metric calcs + team averages
│       └── interpretationEngine.js       # ◄◄ THE DIFFERENTIATOR
├── frontend/
│   ├── index.html                        # Google Fonts link
│   ├── vite.config.js                    # /api proxy → :4000
│   ├── tailwind.config.js                # Custom palette (cream / graphite / ember / jade)
│   └── src/
│       ├── App.jsx                       # IC ↔ Manager tab shell
│       ├── api.js                        # Fetch wrapper
│       ├── pages/
│       │   ├── ICView.jsx                # Primary journey
│       │   └── ManagerView.jsx           # Bonus rollup
│       └── components/
│           ├── DeveloperSelector.jsx
│           ├── MetricCard.jsx            # Big number + peer-comparison bar
│           ├── PatternBadge.jsx          # Severity-colored classification
│           ├── InterpretationPanel.jsx   # Headline + narrative
│           ├── NextStepsPanel.jsx        # Ranked action cards
│           └── TrendChart.jsx            # Month-over-month lead/cycle
└── README.md                             # this file
```
