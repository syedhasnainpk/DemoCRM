import { supabase } from '../supabase'
import type { Space } from '../../types'

export async function fetchSpaces(workspaceId: string): Promise<Space[]> {
  const { data, error } = await supabase
    .from('spaces')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('position')
  if (error) throw error
  return data ?? []
}

export async function createSpace(workspaceId: string, name: string, color = '#000', icon = 'folder'): Promise<Space> {
  const { data, error } = await supabase
    .from('spaces')
    .insert({ workspace_id: workspaceId, name, color, icon })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateSpace(id: string, updates: Partial<Pick<Space, 'name' | 'color' | 'icon'>>): Promise<void> {
  const { error } = await supabase.from('spaces').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteSpace(id: string): Promise<void> {
  const { error } = await supabase.from('spaces').delete().eq('id', id)
  if (error) throw error
}
