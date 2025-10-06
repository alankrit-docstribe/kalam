import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  username: string
  email: string
  role: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        // Mock login - replace with actual API call later
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Mock user data - validate credentials
        if (username && password) {
          const mockUser: User = {
            id: '1',
            username: username,
            email: `${username}@hospital.com`,
            role: 'coordinator',
          }

          set({ user: mockUser, isAuthenticated: true })
          return true
        }

        return false
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
