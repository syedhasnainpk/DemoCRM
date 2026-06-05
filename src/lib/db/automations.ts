import { supabase } from '../supabase'
import type { Automation } from '../../types'

export async function fetchAutomations(workspaceId: string): Promise<Automation[]> {
  const { data, error } = await supabase
    .from('automations')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at')
  if (error) throw error
  return data ?? []
}

export async function createAutomation(
  workspaceId: string,
  name: string,
  triggerType: string,
  triggerConfig: Record<string, unknown>,
  actionType: string,
  actionConfig: Record<string, unknown>,
): Promise<Automation> {
  const { data, error } = await supabase
    .from('automations')
    .insert({
      workspace_id: workspaceId,
      name,
      trigger_type: triggerType,
      trigger_config: triggerConfig,
      action_type: actionType,
      action_config: actionConfig,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function toggleAutomation(id: string, enabled: boolean): Promise<void> {
  const { error } = await supabase.from('automations').update({ enabled }).eq('id', id)
  if (error) throw error
}

export async function deleteAutomation(id: string): Promise<void> {
  const { error } = await supabase.from('automations').delete().eq('id', id)
  if (error) throw error
}
