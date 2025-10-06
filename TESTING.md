# Testing Guide

This project uses **Vitest** and **React Testing Library** for testing.

## Table of Contents
- [Getting Started](#getting-started)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)
- [Writing Tests](#writing-tests)
- [Testing Patterns](#testing-patterns)
- [Mocking](#mocking)
- [Best Practices](#best-practices)

---

## Getting Started

All testing dependencies are already installed. The testing stack includes:

- **Vitest** - Fast unit test framework
- **React Testing Library** - Component testing utilities
- **Testing Library User Event** - User interaction simulation
- **MSW (Mock Service Worker)** - API mocking
- **Vitest UI** - Visual test runner interface

---

## Running Tests

### Available Commands

```bash
# Run tests in watch mode (interactive)
npm test

# Run tests with UI interface
npm run test:ui

# Run tests once (CI mode)
npm run test:run

# Run tests with coverage report
npm run test:coverage
```

### Coverage Reports

After running `npm run test:coverage`, you can find:
- Text summary in the terminal
- Detailed HTML report in `coverage/index.html`
- JSON report in `coverage/coverage-final.json`

---

## Project Structure

```
kalaam_revamp_frontend/
├── tests/
│   ├── setup.ts                    # Global test setup
│   ├── utils/
│   │   └── test-utils.tsx         # Custom render utilities
│   ├── mocks/
│   │   ├── handlers.ts            # MSW request handlers
│   │   └── server.ts              # MSW server setup
│   ├── integration/               # Integration tests
│   │   └── login.test.tsx
│   └── stores/                    # Store tests
│       └── authStore.test.ts
├── components/
│   ├── __tests__/                 # Component unit tests
│   │   └── login-form.test.tsx
│   └── ...
└── vitest.config.ts               # Vitest configuration
```

---

## Writing Tests

### Component Tests

Place component tests in a `__tests__` folder next to the component:

```tsx
// components/__tests__/my-component.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@/tests/utils/test-utils'
import { MyComponent } from '../my-component'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })
})
```

### Integration Tests

Place integration tests in the `tests/integration/` folder:

```tsx
// tests/integration/feature.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { render, screen } from '@/tests/utils/test-utils'
import { server } from '@/tests/mocks/server'

describe('Feature Integration', () => {
  beforeAll(() => server.listen())
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  it('completes user flow', async () => {
    // Test implementation
  })
})
```

### Store Tests

Test Zustand stores in `tests/stores/`:

```tsx
// tests/stores/myStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useMyStore } from '@/stores/myStore'

describe('MyStore', () => {
  beforeEach(() => {
    useMyStore.setState({ /* reset state */ })
  })

  it('updates state correctly', () => {
    const { someAction } = useMyStore.getState()
    someAction()
    expect(useMyStore.getState().value).toBe(expected)
  })
})
```

---

## Testing Patterns

### User Interactions

Always use `@testing-library/user-event` for simulating user interactions:

```tsx
import userEvent from '@testing-library/user-event'

it('handles user input', async () => {
  const user = userEvent.setup()
  render(<LoginForm />)

  await user.type(screen.getByLabelText(/username/i), 'testuser')
  await user.click(screen.getByRole('button', { name: /submit/i }))

  // Assert results
})
```

### Async Operations

Use `waitFor` for async assertions:

```tsx
import { waitFor } from '@testing-library/react'

it('loads data', async () => {
  render(<DataComponent />)

  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument()
  })
})
```

### Querying Elements

Prefer queries in this order:
1. `getByRole` - Most accessible
2. `getByLabelText` - For form fields
3. `getByText` - For content
4. `getByTestId` - Last resort

```tsx
// Good
screen.getByRole('button', { name: /submit/i })
screen.getByLabelText(/username/i)

// Avoid
screen.getByTestId('submit-button')
```

---

## Mocking

### Mocking API Calls

Add handlers to `tests/mocks/handlers.ts`:

```tsx
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: 1, name: 'John' },
      { id: 2, name: 'Jane' },
    ])
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({ id: 3, ...body }, { status: 201 })
  }),
]
```

### Mocking Modules

Use Vitest's `vi.mock`:

```tsx
import { vi } from 'vitest'

vi.mock('@/stores/authStore', () => ({
  useAuthStore: vi.fn(() => ({
    user: { id: 1, name: 'Test User' },
    login: vi.fn(),
  })),
}))
```

### Next.js Specific Mocks

Next.js mocks are configured in `tests/setup.ts`:
- `next/navigation` (useRouter, usePathname, useSearchParams)
- `next/image` (Image component)

---

## Best Practices

### 1. Test Behavior, Not Implementation

```tsx
// ❌ Bad - testing implementation details
expect(component.state.count).toBe(1)

// ✅ Good - testing user-visible behavior
expect(screen.getByText('Count: 1')).toBeInTheDocument()
```

### 2. Use Custom Render

Always import `render` from test-utils to include providers:

```tsx
// ✅ Good
import { render } from '@/tests/utils/test-utils'

// ❌ Bad
import { render } from '@testing-library/react'
```

### 3. Clean Up Between Tests

Use `beforeEach` to reset state:

```tsx
beforeEach(() => {
  vi.clearAllMocks()
  useStore.setState(initialState)
})
```

### 4. Use Descriptive Test Names

```tsx
// ✅ Good
it('displays error message when login fails with invalid credentials', () => {})

// ❌ Bad
it('works', () => {})
```

### 5. Arrange-Act-Assert Pattern

```tsx
it('creates a new user', async () => {
  // Arrange
  const user = userEvent.setup()
  render(<UserForm />)

  // Act
  await user.type(screen.getByLabelText(/name/i), 'John')
  await user.click(screen.getByRole('button', { name: /submit/i }))

  // Assert
  await waitFor(() => {
    expect(screen.getByText('User created')).toBeInTheDocument()
  })
})
```

### 6. Test Accessibility

```tsx
it('is accessible', () => {
  const { container } = render(<MyForm />)

  // Check for proper labels
  expect(screen.getByLabelText(/username/i)).toBeInTheDocument()

  // Check for ARIA attributes
  expect(screen.getByRole('button')).toHaveAttribute('aria-label')
})
```

---

## Example Test File

```tsx
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@/tests/utils/test-utils'
import userEvent from '@testing-library/user-event'
import { MyComponent } from '../my-component'

// Mock dependencies
vi.mock('@/stores/myStore', () => ({
  useMyStore: vi.fn(),
}))

describe('MyComponent', () => {
  const mockAction = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useMyStore).mockReturnValue({
      data: null,
      action: mockAction,
    })
  })

  it('renders with initial state', () => {
    render(<MyComponent />)
    expect(screen.getByText('Initial')).toBeInTheDocument()
  })

  it('handles user interaction', async () => {
    const user = userEvent.setup()
    render(<MyComponent />)

    await user.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled()
    })
  })
})
```

---

## Debugging Tests

### Visual Debugging

```tsx
import { screen } from '@/tests/utils/test-utils'

// Print the DOM
screen.debug()

// Print specific element
screen.debug(screen.getByRole('button'))
```

### Using Vitest UI

Run `npm run test:ui` for a visual interface with:
- Test file explorer
- Real-time test results
- Code coverage visualization
- Error stack traces

---

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Queries](https://testing-library.com/docs/queries/about)
- [MSW Documentation](https://mswjs.io/)
- [Common Testing Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## Need Help?

1. Check test examples in `components/__tests__/` and `tests/integration/`
2. Review this documentation
3. Consult the official documentation links above
4. Ask the team!
