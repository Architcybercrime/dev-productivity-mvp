// Displays one of the 5 headline metrics: big number + unit + subtle peer comparison.
// The comparison bar is 2px tall — quiet, not alarming. Color encodes direction
// vs team average (below=jade, at=graphite, above=ember).

export default function MetricCard({ label, value, unit, format = "number", teamAvg, higherIsBetter = true }) {
  const display =
    format === "percent" ? `${(value * 100).toFixed(0)}%` :
    format === "days"    ? value.toFixed(1) :
    value;

  // Compare against team
  let direction = "same";
  if (teamAvg !== undefined && teamAvg !== null) {
    const delta = value - teamAvg;
    const threshold = teamAvg * 0.1 || 0.01;
    if (Math.abs(delta) < threshold) direction = "same";
    else if (delta > 0) direction = higherIsBetter ? "good" : "bad";
    else direction = higherIsBetter ? "bad" : "good";
  }
  const directionColor =
    direction === "good" ? "bg-jade"  :
    direction === "bad"  ? "bg-ember" :
                           "bg-graphite-400";

  const comparisonLabel = teamAvg === undefined || teamAvg === null
    ? null
    : direction === "same" ? `in line with team (${format === "percent" ? (teamAvg * 100).toFixed(0) + "%" : teamAvg.toFixed(1)})`
    : direction === "good" ? `better than team avg (${format === "percent" ? (teamAvg * 100).toFixed(0) + "%" : teamAvg.toFixed(1)})`
    :                        `above team avg (${format === "percent" ? (teamAvg * 100).toFixed(0) + "%" : teamAvg.toFixed(1)})`;

  return (
    <div className="bg-white border border-cream-200 rounded-md p-5 flex flex-col justify-between">
      <div>
        <div className="text-xs uppercase tracking-widest text-graphite-400 font-medium">{label}</div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="font-display text-5xl font-semibold tracking-tightest tnum">{display}</span>
          {unit && <span className="text-sm text-graphite-400 tnum">{unit}</span>}
        </div>
      </div>
      <div className="mt-4">
        <div className={`h-[2px] w-8 rounded-full ${directionColor}`} />
        {comparisonLabel && <p className="mt-2 text-xs text-graphite-400">{comparisonLabel}</p>}
      </div>
    </div>
  );
}
