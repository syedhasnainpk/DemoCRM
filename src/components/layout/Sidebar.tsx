import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home, LayoutDashboard, ChevronRight, ChevronDown, Plus,
  Building2, Briefcase, Megaphone, Folder, List,
  Clock, Zap, Settings, FileText, Target, Bell, Sliders, Layers,
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { useWorkspace, useSpaces, useFolders, useLists, useCreateSpace, useCreateFolder, useCreateList } from '../../hooks/useWorkspace'
import type { Space } from '../../types'

const spaceIcons: Record<string, React.ElementType> = {
  building: Building2, briefcase: Briefcase, megaphone: Megaphone, folder: Folder,
}

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { sidebarOpen, activeListId, setActiveList, setActiveSpace } = useAppStore()

  const { data: workspace } = useWorkspace()
  const { data: spaces = [] } = useSpaces(workspace?.id)
  const spaceIds = spaces.map((s) => s.id)
  const { data: folders = [] } = useFolders(spaceIds)
  const { data: lists = [] } = useLists(spaceIds)

  const createSpace = useCreateSpace(workspace?.id ?? '')
  const createFolder = useCreateFolder(spaceIds)
  const createList = useCreateList(spaceIds)

  const [expandedSpaces, setExpandedSpaces] = useState<Set<string>>(new Set())
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

  if (!sidebarOpen) return null

  const toggleSpace = (id: string) => setExpandedSpaces((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleFolder = (id: string) => setExpandedFolders((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const navItem = (icon: React.ElementType, label: string, path: string) => {
    const Icon = icon
    const active = location.pathname === path
    return (
      <button key={path} onClick={() => navigate(path)}
        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer
          ${active ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
        <Icon size={16} />{label}
      </button>
    )
  }

  const handleAddSpace = async () => {
    const name = prompt('Space name:')
    if (!name || !workspace) return
    const s = await createSpace.mutateAsync({ name })
    setExpandedSpaces((p) => new Set([...p, s.id]))
  }

  const handleAddFolder = async (e: React.MouseEvent, space: Space) => {
    e.stopPropagation()
    const name = prompt('Folder name:')
    if (!name) return
    const f = await createFolder.mutateAsync({ spaceId: space.id, name })
    setExpandedFolders((p) => new Set([...p, f.id]))
  }

  const handleAddList = async (e: React.MouseEvent, spaceId: string, folderId: string | null) => {
    e.stopPropagation()
    const name = prompt('List name:')
    if (!name) return
    const l = await createList.mutateAsync({ spaceId, folderId, name })
    setActiveList(l.id)
    navigate('/tasks')
  }

  return (
    <aside className="w-60 h-full bg-white border-r border-gray-200 flex flex-col select-none shrink-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-black rounded-md flex items-center justify-center">
            <span className="text-white text-xs font-bold">PM</span>
          </div>
          <div className="text-sm font-bold text-gray-900">My Workspace</div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        <div className="space-y-0.5">
          {navItem(Home, 'Home', '/')}
          {navItem(LayoutDashboard, 'Dashboards', '/dashboards')}
          {navItem(Clock, 'Time Tracking', '/time-tracking')}
          {navItem(Zap, 'Automations', '/automations')}
          {navItem(Target, 'Goals', '/goals')}
          {navItem(FileText, 'Docs', '/docs')}
          {navItem(Bell, 'Inbox', '/notifications')}
          {navItem(Layers, 'Templates', '/templates')}
          {navItem(Sliders, 'Custom Fields', '/custom-fields')}
        </div>

        {/* Spaces */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Spaces</span>
            <button onClick={handleAddSpace} className="p-0.5 rounded hover:bg-gray-100 cursor-pointer text-gray-400 hover:text-gray-600">
              <Plus size={14} />
            </button>
          </div>

          {spaces.map((space) => {
            const Icon = spaceIcons[space.icon] ?? Building2
            const spaceFolders = folders.filter((f) => f.space_id === space.id)
            const expanded = expandedSpaces.has(space.id)
            return (
              <div key={space.id}>
                <button
                  onClick={() => { toggleSpace(space.id); setActiveSpace(space.id); navigate('/tasks') }}
                  className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer group"
                >
                  {expanded ? <ChevronDown size={13} className="text-gray-400 shrink-0" /> : <ChevronRight size={13} className="text-gray-400 shrink-0" />}
                  <Icon size={14} className="shrink-0" />
                  <span className="flex-1 text-left truncate">{space.name}</span>
                  <button onClick={(e) => handleAddFolder(e, space)} className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-200 cursor-pointer text-gray-400">
                    <Plus size={12} />
                  </button>
                </button>

                {expanded && (
                  <>
                    {/* Direct lists (no folder) */}
                    {lists.filter((l) => l.space_id === space.id && !l.folder_id).map((list) => (
                      <button key={list.id}
                        onClick={() => { setActiveList(list.id); navigate('/tasks') }}
                        className={`w-full flex items-center gap-1.5 pl-6 pr-2 py-1 rounded-md text-xs transition-colors cursor-pointer
                          ${activeListId === list.id ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'}`}
                      >
                        <List size={12} className="shrink-0" /><span className="truncate">{list.name}</span>
                      </button>
                    ))}

                    {spaceFolders.map((folder) => {
                      const folderLists = lists.filter((l) => l.folder_id === folder.id)
                      const folderExpanded = expandedFolders.has(folder.id)
                      return (
                        <div key={folder.id} className="ml-4">
                          <button onClick={() => toggleFolder(folder.id)}
                            className="w-full flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer group">
                            {folderExpanded ? <ChevronDown size={12} className="text-gray-400" /> : <ChevronRight size={12} className="text-gray-400" />}
                            <Folder size={13} className="shrink-0 text-gray-400" />
                            <span className="flex-1 text-left truncate">{folder.name}</span>
                            <button onClick={(e) => handleAddList(e, space.id, folder.id)} className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-200 cursor-pointer text-gray-400">
                              <Plus size={12} />
                            </button>
                          </button>
                          {folderExpanded && folderLists.map((list) => (
                            <button key={list.id}
                              onClick={() => { setActiveList(list.id); navigate('/tasks') }}
                              className={`w-full flex items-center gap-1.5 pl-7 pr-2 py-1 rounded-md text-xs transition-colors cursor-pointer
                                ${activeListId === list.id ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'}`}
                            >
                              <List size={12} className="shrink-0" /><span className="truncate">{list.name}</span>
                            </button>
                          ))}
                        </div>
                      )
                    })}

                    <button onClick={(e) => handleAddList(e, space.id, null)}
                      className="w-full flex items-center gap-1.5 pl-6 pr-2 py-1 text-xs text-gray-400 hover:text-gray-600 cursor-pointer">
                      <Plus size={12} /> Add list
                    </button>
                  </>
                )}
              </div>
            )
          })}

          {spaces.length === 0 && (
            <button onClick={handleAddSpace} className="w-full flex items-center gap-1.5 px-3 py-2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer">
              <Plus size={13} /> Create first space
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 p-2">
        {navItem(Settings, 'Settings', '/settings')}
      </div>
    </aside>
  )
}
