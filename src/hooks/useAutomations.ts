import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DEMO_MODE } from '../lib/supabase'
import {
  fetchAutomations, createAutomation,
  toggleAutomation, deleteAutomation,
} from '../lib/db/automations'
import type { Automation } from '../types'

const seedAutomations: Automation[] = [
  { id: 'auto-1', workspace_id: 'ws-1', name: 'Auto-assign urgent tasks', trigger_type: 'When priority is set to Urgent', trigger_config: {}, action_type: 'Assign to me', action_config: {}, enabled: true, created_at: '2026-06-01' },
  { id: 'auto-2', workspace_id: 'ws-1', name: 'Notify on due date', trigger_type: 'When due date is tomorrow', trigger_config: {}, action_type: 'Send notification', action_config: {}, enabled: true, created_at: '2026-06-01' },
  { id: 'auto-3', workspace_id: 'ws-1', name: 'Close completed tasks', trigger_type: 'When all subtasks are done', trigger_config: {}, action_type: 'Set status to Done', action_config: {}, enabled: false, created_at: '2026-06-02' },
  { id: 'auto-4', workspace_id: 'ws-1', name: 'Escalate blocked tasks', trigger_type: 'When status changes', trigger_config: {}, action_type: 'Set priority to Urgent', action_config: {}, enabled: true, created_at: '2026-06-03' },
]

let demoAutomations = [...seedAutomations]

export function useAutomations(workspaceId: string | undefined) {
  return useQuery<Automation[]>({
    queryKey: ['automations', workspaceId],
    queryFn: DEMO_MODE ? async () => demoAutomations : () => fetchAutomations(workspaceId!),
    enabled: !!workspaceId,
  })
}

export function useCreateAutomation(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ name, triggerType, triggerConfig, actionType, actionConfig }: {
      name: string; triggerType: string; triggerConfig: Record<string, unknown>
      actionType: string; actionConfig: Record<string, unknown>
    }) => {
      if (DEMO_MODE) {
        const a: Automation = { id: `auto-${Date.now()}`, workspace_id: workspaceId, name, trigger_type: triggerType, trigger_config: triggerConfig, action_type: actionType, action_config: actionConfig, enabled: true, created_at: new Date().toISOString() }
        demoAutomations = [...demoAutomations, a]
        return Promise.resolve(a)
      }
      return createAutomation(workspaceId, name, triggerType, triggerConfig, actionType, actionConfig)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['automations', workspaceId] }),
  })
}

export function useToggleAutomation(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => {
      if (DEMO_MODE) { demoAutomations = demoAutomations.map((a) => a.id === id ? { ...a, enabled } : a); return Promise.resolve() }
      return toggleAutomation(id, enabled)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['automations', workspaceId] }),
  })
}

export function useDeleteAutomation(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => {
      if (DEMO_MODE) { demoAutomations = demoAutomations.filter((a) => a.id !== id); return Promise.resolve() }
      return deleteAutomation(id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['automations', workspaceId] }),
  })
}
