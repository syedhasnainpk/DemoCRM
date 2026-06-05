import { useState } from 'react'
import { DndContext, DragOverlay, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, TaskStatus } from '../../types'
import type { UpdateTaskInput } from '../../lib/db/tasks'
import { PriorityBadge } from '../ui/Badge'
import { Avatar } from '../ui/Avatar'
import { mockProfile } from '../../lib/mockData'
import { Plus, Calendar, GripVertical } from 'lucide-react'
import { useAppStore } from '../../store/appStore'

const columns: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'in_review', label: 'In Review' },
  { key: 'done', label: 'Done' },
]

function TaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const { openTaskModal } = useAppStore()

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      onClick={() => openTaskModal(task.id)}
      className="bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:border-gray-400 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-gray-900 leading-snug">{task.title}</p>
        <button {...attributes} {...listeners} className="opacity-0 group-hover:opacity-100 p-0.5 cursor-grab text-gray-300 hover:text-gray-500 shrink-0" onClick={(e) => e.stopPropagation()}>
          <GripVertical size={14} />
        </button>
      </div>
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{tag}</span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <PriorityBadge priority={task.priority} />
        <div className="flex items-center gap-2">
          {task.due_date && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar size={11} />
              {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
          {task.assignee_id && <Avatar name={mockProfile.full_name} size="sm" />}
        </div>
      </div>
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="flex-1 bg-gray-100 rounded-full h-1">
              <div
                className="bg-black h-1 rounded-full"
                style={{ width: `${(task.subtasks.filter((s) => s.status === 'done').length / task.subtasks.length) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-400">
              {task.subtasks.filter((s) => s.status === 'done').length}/{task.subtasks.length}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function BoardView({ tasks, onUpdateTask }: { tasks: Task[]; onUpdateTask?: (id: string, updates: UpdateTaskInput) => void }) {
  const [tasksByStatus, setTasksByStatus] = useState<Record<string, Task[]>>(() => {
    const map: Record<string, Task[]> = {}
    columns.forEach(({ key }) => { map[key] = tasks.filter((t) => t.status === key && !t.parent_id) })
    return map
  })
  const [dragging, setDragging] = useState<Task | null>(null)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const taskId = active.id as string
    const targetCol = over.id as TaskStatus
    setTasksByStatus((prev) => {
      const next = { ...prev }
      const fromCol = Object.keys(next).find((col) => next[col].some((t) => t.id === taskId))
      if (!fromCol || fromCol === targetCol) return prev
      const task = next[fromCol].find((t) => t.id === taskId)!
      next[fromCol] = next[fromCol].filter((t) => t.id !== taskId)
      next[targetCol] = [...next[targetCol], { ...task, status: targetCol as TaskStatus }]
      onUpdateTask?.(taskId, { status: targetCol as TaskStatus })
      return next
    })
    setDragging(null)
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} onDragStart={(e) => {
      const allTasks = Object.values(tasksByStatus).flat()
      setDragging(allTasks.find((t) => t.id === e.active.id) ?? null)
    }}>
      <div className="h-full flex gap-4 p-4 overflow-x-auto">
        {columns.map(({ key, label }) => {
          const colTasks = tasksByStatus[key] ?? []
          return (
            <SortableContext key={key} id={key} items={colTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col w-72 shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-700">{label}</span>
                    <span className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>
                  <button className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 cursor-pointer">
                    <Plus size={14} />
                  </button>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto">
                  {colTasks.map((task) => <TaskCard key={task.id} task={task} />)}
                </div>
              </div>
            </SortableContext>
          )
        })}
      </div>
      <DragOverlay>
        {dragging && (
          <div className="bg-white rounded-lg border border-gray-300 shadow-xl p-3 w-72 rotate-2">
            <p className="text-sm font-medium text-gray-900">{dragging.title}</p>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
