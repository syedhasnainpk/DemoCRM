import { supabase } from '../supabase'
import type { Folder } from '../../types'

export async function fetchFolders(spaceId: string): Promise<Folder[]> {
  const { data, error } = await supabase
    .from('folders')
    .select('*')
    .eq('space_id', spaceId)
    .order('position')
  if (error) throw error
  return data ?? []
}

export async function fetchAllFolders(spaceIds: string[]): Promise<Folder[]> {
  if (spaceIds.length === 0) return []
  const { data, error } = await supabase
    .from('folders')
    .select('*')
    .in('space_id', spaceIds)
    .order('position')
  if (error) throw error
  return data ?? []
}

export async function createFolder(spaceId: string, name: string): Promise<Folder> {
  const { data, error } = await supabase
    .from('folders')
    .insert({ space_id: spaceId, name })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateFolder(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('folders').update({ name }).eq('id', id)
  if (error) throw error
}

export async function deleteFolder(id: string): Promise<void> {
  const { error } = await supabase.from('folders').delete().eq('id', id)
  if (error) throw error
}
