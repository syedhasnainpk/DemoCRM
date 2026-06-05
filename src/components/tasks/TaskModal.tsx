import { useState } from 'react'
import { X, Clock, Plus, Tag, Calendar, User } from 'lucide-react'
import type { Task } from '../../types'
import type { UpdateTaskInput } from '../../lib/db/tasks'
import { StatusBadge } from '../ui/Badge'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { useLogTime, useAddComment, useDeleteComment } from '../../hooks/useTasks'
import { useTask } from '../../hooks/useTasks'
import { useAuthStore } from '../../store/authStore'

interface TaskModalProps {
  task: Task
  onClose: () => void
  onUpdate?: (id: string, updates: UpdateTaskInput) => void
}

export function TaskModal({ task: initialTask, onClose, onUpdate }: TaskModalProps) {
  const { user } = useAuthStore()
  const [tab, setTab] = useState<'overview' | 'subtasks' | 'time' | 'comments'>('overview')
  const [logTime, setLogTime] = useState('')
  const [comment, setComment] = useState('')

  // Use live data if available (after mutations), fallback to prop
  const { data: liveTask } = useTask(initialTask.id)
  const task = liveTask ?? initialTask

  const logTimeMutation = useLogTime(task.id)
  const addCommentMutation = useAddComment(task.id)
  const deleteCommentMutation = useDeleteComment(task.id)

  const totalTime = task.time_entries?.reduce((s, e) => s + e.duration, 0) ?? 0

  const handleLogTime = async () => {
    const mins = parseInt(logTime)
    if (!mins || !user) return
    await logTimeMutation.mutateAsync({ duration: mins })
    setLogTime('')
  }

  const handleAddComment = async () => {
    if (!comment.trim() || !user) return
    await addCommentMutation.mutateAsync(comment.trim())
    setComment('')
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-2xl bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <StatusBadge status={task.status} />
            <span className="text-xs text-gray-400">#{task.id.slice(-6).toUpperCase()}</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-gray-100 cursor-pointer text-gray-400">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 pt-5 pb-4">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">{task.title}</h1>
            {task.description && <p className="text-sm text-gray-500 mt-2">{task.description}</p>}
          </div>

          {/* Metadata grid */}
          <div className="px-6 grid grid-cols-2 gap-4 pb-4 border-b border-gray-100">
            <MetaField label="Status" icon={<Clock size={13} />}>
              <select
                value={task.status}
                onChange={(e) => onUpdate?.(task.id, { status: e.target.value as Task['status'] })}
                className="text-sm border-0 outline-none bg-transparent cursor-pointer font-medium text-gray-700"
              >
                {(['todo', 'in_progress', 'in_review', 'done', 'cancelled'] as const).map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </MetaField>
            <MetaField label="Priority" icon={<User size={13} />}>
              <select
                value={task.priority}
                onChange={(e) => onUpdate?.(task.id, { priority: e.target.value as Task['priority'] })}
                className="text-sm border-0 outline-none bg-transparent cursor-pointer font-medium text-gray-700"
              >
                {(['urgent', 'high', 'normal', 'low', 'none'] as const).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </MetaField>
            <MetaField label="Due date" icon={<Calendar size={13} />}>
              <input
                type="date"
                defaultValue={task.due_date ?? ''}
                onBlur={(e) => onUpdate?.(task.id, { dueDate: e.target.value || null })}
                className="text-sm border-0 outline-none bg-transparent cursor-pointer text-gray-700"
              />
            </MetaField>
            <MetaField label="Time tracked" icon={<Clock size={13} />}>
              <span className="text-sm font-medium text-gray-900">{Math.floor(totalTime / 60)}h {totalTime % 60}m</span>
            </MetaField>
          </div>

          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="px-6 py-3 border-b border-gray-100 flex items-center gap-2 flex-wrap">
              <Tag size={14} className="text-gray-400" />
              {task.tags.map((tag) => (
                <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="px-6 flex gap-1 border-b border-gray-100 sticky top-0 bg-white z-10">
            {(['overview', 'subtasks', 'time', 'comments'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-3 py-2.5 text-xs font-medium capitalize transition-colors cursor-pointer border-b-2
                  ${tab === t ? 'border-black text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {t === 'time' ? 'Time Log' : t}
                {t === 'subtasks' && task.subtasks?.length ? ` (${task.subtasks.length})` : ''}
                {t === 'comments' && task.comments?.length ? ` (${task.comments.length})` : ''}
              </button>
            ))}
          </div>

          <div className="px-6 py-4">
            {tab === 'overview' && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-700">Description</h3>
                <div className="text-sm text-gray-500 min-h-20 bg-gray-50 rounded-lg p-3">
                  {task.description ?? <span className="italic text-gray-300">No description</span>}
                </div>
              </div>
            )}

            {tab === 'subtasks' && (
              <div className="space-y-2">
                {(task.subtasks ?? []).map((sub) => (
                  <div key={sub.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-4 h-4 rounded border-2 shrink-0 ${sub.status === 'done' ? 'bg-black border-black' : 'border-gray-300'}`} />
                    <span className={`text-sm flex-1 ${sub.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'}`}>{sub.title}</span>
                    <StatusBadge status={sub.status} />
                  </div>
                ))}
                {task.subtasks?.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">No subtasks</p>
                )}
                <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mt-2 cursor-pointer">
                  <Plus size={13} /> Add subtask
                </button>
              </div>
            )}

            {tab === 'time' && (
              <div className="space-y-4">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Log time (minutes)</label>
                    <input
                      type="number"
                      value={logTime}
                      onChange={(e) => setLogTime(e.target.value)}
                      placeholder="e.g. 60"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black"
                    />
                  </div>
                  <Button onClick={handleLogTime} size="md" disabled={logTimeMutation.isPending}>
                    {logTimeMutation.isPending ? 'Logging...' : 'Log'}
                  </Button>
                </div>
                <div className="space-y-2">
                  {(task.time_entries ?? []).map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Avatar name={user?.full_name ?? null} size="sm" />
                        <span className="text-xs text-gray-600">{entry.description ?? 'Time logged'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">{entry.logged_at}</span>
                        <span className="text-sm font-medium text-gray-900">{Math.floor(entry.duration / 60)}h {entry.duration % 60}m</span>
                      </div>
                    </div>
                  ))}
                  {!task.time_entries?.length && (
                    <p className="text-sm text-gray-400 text-center py-4">No time logged yet</p>
                  )}
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between text-sm">
                  <span className="text-gray-500">Total time</span>
                  <span className="font-semibold">{Math.floor(totalTime / 60)}h {totalTime % 60}m</span>
                </div>
              </div>
            )}

            {tab === 'comments' && (
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar name={user?.full_name ?? null} size="sm" />
                  <div className="flex-1">
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Write a comment..."
                      rows={3}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-black resize-none"
                    />
                    <div className="flex justify-end mt-2">
                      <Button size="sm" disabled={!comment.trim() || addCommentMutation.isPending} onClick={handleAddComment}>
                        {addCommentMutation.isPending ? 'Posting...' : 'Post comment'}
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  {(task.comments ?? []).map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <Avatar name={c.user?.full_name ?? null} size="sm" />
                      <div className="flex-1 bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-gray-700">{c.user?.full_name ?? 'User'}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
                            {c.user_id === user?.id && (
                              <button onClick={() => deleteCommentMutation.mutate(c.id)} className="text-xs text-gray-400 hover:text-red-500 cursor-pointer">×</button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-700">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  {!task.comments?.length && (
                    <p className="text-sm text-gray-400 text-center py-4">No comments yet</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function MetaField({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1 text-xs text-gray-400">{icon}{label}</div>
      {children}
    </div>
  )
}
