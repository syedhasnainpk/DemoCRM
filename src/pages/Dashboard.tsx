import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Users, Loader2 } from 'lucide-react'
import { useWorkspace, useSpaces, useLists } from '../hooks/useWorkspace'
import { useAllTasks, useTimeEntries } from '../hooks/useTasks'
import { format, subDays } from 'date-fns'

const COLORS = ['#000', '#404040', '#737373', '#a3a3a3', '#d4d4d4']

export function Dashboard() {
  const { data: workspace } = useWorkspace()
  const { data: spaces = [] } = useSpaces(workspace?.id)
  const { data: lists = [] } = useLists(spaces.map((s) => s.id))
  const { data: tasks = [], isLoading } = useAllTasks(lists.map((l) => l.id))
  const { data: timeEntries = [] } = useTimeEntries()

  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const overdue = tasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done').length
  const totalTimeMinutes = timeEntries.reduce((s, e) => s + e.duration, 0)

  const statusData = [
    { name: 'To Do', value: tasks.filter((t) => t.status === 'todo').length },
    { name: 'In Progress', value: inProgress },
    { name: 'In Review', value: tasks.filter((t) => t.status === 'in_review').length },
    { name: 'Done', value: done },
  ].filter((d) => d.value > 0)

  const priorityData = [
    { name: 'Urgent', value: tasks.filter((t) => t.priority === 'urgent').length },
    { name: 'High', value: tasks.filter((t) => t.priority === 'high').length },
    { name: 'Normal', value: tasks.filter((t) => t.priority === 'normal').length },
    { name: 'Low', value: tasks.filter((t) => t.priority === 'low').length },
  ]

  // Last 7 days activity from time entries
  const weeklyData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const dayEntries = timeEntries.filter((e) => e.logged_at === dateStr)
    return {
      day: format(d, 'EEE'),
      time: dayEntries.reduce((s, e) => s + e.duration, 0),
    }
  })

  if (isLoading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-gray-300" />
    </div>
  )

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of your workspace performance</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        {[
          { icon: CheckCircle2, label: 'Total Tasks', value: total, sub: 'all lists' },
          { icon: TrendingUp, label: 'Completed', value: total > 0 ? `${Math.round((done / total) * 100)}%` : '0%', sub: `${done} done` },
          { icon: Clock, label: 'In Progress', value: inProgress, sub: 'active now' },
          { icon: AlertCircle, label: 'Overdue', value: overdue, sub: 'need attention' },
          { icon: Users, label: 'Time Logged', value: `${Math.floor(totalTimeMinutes / 60)}h`, sub: `${totalTimeMinutes % 60}m total` },
        ].map((k) => {
          const Icon = k.icon
          return (
            <div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{k.label}</span>
                <Icon size={16} className="text-gray-300" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{k.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{k.sub}</div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Weekly time chart */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Time Logged (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} barSize={20}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#a3a3a3' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#a3a3a3' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ border: '1px solid #e5e5e5', borderRadius: 6, fontSize: 12 }}
                formatter={(v) => { const n = Number(v ?? 0); return [`${Math.floor(n / 60)}h ${n % 60}m`, 'Time'] as [string, string] }} />
              <Bar dataKey="time" fill="#000" radius={[3, 3, 0, 0]} name="Minutes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Status Breakdown</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ border: '1px solid #e5e5e5', borderRadius: 6, fontSize: 12 }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">No data</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Priority bars */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Priority Breakdown</h3>
          <div className="space-y-3">
            {priorityData.map((p, i) => (
              <div key={p.name}>
                <div className="flex justify-between text-xs text-gray-600 mb-1"><span>{p.name}</span><span>{p.value}</span></div>
                <div className="h-1.5 bg-gray-100 rounded-full">
                  <div className="h-1.5 rounded-full" style={{ width: `${total > 0 ? (p.value / total) * 100 : 0}%`, background: COLORS[i] }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Progress ring */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Completion Progress</h3>
          <div className="flex items-center justify-center h-40">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f5f5f5" strokeWidth="12" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#000" strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - (total > 0 ? done / total : 0))}`}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-gray-900">{total > 0 ? Math.round((done / total) * 100) : 0}%</span>
                <span className="text-xs text-gray-400">Done</span>
              </div>
            </div>
            <div className="ml-8 space-y-2">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-black" /><span className="text-sm text-gray-600">Completed: {done}</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-200" /><span className="text-sm text-gray-600">Remaining: {total - done}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
