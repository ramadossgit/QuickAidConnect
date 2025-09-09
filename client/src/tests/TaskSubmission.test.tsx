import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PostTask from '../pages/PostTask';
import { apiRequest } from '../lib/queryClient';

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

vi.mock('../lib/queryClient', async () => {
  const actual = await vi.importActual('../lib/queryClient');
  return {
    ...actual,
    apiRequest: vi.fn(),
  };
});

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

describe('Task Submission Debug Tests', () => {
  let user: ReturnType<typeof userEvent.setup>;
  let mockApiRequest: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    user = userEvent.setup();
    mockApiRequest = vi.mocked(apiRequest);
    
    // Mock successful API responses
    mockApiRequest.mockImplementation((method, url, data) => {
      if (method === 'GET' && url.includes('/api/categories')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCategories),
        } as Response);
      }
      
      if (method === 'POST' && url === '/api/tasks') {
        console.log('Mock API called with:', { method, url, data });
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ 
            id: 'test-task-id', 
            title: data?.title || 'Test Task',
            ...data 
          }),
        } as Response);
      }
      
      return Promise.reject(new Error(`Unexpected API call: ${method} ${url}`));
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('debugs the complete form submission process', async () => {
    renderWithQueryClient(<PostTask />);
    
    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByTestId('input-title')).toBeInTheDocument();
    });
    
    console.log('=== STARTING FORM FILL TEST ===');
    
    // Fill out ALL required fields step by step
    const titleInput = screen.getByTestId('input-title');
    await user.type(titleInput, 'Test Task Title');
    console.log('✓ Title filled');
    
    const descriptionInput = screen.getByTestId('textarea-description');
    await user.type(descriptionInput, 'Test task description with details');
    console.log('✓ Description filled');
    
    // Select category
    const categorySelect = screen.getByTestId('select-category');
    await user.click(categorySelect);
    await waitFor(() => {
      const techOption = screen.getByText('💻 Tech Help');
      expect(techOption).toBeInTheDocument();
    });
    const techOption = screen.getByText('💻 Tech Help');
    await user.click(techOption);
    console.log('✓ Category selected');
    
    const locationInput = screen.getByTestId('input-location');
    await user.type(locationInput, '123 Test Street, Test City');
    console.log('✓ Location filled');
    
    const budgetInput = screen.getByTestId('input-budget');
    await user.clear(budgetInput);
    await user.type(budgetInput, '50');
    console.log('✓ Budget filled');
    
    // Set date
    const dateButton = screen.getByTestId('button-date-picker');
    await user.click(dateButton);
    
    // Wait for calendar to appear and select tomorrow
    await waitFor(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowButton = screen.getByRole('button', { 
        name: tomorrow.getDate().toString() 
      });
      expect(tomorrowButton).toBeInTheDocument();
    });
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowButton = screen.getByRole('button', { 
      name: tomorrow.getDate().toString() 
    });
    await user.click(tomorrowButton);
    console.log('✓ Date selected');
    
    // Set times
    const startTimeInput = screen.getByTestId('input-start-time');
    await user.type(startTimeInput, '09:00');
    console.log('✓ Start time filled');
    
    const endTimeInput = screen.getByTestId('input-end-time');
    await user.type(endTimeInput, '11:00');
    console.log('✓ End time filled');
    
    console.log('=== ALL FIELDS COMPLETED ===');
    
    // Submit the form
    const submitButton = screen.getByTestId('button-post-task');
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).not.toBeDisabled();
    
    console.log('=== SUBMITTING FORM ===');
    await user.click(submitButton);
    
    // Wait for API call
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/tasks',
        expect.objectContaining({
          title: 'Test Task Title',
          description: 'Test task description with details',
          categoryId: 'tech-help',
          location: '123 Test Street, Test City',
          budget: '50',
          startTime: '09:00',
          endTime: '11:00',
          isPublic: true,
        })
      );
    }, { timeout: 5000 });
    
    console.log('✓ API call made successfully');
    console.log('Mock API request calls:', mockApiRequest.mock.calls);
  });

  it('tests form validation with missing fields', async () => {
    renderWithQueryClient(<PostTask />);
    
    await waitFor(() => {
      expect(screen.getByTestId('input-title')).toBeInTheDocument();
    });
    
    // Only fill title, leave other required fields empty
    const titleInput = screen.getByTestId('input-title');
    await user.type(titleInput, 'Test Task');
    
    // Try to submit
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Should NOT call API with missing fields
    expect(mockApiRequest).not.toHaveBeenCalledWith('POST', '/api/tasks', expect.anything());
  });

  it('tests time validation (end time must be after start time)', async () => {
    renderWithQueryClient(<PostTask />);
    
    await waitFor(() => {
      expect(screen.getByTestId('input-title')).toBeInTheDocument();
    });
    
    // Fill all required fields with invalid time range
    await user.type(screen.getByTestId('input-title'), 'Test Task');
    await user.type(screen.getByTestId('textarea-description'), 'Test description');
    await user.type(screen.getByTestId('input-location'), 'Test location');
    
    // Select category
    const categorySelect = screen.getByTestId('select-category');
    await user.click(categorySelect);
    await waitFor(() => {
      const techOption = screen.getByText('💻 Tech Help');
      expect(techOption).toBeInTheDocument();
    });
    await user.click(screen.getByText('💻 Tech Help'));
    
    // Set date
    const dateButton = screen.getByTestId('button-date-picker');
    await user.click(dateButton);
    await waitFor(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowButton = screen.getByRole('button', { 
        name: tomorrow.getDate().toString() 
      });
      expect(tomorrowButton).toBeInTheDocument();
    });
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await user.click(screen.getByRole('button', { name: tomorrow.getDate().toString() }));
    
    // Set invalid time range (end before start)
    await user.type(screen.getByTestId('input-start-time'), '16:00');
    await user.type(screen.getByTestId('input-end-time'), '14:00');
    
    // Try to submit
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    // Should NOT call API with invalid time range
    expect(mockApiRequest).not.toHaveBeenCalledWith('POST', '/api/tasks', expect.anything());
  });

  it('tests public vs invite-only task creation', async () => {
    renderWithQueryClient(<PostTask />);
    
    await waitFor(() => {
      expect(screen.getByTestId('input-title')).toBeInTheDocument();
    });
    
    // Fill required fields
    await user.type(screen.getByTestId('input-title'), 'Private Task');
    await user.type(screen.getByTestId('textarea-description'), 'Private description');
    await user.type(screen.getByTestId('input-location'), 'Private location');
    
    // Select category
    const categorySelect = screen.getByTestId('select-category');
    await user.click(categorySelect);
    await waitFor(() => {
      const techOption = screen.getByText('💻 Tech Help');
      expect(techOption).toBeInTheDocument();
    });
    await user.click(screen.getByText('💻 Tech Help'));
    
    // Set date and times
    const dateButton = screen.getByTestId('button-date-picker');
    await user.click(dateButton);
    await waitFor(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowButton = screen.getByRole('button', { 
        name: tomorrow.getDate().toString() 
      });
      expect(tomorrowButton).toBeInTheDocument();
    });
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await user.click(screen.getByRole('button', { name: tomorrow.getDate().toString() }));
    
    await user.type(screen.getByTestId('input-start-time'), '10:00');
    await user.type(screen.getByTestId('input-end-time'), '12:00');
    
    // Toggle to invite-only
    const publicSwitch = screen.getByTestId('switch-public');
    await user.click(publicSwitch);
    
    // Submit
    const submitButton = screen.getByTestId('button-post-task');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/tasks',
        expect.objectContaining({
          title: 'Private Task',
          isPublic: false,
        })
      );
    });
  });
});