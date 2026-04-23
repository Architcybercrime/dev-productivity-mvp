export default function DeveloperSelector({ developers, months, selectedDev, selectedMonth, onDevChange, onMonthChange }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <label className="flex-1 bg-white border border-cream-200 rounded-md px-4 py-3">
        <span className="block text-[10px] uppercase tracking-widest text-graphite-400 font-medium mb-1">Developer</span>
        <select
          value={selectedDev}
          onChange={(e) => onDevChange(e.target.value)}
          className="w-full bg-transparent text-graphite font-medium text-[15px] focus:outline-none cursor-pointer"
        >
          {developers.map((d) => (
            <option key={d.developer_id} value={d.developer_id}>
              {d.developer_name} · {d.team_name} · {d.level}
            </option>
          ))}
        </select>
      </label>

      <label className="sm:w-44 bg-white border border-cream-200 rounded-md px-4 py-3">
        <span className="block text-[10px] uppercase tracking-widest text-graphite-400 font-medium mb-1">Month</span>
        <select
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
          className="w-full bg-transparent text-graphite font-medium text-[15px] focus:outline-none cursor-pointer font-mono"
        >
          {months.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>
    </div>
  );
}
