import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Router } from 'wouter'
import AuthPage from '../AuthPage'
import { AuthProvider } from '../../hooks/use-auth'

// Mock the API request module
const mockApiRequest = vi.fn()
vi.mock('../../lib/queryClient', () => ({
  apiRequest: mockApiRequest,
  queryClient: new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  }),
}))

// Mock toast
const mockToast = vi.fn()
vi.mock('../../hooks/use-toast', () => ({
  useToast: () => ({
    toast: mockToast,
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

describe('AuthPage Component', () => {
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

    // Mock successful auth response
    mockApiRequest.mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'test-user-id',
        email: 'test@example.com',
        name: 'Test User',
        phone: '1234567890'
      }),
    })
  })

  // Mock unauthenticated user for auth page tests
  vi.mock('../../hooks/use-auth', () => ({
    AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    useAuth: () => ({
      user: null,
      isLoading: false,
      loginMutation: {
        mutate: vi.fn(),
        isPending: false,
        isError: false,
        error: null,
      },
      registerMutation: {
        mutate: vi.fn(),
        isPending: false,
        isError: false,
        error: null,
      },
    }),
  }))

  const renderAuthPage = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <AuthPage />
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    )
  }

  describe('Auth Page Rendering', () => {
    it('should render auth page with login tab active by default', async () => {
      renderAuthPage()
      
      expect(screen.getByText('Join QuickAid')).toBeInTheDocument()
      expect(screen.getByText('Connect with helpers in your neighborhood')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
    })

    it('should switch to sign up tab when clicked', async () => {
      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      expect(screen.getByText('Create Account')).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/full name/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/phone number/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })
  })

  describe('Login Functionality', () => {
    it('should show validation errors for empty login fields', async () => {
      renderAuthPage()
      
      const signInButton = screen.getByRole('button', { name: /sign in/i })
      await user.click(signInButton)
      
      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
        expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument()
      })
    })

    it('should show validation error for invalid email format', async () => {
      renderAuthPage()
      
      const emailInput = screen.getByPlaceholderText(/email/i)
      const passwordInput = screen.getByPlaceholderText(/password/i)
      const signInButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.type(emailInput, 'invalid-email')
      await user.type(passwordInput, 'password123')
      await user.click(signInButton)
      
      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument()
      })
    })

    it('should call login API with correct data on valid submission', async () => {
      renderAuthPage()
      
      const emailInput = screen.getByPlaceholderText(/email/i)
      const passwordInput = screen.getByPlaceholderText(/password/i)
      const signInButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(signInButton)
      
      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/login', {
          email: 'test@example.com',
          password: 'password123',
        })
      })
    })

    it('should show loading state during login', async () => {
      // Mock pending login mutation
      vi.mocked(require('../../hooks/use-auth')).useAuth.mockReturnValue({
        user: null,
        isLoading: false,
        loginMutation: {
          mutate: vi.fn(),
          isPending: true,
          isError: false,
          error: null,
        },
        registerMutation: {
          mutate: vi.fn(),
          isPending: false,
          isError: false,
          error: null,
        },
      })

      renderAuthPage()
      
      const signInButton = screen.getByRole('button', { name: /signing in/i })
      expect(signInButton).toBeInTheDocument()
      expect(signInButton).toBeDisabled()
    })
  })

  describe('Registration Functionality', () => {
    it('should show validation errors for empty registration fields', async () => {
      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      const createAccountButton = screen.getByRole('button', { name: /create account/i })
      await user.click(createAccountButton)
      
      await waitFor(() => {
        expect(screen.getByText(/name is required/i)).toBeInTheDocument()
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
        expect(screen.getByText(/phone is required/i)).toBeInTheDocument()
      })
    })

    it('should show password mismatch error', async () => {
      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      const passwordInput = screen.getByPlaceholderText(/^password$/i)
      const confirmPasswordInput = screen.getByPlaceholderText(/confirm password/i)
      
      await user.type(passwordInput, 'password123')
      await user.type(confirmPasswordInput, 'differentpassword')
      
      const createAccountButton = screen.getByRole('button', { name: /create account/i })
      await user.click(createAccountButton)
      
      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })
    })

    it('should call registration API with correct data on valid submission', async () => {
      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      const nameInput = screen.getByPlaceholderText(/full name/i)
      const emailInput = screen.getByPlaceholderText(/email/i)
      const phoneInput = screen.getByPlaceholderText(/phone number/i)
      const passwordInput = screen.getByPlaceholderText(/^password$/i)
      const confirmPasswordInput = screen.getByPlaceholderText(/confirm password/i)
      
      await user.type(nameInput, 'Test User')
      await user.type(emailInput, 'test@example.com')
      await user.type(phoneInput, '1234567890')
      await user.type(passwordInput, 'password123')
      await user.type(confirmPasswordInput, 'password123')
      
      const createAccountButton = screen.getByRole('button', { name: /create account/i })
      await user.click(createAccountButton)
      
      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/register', {
          name: 'Test User',
          email: 'test@example.com',
          phone: '1234567890',
          password: 'password123',
          confirmPassword: 'password123',
        })
      })
    })

    it('should show loading state during registration', async () => {
      // Mock pending register mutation
      vi.mocked(require('../../hooks/use-auth')).useAuth.mockReturnValue({
        user: null,
        isLoading: false,
        loginMutation: {
          mutate: vi.fn(),
          isPending: false,
          isError: false,
          error: null,
        },
        registerMutation: {
          mutate: vi.fn(),
          isPending: true,
          isError: false,
          error: null,
        },
      })

      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      const createAccountButton = screen.getByRole('button', { name: /creating account/i })
      expect(createAccountButton).toBeInTheDocument()
      expect(createAccountButton).toBeDisabled()
    })
  })

  describe('Navigation and Redirection', () => {
    it('should redirect to home page if user is already authenticated', async () => {
      // Mock authenticated user
      vi.mocked(require('../../hooks/use-auth')).useAuth.mockReturnValue({
        user: { id: 'test-user-id', email: 'test@example.com' },
        isLoading: false,
        loginMutation: { mutate: vi.fn(), isPending: false },
        registerMutation: { mutate: vi.fn(), isPending: false },
      })

      renderAuthPage()
      
      await waitFor(() => {
        expect(mockSetLocation).toHaveBeenCalledWith('/')
      })
    })

    it('should show forgot password link', () => {
      renderAuthPage()
      
      expect(screen.getByText(/forgot password/i)).toBeInTheDocument()
    })

    it('should show terms of service and privacy policy text', () => {
      renderAuthPage()
      
      expect(screen.getByText(/by continuing, you agree to our/i)).toBeInTheDocument()
      expect(screen.getByText(/terms of service/i)).toBeInTheDocument()
      expect(screen.getByText(/privacy policy/i)).toBeInTheDocument()
    })
  })

  describe('Error Handling', () => {
    it('should display error toast on login failure', async () => {
      mockApiRequest.mockRejectedValue(new Error('Invalid credentials'))
      
      renderAuthPage()
      
      const emailInput = screen.getByPlaceholderText(/email/i)
      const passwordInput = screen.getByPlaceholderText(/password/i)
      const signInButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'wrongpassword')
      await user.click(signInButton)
      
      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: 'Login failed',
          description: expect.any(String),
          variant: 'destructive',
        })
      })
    })

    it('should display error toast on registration failure', async () => {
      mockApiRequest.mockRejectedValue(new Error('Email already exists'))
      
      renderAuthPage()
      
      const signUpTab = screen.getByRole('tab', { name: /sign up/i })
      await user.click(signUpTab)
      
      // Fill out registration form with valid data
      const nameInput = screen.getByPlaceholderText(/full name/i)
      const emailInput = screen.getByPlaceholderText(/email/i)
      const phoneInput = screen.getByPlaceholderText(/phone number/i)
      const passwordInput = screen.getByPlaceholderText(/^password$/i)
      const confirmPasswordInput = screen.getByPlaceholderText(/confirm password/i)
      
      await user.type(nameInput, 'Test User')
      await user.type(emailInput, 'existing@example.com')
      await user.type(phoneInput, '1234567890')
      await user.type(passwordInput, 'password123')
      await user.type(confirmPasswordInput, 'password123')
      
      const createAccountButton = screen.getByRole('button', { name: /create account/i })
      await user.click(createAccountButton)
      
      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: 'Registration failed',
          description: expect.any(String),
          variant: 'destructive',
        })
      })
    })
  })
})