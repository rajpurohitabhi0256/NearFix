import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b']

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-surface-100 rounded-xl shadow-card px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700">{payload[0].name}</p>
      <p className="text-brand-600 font-bold">{payload[0].value}%</p>
    </div>
  )
}

export default function TrafficChart({ data = [] }) {
  return (
    <div className="card p-5 animate-slide-up anim-4">
      <h3 className="text-base font-bold text-slate-800 mb-1">Traffic Sources</h3>
      <p className="text-xs text-surface-300 mb-4">Where your visitors come from</p>

      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="space-y-2 mt-2">
        {data.map((item, i) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-sm text-slate-600">{item.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${item.value}%`, background: COLORS[i % COLORS.length] }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-500 w-7 text-right">{item.value}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
