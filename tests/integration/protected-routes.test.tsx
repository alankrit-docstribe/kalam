import React from 'react'
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from 'vitest'
import { render, screen, waitFor } from '@/tests/utils/test-utils'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'
import { useAuth } from '@/lib/context/auth-context'
import { useRouter } from 'next/navigation'
import { mockUserSession, mockSessionResponse } from '@/tests/fixtures/auth-fixtures'

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return <div data-testid="loading">Loading...</div>
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}

// Mock protected page
function ProtectedPage() {
  return (
    <ProtectedRoute>
      <div data-testid="protected-content">
        <h1>Protected Page</h1>
        <p>This content is protected</p>
      </div>
    </ProtectedRoute>
  )
}

// Mock protected dashboard with user data
function ProtectedDashboard() {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      <div data-testid="dashboard">
        <h1>Dashboard</h1>
        <div data-testid="user-name">{user?.user.first_name}</div>
        <div data-testid="user-email">{user?.user.email}</div>
        <div data-testid="user-role">{user?.user.role}</div>
      </div>
    </ProtectedRoute>
  )
}

// Mock protected page with permission check
function ProtectedAnalyticsPage() {
  const { user } = useAuth()

  const hasPermission = user?.permissions.includes('analytics_view')

  return (
    <ProtectedRoute>
      {hasPermission ? (
        <div data-testid="analytics-content">
          <h1>Analytics</h1>
          <p>Analytics data here</p>
        </div>
      ) : (
        <div data-testid="no-permission">
          <p>You don't have permission to view this page</p>
        </div>
      )}
    </ProtectedRoute>
  )
}

describe('Protected Routes', () => {
  beforeAll(() => server.listen())
  beforeEach(() => {
    localStorage.clear()
    // Reset router mock
    vi.clearAllMocks()
  })
  afterEach(() => {
    server.resetHandlers()
    localStorage.clear()
  })
  afterAll(() => server.close())

  describe('Authentication Check', () => {
    it('should redirect to login when not authenticated', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { success: false, error: 'Not authenticated' },
            { status: 401 }
          )
        })
      )

      const mockPush = vi.fn()
      vi.mocked(useRouter).mockReturnValue({
        push: mockPush,
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
        refresh: vi.fn(),
      } as any)

      render(<ProtectedPage />)

      // Should show loading first
      expect(screen.getByTestId('loading')).toBeInTheDocument()

      // Wait for auth check to complete
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login')
      })

      // Protected content should not be visible
      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument()
    })

    it('should show protected content when authenticated', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<ProtectedPage />)

      // Wait for auth check
      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument()
      })

      expect(screen.getByText('Protected Page')).toBeInTheDocument()
    })

    it('should show loading state during auth check', async () => {
      server.use(
        http.get('/api/auth/session', async () => {
          // Delay response to see loading state
          await new Promise((resolve) => setTimeout(resolve, 100))
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<ProtectedPage />)

      // Should show loading
      expect(screen.getByTestId('loading')).toBeInTheDocument()

      // Wait for content to load
      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument()
      })

      // Loading should be gone
      expect(screen.queryByTestId('loading')).not.toBeInTheDocument()
    })
  })

  describe('User Data Access', () => {
    it('should display user data in protected dashboard', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<ProtectedDashboard />)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      })

      expect(screen.getByTestId('user-name')).toHaveTextContent(
        mockUserSession.user.first_name
      )
      expect(screen.getByTestId('user-email')).toHaveTextContent(
        mockUserSession.user.email
      )
      expect(screen.getByTestId('user-role')).toHaveTextContent(
        mockUserSession.user.role
      )
    })

    it('should not display user data when not authenticated', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { success: false, error: 'Not authenticated' },
            { status: 401 }
          )
        })
      )

      const mockPush = vi.fn()
      vi.mocked(useRouter).mockReturnValue({
        push: mockPush,
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
        refresh: vi.fn(),
      } as any)

      render(<ProtectedDashboard />)

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login')
      })

      // Dashboard should not be visible
      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()
    })
  })

  describe('Permission-Based Access', () => {
    it('should show content when user has required permission', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user, // Has 'analytics_view' permission
          })
        })
      )

      render(<ProtectedAnalyticsPage />)

      await waitFor(() => {
        expect(screen.getByTestId('analytics-content')).toBeInTheDocument()
      })

      expect(screen.getByText('Analytics')).toBeInTheDocument()
    })

    it('should show no permission message when user lacks permission', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: {
              ...mockUserSession,
              permissions: ['patient_view'], // Does not have 'analytics_view'
            },
          })
        })
      )

      render(<ProtectedAnalyticsPage />)

      await waitFor(() => {
        expect(screen.getByTestId('no-permission')).toBeInTheDocument()
      })

      expect(
        screen.getByText("You don't have permission to view this page")
      ).toBeInTheDocument()

      // Analytics content should not be visible
      expect(screen.queryByTestId('analytics-content')).not.toBeInTheDocument()
    })

    it('should check multiple permissions', async () => {
      function MultiPermissionPage() {
        const { user } = useAuth()

        const canViewAnalytics = user?.permissions.includes('analytics_view')
        const canManageWorkflows = user?.permissions.includes('workflow_manage')

        return (
          <ProtectedRoute>
            <div data-testid="multi-perm-page">
              {canViewAnalytics && (
                <div data-testid="analytics-section">Analytics</div>
              )}
              {canManageWorkflows && (
                <div data-testid="workflow-section">Workflows</div>
              )}
              {!canViewAnalytics && !canManageWorkflows && (
                <div data-testid="no-sections">No access</div>
              )}
            </div>
          </ProtectedRoute>
        )
      }

      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<MultiPermissionPage />)

      await waitFor(() => {
        expect(screen.getByTestId('multi-perm-page')).toBeInTheDocument()
      })

      // User has both permissions
      expect(screen.getByTestId('analytics-section')).toBeInTheDocument()
      expect(screen.getByTestId('workflow-section')).toBeInTheDocument()
    })
  })

  describe('Route Navigation', () => {
    it('should not redirect if already authenticated', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      const mockPush = vi.fn()
      vi.mocked(useRouter).mockReturnValue({
        push: mockPush,
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
        refresh: vi.fn(),
      } as any)

      render(<ProtectedPage />)

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument()
      })

      // Should not call push to login
      expect(mockPush).not.toHaveBeenCalled()
    })

    it('should handle auth check errors gracefully', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { error: 'Server error' },
            { status: 500 }
          )
        })
      )

      const mockPush = vi.fn()
      vi.mocked(useRouter).mockReturnValue({
        push: mockPush,
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
        refresh: vi.fn(),
      } as any)

      render(<ProtectedPage />)

      // Should treat error as unauthenticated
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login')
      })
    })
  })

  describe('Feature Flags', () => {
    it('should show features based on feature flags', async () => {
      function FeatureFlagPage() {
        const { user } = useAuth()

        const has2FA = user?.feature_flags.includes('2FA_ENABLED')
        const hasDarkMode = user?.feature_flags.includes('DARK_MODE')

        return (
          <ProtectedRoute>
            <div data-testid="feature-page">
              {has2FA && <div data-testid="2fa-feature">2FA Enabled</div>}
              {hasDarkMode && <div data-testid="dark-mode-feature">Dark Mode</div>}
            </div>
          </ProtectedRoute>
        )
      }

      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<FeatureFlagPage />)

      await waitFor(() => {
        expect(screen.getByTestId('feature-page')).toBeInTheDocument()
      })

      // Both features should be visible
      expect(screen.getByTestId('2fa-feature')).toBeInTheDocument()
      expect(screen.getByTestId('dark-mode-feature')).toBeInTheDocument()
    })

    it('should hide features when flags are not present', async () => {
      function FeatureFlagPage() {
        const { user } = useAuth()

        const hasAdvancedAnalytics = user?.feature_flags.includes('ADVANCED_ANALYTICS')

        return (
          <ProtectedRoute>
            <div data-testid="feature-page">
              {hasAdvancedAnalytics ? (
                <div data-testid="advanced-analytics">Advanced Analytics</div>
              ) : (
                <div data-testid="basic-analytics">Basic Analytics</div>
              )}
            </div>
          </ProtectedRoute>
        )
      }

      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: {
              ...mockUserSession,
              feature_flags: [], // No feature flags
            },
          })
        })
      )

      render(<FeatureFlagPage />)

      await waitFor(() => {
        expect(screen.getByTestId('feature-page')).toBeInTheDocument()
      })

      // Only basic analytics should be visible
      expect(screen.getByTestId('basic-analytics')).toBeInTheDocument()
      expect(screen.queryByTestId('advanced-analytics')).not.toBeInTheDocument()
    })
  })

  describe('Multiple Protected Routes', () => {
    it('should handle nested protected routes', async () => {
      function NestedProtectedPage() {
        return (
          <ProtectedRoute>
            <div data-testid="outer-protected">
              <h1>Outer Protected</h1>
              <ProtectedRoute>
                <div data-testid="inner-protected">
                  <h2>Inner Protected</h2>
                </div>
              </ProtectedRoute>
            </div>
          </ProtectedRoute>
        )
      }

      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json({
            success: true,
            user: mockSessionResponse.user,
          })
        })
      )

      render(<NestedProtectedPage />)

      await waitFor(() => {
        expect(screen.getByTestId('outer-protected')).toBeInTheDocument()
      })

      expect(screen.getByTestId('inner-protected')).toBeInTheDocument()
    })
  })
})
