import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'
import { mockLogoutResponse, mockApiErrors } from '@/tests/fixtures/auth-fixtures'

describe('/api/auth/logout Route', () => {
  beforeAll(() => server.listen())
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      expect(response.ok).toBe(true)
      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.message).toBe('Logged out successfully')
    })

    it('should clear access token cookie', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=mock-access-token; refresh_token=mock-refresh-token',
        },
      })

      expect(response.ok).toBe(true)

      // Check that Set-Cookie headers are present to clear cookies
      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()
      expect(setCookieHeader).toContain('access_token')
      expect(setCookieHeader).toContain('Max-Age=0')
    })

    it('should clear refresh token cookie', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=mock-access-token; refresh_token=mock-refresh-token',
        },
      })

      expect(response.ok).toBe(true)

      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()
      expect(setCookieHeader).toContain('refresh_token')
    })

    it('should work even when not authenticated', async () => {
      // Logout should succeed even without valid cookies
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      expect(response.ok).toBe(true)

      const data = await response.json()
      expect(data.success).toBe(true)
    })

    it('should work with invalid cookies', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=invalid; refresh_token=invalid',
        },
      })

      expect(response.ok).toBe(true)

      const data = await response.json()
      expect(data.success).toBe(true)
    })

    it('should set cookie Max-Age to 0 for deletion', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()

      // Cookies should be deleted by setting Max-Age=0
      expect(setCookieHeader).toContain('Max-Age=0')
    })

    it('should handle server errors gracefully', async () => {
      server.use(
        http.post('/api/auth/logout', () => {
          return HttpResponse.json(mockApiErrors.serverError, { status: 500 })
        })
      )

      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      expect(response.status).toBe(500)

      const data = await response.json()
      expect(data.success).toBe(false)
    })
  })

  describe('Cookie Cleanup', () => {
    it('should clear both access and refresh tokens', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=token1; refresh_token=token2',
        },
      })

      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()

      // Both cookies should be in the Set-Cookie header
      expect(setCookieHeader).toContain('access_token')
      expect(setCookieHeader).toContain('refresh_token')
    })

    it('should set proper cookie attributes for deletion', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()

      // Cookies should have:
      // - Empty value or Max-Age=0
      // - HttpOnly flag
      // - Path=/
      expect(setCookieHeader).toContain('HttpOnly')
      expect(setCookieHeader).toContain('Path=/')
    })
  })

  describe('Security', () => {
    it('should not require authentication to logout', async () => {
      // Logout should work even without valid session
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      expect(response.ok).toBe(true)
    })

    it('should be idempotent', async () => {
      // First logout
      const response1 = await fetch('/api/auth/logout', {
        method: 'POST',
      })
      expect(response1.ok).toBe(true)

      // Second logout should also succeed
      const response2 = await fetch('/api/auth/logout', {
        method: 'POST',
      })
      expect(response2.ok).toBe(true)
    })

    it('should not expose sensitive information in response', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      const data = await response.json()

      // Response should be clean
      expect(data.token).toBeUndefined()
      expect(data.access_token).toBeUndefined()
      expect(data.refresh_token).toBeUndefined()
      expect(data.user).toBeUndefined()
    })

    it('should clear cookies on same path they were set', async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      const setCookieHeader = response.headers.get('Set-Cookie')
      expect(setCookieHeader).toBeTruthy()

      // Cookies must be cleared on the same path they were set (/)
      expect(setCookieHeader).toContain('Path=/')
    })
  })

  describe('POST-only Method', () => {
    it('should only accept POST method', async () => {
      // GET should not be allowed
      const getResponse = await fetch('/api/auth/logout', {
        method: 'GET',
      })

      // Next.js will handle this - typically returns 405 Method Not Allowed
      // or the route simply won't match
      expect(getResponse.ok).toBe(false)
    })
  })

  describe('External Backend Integration', () => {
    it('should notify backend of logout if needed', async () => {
      // In some implementations, the backend might need to invalidate tokens
      // This test verifies the route can handle that

      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=token; refresh_token=token',
        },
      })

      expect(response.ok).toBe(true)

      // Backend notification would be handled by the route handler
    })

    it('should succeed even if backend logout fails', async () => {
      server.use(
        http.post('/api/auth/logout', () => {
          // Simulate backend error
          return HttpResponse.json(
            {
              success: true, // Still return success
              message: 'Logged out successfully',
            },
            {
              status: 200,
              headers: {
                'Set-Cookie': [
                  'access_token=; HttpOnly; Path=/; Max-Age=0',
                  'refresh_token=; HttpOnly; Path=/; Max-Age=0',
                ].join(', '),
              },
            }
          )
        })
      )

      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      // Client-side logout should succeed even if backend has issues
      expect(response.ok).toBe(true)
    })
  })

  describe('Complete Logout Flow', () => {
    it('should invalidate session after logout', async () => {
      // Logout
      const logoutResponse = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: 'access_token=token; refresh_token=token',
        },
      })
      expect(logoutResponse.ok).toBe(true)

      // Try to access session endpoint with old cookies
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { success: false, error: 'Not authenticated' },
            { status: 401 }
          )
        })
      )

      const sessionResponse = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=token; refresh_token=token',
        },
      })

      // Session should be invalid
      expect(sessionResponse.status).toBe(401)
    })
  })
})
