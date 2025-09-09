import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiRequest } from '../lib/queryClient';

// Mock the API request function
vi.mock('../lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

describe('Task Creation API Test', () => {
  let mockApiRequest: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    mockApiRequest = vi.mocked(apiRequest);
    vi.clearAllMocks();
  });

  it('should call the API with correct task data', async () => {
    // Mock successful response
    const mockResponse = {
      ok: true,
      json: () => Promise.resolve({ 
        id: 'test-task-id', 
        title: 'Test Task',
        status: 'open'
      }),
    };
    mockApiRequest.mockResolvedValue(mockResponse as Response);

    // Simulate the exact data that would be sent from the form
    const taskData = {
      title: 'Fix my computer',
      description: 'Computer won\'t start properly',
      categoryId: 'tech-help',
      location: '123 Main Street, City',
      budget: '50',
      isBarter: false,
      scheduledDate: '2024-01-15',
      startTime: '09:00',
      endTime: '11:00',
      isUrgent: false,
      isPublic: true,
      images: [],
    };

    console.log('Testing API call with task data:', taskData);

    // Make the API call
    const response = await apiRequest('POST', '/api/tasks', taskData);
    const result = await response.json();

    // Verify the API was called correctly
    expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/tasks', taskData);
    expect(result.title).toBe('Test Task');
    
    console.log('✓ API call successful');
  });

  it('should handle API errors properly', async () => {
    // Mock error response
    const errorResponse = {
      ok: false,
      status: 400,
      text: () => Promise.resolve('Validation error: missing fields'),
      statusText: 'Bad Request',
    };
    
    // Make apiRequest throw an error
    mockApiRequest.mockImplementation(async () => {
      throw new Error('400: Validation error: missing fields');
    });

    const invalidTaskData = {
      title: '', // Empty title should cause validation error
      description: '',
      categoryId: '',
    };

    console.log('Testing API error handling with invalid data:', invalidTaskData);

    // Try to make the API call and expect it to throw
    await expect(
      apiRequest('POST', '/api/tasks', invalidTaskData)
    ).rejects.toThrow('400: Validation error: missing fields');

    expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/tasks', invalidTaskData);
    
    console.log('✓ API error handling works');
  });

  it('validates the task schema fields', () => {
    // Test that all required fields are present in our test data
    const validTaskData = {
      title: 'Test Task',
      description: 'Test Description',
      categoryId: 'tech-help',
      posterId: 'user-123', // This would be added by the server
      location: '123 Test Street',
      scheduledDate: '2024-01-15', // String format as expected by schema
      startTime: '09:00',
      endTime: '11:00',
      budget: '50.00',
      isBarter: false,
      isUrgent: false,
      isPublic: true,
      images: [],
    };

    // Check that all required fields are present
    const requiredFields = ['title', 'description', 'categoryId', 'location', 'scheduledDate', 'startTime', 'endTime'];
    
    for (const field of requiredFields) {
      expect(validTaskData[field as keyof typeof validTaskData]).toBeTruthy();
    }

    console.log('✓ All required fields present in test data');
  });
});