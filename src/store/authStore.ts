import { create } from 'zustand'
import type { Profile } from '../types'

// Fixed device-local user — no login required
const DEVICE_USER: Profile = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'user@workspace.local',
  full_name: 'You',
  avatar_url: null,
  role: 'admin',
}

interface AuthState {
  user: Profile
  loading: boolean
  init: () => Promise<void>
}

export const useAuthStore = create<AuthState>(() => ({
  user: DEVICE_USER,
  loading: false,
  init: async () => {},
}))
