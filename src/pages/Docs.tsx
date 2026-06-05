import { useState } from 'react'
import { Plus, FileText, Trash2, Edit3, Save, Bold, Italic, List, Hash } from 'lucide-react'
import type { Doc } from '../types'
import { Button } from '../components/ui/Button'

const EMOJIS = ['📄', '📝', '📋', '🗒️', '📊', '🎯', '💡', '🚀', '⚡', '🔥']

const seedDocs: Doc[] = [
  {
    id: 'doc-1', workspace_id: 'ws-1', space_id: null,
    title: 'Project Overview', emoji: '🚀',
    content: `# Project Overview\n\nThis document outlines the key objectives and milestones for the current quarter.\n\n## Objectives\n\n- Launch v1.0 by end of Q2\n- Onboard first 10 clients\n- Achieve 95% uptime SLA\n\n## Team\n\nOur cross-functional team includes engineers, designers, and product managers working in 2-week sprints.\n\n## Key Milestones\n\n1. **Discovery Phase** — Completed\n2. **Design Sprints** — In Progress\n3. **Development** — Starting Q2\n4. **QA & Launch** — Q3`,
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-03',
  },
  {
    id: 'doc-2', workspace_id: 'ws-1', space_id: null,
    title: 'Meeting Notes', emoji: '📝',
    content: `# Meeting Notes — June 2026\n\n## Weekly Standup — June 3\n\n**Attendees:** Full team\n\n### Updates\n- API endpoints are 80% complete\n- Design handoff scheduled for Friday\n- Blocker: Waiting on client sign-off for Phase 2\n\n### Action Items\n- [ ] Follow up with client on Phase 2 approval\n- [ ] Complete remaining API endpoints\n- [ ] Schedule design review`,
    created_by: 'user-1', created_at: '2026-06-03', updated_at: '2026-06-03',
  },
  {
    id: 'doc-3', workspace_id: 'ws-1', space_id: null,
    title: 'Technical Spec', emoji: '⚙️',
    content: `# Technical Specification\n\n## Architecture\n\nThe system follows a three-tier architecture:\n\n### Frontend\n- React 18 + TypeScript\n- Tailwind CSS for styling\n- Zustand for state management\n\n### Backend\n- Supabase (PostgreSQL + Auth)\n- Row-Level Security for data isolation\n- Real-time subscriptions via WebSockets\n\n### Infrastructure\n- Vercel for frontend hosting\n- Supabase cloud for backend\n- Cloudflare for CDN`,
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-02',
  },
]

function renderMarkdown(text: string) {
  return text
    .split('\n')
    .map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-gray-900 mt-6 mb-3">{line.slice(2)}</h1>
      if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-semibold text-gray-800 mt-5 mb-2">{line.slice(3)}</h2>
      if (line.startsWith('### ')) return <h3 key={i} className="text-base font-semibold text-gray-700 mt-4 mb-1">{line.slice(4)}</h3>
      if (line.startsWith('- [ ] ')) return <div key={i} className="flex items-center gap-2 py-0.5"><input type="checkbox" className="accent-black" /><span className="text-sm text-gray-700">{line.slice(6)}</span></div>
      if (line.startsWith('- ')) return <li key={i} className="text-sm text-gray-700 ml-4 list-disc">{line.slice(2)}</li>
      if (/^\d+\./.test(line)) return <li key={i} className="text-sm text-gray-700 ml-4 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>
      if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="text-sm font-semibold text-gray-800 mt-2">{line.slice(2, -2)}</p>
      if (line === '') return <div key={i} className="h-2" />
      return <p key={i} className="text-sm text-gray-700 leading-relaxed">{line.replace(/\*\*(.*?)\*\*/g, '$1')}</p>
    })
}

export function Docs() {
  const [docs, setDocs] = useState<Doc[]>(seedDocs)
  const [activeId, setActiveId] = useState<string>(seedDocs[0].id)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState('')
  const [editTitle, setEditTitle] = useState('')

  const activeDoc = docs.find((d) => d.id === activeId)!

  const createDoc = () => {
    const doc: Doc = {
      id: `doc-${Date.now()}`, workspace_id: 'ws-1', space_id: null,
      title: 'Untitled', emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      content: '# Untitled\n\nStart writing here...',
      created_by: 'user-1', created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }
    setDocs((d) => [...d, doc])
    setActiveId(doc.id)
    setEditTitle(doc.title)
    setEditContent(doc.content)
    setEditing(true)
  }

  const startEdit = () => {
    setEditTitle(activeDoc.title)
    setEditContent(activeDoc.content)
    setEditing(true)
  }

  const saveEdit = () => {
    setDocs((d) => d.map((doc) => doc.id === activeId
      ? { ...doc, title: editTitle, content: editContent, updated_at: new Date().toISOString() }
      : doc))
    setEditing(false)
  }

  const deleteDoc = (id: string) => {
    setDocs((d) => d.filter((doc) => doc.id !== id))
    if (activeId === id) setActiveId(docs.find((d) => d.id !== id)?.id ?? '')
  }

  const insertMarkdown = (syntax: string) => {
    setEditContent((c) => c + '\n' + syntax)
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* Doc list sidebar */}
      <div className="w-56 border-r border-gray-200 bg-white flex flex-col shrink-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Docs</span>
          <button onClick={createDoc} className="p-1 rounded hover:bg-gray-100 cursor-pointer text-gray-400 hover:text-gray-700">
            <Plus size={15} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {docs.map((doc) => (
            <button key={doc.id} onClick={() => { setActiveId(doc.id); setEditing(false) }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer group
                ${activeId === doc.id ? 'bg-gray-100' : 'hover:bg-gray-50'}`}>
              <span className="text-base shrink-0">{doc.emoji}</span>
              <span className={`text-sm flex-1 truncate ${activeId === doc.id ? 'font-medium text-gray-900' : 'text-gray-600'}`}>{doc.title}</span>
              <button onClick={(e) => { e.stopPropagation(); deleteDoc(doc.id) }}
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-200 cursor-pointer text-gray-400 hover:text-red-500">
                <Trash2 size={12} />
              </button>
            </button>
          ))}
        </div>
      </div>

      {/* Doc content */}
      {activeDoc ? (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-8 py-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <FileText size={14} />
              <span>Updated {new Date(activeDoc.updated_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              {editing && (
                <div className="flex items-center gap-1 mr-2">
                  {[
                    { icon: Bold, label: '**bold**' },
                    { icon: Italic, label: '_italic_' },
                    { icon: Hash, label: '## Heading' },
                    { icon: List, label: '- Item' },
                  ].map(({ icon: Icon, label }) => (
                    <button key={label} onClick={() => insertMarkdown(label)}
                      className="p-1.5 rounded hover:bg-gray-100 cursor-pointer text-gray-500">
                      <Icon size={14} />
                    </button>
                  ))}
                </div>
              )}
              {editing
                ? <Button size="sm" onClick={saveEdit}><Save size={13} /> Save</Button>
                : <Button variant="secondary" size="sm" onClick={startEdit}><Edit3 size={13} /> Edit</Button>}
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-y-auto px-16 py-8 max-w-3xl w-full mx-auto">
            {editing ? (
              <div className="space-y-3">
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-3xl font-bold text-gray-900 outline-none border-0 placeholder:text-gray-300"
                  placeholder="Untitled" />
                <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)}
                  className="w-full text-sm text-gray-700 outline-none border border-gray-200 rounded-lg p-4 resize-none font-mono leading-relaxed focus:border-black"
                  rows={30} placeholder="Start writing in Markdown..." />
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-4xl">{activeDoc.emoji}</span>
                  <h1 className="text-3xl font-bold text-gray-900">{activeDoc.title}</h1>
                </div>
                <div className="prose max-w-none">
                  {renderMarkdown(activeDoc.content)}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-center">
          <div>
            <FileText size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">No document selected</p>
            <button onClick={createDoc} className="mt-3 text-sm text-black underline cursor-pointer">Create one</button>
          </div>
        </div>
      )}
    </div>
  )
}
