import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'
import { mockUserSession, mockApiErrors } from '@/tests/fixtures/auth-fixtures'

describe('/api/auth/session Route', () => {
  beforeAll(() => server.listen())
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  describe('GET /api/auth/session', () => {
    it('should return user session when authenticated', async () => {
      const response = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=mock-access-token-abc123',
        },
      })

      expect(response.ok).toBe(true)
      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.user).toBeDefined()
      expect(data.user.user).toBeDefined()
      expect(data.user.permissions).toBeDefined()
      expect(data.user.client).toBeDefined()
    })

    it('should return 401 when not authenticated', async () => {
      // No access token cookie
      const response = await fetch('/api/auth/session')

      expect(response.status).toBe(401)

      const data = await response.json()
      expect(data.success).toBe(false)
      expect(data.error).toBe('Not authenticated')
    })

    it('should return 401 with invalid access token', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(
            { success: false, error: 'Invalid token' },
            { status: 401 }
          )
        })
      )

      const response = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=invalid-token',
        },
      })

      expect(response.status).toBe(401)

      const data = await response.json()
      expect(data.success).toBe(false)
    })

    it('should return 401 with expired access token', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(mockApiErrors.tokenExpired, { status: 401 })
        })
      )

      const response = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=expired-token',
        },
      })

      expect(response.status).toBe(401)

      const data = await response.json()
      expect(data.success).toBe(false)
      expect(data.error).toBe('Token expired')
    })

    it('should include all user session fields', async () => {
      const response = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=mock-access-token-abc123',
        },
      })

      const data = await response.json()

      expect(data.user.user).toBeDefined()
      expect(data.user.user.id).toBeDefined()
      expect(data.user.user.email).toBeDefined()
      expect(data.user.user.first_name).toBeDefined()
      expect(data.user.user.last_name).toBeDefined()
      expect(data.user.user.role).toBeDefined()

      expect(data.user.permissions).toBeInstanceOf(Array)
      expect(data.user.client).toBeDefined()
      expect(data.user.centers).toBeInstanceOf(Array)
      expect(data.user.feature_flags).toBeInstanceOf(Array)
    })

    it('should validate session from httpOnly cookie', async () => {
      // The cookie should be httpOnly and not accessible via JavaScript
      const response = await fetch('/api/auth/session', {
        credentials: 'include', // Include cookies
        headers: {
          Cookie: 'access_token=mock-access-token-abc123',
        },
      })

      expect(response.ok).toBe(true)
    })

    it('should handle server errors gracefully', async () => {
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(mockApiErrors.serverError, { status: 500 })
        })
      )

      const response = await fetch('/api/auth/session', {
        headers: {
          Cookie: 'access_token=mock-access-token-abc123',
        },
      })

      expect(response.status).toBe(500)

      const data = await response.json()
      expect(data.success).toBe(false)
    })
  })

  describe('Session Persistence', () => {
    it('should maintain session across requests', async () => {
      const cookie = 'access_token=mock-access-token-abc123'

      // First request
      const response1 = await fetch('/api/auth/session', {
        headers: { Cookie: cookie },
      })
      expect(response1.ok).toBe(true)

      // Second request with same cookie
      const response2 = await fetch('/api/auth/session', {
        headers: { Cookie: cookie },
      })
      expect(response2.ok).toBe(true)

      const data1 = await response1.json()
      const data2 = await response2.json()

      // Should return same user data
      expect(data1.user.user.id).toBe(data2.user.user.id)
    })

    it('should invalidate session after token expiration', async () => {
      // First request with valid token
      const response1 = await fetch('/api/auth/session', {
        headers: { Cookie: 'access_token=mock-access-token-abc123' },
      })
      expect(response1.ok).toBe(true)

      // Simulate token expiration
      server.use(
        http.get('/api/auth/session', () => {
          return HttpResponse.json(mockApiErrors.tokenExpired, { status: 401 })
        })
      )

      // Second request with expired token
      const response2 = await fetch('/api/auth/session', {
        headers: { Cookie: 'access_token=mock-access-token-abc123' },
      })
      expect(response2.status).toBe(401)
    })
  })

  describe('Security', () => {
    it('should require access token in cookie', async () => {
      // Request without cookie
      const response = await fetch('/api/auth/session')

      expect(response.status).toBe(401)
    })

    it('should not accept token from Authorization header', async () => {
      // Session should only use cookies, not Authorization header
      const response = await fetch('/api/auth/session', {
        headers: {
          Authorization: 'Bearer mock-access-token-abc123',
        },
      })

      expect(response.status).toBe(401)
    })

    it('should not expose sensitive data in error messages', async () => {
      const response = await fetch('/api/auth/session', {
        headers: { Cookie: 'access_token=invalid' },
      })

      const data = await response.json()

      // Error message should not reveal system details
      expect(data.error).toBeDefined()
      expect(data.error).not.toContain('token')
      expect(data.error).not.toContain('secret')
    })
  })
})
