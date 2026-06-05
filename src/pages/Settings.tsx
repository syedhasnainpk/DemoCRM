import { useState } from 'react'
import { Building2, Users, Bell } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

const tabs = [
  { key: 'workspace', label: 'Workspace', icon: Building2 },
  { key: 'members', label: 'Members', icon: Users },
  { key: 'notifications', label: 'Notifications', icon: Bell },
] as const

export function Settings() {
  const [tab, setTab] = useState<typeof tabs[number]['key']>('workspace')
  const [wsName, setWsName] = useState('My Workspace')

  return (
    <div className="h-full flex overflow-hidden">
      <div className="w-52 border-r border-gray-200 bg-white p-3 shrink-0">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Settings</p>
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer
              ${tab === key ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Icon size={16} />{label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        {tab === 'workspace' && (
          <div className="max-w-lg space-y-6">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Workspace Settings</h2>
              <p className="text-sm text-gray-500 mt-0.5">Manage your workspace details</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-black rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">W</span>
                </div>
                <div>
                  <Button variant="secondary" size="sm">Change logo</Button>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 2MB</p>
                </div>
              </div>
              <Input label="Workspace name" value={wsName} onChange={(e) => setWsName(e.target.value)} />
              <div className="flex justify-end">
                <Button>Save changes</Button>
              </div>
            </div>
          </div>
        )}

        {tab === 'members' && (
          <div className="max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Members</h2>
                <p className="text-sm text-gray-500 mt-0.5">Manage workspace access</p>
              </div>
              <Button size="sm">Invite member</Button>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 text-sm text-gray-400 text-center py-8">
              No members yet
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="max-w-lg space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Notification Preferences</h2>
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {[
                'Task due date approaching',
                'Comment on my task',
                'Status change on watched tasks',
              ].map((label) => (
                <div key={label} className="flex items-center justify-between px-5 py-3">
                  <span className="text-sm text-gray-700">{label}</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-black cursor-pointer" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
