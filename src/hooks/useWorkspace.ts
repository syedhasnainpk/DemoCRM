import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DEMO_MODE } from '../lib/supabase'
import { mockWorkspace, mockSpaces, mockFolders, mockLists } from '../lib/mockData'
import { getOrCreateWorkspace } from '../lib/db/workspaces'
import { fetchSpaces, createSpace, updateSpace, deleteSpace } from '../lib/db/spaces'
import { fetchAllFolders, createFolder, updateFolder, deleteFolder } from '../lib/db/folders'
import { fetchLists, createList, updateList, deleteList } from '../lib/db/lists'
import { useAuthStore } from '../store/authStore'
import type { Workspace, Space, Folder, TaskList } from '../types'

// ── Workspace ────────────────────────────────────────────────────────────────
export function useWorkspace() {
  const { user } = useAuthStore()
  return useQuery<Workspace>({
    queryKey: ['workspace', user?.id],
    queryFn: DEMO_MODE ? async () => mockWorkspace : () => getOrCreateWorkspace(user!.id),
    enabled: !!user,
    staleTime: Infinity,
  })
}

// ── Spaces ───────────────────────────────────────────────────────────────────
export function useSpaces(workspaceId: string | undefined) {
  return useQuery<Space[]>({
    queryKey: ['spaces', workspaceId],
    queryFn: DEMO_MODE ? async () => mockSpaces : () => fetchSpaces(workspaceId!),
    enabled: !!workspaceId,
    staleTime: Infinity,
  })
}

export function useCreateSpace(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ name, color, icon }: { name: string; color?: string; icon?: string }) =>
      DEMO_MODE
        ? Promise.resolve({ id: `space-${Date.now()}`, workspace_id: workspaceId, name, color: color ?? '#000', icon: icon ?? 'folder', created_at: '' } as Space)
        : createSpace(workspaceId, name, color, icon),
    onSuccess: (s) => {
      if (DEMO_MODE) qc.setQueryData<Space[]>(['spaces', workspaceId], (prev = []) => [...prev, s])
      else qc.invalidateQueries({ queryKey: ['spaces', workspaceId] })
    },
  })
}

export function useUpdateSpace(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string; name?: string; color?: string; icon?: string }) =>
      DEMO_MODE ? Promise.resolve() : updateSpace(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['spaces', workspaceId] }),
  })
}

export function useDeleteSpace(workspaceId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => DEMO_MODE ? Promise.resolve() : deleteSpace(id),
    onSuccess: (_, id) => {
      if (DEMO_MODE) qc.setQueryData<Space[]>(['spaces', workspaceId], (prev = []) => prev.filter((s) => s.id !== id))
      else qc.invalidateQueries({ queryKey: ['spaces', workspaceId] })
    },
  })
}

// ── Folders ───────────────────────────────────────────────────────────────────
export function useFolders(spaceIds: string[]) {
  return useQuery<Folder[]>({
    queryKey: ['folders', ...spaceIds],
    queryFn: DEMO_MODE ? async () => mockFolders.filter((f) => spaceIds.includes(f.space_id)) : () => fetchAllFolders(spaceIds),
    enabled: spaceIds.length > 0,
    staleTime: Infinity,
  })
}

export function useCreateFolder(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ spaceId, name }: { spaceId: string; name: string }) =>
      DEMO_MODE
        ? Promise.resolve({ id: `folder-${Date.now()}`, space_id: spaceId, name, position: 0, created_at: '' } as Folder)
        : createFolder(spaceId, name),
    onSuccess: (f) => {
      if (DEMO_MODE) qc.setQueryData<Folder[]>(['folders', ...spaceIds], (prev = []) => [...prev, f])
      else qc.invalidateQueries({ queryKey: ['folders', ...spaceIds] })
    },
  })
}

export function useUpdateFolder(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => DEMO_MODE ? Promise.resolve() : updateFolder(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['folders', ...spaceIds] }),
  })
}

export function useDeleteFolder(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => DEMO_MODE ? Promise.resolve() : deleteFolder(id),
    onSuccess: (_, id) => {
      if (DEMO_MODE) qc.setQueryData<Folder[]>(['folders', ...spaceIds], (prev = []) => prev.filter((f) => f.id !== id))
      else qc.invalidateQueries({ queryKey: ['folders', ...spaceIds] })
    },
  })
}

// ── Lists ─────────────────────────────────────────────────────────────────────
export function useLists(spaceIds: string[]) {
  return useQuery<TaskList[]>({
    queryKey: ['lists', ...spaceIds],
    queryFn: DEMO_MODE ? async () => mockLists.filter((l) => spaceIds.includes(l.space_id)) : () => fetchLists(spaceIds),
    enabled: spaceIds.length > 0,
    staleTime: Infinity,
  })
}

export function useCreateList(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ spaceId, folderId, name }: { spaceId: string; folderId: string | null; name: string }) =>
      DEMO_MODE
        ? Promise.resolve({ id: `list-${Date.now()}`, space_id: spaceId, folder_id: folderId, name, position: 0, created_at: '' } as TaskList)
        : createList(spaceId, folderId, name),
    onSuccess: (l) => {
      if (DEMO_MODE) qc.setQueryData<TaskList[]>(['lists', ...spaceIds], (prev = []) => [...prev, l])
      else qc.invalidateQueries({ queryKey: ['lists', ...spaceIds] })
    },
  })
}

export function useUpdateList(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => DEMO_MODE ? Promise.resolve() : updateList(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lists', ...spaceIds] }),
  })
}

export function useDeleteList(spaceIds: string[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => DEMO_MODE ? Promise.resolve() : deleteList(id),
    onSuccess: (_, id) => {
      if (DEMO_MODE) qc.setQueryData<TaskList[]>(['lists', ...spaceIds], (prev = []) => prev.filter((l) => l.id !== id))
      else qc.invalidateQueries({ queryKey: ['lists', ...spaceIds] })
    },
  })
}
