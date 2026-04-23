export default function NextStepsPanel({ nextSteps }) {
  if (!nextSteps?.length) return null;

  return (
    <section className="bg-graphite text-cream rounded-md p-6 lg:p-8">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display text-sm uppercase tracking-widest text-cream-200">Next steps</h3>
        <span className="text-[11px] text-cream-200/70">Ranked by impact</span>
      </div>

      <ol className="space-y-5">
        {nextSteps.map((step) => (
          <li key={step.priority} className="flex gap-4">
            <span className="font-display text-3xl font-semibold text-ember-100 leading-none tnum mt-1 w-8 shrink-0">
              {step.priority.toString().padStart(2, "0")}
            </span>
            <div className="flex-1">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h4 className="font-display text-lg text-cream">{step.title}</h4>
                <span className="text-[10px] uppercase tracking-widest text-cream-200/60 border border-cream-200/20 rounded-full px-2 py-0.5">
                  affects {step.linkedMetric}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] text-cream-200/80 leading-relaxed">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
