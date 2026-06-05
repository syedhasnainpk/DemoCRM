import type { Priority, TaskStatus } from '../../types'

const priorityStyles: Record<Priority, string> = {
  urgent: 'bg-black text-white',
  high: 'bg-gray-800 text-white',
  normal: 'bg-gray-200 text-gray-800',
  low: 'bg-gray-100 text-gray-500',
  none: 'bg-gray-50 text-gray-400',
}

const priorityDot: Record<Priority, string> = {
  urgent: 'bg-white',
  high: 'bg-gray-400',
  normal: 'bg-gray-500',
  low: 'bg-gray-400',
  none: 'bg-gray-300',
}

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-gray-100 text-gray-600 border border-gray-300',
  in_progress: 'bg-gray-800 text-white',
  in_review: 'bg-gray-600 text-white',
  done: 'bg-black text-white',
  cancelled: 'bg-gray-200 text-gray-400 line-through',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${priorityStyles[priority]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${priorityDot[priority]}`} />
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  )
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const label: Record<TaskStatus, string> = {
    todo: 'To Do',
    in_progress: 'In Progress',
    in_review: 'In Review',
    done: 'Done',
    cancelled: 'Cancelled',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusStyles[status]}`}>
      {label[status]}
    </span>
  )
}
