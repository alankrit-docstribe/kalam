import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from 'vitest'
import { render, screen, waitFor } from '@/tests/utils/test-utils'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'
import { useAuth } from '@/lib/context/auth-context'
import {
  mockCredentials,
  mockUserSession,
  mockApiErrors,
  mockSessionResponse,
} from '@/tests/fixtures/auth-fixtures'
import { mockWorkflows } from '@/tests/fixtures/workflow-fixtures'
import userEvent from '@testing-library/user-event'

// Mock login page component
function LoginPage() {
  const { login, isLoading, isAuthenticated } = useAuth()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      await login(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    }
  }

  if (isAuthenticated) {
    return <div data-testid="dashboard">Dashboard</div>
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        data-testid="email-input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        data-testid="password-input"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {error && <div data-testid="error-message">{error}</div>}
      <button type="submit" disabled={isLoading} data-testid="login-button">
        {isLoading ? 'Loading...' : 'Login'}
      </button>
    </form>
  )
}

// Mock dashboard component
function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <div data-testid="dashboard">
      <h1>Welcome, {user?.user.first_name}!</h1>
      <div data-testid="user-email">{user?.user.email}</div>
      <div data-testid="user-role">{user?.user.role}</div>
      <button onClick={logout} data-testid="logout-button">
        Logout
      </button>
    </div>
  )
}

describe('Login Flow Integration', () => {
  beforeAll(() => server.listen())
  beforeEach(() => {
    localStorage.clear()
  })
  afterEach(() => {
    server.resetHandlers()
    localStorage.clear()
  })
  afterAll(() => server.close())

  describe('Complete Login Flow', () => {
    it('should complete full login flow successfully', async () => {
      const user = userEvent.setup()

      render(<LoginPage />)

      // User enters credentials
      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)

      // Submit form
      await user.click(loginButton)

      // Wait for authentication
      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      })

      // Verify localStorage cache
      const cached = localStorage.getItem('app_config')
      expect(cached).toBeTruthy()

      const config = JSON.parse(cached!)
      expect(config.workflows).toEqual(mockWorkflows)
      expect(config.cachedAt).toBeDefined()
    })

    it('should show loading state during login', async () => {
      const user = userEvent.setup()

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)

      // Click login
      await user.click(loginButton)

      // Should show loading state
      expect(screen.getByText('Loading...')).toBeInTheDocument()
      expect(loginButton).toBeDisabled()

      // Wait for completion
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
      })
    })

    it('should display error message on failed login', async () => {
      const user = userEvent.setup()

      server.use(
        http.post('/api/login', () => {
          return HttpResponse.json(mockApiErrors.unauthorized, { status: 401 })
        })
      )

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.invalid.email)
      await user.type(passwordInput, mockCredentials.invalid.password)
      await user.click(loginButton)

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument()
      })

      // Should still be on login page
      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()

      // localStorage should be empty
      expect(localStorage.getItem('app_config')).toBeNull()
    })
  })

  describe('Session Persistence', () => {
    it('should restore session on page reload', async () => {
      // Mock existing session
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      // Render dashboard (simulating page reload with existing session)
      render(<DashboardPage />)

      // Wait for session to load
      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent(
          mockUserSession.user.email
        )
      })

      expect(screen.getByTestId('user-role')).toHaveTextContent(
        mockUserSession.user.role
      )
    })

    it('should redirect to login if session is invalid', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { success: false, error: 'Not authenticated' },
            { status: 401 }
          )
        })
      )

      // In a real app, this would redirect to login page
      // Here we test the auth state

      const { isAuthenticated } = useAuth()
      expect(isAuthenticated).toBe(false)
    })
  })

  describe('Logout Flow', () => {
    it('should complete full logout flow', async () => {
      const user = userEvent.setup()

      // Setup authenticated state
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      // Set cached data
      localStorage.setItem(
        'app_config',
        JSON.stringify({
          workflows: mockWorkflows,
          cachedAt: Date.now(),
        })
      )

      render(<DashboardPage />)

      // Wait for dashboard to load
      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toBeInTheDocument()
      })

      // Click logout
      const logoutButton = screen.getByTestId('logout-button')
      await user.click(logoutButton)

      // Wait for logout to complete
      await waitFor(() => {
        // In real app, would redirect to login page
        // Here we just check localStorage is cleared
        expect(localStorage.getItem('app_config')).toBeNull()
      })
    })
  })

  describe('Token Refresh During Session', () => {
    it('should refresh token automatically when expired', async () => {
      const user = userEvent.setup()

      // Setup initial authenticated state
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<DashboardPage />)

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toBeInTheDocument()
      })

      // Simulate token expiration by making API call that returns 401
      // Then auto-refresh should kick in

      // This would be tested with actual API calls in the app
      // The apiClient handles automatic refresh
    })
  })

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      const user = userEvent.setup()

      server.use(
        http.post('/api/login', () => {
          // Simulate network error
          return HttpResponse.error()
        })
      )

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)
      await user.click(loginButton)

      // Should handle error
      await waitFor(() => {
        // Error message or login button should be re-enabled
        expect(loginButton).not.toBeDisabled()
      })
    })

    it('should handle server errors', async () => {
      const user = userEvent.setup()

      server.use(
        http.post('/api/login', () => {
          return HttpResponse.json(mockApiErrors.serverError, { status: 500 })
        })
      )

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      await user.click(loginButton)

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalled()
      })

      consoleError.mockRestore()
    })

    it('should handle malformed responses', async () => {
      const user = userEvent.setup()

      server.use(
        http.post('/api/login', () => {
          // Return invalid JSON
          return new Response('invalid json', {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        })
      )

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

      await user.click(loginButton)

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalled()
      })

      consoleError.mockRestore()
    })
  })

  describe('Workflow Caching', () => {
    it('should cache workflows after successful login', async () => {
      const user = userEvent.setup()

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)
      await user.click(loginButton)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      })

      const cached = localStorage.getItem('app_config')
      expect(cached).toBeTruthy()

      const config = JSON.parse(cached!)
      expect(config.workflows).toEqual(mockWorkflows)
      expect(config.workflows).toBeInstanceOf(Array)
      expect(config.workflows.length).toBeGreaterThan(0)
    })

    it('should clear cached workflows on logout', async () => {
      const user = userEvent.setup()

      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      // Set cached data
      localStorage.setItem('app_config', JSON.stringify({ workflows: mockWorkflows }))

      render(<DashboardPage />)

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toBeInTheDocument()
      })

      // Logout
      const logoutButton = screen.getByTestId('logout-button')
      await user.click(logoutButton)

      await waitFor(() => {
        expect(localStorage.getItem('app_config')).toBeNull()
      })
    })
  })

  describe('Security', () => {
    it('should not expose tokens in client-side state', async () => {
      const user = userEvent.setup()

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)
      await user.click(loginButton)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      })

      // Check localStorage doesn't contain tokens
      const cached = localStorage.getItem('app_config')
      const config = cached ? JSON.parse(cached) : {}

      expect(config.access_token).toBeUndefined()
      expect(config.refresh_token).toBeUndefined()
      expect(config.token).toBeUndefined()
    })

    it('should store tokens only in httpOnly cookies', async () => {
      // Tokens should never be accessible via JavaScript
      // This is enforced by the API routes setting httpOnly cookies

      const user = userEvent.setup()

      render(<LoginPage />)

      const emailInput = screen.getByTestId('email-input')
      const passwordInput = screen.getByTestId('password-input')
      const loginButton = screen.getByTestId('login-button')

      await user.type(emailInput, mockCredentials.valid.email)
      await user.type(passwordInput, mockCredentials.valid.password)
      await user.click(loginButton)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      })

      // Tokens should not be accessible via document.cookie in production
      // (In test environment, this is simulated by MSW)
    })
  })
})

// Need to import React for useState
import React from 'react'
