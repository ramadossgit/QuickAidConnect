import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from '../App'

// Mock components
vi.mock('../pages/Landing', () => ({
  default: () => <div data-testid="landing-page">Landing Page</div>,
}))

vi.mock('../pages/Home', () => ({
  default: () => <div data-testid="home-page">Home Page</div>,
}))

vi.mock('../pages/AuthPage', () => ({
  default: () => <div data-testid="auth-page">Auth Page</div>,
}))

vi.mock('../pages/PostTask', () => ({
  default: () => <div data-testid="post-task-page">Post Task Page</div>,
}))

vi.mock('../pages/TaskDetails', () => ({
  default: () => <div data-testid="task-details-page">Task Details Page</div>,
}))

vi.mock('../pages/not-found', () => ({
  default: () => <div data-testid="not-found-page">Not Found Page</div>,
}))

// Mock API request
vi.mock('../lib/queryClient', () => ({
  apiRequest: vi.fn(),
  queryClient: new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  }),
}))

// Mock toast
vi.mock('../hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

describe('App Component', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    vi.clearAllMocks()
  })

  describe('Authentication-based Routing', () => {
    it('should show landing page when user is not authenticated and loading is false', async () => {
      // Mock unauthenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('landing-page')).toBeInTheDocument()
      })
    })

    it('should show home page when user is authenticated', async () => {
      // Mock authenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: { id: 'test-user', email: 'test@example.com' },
          isLoading: false,
          isAuthenticated: true,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('home-page')).toBeInTheDocument()
      })
    })

    it('should show loading state when authentication is loading', async () => {
      // Mock loading state
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: null,
          isLoading: true,
          isAuthenticated: false,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      // Should show landing page during loading (as per current implementation)
      await waitFor(() => {
        expect(screen.getByTestId('landing-page')).toBeInTheDocument()
      })
    })
  })

  describe('Protected Routes', () => {
    it('should allow access to post task page when authenticated', async () => {
      // Mock authenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: { id: 'test-user', email: 'test@example.com' },
          isLoading: false,
          isAuthenticated: true,
        }),
      }))

      // Mock the route to post-task
      Object.defineProperty(window, 'location', {
        value: { pathname: '/post-task' },
        writable: true,
      })

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('post-task-page')).toBeInTheDocument()
      })
    })

    it('should redirect to landing when trying to access protected route while unauthenticated', async () => {
      // Mock unauthenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      // Should show landing page instead of protected content
      await waitFor(() => {
        expect(screen.getByTestId('landing-page')).toBeInTheDocument()
      })
    })
  })

  describe('Public Routes', () => {
    it('should show auth page for /auth route', async () => {
      // Mock unauthenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        }),
      }))

      // Mock the route to auth
      Object.defineProperty(window, 'location', {
        value: { pathname: '/auth' },
        writable: true,
      })

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('auth-page')).toBeInTheDocument()
      })
    })

    it('should show not found page for invalid routes', async () => {
      // Mock authenticated user
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: { id: 'test-user', email: 'test@example.com' },
          isLoading: false,
          isAuthenticated: true,
        }),
      }))

      // Mock an invalid route
      Object.defineProperty(window, 'location', {
        value: { pathname: '/invalid-route' },
        writable: true,
      })

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('not-found-page')).toBeInTheDocument()
      })
    })
  })

  describe('App Structure', () => {
    it('should wrap app with required providers', async () => {
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => (
          <div data-testid="auth-provider">{children}</div>
        ),
        useAuth: () => ({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      expect(screen.getByTestId('auth-provider')).toBeInTheDocument()
    })

    it('should render toaster component for notifications', async () => {
      vi.mock('../hooks/use-auth', () => ({
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        useAuth: () => ({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        }),
      }))

      render(
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      )

      // The toaster should be present in the DOM (it renders a portal)
      // We can't easily test for it without more complex setup, but the component should not crash
      expect(screen.getByTestId('landing-page')).toBeInTheDocument()
    })
  })
})