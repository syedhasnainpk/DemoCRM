import { supabase } from '../supabase'
import type { Task, Priority, TaskStatus } from '../../types'


function buildQuery(listId: string) {
  return supabase
    .from('tasks')
    .select(`
      *,
      subtasks:tasks!parent_id(*,time_entries(*)),
      time_entries(*),
      comments(*, user:profiles(*))
    `)
    .eq('list_id', listId)
    .is('parent_id', null)
    .order('position')
}

export async function fetchTasks(listId: string): Promise<Task[]> {
  const { data, error } = await buildQuery(listId)
  if (error) throw error
  return (data ?? []) as Task[]
}

export async function fetchAllTasks(listIds: string[]): Promise<Task[]> {
  if (listIds.length === 0) return []
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      subtasks:tasks!parent_id(*,time_entries(*)),
      time_entries(*),
      comments(*, user:profiles(*))
    `)
    .in('list_id', listIds)
    .is('parent_id', null)
    .order('position')
  if (error) throw error
  return (data ?? []) as Task[]
}

export async function fetchTask(id: string): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      subtasks:tasks!parent_id(*,time_entries(*)),
      time_entries(*),
      comments(*, user:profiles(*))
    `)
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Task
}

export interface CreateTaskInput {
  listId: string
  title: string
  description?: string
  status?: TaskStatus
  priority?: Priority
  assigneeId?: string
  dueDate?: string
  startDate?: string
  parentId?: string
  estimatedTime?: number
  tags?: string[]
  createdBy: string
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      list_id: input.listId,
      title: input.title,
      description: input.description ?? null,
      status: input.status ?? 'todo',
      priority: input.priority ?? 'normal',
      assignee_id: input.assigneeId ?? null,
      due_date: input.dueDate ?? null,
      start_date: input.startDate ?? null,
      parent_id: input.parentId ?? null,
      estimated_time: input.estimatedTime ?? null,
      tags: input.tags ?? [],
      created_by: input.createdBy,
    })
    .select()
    .single()
  if (error) throw error
  return data as Task
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  status?: TaskStatus
  priority?: Priority
  assigneeId?: string | null
  dueDate?: string | null
  startDate?: string | null
  estimatedTime?: number | null
  tags?: string[]
}

export async function updateTask(id: string, updates: UpdateTaskInput): Promise<void> {
  const payload: Record<string, unknown> = {}
  if (updates.title !== undefined) payload.title = updates.title
  if (updates.description !== undefined) payload.description = updates.description
  if (updates.status !== undefined) payload.status = updates.status
  if (updates.priority !== undefined) payload.priority = updates.priority
  if ('assigneeId' in updates) payload.assignee_id = updates.assigneeId
  if ('dueDate' in updates) payload.due_date = updates.dueDate
  if ('startDate' in updates) payload.start_date = updates.startDate
  if ('estimatedTime' in updates) payload.estimated_time = updates.estimatedTime
  if (updates.tags !== undefined) payload.tags = updates.tags

  const { error } = await supabase.from('tasks').update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function reorderTask(id: string, newPosition: number): Promise<void> {
  const { error } = await supabase.from('tasks').update({ position: newPosition }).eq('id', id)
  if (error) throw error
}
