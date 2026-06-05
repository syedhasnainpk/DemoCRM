import { useState } from 'react'
import { Plus, Trash2, Type, Hash, Calendar, CheckSquare, ChevronDown, Link } from 'lucide-react'
import type { CustomField, CustomFieldType } from '../types'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { mockLists } from '../lib/mockData'

const fieldTypeIcons: Record<CustomFieldType, React.ElementType> = {
  text: Type, number: Hash, date: Calendar, checkbox: CheckSquare, dropdown: ChevronDown, url: Link,
}
const fieldTypeLabels: Record<CustomFieldType, string> = {
  text: 'Text', number: 'Number', date: 'Date', checkbox: 'Checkbox', dropdown: 'Dropdown', url: 'URL',
}

const seedFields: CustomField[] = [
  { id: 'cf-1', list_id: 'list-1', name: 'Story Points', type: 'number', options: [], created_at: '' },
  { id: 'cf-2', list_id: 'list-1', name: 'Sprint', type: 'dropdown', options: ['Sprint 1', 'Sprint 2', 'Sprint 3', 'Backlog'], created_at: '' },
  { id: 'cf-3', list_id: 'list-1', name: 'Review URL', type: 'url', options: [], created_at: '' },
  { id: 'cf-4', list_id: 'list-1', name: 'Blocked', type: 'checkbox', options: [], created_at: '' },
]

export function CustomFields() {
  const [fields, setFields] = useState<CustomField[]>(seedFields)
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<CustomFieldType>('text')
  const [newListId, setNewListId] = useState(mockLists[0]?.id ?? '')
  const [newOptions, setNewOptions] = useState('')

  const addField = () => {
    if (!newName.trim()) return
    const f: CustomField = {
      id: `cf-${Date.now()}`, list_id: newListId, name: newName, type: newType,
      options: newType === 'dropdown' ? newOptions.split(',').map((s) => s.trim()).filter(Boolean) : [],
      created_at: new Date().toISOString(),
    }
    setFields((fs) => [...fs, f])
    setShowModal(false); setNewName(''); setNewOptions('')
  }

  const deleteField = (id: string) => setFields((fs) => fs.filter((f) => f.id !== id))

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Custom Fields</h1>
          <p className="text-sm text-gray-500">Add custom data fields to tasks in any list</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> New Field</Button>
      </div>

      {/* Field types info */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {(Object.keys(fieldTypeLabels) as CustomFieldType[]).map((type) => {
          const Icon = fieldTypeIcons[type]
          return (
            <div key={type} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
              <Icon size={20} className="text-gray-700 mx-auto mb-2" />
              <p className="text-xs font-medium text-gray-700">{fieldTypeLabels[type]}</p>
            </div>
          )
        })}
      </div>

      {/* Fields by list */}
      <div className="space-y-4">
        {mockLists.map((list) => {
          const listFields = fields.filter((f) => f.list_id === list.id)
          return (
            <div key={list.id} className="bg-white rounded-xl border border-gray-200">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">{list.name}</h3>
                <span className="text-xs text-gray-400">{listFields.length} fields</span>
              </div>
              {listFields.length === 0 ? (
                <p className="text-xs text-gray-400 px-5 py-4">No custom fields yet</p>
              ) : (
                <div className="divide-y divide-gray-50">
                  {listFields.map((field) => {
                    const Icon = fieldTypeIcons[field.type]
                    return (
                      <div key={field.id} className="flex items-center gap-4 px-5 py-3 group">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                          <Icon size={15} className="text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{field.name}</p>
                          <p className="text-xs text-gray-400">
                            {fieldTypeLabels[field.type]}
                            {field.options.length > 0 && ` · ${field.options.join(', ')}`}
                          </p>
                        </div>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                          {fieldTypeLabels[field.type]}
                        </span>
                        <button onClick={() => deleteField(field.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-50 text-gray-300 hover:text-red-500 cursor-pointer">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Custom Field">
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Field name</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Story Points"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Field type</label>
            <select value={newType} onChange={(e) => setNewType(e.target.value as CustomFieldType)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black bg-white">
              {(Object.keys(fieldTypeLabels) as CustomFieldType[]).map((t) => (
                <option key={t} value={t}>{fieldTypeLabels[t]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Add to list</label>
            <select value={newListId} onChange={(e) => setNewListId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black bg-white">
              {mockLists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          {newType === 'dropdown' && (
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Options (comma separated)</label>
              <input value={newOptions} onChange={(e) => setNewOptions(e.target.value)} placeholder="Option 1, Option 2, Option 3"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={addField} disabled={!newName.trim()}>Create field</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
