import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderWithoutAuth, screen, waitFor } from '@/tests/utils/test-utils'
import { AuthProvider, useAuth } from '@/lib/context/auth-context'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'
import {
  mockUserSession,
  mockCredentials,
  mockApiErrors,
  mockSessionResponse,
} from '@/tests/fixtures/auth-fixtures'

// Test component that uses the auth hook
function TestComponent() {
  const { user, isLoading, isAuthenticated, login, logout, refreshSession } = useAuth()

  return (
    <div>
      <div data-testid="loading">{isLoading ? 'Loading' : 'Not Loading'}</div>
      <div data-testid="authenticated">{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>
      <div data-testid="user-email">{user?.user.email || 'No user'}</div>
      <button onClick={() => login(mockCredentials.valid.email, mockCredentials.valid.password)}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
      <button onClick={refreshSession}>Refresh</button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    // Start MSW server
    server.listen()
    // Clear localStorage before each test
    localStorage.clear()
  })

  afterEach(() => {
    // Reset handlers and close server
    server.resetHandlers()
    server.close()
    localStorage.clear()
  })

  describe('Provider', () => {
    it('should throw error when useAuth is used outside provider', () => {
      // Suppress console.error for this test
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        renderWithoutAuth(<TestComponent />)
      }).toThrow('useAuth must be used within an AuthProvider')

      consoleError.mockRestore()
    })

    it('should provide auth context to children', () => {
      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
    })
  })

  describe('Initial State', () => {
    it('should initialize with unauthenticated state', async () => {
      // Mock failed session check
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({ success: false }, { status: 401 })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Should start loading
      expect(screen.getByTestId('loading')).toHaveTextContent('Loading')

      // Wait for loading to finish
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      expect(screen.getByTestId('user-email')).toHaveTextContent('No user')
    })

    it('should check session on mount and set user if valid', async () => {
      // Mock successful session check
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Wait for session check to complete
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      expect(screen.getByTestId('user-email')).toHaveTextContent(mockUserSession.user.email)
    })
  })

  describe('Login', () => {
    it('should login successfully with valid credentials', async () => {
      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Wait for initial loading to finish
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      // Click login button
      const loginButton = screen.getByText('Login')
      loginButton.click()

      // Should start loading
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Loading')
      })

      // Wait for login to complete
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      // Should be authenticated
      expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com')

      // Check localStorage for cached config
      const cached = localStorage.getItem('app_config')
      expect(cached).toBeTruthy()
      const config = JSON.parse(cached!)
      expect(config.workflows).toBeDefined()
      expect(config.cachedAt).toBeDefined()
    })

    it('should handle login failure with invalid credentials', async () => {
      // Mock failed login
      server.use(
        http.post('/api/login', () => {
          return HttpResponse.json(mockApiErrors.unauthorized, { status: 401 })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Wait for initial loading
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      // Mock console.error to verify error is logged
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      // Click login button
      const loginButton = screen.getByText('Login')
      loginButton.click()

      // Wait for error handling
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      // Should still be unauthenticated
      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      expect(consoleError).toHaveBeenCalled()

      consoleError.mockRestore()
    })

    it('should handle missing email or password', async () => {
      server.use(
        http.post('/api/login', () => {
          return HttpResponse.json(mockApiErrors.badRequest, { status: 400 })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      const loginButton = screen.getByText('Login')
      loginButton.click()

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      expect(consoleError).toHaveBeenCalled()

      consoleError.mockRestore()
    })
  })

  describe('Logout', () => {
    it('should logout and clear user data', async () => {
      // First login
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Wait for session to load
      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Set some data in localStorage
      localStorage.setItem('app_config', JSON.stringify({ test: 'data' }))

      // Click logout
      const logoutButton = screen.getByText('Logout')
      logoutButton.click()

      // Wait for logout to complete
      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      })

      expect(screen.getByTestId('user-email')).toHaveTextContent('No user')

      // Check localStorage is cleared
      const cached = localStorage.getItem('app_config')
      expect(cached).toBeNull()
    })

    it('should handle logout errors gracefully', async () => {
      // Login first
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        }),
        http.post('/api/auth/logout', () => {
          return HttpResponse.json({ error: 'Logout failed' }, { status: 500 })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      const logoutButton = screen.getByText('Logout')
      logoutButton.click()

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalled()
      })

      consoleError.mockRestore()
    })
  })

  describe('Refresh Session', () => {
    it('should refresh session successfully', async () => {
      // Setup authenticated state
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        }),
        http.post('/api/auth/refresh', () => {
          return HttpResponse.json({ success: true })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Click refresh button
      const refreshButton = screen.getByText('Refresh')
      refreshButton.click()

      // Session should still be valid after refresh
      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })
    })

    it('should logout if refresh fails', async () => {
      // Setup authenticated state
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        }),
        http.post('/api/auth/refresh', () => {
          return HttpResponse.json(mockApiErrors.tokenExpired, { status: 401 })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      // Click refresh button
      const refreshButton = screen.getByText('Refresh')
      refreshButton.click()

      // Should be logged out after failed refresh
      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      })

      consoleError.mockRestore()
    })
  })

  describe('LocalStorage Caching', () => {
    it('should cache workflows and config after login', async () => {
      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      const loginButton = screen.getByText('Login')
      loginButton.click()

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      const cached = localStorage.getItem('app_config')
      expect(cached).toBeTruthy()

      const config = JSON.parse(cached!)
      expect(config).toHaveProperty('workflows')
      expect(config).toHaveProperty('verification_fields')
      expect(config).toHaveProperty('upload_form_fields')
      expect(config).toHaveProperty('feature_flags')
      expect(config).toHaveProperty('cachedAt')
      expect(config.workflows).toBeInstanceOf(Array)
    })

    it('should clear localStorage on logout', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      renderWithoutAuth(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Manually set something in localStorage
      localStorage.setItem('app_config', JSON.stringify({ test: 'data' }))
      expect(localStorage.getItem('app_config')).toBeTruthy()

      const logoutButton = screen.getByText('Logout')
      logoutButton.click()

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      })

      expect(localStorage.getItem('app_config')).toBeNull()
    })
  })
})
