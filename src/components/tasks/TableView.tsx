import { useState } from 'react'
import type { Task, Priority, TaskStatus } from '../../types'
import type { UpdateTaskInput } from '../../lib/db/tasks'
import { PriorityBadge, StatusBadge } from '../ui/Badge'
import { Calendar, Clock, ChevronUp, ChevronDown } from 'lucide-react'
import { useAppStore } from '../../store/appStore'

type SortKey = 'title' | 'status' | 'priority' | 'due_date' | 'created_at'
const priorityOrder: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3, none: 4 }

// onUpdateTask reserved for future inline editing
export function TableView({ tasks }: { tasks: Task[]; onUpdateTask?: (id: string, updates: UpdateTaskInput) => void }) {
  const [sortKey, setSortKey] = useState<SortKey>('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const { openTaskModal } = useAppStore()

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const sorted = [...tasks].sort((a, b) => {
    let cmp = 0
    if (sortKey === 'title') cmp = a.title.localeCompare(b.title)
    else if (sortKey === 'priority') cmp = priorityOrder[a.priority] - priorityOrder[b.priority]
    else if (sortKey === 'due_date') cmp = (a.due_date ?? '').localeCompare(b.due_date ?? '')
    else if (sortKey === 'created_at') cmp = a.created_at.localeCompare(b.created_at)
    return sortDir === 'asc' ? cmp : -cmp
  })

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey !== k ? null : sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />

  const TH = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => (
    <th
      onClick={() => handleSort(k)}
      className={`text-left text-xs font-medium text-gray-500 py-2.5 pr-4 cursor-pointer hover:text-gray-800 select-none ${className}`}
    >
      <div className="flex items-center gap-1">{label}<SortIcon k={k} /></div>
    </th>
  )

  return (
    <div className="h-full overflow-auto">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 bg-white z-10">
          <tr className="border-b border-gray-200">
            <th className="w-8 pl-4" />
            <TH k="title" label="Task name" className="pl-4" />
            <TH k="status" label="Status" className="w-32" />
            <TH k="priority" label="Priority" className="w-28" />
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-32">Assignee</th>
            <TH k="due_date" label="Due date" className="w-28" />
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-24">Time logged</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-20">Subtasks</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => {
            const totalTime = task.time_entries?.reduce((s, e) => s + e.duration, 0) ?? 0
            return (
              <tr
                key={task.id}
                onClick={() => openTaskModal(task.id)}
                className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="pl-4 py-3">
                  <div className={`w-4 h-4 rounded border-2 ${task.status === 'done' ? 'bg-black border-black' : 'border-gray-300'}`} />
                </td>
                <td className="py-3 pr-4 pl-4">
                  <span className={`text-sm ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900 font-medium'}`}>
                    {task.title}
                  </span>
                </td>
                <td className="py-3 pr-4"><StatusBadge status={task.status as TaskStatus} /></td>
                <td className="py-3 pr-4"><PriorityBadge priority={task.priority} /></td>
                <td className="py-3 pr-4">
                  {task.assignee_id
                    ? <span className="text-xs text-gray-600">Assigned</span>
                    : <span className="text-xs text-gray-300">—</span>}
                </td>
                <td className="py-3 pr-4 text-xs text-gray-500">
                  {task.due_date
                    ? <div className="flex items-center gap-1"><Calendar size={12} />{new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    : <span className="text-gray-300">—</span>}
                </td>
                <td className="py-3 pr-4 text-xs text-gray-500">
                  {totalTime > 0
                    ? <div className="flex items-center gap-1"><Clock size={12} />{Math.floor(totalTime / 60)}h {totalTime % 60}m</div>
                    : <span className="text-gray-300">—</span>}
                </td>
                <td className="py-3 pr-4 text-xs text-gray-500">
                  {task.subtasks?.length ? `${task.subtasks.filter((s) => s.status === 'done').length}/${task.subtasks.length}` : <span className="text-gray-300">—</span>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
