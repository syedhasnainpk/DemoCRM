import { useState } from 'react'
import { X, Calendar, Flag } from 'lucide-react'
import { Button } from '../ui/Button'
import type { Priority, TaskStatus } from '../../types'
import type { CreateTaskInput } from '../../lib/db/tasks'

interface Props {
  listId: string
  userId: string
  onClose: () => void
  onSave: (input: Omit<CreateTaskInput, 'createdBy'>) => Promise<void>
}

const priorities: Priority[] = ['urgent', 'high', 'normal', 'low', 'none']
const statuses: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done']


export function NewTaskModal({ listId, onClose, onSave }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<Priority>('normal')
  const [dueDate, setDueDate] = useState('')
  const [estimatedTime, setEstimatedTime] = useState('')
  const [tags, setTags] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    try {
      await onSave({
        listId,
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        dueDate: dueDate || undefined,

        estimatedTime: estimatedTime ? parseInt(estimatedTime) : undefined,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900">New Task</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-100 cursor-pointer text-gray-400">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Task title"
            className="w-full text-base font-medium text-gray-900 placeholder:text-gray-300 outline-none border-0"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="w-full text-sm text-gray-600 placeholder:text-gray-300 outline-none border-0 resize-none"
          />

          {/* Meta row */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
            {/* Status */}
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="px-2 py-1 text-xs border border-gray-200 rounded-md outline-none focus:border-black bg-white cursor-pointer">
              {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>

            {/* Priority */}
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}
              className="px-2 py-1 text-xs border border-gray-200 rounded-md outline-none focus:border-black bg-white cursor-pointer">
              {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>

            {/* Due date */}
            <div className="flex items-center gap-1 px-2 py-1 border border-gray-200 rounded-md text-xs text-gray-500">
              <Calendar size={12} />
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className="outline-none bg-transparent cursor-pointer text-xs" />
            </div>

            {/* Estimated time */}
            <div className="flex items-center gap-1 px-2 py-1 border border-gray-200 rounded-md text-xs text-gray-500">
              <Flag size={12} />
              <input type="number" value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)}
                placeholder="Est. (min)" className="outline-none bg-transparent w-20 text-xs" />
            </div>
          </div>

          {/* Tags */}
          <input value={tags} onChange={(e) => setTags(e.target.value)}
            placeholder="Tags (comma separated)"
            className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-md outline-none focus:border-black placeholder:text-gray-300" />
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-gray-100">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSave} disabled={!title.trim() || saving}>
            {saving ? 'Saving...' : 'Create task'}
          </Button>
        </div>
      </div>
    </div>
  )
}
