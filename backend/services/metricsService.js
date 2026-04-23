// ─────────────────────────────────────────────────────────────
// Metric calculations — follow the workbook's Metric_Examples logic exactly.
// Each function takes raw fact tables + filters; returns a number.
// Kept explicit (no clever one-liners) so interview reviewers can step through.
// ─────────────────────────────────────────────────────────────

import { jiraIssues, pullRequests, deployments, bugs, developers } from "../data/rawData.js";

const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// Lead Time for Changes: avg lead_time_days from successful prod deployments in month
export function leadTime(devId, month) {
  const matches = deployments.filter(
    d => d.developer_id === devId && d.month_deployed === month && d.status === "success"
  );
  return round(avg(matches.map(d => d.lead_time_days)));
}

// Cycle Time: avg cycle_time_days from issues completed (Done) in month
export function cycleTime(devId, month) {
  const matches = jiraIssues.filter(
    i => i.developer_id === devId && i.month_done === month
  );
  return round(avg(matches.map(i => i.cycle_time_days)));
}

// PR Throughput: count of merged PRs in month
export function prThroughput(devId, month) {
  return pullRequests.filter(
    p => p.developer_id === devId && p.month_merged === month
  ).length;
}

// Deployment Frequency: count of successful prod deployments in month
export function deploymentFrequency(devId, month) {
  return deployments.filter(
    d => d.developer_id === devId && d.month_deployed === month && d.status === "success"
  ).length;
}

// Bug Rate: escaped prod bugs in month / issues completed in month
export function bugRate(devId, month) {
  const issuesDone = jiraIssues.filter(
    i => i.developer_id === devId && i.month_done === month
  ).length;
  const escapedBugs = bugs.filter(
    b => b.developer_id === devId && b.month_found === month && b.escaped_to_prod
  ).length;
  return issuesDone === 0 ? 0 : round(escapedBugs / issuesDone, 3);
}

// ─────────────────────────────────────────────────────────────
// Supporting signals (used by the Interpretation Engine)
// ─────────────────────────────────────────────────────────────

export function avgReviewWait(devId, month) {
  const matches = pullRequests.filter(
    p => p.developer_id === devId && p.month_merged === month
  );
  return round(avg(matches.map(p => p.review_wait_hours)));
}

export function avgPrSize(devId, month) {
  const matches = pullRequests.filter(
    p => p.developer_id === devId && p.month_merged === month
  );
  return Math.round(avg(matches.map(p => p.lines_changed)));
}

export function hotfixRatio(devId, month) {
  const matches = deployments.filter(
    d => d.developer_id === devId && d.month_deployed === month && d.status === "success"
  );
  if (!matches.length) return 0;
  const hotfixes = matches.filter(d => d.release_type === "hotfix").length;
  return round(hotfixes / matches.length, 2);
}

export function escapedBugDetails(devId, month) {
  return bugs
    .filter(b => b.developer_id === devId && b.month_found === month && b.escaped_to_prod)
    .map(b => ({ bug_id: b.bug_id, severity: b.severity, root_cause: b.root_cause_bucket }));
}

// ─────────────────────────────────────────────────────────────
// Team peer comparison — context for "is this good or bad?"
// ─────────────────────────────────────────────────────────────

export function teamAverages(teamName, month) {
  const teamDevs = developers.filter(d => d.team_name === teamName).map(d => d.developer_id);
  return {
    leadTime:      round(avg(teamDevs.map(id => leadTime(id, month)).filter(v => v > 0))),
    cycleTime:     round(avg(teamDevs.map(id => cycleTime(id, month)).filter(v => v > 0))),
    prThroughput:  round(avg(teamDevs.map(id => prThroughput(id, month)))),
    deployFreq:    round(avg(teamDevs.map(id => deploymentFrequency(id, month)))),
    bugRate:       round(avg(teamDevs.map(id => bugRate(id, month))), 3),
  };
}

// ─────────────────────────────────────────────────────────────
// Aggregate snapshot for an IC
// ─────────────────────────────────────────────────────────────

export function icSnapshot(devId, month) {
  const dev = developers.find(d => d.developer_id === devId);
  if (!dev) return null;

  const metrics = {
    leadTime: leadTime(devId, month),
    cycleTime: cycleTime(devId, month),
    prThroughput: prThroughput(devId, month),
    deploymentFrequency: deploymentFrequency(devId, month),
    bugRate: bugRate(devId, month),
  };

  const supporting = {
    avgReviewWaitHours: avgReviewWait(devId, month),
    avgPrSizeLines: avgPrSize(devId, month),
    hotfixRatio: hotfixRatio(devId, month),
    escapedBugs: escapedBugDetails(devId, month),
    issuesDone: jiraIssues.filter(i => i.developer_id === devId && i.month_done === month).length,
  };

  return {
    developer: dev,
    month,
    metrics,
    supporting,
    teamAverages: teamAverages(dev.team_name, month),
  };
}

// ─────────────────────────────────────────────────────────────
// Manager roll-up (bonus: Manager view)
// ─────────────────────────────────────────────────────────────

export function managerRollup(managerId, month) {
  const team = developers.filter(d => d.manager_id === managerId);
  if (!team.length) return null;

  const perDev = team.map(d => ({
    developer: d,
    metrics: {
      leadTime: leadTime(d.developer_id, month),
      cycleTime: cycleTime(d.developer_id, month),
      prThroughput: prThroughput(d.developer_id, month),
      deploymentFrequency: deploymentFrequency(d.developer_id, month),
      bugRate: bugRate(d.developer_id, month),
    },
  }));

  const teamAvg = teamAverages(team[0].team_name, month);
  return {
    manager: { manager_id: managerId, manager_name: team[0].manager_name, team_name: team[0].team_name },
    month,
    teamSize: team.length,
    teamAverages: teamAvg,
    developers: perDev,
  };
}
