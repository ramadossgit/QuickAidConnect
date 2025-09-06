import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PostTask from '../pages/PostTask';
import { useToast } from '../hooks/use-toast';

// Mock dependencies
vi.mock('wouter', () => ({
  useLocation: () => ['/post-task', vi.fn()],
}));

vi.mock('../hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
    dismiss: vi.fn(),
    toasts: [],
  }),
}));

vi.mock('../lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

// Mock data
const mockCategories = [
  { id: 'tech-help', name: 'Tech Help', icon: '💻' },
  { id: 'cleaning', name: 'Cleaning', icon: '🧹' },
  { id: 'delivery', name: 'Delivery', icon: '📦' },
];

const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  );
};

describe('PostTask Component', () => {
  let user: ReturnType<typeof userEvent.setup>;
  
  beforeEach(() => {
    user = userEvent.setup();
    vi.clearAllMocks();
    
    // Mock successful categories fetch
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockCategories),
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('renders all required form fields', async () => {
    renderWithQueryClient(<PostTask />);
    
    // Check all required fields are present
    expect(screen.getByTestId('input-title')).toBeInTheDocument();
    expect(screen.getByTestId('textarea-description')).toBeInTheDocument();
    expect(screen.getByTestId('select-category')).toBeInTheDocument();
    expect(screen.getByTestId('input-location')).toBeInTheDocument();
    expect(screen.getByTestId('button-date-picker')).toBeInTheDocument();
    expect(screen.getByTestId('input-start-time')).toBeInTheDocument();
    expect(screen.getByTestId('input-end-time')).toBeInTheDocument();
    expect(screen.getByTestId('input-budget')).toBeInTheDocument();
    expect(screen.getByTestId('switch-public')).toBeInTheDocument();
    expect(screen.getByTestId('switch-urgent')).toBeInTheDocument();
    expect(screen.getByTestId('button-post-task')).toBeInTheDocument();
    expect(screen.getByTestId('button-cancel')).toBeInTheDocument();
  });

  it('shows validation errors for required fields when touched', async () => {
    renderWithQueryClient(<PostTask />);
    
    const titleInput = screen.getByTestId('input-title');
    
    // Focus and blur to trigger validation
    await user.click(titleInput);
    await user.tab();
    
    await waitFor(() => {
      expect(screen.getByText('Task title is required')).toBeInTheDocument();
    });
  });

  it('creates a public task successfully', async () => {
    const mockApiRequest = vi.fn().mockResolvedValue({ success: true });
    vi.doMock('../lib/queryClient', () => ({
      apiRequest: mockApiRequest,
    }));

    renderWithQueryClient(<PostTask />);
    
    // Fill out the form for a public task
    await user.type(screen.getByTestId('input-title'), 'Help me move furniture');
    await user.type(screen.getByTestId('textarea-description'), 'Need help moving a couch to the second floor');
    await user.type(screen.getByTestId('input-location'), '123 Main St, City');
    await user.type(screen.getByTestId('input-budget'), '50');
    await user.type(screen.getByTestId('input-start-time'), '09:00');
    await user.type(screen.getByTestId('input-end-time'), '11:00');
    
    // Select category (assuming the select component works)
    const categorySelect = screen.getByTestId('select-category');
    await user.click(categorySelect);
    
    // The switch should be on by default for public
    const publicSwitch = screen.getByTestId('switch-public');
    expect(publicSwitch).toBeChecked();
    
    // Submit the form
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Verify the API was called with correct data
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/tasks',
        expect.objectContaining({
          title: 'Help me move furniture',
          description: 'Need help moving a couch to the second floor',
          location: '123 Main St, City',
          budget: '50',
          isPublic: true,
          startTime: '09:00',
          endTime: '11:00',
        })
      );
    });
  });

  it('creates an invite-only task successfully', async () => {
    const mockApiRequest = vi.fn().mockResolvedValue({ success: true });
    vi.doMock('../lib/queryClient', () => ({
      apiRequest: mockApiRequest,
    }));

    renderWithQueryClient(<PostTask />);
    
    // Fill out the form
    await user.type(screen.getByTestId('input-title'), 'Private tutoring session');
    await user.type(screen.getByTestId('textarea-description'), 'Need help with calculus homework');
    await user.type(screen.getByTestId('input-location'), '456 Oak Ave, City');
    await user.type(screen.getByTestId('input-budget'), '30');
    await user.type(screen.getByTestId('input-start-time'), '14:00');
    await user.type(screen.getByTestId('input-end-time'), '16:00');
    
    // Toggle to invite-only (private)
    const publicSwitch = screen.getByTestId('switch-public');
    await user.click(publicSwitch);
    expect(publicSwitch).not.toBeChecked();
    
    // Submit the form
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Verify the API was called with isPublic: false
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/tasks',
        expect.objectContaining({
          title: 'Private tutoring session',
          isPublic: false,
        })
      );
    });
  });

  it('validates time range (end time must be after start time)', async () => {
    const mockToast = vi.fn();
    vi.mocked(useToast).mockReturnValue({ 
      toast: mockToast, 
      dismiss: vi.fn(), 
      toasts: [] 
    });
    
    renderWithQueryClient(<PostTask />);
    
    // Fill required fields with invalid time range
    await user.type(screen.getByTestId('input-title'), 'Test task');
    await user.type(screen.getByTestId('textarea-description'), 'Test description');
    await user.type(screen.getByTestId('input-location'), 'Test location');
    await user.type(screen.getByTestId('input-start-time'), '16:00');
    await user.type(screen.getByTestId('input-end-time'), '14:00'); // Earlier than start
    
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Should show error toast
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Invalid time range',
          variant: 'destructive',
        })
      );
    });
  });

  it('handles barter toggle correctly', async () => {
    renderWithQueryClient(<PostTask />);
    
    const budgetInput = screen.getByTestId('input-budget');
    const barterSwitch = screen.getByTestId('switch-barter');
    
    // Initially budget should be enabled
    expect(budgetInput).not.toBeDisabled();
    
    // Toggle barter mode
    await user.click(barterSwitch);
    
    // Budget should be disabled in barter mode
    expect(budgetInput).toBeDisabled();
  });

  it('disables submit button when form is being submitted', async () => {
    const mockApiRequest = vi.fn().mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );
    vi.doMock('../lib/queryClient', () => ({
      apiRequest: mockApiRequest,
    }));

    renderWithQueryClient(<PostTask />);
    
    // Fill required fields
    await user.type(screen.getByTestId('input-title'), 'Test task');
    await user.type(screen.getByTestId('textarea-description'), 'Test description');
    await user.type(screen.getByTestId('input-location'), 'Test location');
    await user.type(screen.getByTestId('input-start-time'), '09:00');
    await user.type(screen.getByTestId('input-end-time'), '11:00');
    
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Button should be disabled and show loading text
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('Posting...');
  });

  it('navigates back when cancel button is clicked', async () => {
    const mockSetLocation = vi.fn();
    vi.doMock('wouter', () => ({
      useLocation: () => ['/post-task', mockSetLocation],
    }));

    renderWithQueryClient(<PostTask />);
    
    const cancelButton = screen.getByTestId('button-cancel');
    await user.click(cancelButton);
    
    expect(mockSetLocation).toHaveBeenCalledWith('/');
  });
});