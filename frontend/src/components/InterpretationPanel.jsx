import PatternBadge from "./PatternBadge.jsx";

export default function InterpretationPanel({ interpretation }) {
  if (!interpretation) return null;
  const { pattern, severity, headline, narrative } = interpretation;

  return (
    <section className="bg-white border border-cream-200 rounded-md p-6 lg:p-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display text-sm uppercase tracking-widest text-graphite-400">The story</h3>
        <PatternBadge pattern={pattern} severity={severity} />
      </div>

      <h2 className="font-display text-2xl lg:text-3xl tracking-tightest text-graphite leading-tight mb-5">
        {headline}
      </h2>

      <div className="space-y-3 text-graphite-600 leading-relaxed max-w-3xl">
        {narrative.map((sentence, i) => (
          <p key={i} className="text-[15px]">{sentence}</p>
        ))}
      </div>
    </section>
  );
}
