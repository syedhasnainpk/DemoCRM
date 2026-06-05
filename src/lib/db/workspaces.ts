import { supabase } from '../supabase'
import type { Workspace } from '../../types'

export async function getOrCreateWorkspace(userId: string): Promise<Workspace> {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at')
    .limit(1)
    .single()

  if (error || !data) {
    const { data: created, error: createErr } = await supabase
      .from('workspaces')
      .insert({ name: 'My Workspace', slug: `ws-${userId.slice(0, 8)}`, owner_id: userId })
      .select()
      .single()
    if (createErr) throw createErr
    return created
  }
  return data
}
