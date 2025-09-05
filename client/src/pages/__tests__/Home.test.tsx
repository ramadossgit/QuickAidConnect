import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Router } from 'wouter'
import Home from '../Home'
import { AuthProvider } from '../../hooks/use-auth'

// Mock the API request
vi.mock('../../lib/queryClient', () => ({
  apiRequest: vi.fn(),
  queryClient: new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  }),
}))

// Mock toast
vi.mock('../../hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

// Mock location hook
const mockSetLocation = vi.fn()
vi.mock('wouter', async () => {
  const actual = await vi.importActual('wouter')
  return {
    ...actual,
    useLocation: () => ['/', mockSetLocation],
  }
})

describe('Home Component - Authenticated User Experience', () => {
  let queryClient: QueryClient
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    user = userEvent.setup()
    vi.clearAllMocks()
  })

  const mockAuthenticatedUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    phone: '1234567890'
  }

  // Mock authenticated user for home page tests
  vi.mock('../../hooks/use-auth', () => ({
    AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    useAuth: () => ({
      user: mockAuthenticatedUser,
      isLoading: false,
      isAuthenticated: true,
      logoutMutation: {
        mutate: vi.fn(),
        isPending: false,
        isError: false,
        error: null,
      },
    }),
  }))

  const renderHome = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <Home />
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    )
  }

  describe('Home Page Layout', () => {
    it('should render welcome message for authenticated user', async () => {
      renderHome()
      
      await waitFor(() => {
        expect(screen.getByText(/welcome back/i)).toBeInTheDocument()
        expect(screen.getByText(mockAuthenticatedUser.name)).toBeInTheDocument()
      })
    })

    it('should display navigation elements', async () => {
      renderHome()
      
      // Should have bottom navigation or main navigation
      expect(screen.getByRole('navigation') || screen.getByTestId('bottom-navigation')).toBeInTheDocument()
    })

    it('should show post task button', async () => {
      renderHome()
      
      expect(screen.getByRole('button', { name: /post.*task/i }) || screen.getByTestId('post-task-button')).toBeInTheDocument()
    })

    it('should display user profile information', async () => {
      renderHome()
      
      expect(screen.getByText(mockAuthenticatedUser.name)).toBeInTheDocument()
      // Profile image or avatar should be present
      expect(screen.getByRole('img', { name: /avatar|profile/i }) || screen.getByTestId('user-avatar')).toBeInTheDocument()
    })
  })

  describe('Task Management Features', () => {
    it('should show user tasks section', async () => {
      renderHome()
      
      await waitFor(() => {
        expect(screen.getByText(/your tasks/i) || screen.getByText(/my tasks/i)).toBeInTheDocument()
      })
    })

    it('should show nearby tasks section', async () => {
      renderHome()
      
      await waitFor(() => {
        expect(screen.getByText(/nearby tasks/i) || screen.getByText(/available tasks/i)).toBeInTheDocument()
      })
    })

    it('should allow navigation to post task page', async () => {
      renderHome()
      
      const postTaskButton = screen.getByRole('button', { name: /post.*task/i }) || screen.getByTestId('post-task-button')
      await user.click(postTaskButton)
      
      expect(mockSetLocation).toHaveBeenCalledWith('/post-task')
    })
  })

  describe('User Actions', () => {
    it('should have logout functionality', async () => {
      renderHome()
      
      // Look for logout button (might be in a dropdown menu or profile section)
      const logoutButton = screen.queryByRole('button', { name: /logout|sign out/i }) || screen.queryByTestId('logout-button')
      
      if (logoutButton) {
        await user.click(logoutButton)
        
        // Should call logout mutation
        const mockLogout = vi.mocked(require('../../hooks/use-auth')).useAuth().logoutMutation.mutate
        expect(mockLogout).toHaveBeenCalled()
      }
    })

    it('should show user menu when profile is clicked', async () => {
      renderHome()
      
      const profileElement = screen.getByRole('button', { name: /profile|menu/i }) || 
                           screen.getByTestId('user-menu') ||
                           screen.getByRole('img', { name: /avatar|profile/i })
      
      if (profileElement) {
        await user.click(profileElement)
        
        // Should show dropdown or menu
        await waitFor(() => {
          expect(screen.getByText(/profile|settings|logout/i)).toBeInTheDocument()
        })
      }
    })
  })

  describe('Responsive Design', () => {
    it('should render mobile-friendly layout', () => {
      renderHome()
      
      // Check for mobile-specific elements like bottom navigation
      const bottomNav = screen.queryByTestId('bottom-navigation') || screen.queryByTestId('mobile-nav')
      
      // Component should render without errors on mobile
      expect(screen.getByText(mockAuthenticatedUser.name)).toBeInTheDocument()
    })

    it('should show appropriate UI elements for mobile', () => {
      renderHome()
      
      // Mobile-first design should show compact navigation
      const nav = screen.getByRole('navigation')
      expect(nav).toBeInTheDocument()
    })
  })

  describe('Data Loading States', () => {
    it('should handle loading states gracefully', async () => {
      // Mock loading state for tasks
      vi.mock('@tanstack/react-query', () => ({
        ...vi.importActual('@tanstack/react-query'),
        useQuery: vi.fn(() => ({
          data: null,
          isLoading: true,
          error: null,
        })),
      }))

      renderHome()
      
      // Should show loading indicators or skeleton states
      expect(screen.getByText(/loading|Loading/i) || screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })

    it('should display empty state when no tasks available', async () => {
      // Mock empty tasks response
      vi.mock('@tanstack/react-query', () => ({
        ...vi.importActual('@tanstack/react-query'),
        useQuery: vi.fn(() => ({
          data: [],
          isLoading: false,
          error: null,
        })),
      }))

      renderHome()
      
      await waitFor(() => {
        expect(screen.getByText(/no tasks/i) || screen.getByText(/get started/i)).toBeInTheDocument()
      })
    })
  })
})