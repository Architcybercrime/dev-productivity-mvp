import { useEffect, useState } from "react";
import { api } from "../api.js";
import DeveloperSelector from "../components/DeveloperSelector.jsx";
import MetricCard from "../components/MetricCard.jsx";
import InterpretationPanel from "../components/InterpretationPanel.jsx";
import NextStepsPanel from "../components/NextStepsPanel.jsx";
import TrendChart from "../components/TrendChart.jsx";

export default function ICView() {
  const [developers, setDevelopers] = useState([]);
  const [months, setMonths] = useState([]);
  const [devId, setDevId] = useState("");
  const [month, setMonth] = useState("");
  const [snapshot, setSnapshot] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initial bootstrap
  useEffect(() => {
    api.developers().then((data) => {
      setDevelopers(data.developers);
      setMonths(data.months);
      // Default to a dev with an interesting story — DEV-002 has a bug in April
      setDevId("DEV-002");
      setMonth(data.months[data.months.length - 1]);
    });
  }, []);

  // Load snapshot + trend whenever selection changes
  useEffect(() => {
    if (!devId || !month) return;
    setLoading(true);
    Promise.all([api.ic(devId, month), api.icTrend(devId)])
      .then(([snap, t]) => { setSnapshot(snap); setTrend(t.points); })
      .finally(() => setLoading(false));
  }, [devId, month]);

  if (!developers.length) return null;

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10 lg:py-14">
      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-ember to-amber" />
          <span className="font-display text-xl font-semibold tracking-tight">Flow</span>
          <span className="text-xs text-graphite-400 ml-2">· Developer Productivity</span>
        </div>
        <h1 className="font-display text-4xl lg:text-5xl tracking-tightest text-graphite leading-[1.05] max-w-2xl">
          Metrics that <em className="text-ember not-italic">interpret themselves.</em>
        </h1>
        <p className="mt-4 text-[15px] text-graphite-600 max-w-xl leading-relaxed">
          Pick a developer to see this month's five headline signals, the likely story behind them, and one or two practical next steps.
        </p>
      </header>

      {/* Selector */}
      <div className="mb-8">
        <DeveloperSelector
          developers={developers}
          months={months}
          selectedDev={devId}
          selectedMonth={month}
          onDevChange={setDevId}
          onMonthChange={setMonth}
        />
      </div>

      {loading || !snapshot ? (
        <div className="text-graphite-400 text-sm py-16 text-center">Loading…</div>
      ) : (
        <>
          {/* Developer title card */}
          <div className="mb-8 flex items-baseline justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-display text-2xl tracking-tight">{snapshot.developer.developer_name}</h2>
              <p className="text-sm text-graphite-400">
                {snapshot.developer.team_name} · {snapshot.developer.service_type} · {snapshot.developer.level} · reports to {snapshot.developer.manager_name}
              </p>
            </div>
            <span className="text-xs text-graphite-400 font-mono">{snapshot.month}</span>
          </div>

          {/* 5-metric grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
            <MetricCard
              label="Lead Time"
              value={snapshot.metrics.leadTime}
              unit="days"
              format="days"
              teamAvg={snapshot.teamAverages.leadTime}
              higherIsBetter={false}
            />
            <MetricCard
              label="Cycle Time"
              value={snapshot.metrics.cycleTime}
              unit="days"
              format="days"
              teamAvg={snapshot.teamAverages.cycleTime}
              higherIsBetter={false}
            />
            <MetricCard
              label="PR Throughput"
              value={snapshot.metrics.prThroughput}
              unit="merged"
              teamAvg={snapshot.teamAverages.prThroughput}
              higherIsBetter={true}
            />
            <MetricCard
              label="Deploy Freq"
              value={snapshot.metrics.deploymentFrequency}
              unit="/ month"
              teamAvg={snapshot.teamAverages.deployFreq}
              higherIsBetter={true}
            />
            <MetricCard
              label="Bug Rate"
              value={snapshot.metrics.bugRate}
              format="percent"
              teamAvg={snapshot.teamAverages.bugRate}
              higherIsBetter={false}
            />
          </div>

          {/* Interpretation */}
          <div className="mb-8">
            <InterpretationPanel interpretation={snapshot.interpretation} />
          </div>

          {/* Next steps + trend side by side on desktop */}
          <div className="grid lg:grid-cols-5 gap-8 mb-8">
            <div className="lg:col-span-3">
              <NextStepsPanel nextSteps={snapshot.interpretation.nextSteps} />
            </div>
            <div className="lg:col-span-2 space-y-4">
              <TrendChart points={trend} />
              <SupportingSignals supporting={snapshot.supporting} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Tiny companion panel exposing the "hidden" signals that fed the interpretation engine.
// Showing these builds trust — the reader can see *why* a recommendation was made.
function SupportingSignals({ supporting }) {
  const rows = [
    { label: "Issues completed",   value: supporting.issuesDone },
    { label: "Avg review wait",    value: `${supporting.avgReviewWaitHours}h` },
    { label: "Avg PR size",        value: `${supporting.avgPrSizeLines} lines` },
    { label: "Hotfix ratio",       value: `${Math.round(supporting.hotfixRatio * 100)}%` },
    { label: "Escaped bugs",       value: supporting.escapedBugs.length },
  ];
  return (
    <div className="bg-white border border-cream-200 rounded-md p-5">
      <h3 className="font-display text-sm uppercase tracking-widest text-graphite-400 mb-3">Supporting signals</h3>
      <dl className="space-y-2">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between text-sm">
            <dt className="text-graphite-600">{r.label}</dt>
            <dd className="font-mono text-graphite font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
