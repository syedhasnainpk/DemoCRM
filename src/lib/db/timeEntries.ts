import { supabase } from '../supabase'
import type { TimeEntry } from '../../types'

export async function fetchTimeEntries(userId: string): Promise<TimeEntry[]> {
  const { data, error } = await supabase
    .from('time_entries')
    .select('*')
    .eq('user_id', userId)
    .order('logged_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function fetchTaskTimeEntries(taskId: string): Promise<TimeEntry[]> {
  const { data, error } = await supabase
    .from('time_entries')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function logTime(taskId: string, userId: string, duration: number, description?: string): Promise<TimeEntry> {
  const { data, error } = await supabase
    .from('time_entries')
    .insert({
      task_id: taskId,
      user_id: userId,
      duration,
      description: description ?? null,
      logged_at: new Date().toISOString().split('T')[0],
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTimeEntry(id: string): Promise<void> {
  const { error } = await supabase.from('time_entries').delete().eq('id', id)
  if (error) throw error
}
