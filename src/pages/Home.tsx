import { CheckCircle2, Clock, AlertCircle, TrendingUp, Loader2 } from 'lucide-react'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/appStore'

import { useWorkspace, useSpaces, useLists } from '../hooks/useWorkspace'
import { useAllTasks } from '../hooks/useTasks'

export function Home() {
  const navigate = useNavigate()
const { setActiveList } = useAppStore()

  const { data: workspace } = useWorkspace()
  const { data: spaces = [] } = useSpaces(workspace?.id)
  const { data: lists = [] } = useLists(spaces.map((s) => s.id))
  const { data: tasks = [], isLoading } = useAllTasks(lists.map((l) => l.id))

  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const overdue = tasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done').length
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{greeting} 👋</h1>
        <p className="text-sm text-gray-500 mt-1">Here's what's happening in your workspace today.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-gray-300" /></div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { icon: CheckCircle2, label: 'Completed', value: done, sub: `of ${total} total` },
              { icon: Clock, label: 'In Progress', value: inProgress, sub: 'active tasks' },
              { icon: AlertCircle, label: 'Overdue', value: overdue, sub: 'need attention', alert: overdue > 0 },
              { icon: TrendingUp, label: 'Completion', value: `${completionPct}%`, sub: 'overall' },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{stat.label}</p>
                      <p className={`text-3xl font-bold mt-1 ${stat.alert ? 'text-red-600' : 'text-gray-900'}`}>{stat.value}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>
                    </div>
                    <Icon size={20} className="text-gray-300" />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Recent Tasks</h2>
              {lists[0] && (
                <button onClick={() => { setActiveList(lists[0].id); navigate('/tasks') }}
                  className="text-xs text-gray-500 hover:text-black transition-colors cursor-pointer">
                  View all →
                </button>
              )}
            </div>
            {tasks.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No tasks yet. Create a space and list to get started.</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {tasks.slice(0, 8).map((task) => (
                  <div key={task.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {task.due_date ? `Due ${new Date(task.due_date).toLocaleDateString()}` : 'No due date'}
                      </p>
                    </div>
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
