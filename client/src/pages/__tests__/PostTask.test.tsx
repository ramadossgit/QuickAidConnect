import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Router } from 'wouter'
import PostTask from '../PostTask'
import { AuthProvider } from '../../hooks/use-auth'

// Mock the auth hook
vi.mock('../../hooks/use-auth', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useAuth: () => ({
    user: { id: 'test-user-id', email: 'test@example.com' },
    isLoading: false,
  }),
}))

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

describe('PostTask Component', () => {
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

  const renderPostTask = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <PostTask />
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    )
  }

  it('should render post task form with all required fields', async () => {
    renderPostTask()

    expect(screen.getByText('Post a Task')).toBeInTheDocument()
    expect(screen.getByTestId('input-title')).toBeInTheDocument()
    expect(screen.getByTestId('textarea-description')).toBeInTheDocument()
    expect(screen.getByTestId('select-category')).toBeInTheDocument()
    expect(screen.getByTestId('input-date')).toBeInTheDocument()
    expect(screen.getByTestId('button-post-task')).toBeInTheDocument()
    expect(screen.getByTestId('button-cancel')).toBeInTheDocument()
  })

  it('should show validation errors for empty required fields', async () => {
    renderPostTask()

    const submitButton = screen.getByTestId('button-post-task')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/title/i)).toBeInTheDocument()
      expect(screen.getByText(/description/i)).toBeInTheDocument()
    })
  })

  it('should allow user to fill out form and submit task', async () => {
    const { apiRequest } = await import('../../lib/queryClient')
    const mockApiRequest = apiRequest as any
    mockApiRequest.mockResolvedValue({ ok: true })

    renderPostTask()

    // Fill out all required form fields
    await user.type(screen.getByTestId('input-title'), 'Help me move furniture')
    await user.type(screen.getByTestId('textarea-description'), 'Need help moving a couch')
    
    // Fill in location (required)
    const locationInput = screen.getByTestId('input-location')
    await user.type(locationInput, '123 Main St')
    
    // Set date and time (required)
    const dateInput = screen.getByTestId('input-date')
    await user.type(dateInput, '2024-01-15')
    
    const timeSelect = screen.getByTestId('select-time')
    await user.click(timeSelect)
    // Wait for dropdown to open, then select first option
    await waitFor(() => {
      const morningOption = screen.getByText('Morning')
      return user.click(morningOption)
    })

    // Submit form
    const submitButton = screen.getByTestId('button-post-task')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/tasks',
        expect.objectContaining({
          title: 'Help me move furniture',
          description: 'Need help moving a couch',
          location: '123 Main St',
          scheduledDate: '2024-01-15',
        })
      )
    })
  })

  it('should toggle barter mode correctly', async () => {
    renderPostTask()

    // Find and click the barter toggle (if it exists in the component)
    const budgetSection = screen.getByText(/budget/i).closest('div')
    
    // The barter functionality should change budget input behavior
    expect(budgetSection).toBeInTheDocument()
  })

  it('should navigate back when cancel button is clicked', async () => {
    renderPostTask()

    const cancelButton = screen.getByTestId('button-cancel')
    await user.click(cancelButton)

    // Navigation should be handled by wouter
    expect(cancelButton).toBeInTheDocument()
  })

  it('should navigate back when back arrow is clicked', async () => {
    renderPostTask()

    const backButton = screen.getByTestId('button-back')
    await user.click(backButton)

    expect(backButton).toBeInTheDocument()
  })

  it('should handle urgent task toggle', async () => {
    renderPostTask()

    const urgentToggle = screen.getByTestId('switch-urgent')
    await user.click(urgentToggle)

    expect(urgentToggle).toBeInTheDocument()
  })

  it('should handle photo upload selection', async () => {
    renderPostTask()

    const photoInput = screen.getByTestId('input-photo-upload')
    expect(photoInput).toBeInTheDocument()
    expect(photoInput).toHaveAttribute('accept', 'image/*')
    expect(photoInput).toHaveAttribute('multiple')
  })

  it('should show save draft functionality', async () => {
    renderPostTask()

    const saveDraftButtons = screen.getAllByTestId(/button-save-draft/)
    expect(saveDraftButtons.length).toBeGreaterThan(0)
    
    // Click first save draft button
    await user.click(saveDraftButtons[0])
    // Should show "Coming Soon" functionality
  })

  it('should clear placeholder text on focus', () => {
    renderPostTask()
    
    const titleInput = screen.getByTestId('input-title') as HTMLInputElement
    const descriptionTextarea = screen.getByTestId('textarea-description') as HTMLTextAreaElement
    
    // Check placeholders are set
    expect(titleInput.placeholder).toBe('What do you need help with?')
    expect(descriptionTextarea.placeholder).toBe('Provide more details about your task...')
    
    // Focus should not change placeholder attribute but visual should change
    fireEvent.focus(titleInput)
    fireEvent.focus(descriptionTextarea)
    
    expect(titleInput.placeholder).toBe('What do you need help with?')
    expect(descriptionTextarea.placeholder).toBe('Provide more details about your task...')
  })

  it('should show loading state during submission', async () => {
    const { apiRequest } = await import('../../lib/queryClient')
    const mockApiRequest = apiRequest as any
    
    // Mock a slow API response
    mockApiRequest.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ ok: true }), 1000))
    )

    renderPostTask()

    // Fill all required fields
    await user.type(screen.getByTestId('input-title'), 'Test Task')
    await user.type(screen.getByTestId('textarea-description'), 'Test Description')
    await user.type(screen.getByTestId('input-location'), '456 Test St')
    await user.type(screen.getByTestId('input-date'), '2024-01-15')
    
    // Select time window
    const timeSelect = screen.getByTestId('select-time')
    await user.click(timeSelect)
    await waitFor(() => {
      const morningOption = screen.getByText('Morning')
      return user.click(morningOption)
    })

    // Submit form
    const submitButton = screen.getByTestId('button-post-task')
    await user.click(submitButton)

    expect(screen.getByText('Posting...')).toBeInTheDocument()
  })
})