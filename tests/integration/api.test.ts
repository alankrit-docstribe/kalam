import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'

describe('API Integration Tests', () => {
  beforeAll(() => server.listen())
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  it('health check endpoint returns OK', async () => {
    const response = await fetch('/api/health')
    const data = await response.json()

    expect(data.status).toBe('ok')
  })

  it('login endpoint returns success for valid credentials', async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testuser', password: 'password123' }),
    })

    const data = await response.json()
    expect(data.success).toBe(true)
    expect(data.token).toBeDefined()
  })

  it('login endpoint returns error for invalid credentials', async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'wronguser', password: 'wrongpass' }),
    })

    expect(response.status).toBe(401)
    const data = await response.json()
    expect(data.success).toBe(false)
  })
})
