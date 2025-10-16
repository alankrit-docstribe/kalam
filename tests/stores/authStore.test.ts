/**
 * DEPRECATED: This test file is for the old Zustand-based auth store.
 * The authentication system has been migrated to use AuthContext with httpOnly cookies.
 *
 * See the new test files:
 * - tests/context/auth-context.test.tsx - Tests for the new AuthContext
 * - tests/integration/login-flow.test.tsx - Integration tests for login flow
 * - tests/api/login.test.ts - Tests for login API route
 *
 * This file is kept for reference but will be removed in a future cleanup.
 * All new tests should use the AuthContext pattern.
 */

import { describe, it, expect } from 'vitest'

describe('AuthStore (DEPRECATED)', () => {
  it('should indicate this test suite is deprecated', () => {
    // This test suite is deprecated
    // Authentication now uses AuthContext instead of Zustand store
    expect(true).toBe(true)
  })

  it('should direct developers to new auth tests', () => {
    const newTestLocations = [
      'tests/context/auth-context.test.tsx',
      'tests/integration/login-flow.test.tsx',
      'tests/api/login.test.ts',
    ]

    expect(newTestLocations.length).toBeGreaterThan(0)
  })
})
