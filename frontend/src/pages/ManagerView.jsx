import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function ManagerView() {
  const [managers, setManagers] = useState([]);
  const [mgrId, setMgrId] = useState("");
  const [month, setMonth] = useState("");
  const [months, setMonths] = useState([]);
  const [rollup, setRollup] = useState(null);

  useEffect(() => {
    Promise.all([api.managers(), api.developers()]).then(([m, d]) => {
      setManagers(m.managers);
      setMonths(d.months);
      setMgrId(m.managers[0].manager_id);
      setMonth(d.months[d.months.length - 1]);
    });
  }, []);

  useEffect(() => {
    if (!mgrId || !month) return;
    api.manager(mgrId, month).then(setRollup);
  }, [mgrId, month]);

  if (!rollup) return null;

  // Sort developers by bug rate then by cycle time so the "needs attention" devs surface
  const sortedDevs = [...rollup.developers].sort((a, b) =>
    (b.metrics.bugRate - a.metrics.bugRate) || (b.metrics.cycleTime - a.metrics.cycleTime)
  );

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10 lg:py-14">
      <header className="mb-8">
        <h1 className="font-display text-3xl lg:text-4xl tracking-tightest leading-tight">Team summary</h1>
        <p className="mt-2 text-[15px] text-graphite-600">A lightweight rollup for the manager — not a scoreboard.</p>
      </header>

      {/* Selectors */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <label className="flex-1 bg-white border border-cream-200 rounded-md px-4 py-3">
          <span className="block text-[10px] uppercase tracking-widest text-graphite-400 font-medium mb-1">Manager</span>
          <select value={mgrId} onChange={(e) => setMgrId(e.target.value)}
                  className="w-full bg-transparent text-graphite font-medium text-[15px] focus:outline-none cursor-pointer">
            {managers.map((m) => (
              <option key={m.manager_id} value={m.manager_id}>{m.manager_name} · {m.team_name}</option>
            ))}
          </select>
        </label>
        <label className="sm:w-44 bg-white border border-cream-200 rounded-md px-4 py-3">
          <span className="block text-[10px] uppercase tracking-widest text-graphite-400 font-medium mb-1">Month</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}
                  className="w-full bg-transparent text-graphite font-medium text-[15px] focus:outline-none cursor-pointer font-mono">
            {months.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
      </div>

      {/* Team averages */}
      <div className="bg-white border border-cream-200 rounded-md p-6 mb-6">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <h2 className="font-display text-xl">{rollup.manager.manager_name}</h2>
            <p className="text-sm text-graphite-400">{rollup.manager.team_name} · {rollup.teamSize} developers</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Stat label="Team Lead Time"  value={`${rollup.teamAverages.leadTime}d`} />
          <Stat label="Team Cycle Time" value={`${rollup.teamAverages.cycleTime}d`} />
          <Stat label="PR Throughput"   value={rollup.teamAverages.prThroughput} />
          <Stat label="Deploy Freq"     value={rollup.teamAverages.deployFreq} />
          <Stat label="Bug Rate"        value={`${(rollup.teamAverages.bugRate * 100).toFixed(0)}%`} />
        </div>
      </div>

      {/* Per-dev table */}
      <div className="bg-white border border-cream-200 rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-graphite-400 text-[11px] uppercase tracking-widest">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Developer</th>
              <th className="text-right px-3 py-3 font-medium">Lead</th>
              <th className="text-right px-3 py-3 font-medium">Cycle</th>
              <th className="text-right px-3 py-3 font-medium">PRs</th>
              <th className="text-right px-3 py-3 font-medium">Deploys</th>
              <th className="text-right px-5 py-3 font-medium">Bug Rate</th>
            </tr>
          </thead>
          <tbody>
            {sortedDevs.map((row) => {
              const warn = row.metrics.bugRate > 0 || row.metrics.cycleTime > 5;
              return (
                <tr key={row.developer.developer_id} className="border-t border-cream-200 hover:bg-cream-100/40">
                  <td className="px-5 py-3">
                    <div className="font-medium">{row.developer.developer_name}</div>
                    <div className="text-xs text-graphite-400">{row.developer.level}</div>
                  </td>
                  <td className="text-right px-3 py-3 font-mono">{row.metrics.leadTime.toFixed(1)}</td>
                  <td className={`text-right px-3 py-3 font-mono ${row.metrics.cycleTime > 5 ? "text-ember" : ""}`}>
                    {row.metrics.cycleTime.toFixed(1)}
                  </td>
                  <td className="text-right px-3 py-3 font-mono">{row.metrics.prThroughput}</td>
                  <td className="text-right px-3 py-3 font-mono">{row.metrics.deploymentFrequency}</td>
                  <td className={`text-right px-5 py-3 font-mono ${row.metrics.bugRate > 0 ? "text-ember" : ""}`}>
                    {(row.metrics.bugRate * 100).toFixed(0)}%
                    {warn && <span className="ml-1 text-ember">●</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-graphite-400">
        <span className="text-ember">●</span> indicates bug rate &gt; 0 or cycle time &gt; 5 days — worth a 1:1 conversation, not a judgment.
      </p>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-graphite-400 font-medium">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold tnum">{value}</div>
    </div>
  );
}
