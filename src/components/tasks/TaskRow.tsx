import { useState } from 'react'
import { ChevronRight, ChevronDown, MoreHorizontal, Calendar, Clock, Trash2 } from 'lucide-react'
import type { Task } from '../../types'
import type { UpdateTaskInput } from '../../lib/db/tasks'
import { PriorityBadge, StatusBadge } from '../ui/Badge'
import { useAppStore } from '../../store/appStore'

import { Dropdown } from '../ui/Dropdown'

interface TaskRowProps {
  task: Task
  level?: number
  onUpdate?: (id: string, updates: UpdateTaskInput) => void
  onDelete?: (id: string) => void
}

export function TaskRow({ task, level = 0, onUpdate, onDelete }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false)
  const { openTaskModal } = useAppStore()
  const hasSubtasks = task.subtasks && task.subtasks.length > 0
  const totalTime = task.time_entries?.reduce((sum, e) => sum + e.duration, 0) ?? 0

  return (
    <>
      <tr
        className="group border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
        onClick={() => openTaskModal(task.id)}
      >
        <td className="py-2.5 pl-4 pr-2 w-6">
          <div className="w-4 h-4 rounded border-2 border-gray-300 group-hover:border-gray-500 transition-colors"
            style={{ background: task.status === 'done' ? '#000' : '' }}
          />
        </td>
        <td className="py-2.5 pr-4">
          <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 20}px` }}>
            {hasSubtasks ? (
              <button onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v) }}
                className="p-0.5 rounded hover:bg-gray-200 cursor-pointer text-gray-400">
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <span className="w-5" />
            )}
            <span className={`text-sm ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
              {task.title}
            </span>
            {task.tags.length > 0 && (
              <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{task.tags[0]}</span>
            )}
          </div>
        </td>
        <td className="py-2.5 pr-4">
          <StatusBadge status={task.status} />
        </td>
        <td className="py-2.5 pr-4">
          <PriorityBadge priority={task.priority} />
        </td>
        <td className="py-2.5 pr-4 text-xs text-gray-500">
          <span className="text-gray-300">Unassigned</span>
        </td>
        <td className="py-2.5 pr-4 text-xs text-gray-500">
          {task.due_date ? (
            <div className="flex items-center gap-1">
              <Calendar size={12} />
              {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
          ) : (
            <span className="text-gray-300">—</span>
          )}
        </td>
        <td className="py-2.5 pr-4 text-xs text-gray-500">
          {totalTime > 0 ? (
            <div className="flex items-center gap-1">
              <Clock size={12} />
              {Math.floor(totalTime / 60)}h {totalTime % 60}m
            </div>
          ) : (
            <span className="text-gray-300">—</span>
          )}
        </td>
        <td className="py-2.5 pr-4" onClick={(e) => e.stopPropagation()}>
          <Dropdown
            align="right"
            trigger={
              <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 cursor-pointer text-gray-400">
                <MoreHorizontal size={14} />
              </div>
            }
            items={[
              { label: 'Mark done', onClick: () => onUpdate?.(task.id, { status: 'done' }) },
              { label: 'Mark in progress', onClick: () => onUpdate?.(task.id, { status: 'in_progress' }) },
              { label: 'Delete', icon: <Trash2 size={13} />, danger: true, onClick: () => onDelete?.(task.id) },
            ]}
          />
        </td>
      </tr>
      {expanded && task.subtasks?.map((sub) => (
        <TaskRow key={sub.id} task={sub} level={level + 1} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </>
  )
}
