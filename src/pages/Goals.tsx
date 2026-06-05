import { useState } from 'react'
import { Plus, Target, Trash2, ChevronDown, ChevronRight, Edit2 } from 'lucide-react'
import type { Goal, KeyResult, GoalStatus } from '../types'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'

const statusColors: Record<GoalStatus, string> = {
  on_track: 'bg-black text-white',
  at_risk: 'bg-gray-600 text-white',
  off_track: 'bg-gray-400 text-white',
  done: 'bg-gray-900 text-white',
}
const statusLabels: Record<GoalStatus, string> = {
  on_track: 'On Track', at_risk: 'At Risk', off_track: 'Off Track', done: 'Done',
}

const seedGoals: Goal[] = [
  {
    id: 'goal-1', workspace_id: 'ws-1', name: 'Launch Product v1.0', status: 'on_track',
    description: 'Complete and ship the first production release to customers.',
    due_date: '2026-08-31', owner_id: 'user-1', created_at: '2026-06-01',
    key_results: [
      { id: 'kr-1', goal_id: 'goal-1', title: 'Complete all P0 features', target: 20, current: 14, unit: 'features', created_at: '' },
      { id: 'kr-2', goal_id: 'goal-1', title: 'Achieve < 2s page load time', target: 2, current: 1.4, unit: 'seconds', created_at: '' },
      { id: 'kr-3', goal_id: 'goal-1', title: 'Pass security audit', target: 1, current: 0, unit: 'audit', created_at: '' },
    ],
  },
  {
    id: 'goal-2', workspace_id: 'ws-1', name: 'Grow to 50 Clients', status: 'at_risk',
    description: 'Onboard 50 paying clients before end of year.',
    due_date: '2026-12-31', owner_id: 'user-1', created_at: '2026-06-01',
    key_results: [
      { id: 'kr-4', goal_id: 'goal-2', title: 'Qualified leads in pipeline', target: 200, current: 73, unit: 'leads', created_at: '' },
      { id: 'kr-5', goal_id: 'goal-2', title: 'Closed deals', target: 50, current: 8, unit: 'clients', created_at: '' },
    ],
  },
  {
    id: 'goal-3', workspace_id: 'ws-1', name: 'Build High-Performing Team', status: 'on_track',
    description: 'Hire key roles and establish strong team culture.',
    due_date: '2026-09-30', owner_id: 'user-1', created_at: '2026-06-01',
    key_results: [
      { id: 'kr-6', goal_id: 'goal-3', title: 'Open roles filled', target: 5, current: 3, unit: 'hires', created_at: '' },
      { id: 'kr-7', goal_id: 'goal-3', title: 'Employee NPS score', target: 8, current: 7.2, unit: '/10', created_at: '' },
    ],
  },
]

function calcProgress(krs: KeyResult[]): number {
  if (!krs.length) return 0
  const total = krs.reduce((s, kr) => s + Math.min(kr.current / kr.target, 1), 0)
  return Math.round((total / krs.length) * 100)
}

export function Goals() {
  const [goals, setGoals] = useState<Goal[]>(seedGoals)
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['goal-1']))
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newDue, setNewDue] = useState('')
  const [_editKR, setEditKR] = useState<{ goalId: string; kr: KeyResult } | null>(null)

  const toggle = (id: string) => setExpanded((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const addGoal = () => {
    if (!newName.trim()) return
    const g: Goal = {
      id: `goal-${Date.now()}`, workspace_id: 'ws-1', name: newName, description: newDesc || null,
      status: 'on_track', due_date: newDue || null, owner_id: 'user-1',
      created_at: new Date().toISOString(), key_results: [],
    }
    setGoals((gs) => [...gs, g])
    setShowModal(false); setNewName(''); setNewDesc(''); setNewDue('')
  }

  const deleteGoal = (id: string) => setGoals((gs) => gs.filter((g) => g.id !== id))

  const addKR = (goalId: string) => {
    const title = prompt('Key result title:')
    if (!title) return
    const target = parseFloat(prompt('Target value:') ?? '100')
    const unit = prompt('Unit (e.g. features, %, clients):') ?? ''
    const kr: KeyResult = { id: `kr-${Date.now()}`, goal_id: goalId, title, target, current: 0, unit, created_at: '' }
    setGoals((gs) => gs.map((g) => g.id === goalId ? { ...g, key_results: [...(g.key_results ?? []), kr] } : g))
  }

  const updateKRProgress = (goalId: string, krId: string, current: number) => {
    setGoals((gs) => gs.map((g) => g.id === goalId
      ? { ...g, key_results: g.key_results?.map((kr) => kr.id === krId ? { ...kr, current } : kr) }
      : g))
  }

  const setGoalStatus = (goalId: string, status: GoalStatus) => {
    setGoals((gs) => gs.map((g) => g.id === goalId ? { ...g, status } : g))
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Goals</h1>
          <p className="text-sm text-gray-500">Track objectives and key results (OKRs)</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> New Goal</Button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {(['on_track', 'at_risk', 'off_track', 'done'] as GoalStatus[]).map((s) => {
          const count = goals.filter((g) => g.status === s).length
          return (
            <div key={s} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
              <span className={`px-2 py-1 rounded-md text-xs font-medium ${statusColors[s]}`}>{statusLabels[s]}</span>
              <span className="text-2xl font-bold text-gray-900">{count}</span>
            </div>
          )
        })}
      </div>

      {/* Goals list */}
      <div className="space-y-3">
        {goals.map((goal) => {
          const krs = goal.key_results ?? []
          const progress = calcProgress(krs)
          const isExpanded = expanded.has(goal.id)
          return (
            <div key={goal.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center gap-4 px-5 py-4 cursor-pointer" onClick={() => toggle(goal.id)}>
                {isExpanded ? <ChevronDown size={16} className="text-gray-400 shrink-0" /> : <ChevronRight size={16} className="text-gray-400 shrink-0" />}
                <Target size={16} className="text-gray-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-gray-900">{goal.name}</span>
                    <select value={goal.status} onChange={(e) => { e.stopPropagation(); setGoalStatus(goal.id, e.target.value as GoalStatus) }}
                      onClick={(e) => e.stopPropagation()}
                      className={`text-xs px-2 py-0.5 rounded font-medium border-0 outline-none cursor-pointer ${statusColors[goal.status]}`}>
                      {(Object.keys(statusLabels) as GoalStatus[]).map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                    </select>
                    {goal.due_date && <span className="text-xs text-gray-400">Due {new Date(goal.due_date).toLocaleDateString()}</span>}
                  </div>
                  {goal.description && <p className="text-xs text-gray-500 truncate">{goal.description}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-1.5 bg-gray-100 rounded-full">
                      <div className="h-1.5 bg-black rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-700 w-10 text-right">{progress}%</span>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteGoal(goal.id) }}
                    className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 px-5 pb-4">
                  <div className="mt-3 space-y-2">
                    {krs.map((kr) => {
                      const pct = Math.min(Math.round((kr.current / kr.target) * 100), 100)
                      return (
                        <div key={kr.id} className="flex items-center gap-3 py-2 px-3 bg-gray-50 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-700 mb-1">{kr.title}</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-gray-200 rounded-full">
                                <div className="h-1.5 bg-black rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs text-gray-500 shrink-0">{kr.current}/{kr.target} {kr.unit}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <input type="number" defaultValue={kr.current}
                              onBlur={(e) => updateKRProgress(goal.id, kr.id, parseFloat(e.target.value) || 0)}
                              className="w-16 px-2 py-0.5 text-xs border border-gray-300 rounded outline-none focus:border-black text-center" />
                            <button onClick={() => setEditKR({ goalId: goal.id, kr })}
                              className="p-1 rounded hover:bg-gray-200 cursor-pointer text-gray-400">
                              <Edit2 size={12} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <button onClick={() => addKR(goal.id)}
                    className="mt-2 flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 cursor-pointer">
                    <Plus size={13} /> Add key result
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Goal">
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Goal name</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Reach 100 customers"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
            <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black resize-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Due date</label>
            <input type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={addGoal} disabled={!newName.trim()}>Create goal</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
