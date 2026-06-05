import type { Task } from '../../types'
import type { UpdateTaskInput } from '../../lib/db/tasks'
import { TaskRow } from './TaskRow'
import { Plus } from 'lucide-react'

interface ListViewProps {
  tasks: Task[]
  onUpdateTask?: (id: string, updates: UpdateTaskInput) => void
  onDeleteTask?: (id: string) => void
}

const statusGroups = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'in_review', label: 'In Review' },
  { key: 'done', label: 'Done' },
] as const

export function ListView({ tasks, onUpdateTask, onDeleteTask }: ListViewProps) {
  return (
    <div className="h-full overflow-y-auto">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 bg-white z-10">
          <tr className="border-b border-gray-200">
            <th className="w-6 pl-4 pr-2 py-2.5" />
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4">Task name</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-32">Status</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-28">Priority</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-32">Assignee</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-28">Due date</th>
            <th className="text-left text-xs font-medium text-gray-500 py-2.5 pr-4 w-24">Time</th>
            <th className="w-8 pr-4" />
          </tr>
        </thead>
        <tbody>
          {statusGroups.map(({ key, label }) => {
            const grouped = tasks.filter((t) => t.status === key && !t.parent_id)
            if (grouped.length === 0) return null
            return (
              <>
                <tr key={key} className="bg-gray-50">
                  <td colSpan={8} className="pl-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
                      <span className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full">{grouped.length}</span>
                    </div>
                  </td>
                </tr>
                {grouped.map((task) => <TaskRow key={task.id} task={task} onUpdate={onUpdateTask} onDelete={onDeleteTask} />)}
                <tr className="border-b border-gray-100">
                  <td colSpan={8} className="pl-10 py-2">
                    <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
                      <Plus size={13} /> Add task
                    </button>
                  </td>
                </tr>
              </>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
