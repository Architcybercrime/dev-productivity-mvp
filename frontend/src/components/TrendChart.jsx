import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function TrendChart({ points }) {
  if (!points || points.length < 2) {
    return (
      <div className="bg-white border border-cream-200 rounded-md p-6 text-sm text-graphite-400">
        Not enough history to chart a trend yet — check back next month.
      </div>
    );
  }

  return (
    <div className="bg-white border border-cream-200 rounded-md p-6">
      <h3 className="font-display text-sm uppercase tracking-widest text-graphite-400 mb-4">Month-over-month</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#E5DDD2" strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey="month" stroke="#78736C" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#78736C" fontSize={11} tickLine={false} axisLine={false} width={30} />
            <Tooltip
              contentStyle={{ background: "#FAF6F1", border: "1px solid #E5DDD2", borderRadius: 6, fontSize: 12 }}
              labelStyle={{ color: "#1C1B1A", fontWeight: 600 }}
            />
            <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Line type="monotone" dataKey="leadTime"  name="Lead time (d)"  stroke="#C2410C" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="cycleTime" name="Cycle time (d)" stroke="#0F766E" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
