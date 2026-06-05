import { create } from 'zustand'
import type { Space, Folder, TaskList, ViewType } from '../types'

interface AppState {
  spaces: Space[]
  folders: Folder[]
  lists: TaskList[]
  activeSpaceId: string | null
  activeFolderId: string | null
  activeListId: string | null
  activeView: ViewType
  sidebarOpen: boolean
  taskModalId: string | null

  setSpaces: (spaces: Space[]) => void
  setFolders: (folders: Folder[]) => void
  setLists: (lists: TaskList[]) => void
  setActiveSpace: (id: string | null) => void
  setActiveFolder: (id: string | null) => void
  setActiveList: (id: string | null) => void
  setActiveView: (view: ViewType) => void
  toggleSidebar: () => void
  openTaskModal: (id: string) => void
  closeTaskModal: () => void
}

export const useAppStore = create<AppState>((set) => ({
  spaces: [],
  folders: [],
  lists: [],
  activeSpaceId: null,
  activeFolderId: null,
  activeListId: null,
  activeView: 'list',
  sidebarOpen: true,
  taskModalId: null,

  setSpaces: (spaces) => set({ spaces }),
  setFolders: (folders) => set({ folders }),
  setLists: (lists) => set({ lists }),
  setActiveSpace: (id) => set({ activeSpaceId: id }),
  setActiveFolder: (id) => set({ activeFolderId: id }),
  setActiveList: (id) => set({ activeListId: id }),
  setActiveView: (view) => set({ activeView: view }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openTaskModal: (id) => set({ taskModalId: id }),
  closeTaskModal: () => set({ taskModalId: null }),
}))
