import { useState } from 'react'
import { Zap, Plus, ToggleLeft, ToggleRight, Trash2, ChevronDown, Loader2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { useAutomations, useCreateAutomation, useToggleAutomation, useDeleteAutomation } from '../hooks/useAutomations'
import { useWorkspace } from '../hooks/useWorkspace'

const triggerOptions = [
  'When task is created',
  'When status changes',
  'When priority is set to Urgent',
  'When due date is tomorrow',
  'When all subtasks are done',
  'When assignee is changed',
]

const actionOptions = [
  'Set status to Done',
  'Set priority to Urgent',
  'Assign to me',
  'Send notification',
  'Move to another list',
  'Add a tag',
]

export function Automations() {
  const { data: workspace } = useWorkspace()
  const { data: automations = [], isLoading } = useAutomations(workspace?.id)
  const createAuto = useCreateAutomation(workspace?.id ?? '')
  const toggleAuto = useToggleAutomation(workspace?.id ?? '')
  const deleteAuto = useDeleteAutomation(workspace?.id ?? '')

  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newTrigger, setNewTrigger] = useState(triggerOptions[0])
  const [newAction, setNewAction] = useState(actionOptions[0])

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createAuto.mutateAsync({
      name: newName.trim(),
      triggerType: newTrigger,
      triggerConfig: {},
      actionType: newAction,
      actionConfig: {},
    })
    setShowModal(false)
    setNewName('')
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Automations</h1>
          <p className="text-sm text-gray-500">Automate repetitive tasks with rules</p>
        </div>
        <Button onClick={() => setShowModal(true)} disabled={!workspace}>
          <Plus size={15} /> New Automation
        </Button>
      </div>

      {/* Banner */}
      <div className="bg-gray-900 text-white rounded-xl p-4 mb-6 flex items-center gap-4">
        <Zap size={24} className="shrink-0 text-gray-400" />
        <div>
          <div className="font-semibold text-sm">Automate your workflow</div>
          <div className="text-xs text-gray-400 mt-0.5">Create rules that trigger actions automatically when conditions are met.</div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-gray-300" /></div>
      ) : (
        <div className="space-y-3">
          {automations.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <Zap size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 text-sm font-medium">No automations yet</p>
              <p className="text-xs text-gray-400 mt-1">Create your first rule to get started</p>
            </div>
          )}
          {automations.map((rule) => (
            <div key={rule.id} className={`bg-white rounded-xl border p-4 transition-all ${rule.enabled ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap size={15} className={rule.enabled ? 'text-gray-900' : 'text-gray-300'} />
                    <span className="text-sm font-semibold text-gray-900">{rule.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium">WHEN</span>
                    <span className="text-gray-700">{rule.trigger_type}</span>
                    <span className="text-gray-400">→</span>
                    <span className="bg-black text-white px-2 py-1 rounded-md font-medium">THEN</span>
                    <span className="text-gray-700">{rule.action_type}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleAuto.mutate({ id: rule.id, enabled: !rule.enabled })} className="cursor-pointer text-gray-400 hover:text-gray-700 transition-colors">
                    {rule.enabled ? <ToggleRight size={24} className="text-black" /> : <ToggleLeft size={24} />}
                  </button>
                  <button onClick={() => deleteAuto.mutate(rule.id)} className="p-1.5 rounded-md hover:bg-red-50 text-gray-300 hover:text-red-500 cursor-pointer transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Automation">
        <div className="p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Rule name</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Auto-close stale tasks"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">When (trigger)</label>
            <div className="relative">
              <select value={newTrigger} onChange={(e) => setNewTrigger(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black appearance-none bg-white pr-8">
                {triggerOptions.map((o) => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Then (action)</label>
            <div className="relative">
              <select value={newAction} onChange={(e) => setNewAction(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black appearance-none bg-white pr-8">
                {actionOptions.map((o) => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newName.trim() || createAuto.isPending}>
              {createAuto.isPending ? 'Creating...' : 'Create automation'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
