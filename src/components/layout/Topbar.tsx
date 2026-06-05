import { Search, Bell, Menu, Plus } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function Topbar() {
  const { toggleSidebar } = useAppStore()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const UNREAD = 3 // demo badge count

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center gap-3 px-4 shrink-0">
      <button onClick={toggleSidebar} className="p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer text-gray-500">
        <Menu size={18} />
      </button>

      <div className="flex-1 max-w-md">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-md">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, docs, people..."
            className="bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none flex-1 w-full"
          />
          <kbd className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded">⌘K</kbd>
        </div>
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white text-xs font-medium rounded-md hover:bg-gray-800 transition-colors cursor-pointer">
          <Plus size={14} />
          New Task
        </button>
        <button onClick={() => navigate('/notifications')} className="relative p-2 rounded-md hover:bg-gray-100 transition-colors cursor-pointer text-gray-500">
          <Bell size={18} />
          {UNREAD > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-black text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {UNREAD}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
