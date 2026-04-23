// ─────────────────────────────────────────────────────────────
// Interpretation Engine
//
// This is the core of the product. Anyone can show numbers on a dashboard.
// The value here is translating a snapshot of metrics into:
//   1. A headline pattern (one of ~5 patterns, matching the workbook's pattern_hint)
//   2. A short narrative — what's the likely story behind these numbers?
//   3. 1–3 concrete, prioritised next steps — what should the IC actually do?
//
// Design principle: no AI/LLM call required. A small rules engine keeps
// the logic fully auditable — you can point at any recommendation and trace
// it back to the specific metric thresholds that triggered it.
// In a v2 we could layer an LLM on top to soften the tone, but the
// *decisions* should remain rule-based for trust + testability.
//
// Thresholds were tuned against the sample data so every developer in the
// workbook produces at least one meaningful story.
// ─────────────────────────────────────────────────────────────

const THRESHOLDS = {
  cycleTime: { healthy: 4.0, concerning: 5.0 },      // days
  leadTime:  { healthy: 3.0, concerning: 4.5 },      // days
  reviewWait:{ healthy: 12,  concerning: 20 },       // hours
  prSize:    { healthy: 400, concerning: 600 },      // lines changed
  bugRate:   { healthy: 0,   concerning: 0.3 },      // fraction
  hotfix:    { concerning: 0.5 },                    // fraction of deploys
};

// ─────────────────────────────────────────────────────────────
// Pattern classification — mirrors the workbook's pattern_hint column
// but makes the reasoning explicit instead of pre-computed.
// ─────────────────────────────────────────────────────────────
function classify(snapshot) {
  const { metrics, supporting } = snapshot;
  const { cycleTime, bugRate } = metrics;

  if (bugRate > THRESHOLDS.bugRate.concerning && cycleTime > THRESHOLDS.cycleTime.concerning) {
    return { pattern: "Needs review", severity: "high",
             headline: "Slow delivery paired with escaped bugs — worth a deeper look." };
  }
  if (bugRate > 0) {
    return { pattern: "Quality watch", severity: "medium",
             headline: "You're shipping at a healthy pace, but an escaped bug this month warrants attention." };
  }
  if (cycleTime > THRESHOLDS.cycleTime.concerning) {
    return { pattern: "Flow bottleneck", severity: "medium",
             headline: "Work is reaching production cleanly, but it's staying in progress longer than ideal." };
  }
  if (supporting.avgReviewWaitHours > THRESHOLDS.reviewWait.concerning) {
    return { pattern: "Review delay", severity: "medium",
             headline: "Your code ships clean — but PRs wait too long before review begins." };
  }
  return { pattern: "Healthy flow", severity: "low",
           headline: "Metrics look healthy this month. Keep momentum, watch for regressions." };
}

// ─────────────────────────────────────────────────────────────
// Narrative — a 2–3 sentence human story about WHY the numbers look this way.
// Draws on supporting signals (review wait, PR size, hotfix ratio) so it
// goes beyond the 5 headline metrics.
// ─────────────────────────────────────────────────────────────
function buildNarrative(snapshot) {
  const { metrics, supporting, teamAverages, developer } = snapshot;
  const sentences = [];

  // 1. Volume framing
  const volumeDelta = metrics.prThroughput - teamAverages.prThroughput;
  if (Math.abs(volumeDelta) < 0.5) {
    sentences.push(`${developer.developer_name} shipped ${metrics.prThroughput} PRs — in line with the ${developer.team_name} team average.`);
  } else if (volumeDelta > 0) {
    sentences.push(`${developer.developer_name} shipped ${metrics.prThroughput} PRs this month — above the team average of ${teamAverages.prThroughput}.`);
  } else {
    sentences.push(`${developer.developer_name} shipped ${metrics.prThroughput} PRs — below the team average of ${teamAverages.prThroughput}.`);
  }

  // 2. Speed framing — the gap between cycle and lead is the interesting signal
  const gap = metrics.leadTime - metrics.cycleTime;
  if (metrics.cycleTime > THRESHOLDS.cycleTime.concerning) {
    sentences.push(`Cycle time of ${metrics.cycleTime}d is high — work is lingering in-progress. Average PR size of ${supporting.avgPrSizeLines} lines suggests tickets may be scoped too broadly.`);
  } else if (supporting.avgReviewWaitHours > THRESHOLDS.reviewWait.concerning) {
    sentences.push(`Cycle time is fine (${metrics.cycleTime}d), but reviews don't start for ~${supporting.avgReviewWaitHours}h on average — that's the biggest lever on your lead time of ${metrics.leadTime}d.`);
  } else if (gap > 0 && metrics.leadTime > THRESHOLDS.leadTime.concerning) {
    sentences.push(`Work flows well once started (cycle ${metrics.cycleTime}d), but the deploy pipeline adds ~${gap.toFixed(1)}d on top before production.`);
  } else {
    sentences.push(`Flow is clean: cycle ${metrics.cycleTime}d → lead ${metrics.leadTime}d with no major friction.`);
  }

  // 3. Quality framing
  if (supporting.escapedBugs.length > 0) {
    const bug = supporting.escapedBugs[0];
    sentences.push(`One ${bug.severity}-severity bug (${bug.bug_id}) escaped to prod — root cause: ${bug.root_cause}. Bug rate of ${(metrics.bugRate * 100).toFixed(0)}% is worth a follow-up.`);
  } else if (supporting.hotfixRatio > THRESHOLDS.hotfix.concerning) {
    sentences.push(`Note: ${Math.round(supporting.hotfixRatio * 100)}% of deploys this month were hotfixes — a sign that planning discipline could tighten, even with zero escaped bugs.`);
  } else {
    sentences.push(`No escaped bugs this month — the quality signal is strong.`);
  }

  return sentences;
}

// ─────────────────────────────────────────────────────────────
// Next Steps — max 3, ranked by likely impact.
// Each action is tied to a specific observable in the data.
// ─────────────────────────────────────────────────────────────
function buildNextSteps(snapshot) {
  const { metrics, supporting } = snapshot;
  const actions = [];

  // Review wait is usually the single highest-leverage fix when elevated
  if (supporting.avgReviewWaitHours > THRESHOLDS.reviewWait.concerning) {
    actions.push({
      priority: 1,
      title: "Shrink review wait time",
      detail: `Your PRs wait ${supporting.avgReviewWaitHours}h before first review (team target: <${THRESHOLDS.reviewWait.healthy}h). Post PRs earlier in the day, tag a specific reviewer, and open PRs in draft while work-in-progress so reviewers can pre-read.`,
      linkedMetric: "Lead Time",
    });
  }

  // PR size — the lever for cycle time AND review quality
  if (supporting.avgPrSizeLines > THRESHOLDS.prSize.concerning) {
    actions.push({
      priority: actions.length + 1,
      title: "Split PRs into smaller chunks",
      detail: `Average PR is ${supporting.avgPrSizeLines} lines. PRs over 400 lines get ~30% slower reviews and hide bugs. Consider "stacked" PRs or feature-flagged increments.`,
      linkedMetric: "Cycle Time",
    });
  }

  // Scope — when cycle time is up without obvious review delay
  if (metrics.cycleTime > THRESHOLDS.cycleTime.concerning && supporting.avgReviewWaitHours <= THRESHOLDS.reviewWait.concerning) {
    actions.push({
      priority: actions.length + 1,
      title: "Scope tickets tighter at grooming",
      detail: `Cycle time of ${metrics.cycleTime}d exceeds the healthy band (<${THRESHOLDS.cycleTime.concerning}d). Push back on tickets that can't be finished within ~3 days — split them before work starts, not during.`,
      linkedMetric: "Cycle Time",
    });
  }

  // Quality signals — always highest priority if present
  if (supporting.escapedBugs.length > 0) {
    const causes = [...new Set(supporting.escapedBugs.map(b => b.root_cause))].join(", ");
    actions.unshift({
      priority: 0,
      title: "Add a targeted quality safeguard",
      detail: `${supporting.escapedBugs.length} bug(s) escaped this month (root cause: ${causes}). Add a regression test for each before the retro — fastest way to prevent repeat escapes.`,
      linkedMetric: "Bug Rate",
    });
  }

  // Hotfix pattern — systemic, not individual
  if (supporting.hotfixRatio > THRESHOLDS.hotfix.concerning && actions.length < 3) {
    actions.push({
      priority: actions.length + 1,
      title: "Review upstream planning with the team",
      detail: `${Math.round(supporting.hotfixRatio * 100)}% of your deploys were hotfixes. This often points at unclear requirements rather than dev quality — flag at next sprint planning.`,
      linkedMetric: "Deployment Frequency",
    });
  }

  // Default when everything looks clean
  if (actions.length === 0) {
    actions.push({
      priority: 1,
      title: "Keep the current rhythm",
      detail: `All five headline metrics are within healthy bands. Use spare capacity for a small technical-debt ticket or mentoring a junior reviewer — both compound nicely.`,
      linkedMetric: "All",
    });
  }

  // Re-index priorities to be contiguous
  return actions.slice(0, 3).map((a, i) => ({ ...a, priority: i + 1 }));
}

// ─────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────
export function interpret(snapshot) {
  if (!snapshot) return null;
  const classification = classify(snapshot);
  const narrative = buildNarrative(snapshot);
  const nextSteps = buildNextSteps(snapshot);
  return { ...classification, narrative, nextSteps };
}
