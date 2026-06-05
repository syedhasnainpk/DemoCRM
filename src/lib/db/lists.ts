import { supabase } from '../supabase'
import type { TaskList } from '../../types'

export async function fetchLists(spaceIds: string[]): Promise<TaskList[]> {
  if (spaceIds.length === 0) return []
  const { data, error } = await supabase
    .from('task_lists')
    .select('*')
    .in('space_id', spaceIds)
    .order('position')
  if (error) throw error
  return data ?? []
}

export async function createList(spaceId: string, folderId: string | null, name: string): Promise<TaskList> {
  const { data, error } = await supabase
    .from('task_lists')
    .insert({ space_id: spaceId, folder_id: folderId, name })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateList(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('task_lists').update({ name }).eq('id', id)
  if (error) throw error
}

export async function deleteList(id: string): Promise<void> {
  const { error } = await supabase.from('task_lists').delete().eq('id', id)
  if (error) throw error
}
