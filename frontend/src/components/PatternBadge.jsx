const STYLE = {
  low:    "bg-jade-100 text-jade border-jade/20",
  medium: "bg-amber-100 text-amber border-amber/20",
  high:   "bg-ember-100 text-ember border-ember/30",
};

export default function PatternBadge({ pattern, severity }) {
  const cls = STYLE[severity] || STYLE.low;
  return (
    <span className={`inline-flex items-center gap-2 border rounded-full px-3 py-1 text-xs font-medium ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {pattern}
    </span>
  );
}
