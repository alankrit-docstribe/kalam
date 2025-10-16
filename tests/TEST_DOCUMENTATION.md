# Authentication Testing Documentation

Complete guide for testing the authentication system with httpOnly cookies, token refresh, and workflow caching.

---

## Table of Contents

1. [Testing Overview](#testing-overview)
2. [Test Setup](#test-setup)
3. [Running Tests](#running-tests)
4. [Test Structure](#test-structure)
5. [Testing Guidelines](#testing-guidelines)
6. [Test Coverage](#test-coverage)
7. [Mock Data & Fixtures](#mock-data--fixtures)
8. [Troubleshooting](#troubleshooting)

---

## Testing Overview

### Testing Stack

- **Test Runner:** Vitest
- **Component Testing:** @testing-library/react
- **User Interactions:** @testing-library/user-event
- **API Mocking:** MSW (Mock Service Worker)
- **DOM Environment:** jsdom
- **Coverage:** @vitest/coverage-v8

### What We Test

1. **AuthContext Provider**
   - User state management
   - Login/logout functionality
   - Session validation
   - Token refresh handling

2. **API Routes**
   - `/api/login` - Login endpoint
   - `/api/auth/session` - Session validation
   - `/api/auth/refresh` - Token refresh
   - `/api/auth/logout` - Logout endpoint

3. **Integration Flows**
   - Complete login flow
   - Session persistence
   - Token refresh on expiration
   - Logout and cleanup
   - Workflow caching

4. **Components**
   - Protected routes
   - Login forms
   - Auth-dependent UI

---

## Test Setup

### Configuration Files

**[vitest.config.ts](../vitest.config.ts)**
```typescript
// Configured with:
// - jsdom environment
// - Global test utilities
// - Setup files
// - Coverage reporting
```

**[tests/setup.ts](./setup.ts)**
```typescript
// Global test setup:
// - jest-dom matchers
// - Next.js router mocks
// - Window.matchMedia mock
```

### Test Utilities

**[tests/utils/test-utils.tsx](./utils/test-utils.tsx)**
- Custom render function with all providers
- QueryClient setup for React Query
- AuthProvider wrapper
- Re-exports all @testing-library/react utilities

---

## Running Tests

### Commands

```bash
# Run all tests (watch mode)
npm test

# Run tests once
npm run test:run

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage
```

### Running Specific Tests

```bash
# Run a specific test file
npm test auth-context.test.tsx

# Run tests matching a pattern
npm test login

# Run tests in a directory
npm test tests/context/
```

### Watch Mode Options

When in watch mode, press:
- `a` - Run all tests
- `f` - Run only failed tests
- `p` - Filter by filename pattern
- `t` - Filter by test name pattern
- `q` - Quit watch mode

---

## Test Structure

### Directory Organization

```
tests/
├── TEST_DOCUMENTATION.md          # This file
├── setup.ts                        # Global test setup
│
├── fixtures/                       # Test data & mocks
│   ├── auth-fixtures.ts           # Mock user data, sessions
│   └── workflow-fixtures.ts       # Mock workflow configurations
│
├── mocks/                          # MSW mock handlers
│   ├── server.ts                  # MSW server setup
│   └── handlers.ts                # API endpoint handlers
│
├── utils/                          # Test utilities
│   └── test-utils.tsx             # Custom render with providers
│
├── context/                        # Context tests
│   └── auth-context.test.tsx      # AuthContext tests
│
├── api/                            # API route tests
│   ├── login.test.ts              # /api/login tests
│   ├── auth-session.test.ts       # /api/auth/session tests
│   ├── auth-refresh.test.ts       # /api/auth/refresh tests
│   └── auth-logout.test.ts        # /api/auth/logout tests
│
├── integration/                    # Integration tests
│   ├── login-flow.test.tsx        # Complete login flow
│   └── protected-routes.test.tsx  # Protected route tests
│
└── stores/                         # Legacy store tests (deprecated)
    └── authStore.test.ts          # Old Zustand tests
```

---

## Testing Guidelines

### 1. Writing Component Tests

**Pattern:**
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@/tests/utils/test-utils'
import userEvent from '@testing-library/user-event'

describe('ComponentName', () => {
  beforeEach(() => {
    // Setup before each test
  })

  it('should render correctly', () => {
    render(<ComponentName />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should handle user interaction', async () => {
    const user = userEvent.setup()
    render(<ComponentName />)

    await user.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(screen.getByText('Success')).toBeInTheDocument()
    })
  })
})
```

### 2. Testing with AuthContext

**Pattern:**
```typescript
import { render } from '@/tests/utils/test-utils'
import { useAuth } from '@/lib/context/auth-context'

// The custom render already wraps with AuthProvider
function TestComponent() {
  const { isAuthenticated, user } = useAuth()
  return <div>{isAuthenticated ? user?.user.email : 'Not logged in'}</div>
}

it('should access auth context', () => {
  render(<TestComponent />)
  // Test authentication state
})
```

### 3. Mocking API Calls

**Pattern:**
```typescript
import { server } from '@/tests/mocks/server'
import { http, HttpResponse } from 'msw'

it('should handle API error', async () => {
  // Override handler for this test
  server.use(
    http.post('/api/login', () => {
      return HttpResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    })
  )

  // Test error handling
})
```

### 4. Testing Async Operations

**Pattern:**
```typescript
import { waitFor } from '@testing-library/react'

it('should load data asynchronously', async () => {
  render(<Component />)

  // Wait for loading to finish
  await waitFor(() => {
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  // Assert loaded data
  expect(screen.getByText('Data loaded')).toBeInTheDocument()
})
```

### 5. Testing localStorage

**Pattern:**
```typescript
import { beforeEach, afterEach } from 'vitest'

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

it('should cache workflows in localStorage', () => {
  // Perform action that caches data

  const cached = localStorage.getItem('app_config')
  expect(cached).toBeDefined()

  const parsed = JSON.parse(cached!)
  expect(parsed.workflows).toBeDefined()
})
```

### 6. Testing Cookies (with MSW)

**Pattern:**
```typescript
it('should set httpOnly cookies on login', async () => {
  server.use(
    http.post('/api/login', () => {
      const response = HttpResponse.json({ success: true })
      // MSW automatically handles Set-Cookie headers
      return response
    })
  )

  // Make login request
  // Cookies will be set in the mock environment
})
```

---

## Test Coverage

### Coverage Goals

- **Statements:** > 80%
- **Branches:** > 75%
- **Functions:** > 80%
- **Lines:** > 80%

### Viewing Coverage

```bash
npm run test:coverage
```

Coverage report will be generated in:
- `coverage/index.html` - Visual HTML report
- Terminal output - Summary table

### Files Excluded from Coverage

- `node_modules/`
- `tests/`
- `**/*.config.{js,ts}`
- `**/*.d.ts`
- `**/types.ts`

---

## Mock Data & Fixtures

### Mock User Data

**Location:** [tests/fixtures/auth-fixtures.ts](./fixtures/auth-fixtures.ts)

```typescript
export const mockUser = {
  id: "test-user-123",
  email: "test@example.com",
  first_name: "Test",
  last_name: "User",
  role: "admin",
  // ... complete user object
}

export const mockUserSession = {
  user: mockUser,
  permissions: ["analytics_view", "patient_create"],
  client: "test-client",
  centers: ["center-1", "center-2"],
  feature_flags: ["2FA_ENABLED"],
}
```

### Mock API Responses

**Location:** [tests/fixtures/auth-fixtures.ts](./fixtures/auth-fixtures.ts)

```typescript
export const mockLoginResponse = {
  success: true,
  data: {
    user: mockUser,
    token: {
      access_token: "mock-access-token",
      refresh_token: "mock-refresh-token",
      expires_in: 3600,
    },
    workflows_enabled: mockWorkflows,
    // ... complete response
  },
}
```

### Using Fixtures in Tests

```typescript
import { mockUser, mockLoginResponse } from '@/tests/fixtures/auth-fixtures'

it('should login successfully', async () => {
  server.use(
    http.post('/api/login', () => {
      return HttpResponse.json(mockLoginResponse)
    })
  )

  // Use in test
})
```

---

## Troubleshooting

### Common Issues

#### 1. "Cannot find module" errors

**Solution:** Check `vitest.config.ts` path aliases:
```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './'),
  },
}
```

#### 2. Tests timing out

**Solution:** Increase timeout or check for unresolved promises:
```typescript
it('should do something', async () => {
  // ...
}, { timeout: 10000 }) // 10 seconds
```

#### 3. "act" warnings

**Solution:** Wrap state updates in `waitFor`:
```typescript
await waitFor(() => {
  expect(screen.getByText('Updated')).toBeInTheDocument()
})
```

#### 4. MSW handlers not working

**Solution:** Ensure server is started in tests:
```typescript
beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

#### 5. localStorage not persisting

**Solution:** Clear localStorage between tests:
```typescript
beforeEach(() => localStorage.clear())
```

#### 6. Next.js router errors

**Solution:** Router is already mocked in [setup.ts](./setup.ts). If needed:
```typescript
import { useRouter } from 'next/navigation'

vi.mocked(useRouter).mockReturnValue({
  push: vi.fn(),
  // ... other methods
})
```

---

## Best Practices

### ✅ Do

- Write descriptive test names: `it('should redirect to login when not authenticated')`
- Test user behavior, not implementation: Use `screen.getByRole('button')` instead of class selectors
- Use `waitFor` for async operations
- Clean up after tests (localStorage, mocks, etc.)
- Group related tests with `describe` blocks
- Use fixtures for consistent test data
- Test error states and edge cases
- Keep tests isolated and independent

### ❌ Don't

- Don't test implementation details
- Don't use `setTimeout` in tests (use `waitFor`)
- Don't mock everything (mock external APIs, not internal utilities)
- Don't share state between tests
- Don't skip writing tests for error handling
- Don't test third-party libraries (React Query, etc.)
- Don't use arbitrary IDs or classes for querying (use roles, labels, text)

---

## Continuous Integration

### Running Tests in CI

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm run test:run

- name: Check coverage
  run: npm run test:coverage
```

### Pre-commit Hooks

Consider adding tests to pre-commit hooks:
```bash
# In package.json scripts
"pre-commit": "npm run test:run"
```

---

## Resources

### Documentation

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [MSW Documentation](https://mswjs.io/)
- [Next.js Testing](https://nextjs.org/docs/testing)

### Project Documentation

- [Authentication Guide](../docs/auth/02-USAGE_GUIDE.md)
- [Implementation Details](../docs/auth/03-IMPLEMENTATION.md)
- [Backend Integration](../docs/auth/05-BACKEND_INTEGRATION.md)

---

## Test Checklist

Before submitting a PR, ensure:

- [ ] All tests pass (`npm run test:run`)
- [ ] Coverage is above 80% (`npm run test:coverage`)
- [ ] New features have corresponding tests
- [ ] Error cases are tested
- [ ] Tests are well-documented
- [ ] No skipped tests (unless documented)
- [ ] Tests run in isolation
- [ ] Mocks are properly cleaned up
- [ ] localStorage/sessionStorage is cleared
- [ ] Async operations use `waitFor`

---

## Getting Help

If you encounter issues:

1. Check this documentation
2. Review existing tests for examples
3. Check Vitest/Testing Library docs
4. Ask in team chat/Slack
5. Create an issue with reproduction steps

---

**Last Updated:** 2025-10-15
**Maintained By:** Development Team
