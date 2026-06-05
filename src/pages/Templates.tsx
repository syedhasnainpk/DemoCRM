import { useState } from 'react'
import { Plus, Copy, Trash2, ChevronDown, ChevronRight, Layers } from 'lucide-react'
import type { TaskTemplate } from '../types'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'

const seedTemplates: TaskTemplate[] = [
  {
    id: 'tpl-1', workspace_id: 'ws-1', name: 'Bug Report', description: 'Standard template for reporting and tracking bugs',
    created_at: '2026-06-01',
    tasks: [
      { title: 'Reproduce the bug', description: 'Document steps to reproduce', priority: 'high', estimated_time: 30, tags: ['bug'], subtasks: [] },
      { title: 'Identify root cause', description: 'Analyze logs and code', priority: 'high', estimated_time: 60, tags: ['bug'], subtasks: [] },
      { title: 'Implement fix', description: null, priority: 'urgent', estimated_time: 120, tags: ['bug', 'dev'], subtasks: [] },
      { title: 'Write regression test', description: null, priority: 'normal', estimated_time: 45, tags: ['testing'], subtasks: [] },
      { title: 'Deploy and verify', description: null, priority: 'normal', estimated_time: 30, tags: ['deploy'], subtasks: [] },
    ],
  },
  {
    id: 'tpl-2', workspace_id: 'ws-1', name: 'Feature Development', description: 'End-to-end workflow for shipping a new feature',
    created_at: '2026-06-01',
    tasks: [
      { title: 'Write product spec', description: 'Define requirements and acceptance criteria', priority: 'high', estimated_time: 120, tags: ['product'], subtasks: [{ title: 'User stories' }, { title: 'Edge cases' }] },
      { title: 'Design mockups', description: null, priority: 'high', estimated_time: 180, tags: ['design'], subtasks: [] },
      { title: 'Backend implementation', description: null, priority: 'high', estimated_time: 480, tags: ['dev'], subtasks: [] },
      { title: 'Frontend implementation', description: null, priority: 'high', estimated_time: 360, tags: ['dev'], subtasks: [] },
      { title: 'QA testing', description: null, priority: 'normal', estimated_time: 120, tags: ['testing'], subtasks: [] },
      { title: 'Code review', description: null, priority: 'normal', estimated_time: 60, tags: ['dev'], subtasks: [] },
      { title: 'Deploy to production', description: null, priority: 'high', estimated_time: 30, tags: ['deploy'], subtasks: [] },
    ],
  },
  {
    id: 'tpl-3', workspace_id: 'ws-1', name: 'Sprint Planning', description: 'Weekly sprint setup and kickoff tasks',
    created_at: '2026-06-01',
    tasks: [
      { title: 'Review backlog', description: 'Groom and prioritize items', priority: 'normal', estimated_time: 60, tags: ['planning'], subtasks: [] },
      { title: 'Set sprint goals', description: null, priority: 'high', estimated_time: 30, tags: ['planning'], subtasks: [] },
      { title: 'Assign tasks to team members', description: null, priority: 'normal', estimated_time: 30, tags: ['planning'], subtasks: [] },
      { title: 'Update sprint board', description: null, priority: 'low', estimated_time: 15, tags: ['planning'], subtasks: [] },
    ],
  },
  {
    id: 'tpl-4', workspace_id: 'ws-1', name: 'Client Onboarding', description: 'Steps to onboard a new client successfully',
    created_at: '2026-06-01',
    tasks: [
      { title: 'Send welcome email', description: null, priority: 'high', estimated_time: 15, tags: ['client'], subtasks: [] },
      { title: 'Schedule kickoff call', description: null, priority: 'high', estimated_time: 30, tags: ['client'], subtasks: [] },
      { title: 'Gather requirements', description: null, priority: 'high', estimated_time: 90, tags: ['client'], subtasks: [] },
      { title: 'Set up client workspace', description: null, priority: 'normal', estimated_time: 60, tags: ['setup'], subtasks: [] },
      { title: 'Share access credentials', description: null, priority: 'normal', estimated_time: 15, tags: ['setup'], subtasks: [] },
    ],
  },
]

export function Templates() {
  const [templates, setTemplates] = useState<TaskTemplate[]>(seedTemplates)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [applied, setApplied] = useState<string | null>(null)

  const toggle = (id: string) => setExpanded((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const duplicate = (tpl: TaskTemplate) => {
    const copy: TaskTemplate = { ...tpl, id: `tpl-${Date.now()}`, name: `${tpl.name} (copy)`, created_at: new Date().toISOString() }
    setTemplates((ts) => [...ts, copy])
  }

  const deleteTemplate = (id: string) => setTemplates((ts) => ts.filter((t) => t.id !== id))

  const applyTemplate = (tpl: TaskTemplate) => {
    setApplied(tpl.id)
    setTimeout(() => setApplied(null), 2000)
  }

  const createTemplate = () => {
    if (!newName.trim()) return
    const tpl: TaskTemplate = {
      id: `tpl-${Date.now()}`, workspace_id: 'ws-1', name: newName,
      description: newDesc || null, tasks: [], created_at: new Date().toISOString(),
    }
    setTemplates((ts) => [...ts, tpl])
    setShowModal(false); setNewName(''); setNewDesc('')
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Templates</h1>
          <p className="text-sm text-gray-500">Save and reuse task structures across projects</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> New Template</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {templates.map((tpl) => {
          const isExpanded = expanded.has(tpl.id)
          const totalMins = tpl.tasks.reduce((s, t) => s + (t.estimated_time ?? 0), 0)
          return (
            <div key={tpl.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-gray-500 shrink-0" />
                    <h3 className="text-sm font-semibold text-gray-900">{tpl.name}</h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => duplicate(tpl)} title="Duplicate"
                      className="p-1.5 rounded hover:bg-gray-100 cursor-pointer text-gray-400 hover:text-gray-700">
                      <Copy size={14} />
                    </button>
                    <button onClick={() => deleteTemplate(tpl.id)}
                      className="p-1.5 rounded hover:bg-red-50 cursor-pointer text-gray-300 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {tpl.description && <p className="text-xs text-gray-500 mb-3">{tpl.description}</p>}
                <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                  <span>{tpl.tasks.length} tasks</span>
                  {totalMins > 0 && <span>~{Math.round(totalMins / 60)}h estimated</span>}
                </div>

                {/* Task preview toggle */}
                <button onClick={() => toggle(tpl.id)}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 cursor-pointer mb-3">
                  {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  {isExpanded ? 'Hide tasks' : 'Preview tasks'}
                </button>

                {isExpanded && (
                  <div className="space-y-1.5 mb-3">
                    {tpl.tasks.map((t, i) => (
                      <div key={i} className="flex items-center gap-2 py-1 px-2 bg-gray-50 rounded-md">
                        <span className="w-4 h-4 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs shrink-0">{i + 1}</span>
                        <span className="text-xs text-gray-700 flex-1 truncate">{t.title}</span>
                        {t.estimated_time && <span className="text-xs text-gray-400 shrink-0">{t.estimated_time}m</span>}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => applyTemplate(tpl)}
                  className={`w-full py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer
                    ${applied === tpl.id ? 'bg-gray-900 text-white' : 'bg-black text-white hover:bg-gray-800'}`}>
                  {applied === tpl.id ? '✓ Applied!' : 'Apply Template'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Template">
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Template name</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Bug Fix Workflow"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
            <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black resize-none" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={createTemplate} disabled={!newName.trim()}>Create template</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
