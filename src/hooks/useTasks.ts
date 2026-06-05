import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DEMO_MODE } from '../lib/supabase'
import { mockTasks, mockTimeEntries } from '../lib/mockData'
import {
  fetchTasks, fetchAllTasks, fetchTask,
  createTask, updateTask, deleteTask,
  type CreateTaskInput, type UpdateTaskInput,
} from '../lib/db/tasks'
import { logTime, fetchTimeEntries, deleteTimeEntry } from '../lib/db/timeEntries'
import { addComment, deleteComment } from '../lib/db/comments'
import { useAuthStore } from '../store/authStore'
import type { Task, TimeEntry } from '../types'

// ── In-memory store for demo mutations ───────────────────────────────────────
let demoTasks = [...mockTasks]
let demoTimeEntries = [...mockTimeEntries]

function getDemoTasks(listId: string) {
  return demoTasks.filter((t) => t.list_id === listId && !t.parent_id)
}
function getAllDemoTasks(listIds: string[]) {
  return demoTasks.filter((t) => listIds.includes(t.list_id) && !t.parent_id)
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useTasks(listId: string | null) {
  return useQuery<Task[]>({
    queryKey: ['tasks', 'list', listId],
    queryFn: DEMO_MODE ? async () => getDemoTasks(listId!) : () => fetchTasks(listId!),
    enabled: !!listId,
  })
}

export function useAllTasks(listIds: string[]) {
  return useQuery<Task[]>({
    queryKey: ['tasks', 'all', ...listIds],
    queryFn: DEMO_MODE ? async () => getAllDemoTasks(listIds) : () => fetchAllTasks(listIds),
    enabled: listIds.length > 0,
  })
}

export function useTask(id: string | null) {
  return useQuery<Task>({
    queryKey: ['task', id],
    queryFn: DEMO_MODE
      ? async () => {
          const t = demoTasks.find((t) => t.id === id) ?? demoTasks.flatMap((t) => t.subtasks ?? []).find((t) => t.id === id)
          if (!t) throw new Error('Task not found')
          return t
        }
      : () => fetchTask(id!),
    enabled: !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateTask(listId: string) {
  const qc = useQueryClient()
  const { user } = useAuthStore()
  return useMutation({
    mutationFn: (input: Omit<CreateTaskInput, 'createdBy'>) => {
      if (DEMO_MODE) {
        const t: Task = {
          id: `task-${Date.now()}`,
          list_id: input.listId,
          title: input.title,
          description: input.description ?? null,
          status: input.status ?? 'todo',
          priority: input.priority ?? 'normal',
          assignee_id: input.assigneeId ?? null,
          due_date: input.dueDate ?? null,
          start_date: input.startDate ?? null,
          parent_id: input.parentId ?? null,
          position: demoTasks.length,
          estimated_time: input.estimatedTime ?? null,
          tags: input.tags ?? [],
          created_by: 'user-1',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          time_entries: [],
          comments: [],
        }
        demoTasks = [...demoTasks, t]
        return Promise.resolve(t)
      }
      return createTask({ ...input, createdBy: user!.id })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', 'list', listId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'all'] })
    },
  })
}

export function useUpdateTask(listId: string | null, taskId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & UpdateTaskInput) => {
      if (DEMO_MODE) {
        demoTasks = demoTasks.map((t) => {
          if (t.id === id) return { ...t, ...mapUpdates(updates), updated_at: new Date().toISOString() }
          if (t.subtasks) return { ...t, subtasks: t.subtasks.map((s) => s.id === id ? { ...s, ...mapUpdates(updates) } : s) }
          return t
        })
        return Promise.resolve()
      }
      return updateTask(id, updates)
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['tasks', 'list', listId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'all'] })
      qc.invalidateQueries({ queryKey: ['task', taskId ?? id] })
    },
  })
}

function mapUpdates(u: UpdateTaskInput): Partial<Task> {
  const mapped: Partial<Task> = {}
  if (u.title !== undefined) mapped.title = u.title
  if (u.description !== undefined) mapped.description = u.description
  if (u.status !== undefined) mapped.status = u.status
  if (u.priority !== undefined) mapped.priority = u.priority
  if ('assigneeId' in u) mapped.assignee_id = u.assigneeId ?? null
  if ('dueDate' in u) mapped.due_date = u.dueDate ?? null
  if ('startDate' in u) mapped.start_date = u.startDate ?? null
  if ('estimatedTime' in u) mapped.estimated_time = u.estimatedTime ?? null
  if (u.tags !== undefined) mapped.tags = u.tags
  return mapped
}

export function useDeleteTask(listId: string | null) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => {
      if (DEMO_MODE) { demoTasks = demoTasks.filter((t) => t.id !== id); return Promise.resolve() }
      return deleteTask(id)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', 'list', listId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'all'] })
    },
  })
}

// ── Time entries ──────────────────────────────────────────────────────────────
export function useLogTime(taskId: string) {
  const qc = useQueryClient()
  const { user } = useAuthStore()
  return useMutation({
    mutationFn: ({ duration, description }: { duration: number; description?: string }) => {
      if (DEMO_MODE) {
        const entry: TimeEntry = {
          id: `te-${Date.now()}`, task_id: taskId, user_id: 'user-1',
          duration, description: description ?? null,
          logged_at: new Date().toISOString().split('T')[0], created_at: '',
        }
        demoTasks = demoTasks.map((t) =>
          t.id === taskId ? { ...t, time_entries: [...(t.time_entries ?? []), entry] } : t,
        )
        demoTimeEntries = [entry, ...demoTimeEntries]
        return Promise.resolve(entry)
      }
      return logTime(taskId, user!.id, duration, description)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['task', taskId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'list'] })
      qc.invalidateQueries({ queryKey: ['tasks', 'all'] })
      qc.invalidateQueries({ queryKey: ['time-entries'] })
    },
  })
}

export function useDeleteTimeEntry(taskId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => {
      if (DEMO_MODE) {
        demoTimeEntries = demoTimeEntries.filter((e) => e.id !== id)
        demoTasks = demoTasks.map((t) =>
          t.id === taskId ? { ...t, time_entries: (t.time_entries ?? []).filter((e) => e.id !== id) } : t,
        )
        return Promise.resolve()
      }
      return deleteTimeEntry(id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task', taskId] }),
  })
}

export function useAddComment(taskId: string) {
  const qc = useQueryClient()
  const { user } = useAuthStore()
  return useMutation({
    mutationFn: (content: string) => {
      if (DEMO_MODE) {
        const c = { id: `c-${Date.now()}`, task_id: taskId, user_id: 'user-1', content, created_at: new Date().toISOString(), user: { id: 'user-1', email: 'demo@workspace.com', full_name: 'Alex Johnson', avatar_url: null, role: 'admin' as const } }
        demoTasks = demoTasks.map((t) =>
          t.id === taskId ? { ...t, comments: [...(t.comments ?? []), c] } : t,
        )
        return Promise.resolve(c)
      }
      return addComment(taskId, user!.id, content)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task', taskId] }),
  })
}

export function useDeleteComment(taskId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => {
      if (DEMO_MODE) {
        demoTasks = demoTasks.map((t) =>
          t.id === taskId ? { ...t, comments: (t.comments ?? []).filter((c) => c.id !== id) } : t,
        )
        return Promise.resolve()
      }
      return deleteComment(id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task', taskId] }),
  })
}

export function useTimeEntries() {
  const { user } = useAuthStore()
  return useQuery<TimeEntry[]>({
    queryKey: ['time-entries', user?.id],
    queryFn: DEMO_MODE ? async () => demoTimeEntries : () => fetchTimeEntries(user!.id),
    enabled: !!user,
  })
}
