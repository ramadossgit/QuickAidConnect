import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Router } from 'wouter'
import Landing from '../Landing'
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

describe('Landing Component - Unauthenticated User Experience', () => {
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

  // Mock unauthenticated user for landing page tests
  vi.mock('../../hooks/use-auth', () => ({
    AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    useAuth: () => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    }),
  }))

  const renderLanding = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <Landing />
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    )
  }

  describe('Landing Page Layout', () => {
    it('should render app branding and title', () => {
      renderLanding()
      
      expect(screen.getByText(/quickaid/i)).toBeInTheDocument()
      expect(screen.getByText(/local help network|neighborhood|community/i)).toBeInTheDocument()
    })

    it('should display hero section with value proposition', () => {
      renderLanding()
      
      expect(screen.getByText(/connect|help|task|community/i)).toBeInTheDocument()
    })

    it('should show call-to-action buttons', () => {
      renderLanding()
      
      expect(screen.getByRole('button', { name: /get started|sign up|join/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /sign in|login/i })).toBeInTheDocument()
    })

    it('should display app features or benefits', () => {
      renderLanding()
      
      // Should show key features like task posting, helping neighbors, etc.
      expect(screen.getByText(/post.*task|find.*help|quick.*assistance/i)).toBeInTheDocument()
    })
  })

  describe('Navigation to Auth', () => {
    it('should navigate to auth page when get started is clicked', async () => {
      renderLanding()
      
      const getStartedButton = screen.getByRole('button', { name: /get started|sign up|join/i })
      await user.click(getStartedButton)
      
      expect(mockSetLocation).toHaveBeenCalledWith('/auth')
    })

    it('should navigate to auth page when sign in is clicked', async () => {
      renderLanding()
      
      const signInButton = screen.getByRole('button', { name: /sign in|login/i })
      await user.click(signInButton)
      
      expect(mockSetLocation).toHaveBeenCalledWith('/auth')
    })
  })

  describe('Feature Showcase', () => {
    it('should display task posting feature', () => {
      renderLanding()
      
      expect(screen.getByText(/post.*task|need.*help|quick.*task/i)).toBeInTheDocument()
    })

    it('should display helper matching feature', () => {
      renderLanding()
      
      expect(screen.getByText(/find.*helper|connect.*neighbor|local.*help/i)).toBeInTheDocument()
    })

    it('should display real-time messaging feature', () => {
      renderLanding()
      
      expect(screen.getByText(/message|chat|communicate|contact/i)).toBeInTheDocument()
    })

    it('should display secure payment feature', () => {
      renderLanding()
      
      expect(screen.getByText(/payment|secure|pay|money|barter/i)).toBeInTheDocument()
    })
  })

  describe('Social Proof and Trust', () => {
    it('should show testimonials or user reviews', () => {
      renderLanding()
      
      // Look for testimonial section or review indicators
      const testimonialSection = screen.queryByText(/testimonial|review|customer|user.*says/i)
      const ratingSection = screen.queryByText(/star|rating|\★/i)
      
      // At least one trust indicator should be present
      expect(testimonialSection || ratingSection || screen.getByText(/trusted|community|verified/i)).toBeInTheDocument()
    })

    it('should display community stats or user counts', () => {
      renderLanding()
      
      // Look for user stats or community size indicators
      expect(screen.getByText(/\d+.*user|\d+.*task|\d+.*helper|community.*size/i)).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('should render mobile-friendly layout', () => {
      renderLanding()
      
      // Should render without breaking on mobile
      expect(screen.getByText(/quickaid/i)).toBeInTheDocument()
    })

    it('should show mobile-optimized call-to-action', () => {
      renderLanding()
      
      const ctaButtons = screen.getAllByRole('button')
      expect(ctaButtons.length).toBeGreaterThanOrEqual(2) // At least sign up and sign in
    })
  })

  describe('SEO and Accessibility', () => {
    it('should have proper heading structure', () => {
      renderLanding()
      
      const mainHeading = screen.getByRole('heading', { level: 1 })
      expect(mainHeading).toBeInTheDocument()
    })

    it('should have accessible buttons with proper labels', () => {
      renderLanding()
      
      const buttons = screen.getAllByRole('button')
      buttons.forEach(button => {
        expect(button).toHaveAttribute('aria-label')
      })
    })

    it('should have proper link navigation', () => {
      renderLanding()
      
      // Should have accessible navigation links
      const links = screen.getAllByRole('link')
      links.forEach(link => {
        expect(link).toHaveAttribute('href')
      })
    })
  })

  describe('Content and Messaging', () => {
    it('should explain the app purpose clearly', () => {
      renderLanding()
      
      expect(screen.getByText(/local.*help|neighborhood.*task|community.*assistance|quick.*aid/i)).toBeInTheDocument()
    })

    it('should show how the app works', () => {
      renderLanding()
      
      expect(screen.getByText(/how.*work|step|process|get.*started/i)).toBeInTheDocument()
    })

    it('should display safety and trust messaging', () => {
      renderLanding()
      
      expect(screen.getByText(/safe|secure|trust|verified|background.*check/i)).toBeInTheDocument()
    })
  })

  describe('Call-to-Action Optimization', () => {
    it('should have prominent primary CTA', () => {
      renderLanding()
      
      const primaryCTA = screen.getByRole('button', { name: /get started|sign up|join.*now/i })
      expect(primaryCTA).toBeInTheDocument()
      
      // Should have styling that makes it prominent
      expect(primaryCTA).toHaveClass(/primary|bg-blue|bg-primary/i)
    })

    it('should have secondary CTA for existing users', () => {
      renderLanding()
      
      const secondaryCTA = screen.getByRole('button', { name: /sign in|login|already.*member/i })
      expect(secondaryCTA).toBeInTheDocument()
    })
  })
})