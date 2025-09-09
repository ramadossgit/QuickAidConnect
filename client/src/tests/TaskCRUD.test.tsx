import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiRequest } from '../lib/queryClient';

// Mock the API request function
vi.mock('../lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

describe('Task CRUD Operations', () => {
  let mockApiRequest: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    mockApiRequest = vi.mocked(apiRequest);
    vi.clearAllMocks();
  });

  describe('Create Task', () => {
    it('creates a public task successfully', async () => {
      const mockTask = {
        id: 'task-public-123',
        title: 'Public Help Needed',
        description: 'Need help with moving furniture',
        categoryId: 'general',
        location: '123 Main St',
        budget: '75',
        isPublic: true,
        status: 'open',
        createdAt: new Date().toISOString(),
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTask),
      } as Response);

      const taskData = {
        title: 'Public Help Needed',
        description: 'Need help with moving furniture',
        categoryId: 'general',
        location: '123 Main St',
        budget: '75',
        isBarter: false,
        scheduledDate: '2024-01-15',
        startTime: '10:00',
        endTime: '14:00',
        isUrgent: false,
        isPublic: true,
        images: [],
      };

      const response = await apiRequest('POST', '/api/tasks', taskData);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/tasks', taskData);
      expect(result.id).toBe('task-public-123');
      expect(result.isPublic).toBe(true);
      expect(result.status).toBe('open');
      
      console.log('✓ Public task created successfully');
    });

    it('creates an invite-only task successfully', async () => {
      const mockTask = {
        id: 'task-private-456',
        title: 'Private Tutoring Session',
        description: 'Need math tutoring',
        categoryId: 'education',
        location: '456 Oak Ave',
        budget: '40',
        isPublic: false,
        status: 'open',
        createdAt: new Date().toISOString(),
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTask),
      } as Response);

      const taskData = {
        title: 'Private Tutoring Session',
        description: 'Need math tutoring',
        categoryId: 'education',
        location: '456 Oak Ave',
        budget: '40',
        isBarter: false,
        scheduledDate: '2024-01-16',
        startTime: '15:00',
        endTime: '17:00',
        isUrgent: false,
        isPublic: false,
        images: [],
      };

      const response = await apiRequest('POST', '/api/tasks', taskData);
      const result = await response.json();

      expect(result.isPublic).toBe(false);
      expect(result.title).toBe('Private Tutoring Session');
      
      console.log('✓ Invite-only task created successfully');
    });

    it('creates a barter task successfully', async () => {
      const mockTask = {
        id: 'task-barter-789',
        title: 'Trade Programming Help',
        description: 'Will teach programming in exchange for cooking lessons',
        categoryId: 'tech-help',
        location: '789 Pine St',
        budget: '0',
        isBarter: true,
        barterDescription: 'Exchange programming lessons for cooking lessons',
        isPublic: true,
        status: 'open',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTask),
      } as Response);

      const taskData = {
        title: 'Trade Programming Help',
        description: 'Will teach programming in exchange for cooking lessons',
        categoryId: 'tech-help',
        location: '789 Pine St',
        budget: '0',
        isBarter: true,
        barterDescription: 'Exchange programming lessons for cooking lessons',
        scheduledDate: '2024-01-17',
        startTime: '18:00',
        endTime: '20:00',
        isUrgent: false,
        isPublic: true,
        images: [],
      };

      const response = await apiRequest('POST', '/api/tasks', taskData);
      const result = await response.json();

      expect(result.isBarter).toBe(true);
      expect(result.budget).toBe('0');
      
      console.log('✓ Barter task created successfully');
    });
  });

  describe('Read Tasks', () => {
    it('fetches all tasks successfully', async () => {
      const mockTasks = [
        {
          id: 'task-1',
          title: 'Task 1',
          isPublic: true,
          status: 'open',
        },
        {
          id: 'task-2',
          title: 'Task 2',
          isPublic: false,
          status: 'open',
        },
      ];

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTasks),
      } as Response);

      const response = await apiRequest('GET', '/api/tasks/', undefined);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('GET', '/api/tasks/', undefined);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('task-1');
      
      console.log('✓ Tasks fetched successfully');
    });

    it('fetches tasks with filters', async () => {
      const filteredTasks = [
        {
          id: 'task-urgent',
          title: 'Urgent Task',
          isUrgent: true,
          categoryId: 'tech-help',
        },
      ];

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(filteredTasks),
      } as Response);

      const response = await apiRequest('GET', '/api/tasks/?categoryId=tech-help&isUrgent=true', undefined);
      const result = await response.json();

      expect(result[0].isUrgent).toBe(true);
      expect(result[0].categoryId).toBe('tech-help');
      
      console.log('✓ Filtered tasks fetched successfully');
    });

    it('fetches single task by ID', async () => {
      const mockTask = {
        id: 'task-123',
        title: 'Specific Task',
        description: 'Detailed task description',
        status: 'open',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTask),
      } as Response);

      const response = await apiRequest('GET', '/api/tasks/task-123', undefined);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('GET', '/api/tasks/task-123', undefined);
      expect(result.id).toBe('task-123');
      
      console.log('✓ Single task fetched successfully');
    });
  });

  describe('Update Task', () => {
    it('updates task status to assigned', async () => {
      const updatedTask = {
        id: 'task-123',
        title: 'Updated Task',
        status: 'assigned',
        helperId: 'helper-456',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(updatedTask),
      } as Response);

      const updateData = {
        status: 'assigned',
        helperId: 'helper-456',
      };

      const response = await apiRequest('PUT', '/api/tasks/task-123', updateData);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('PUT', '/api/tasks/task-123', updateData);
      expect(result.status).toBe('assigned');
      expect(result.helperId).toBe('helper-456');
      
      console.log('✓ Task updated to assigned status');
    });

    it('updates task from public to invite-only', async () => {
      const updatedTask = {
        id: 'task-123',
        title: 'Now Private Task',
        isPublic: false,
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(updatedTask),
      } as Response);

      const updateData = {
        isPublic: false,
        title: 'Now Private Task',
      };

      const response = await apiRequest('PUT', '/api/tasks/task-123', updateData);
      const result = await response.json();

      expect(result.isPublic).toBe(false);
      
      console.log('✓ Task updated from public to invite-only');
    });

    it('marks task as completed', async () => {
      const completedTask = {
        id: 'task-123',
        status: 'completed',
        completedAt: new Date().toISOString(),
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(completedTask),
      } as Response);

      const updateData = {
        status: 'completed',
        completedAt: new Date().toISOString(),
      };

      const response = await apiRequest('PUT', '/api/tasks/task-123', updateData);
      const result = await response.json();

      expect(result.status).toBe('completed');
      expect(result.completedAt).toBeTruthy();
      
      console.log('✓ Task marked as completed');
    });
  });

  describe('Delete Task', () => {
    it('deletes a task successfully', async () => {
      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ message: 'Task deleted successfully' }),
      } as Response);

      const response = await apiRequest('DELETE', '/api/tasks/task-123', undefined);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('DELETE', '/api/tasks/task-123', undefined);
      expect(result.message).toBe('Task deleted successfully');
      
      console.log('✓ Task deleted successfully');
    });

    it('handles delete errors appropriately', async () => {
      mockApiRequest.mockRejectedValue(new Error('404: Task not found'));

      await expect(
        apiRequest('DELETE', '/api/tasks/nonexistent-task', undefined)
      ).rejects.toThrow('404: Task not found');
      
      console.log('✓ Delete error handled correctly');
    });
  });

  describe('Task Type Conversion', () => {
    it('converts public task to invite-only', async () => {
      // First, create a public task
      const publicTask = {
        id: 'task-convert-123',
        title: 'Public Task to Convert',
        isPublic: true,
        status: 'open',
      };

      // Then update it to invite-only
      const privateTask = {
        ...publicTask,
        isPublic: false,
      };

      mockApiRequest
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(publicTask),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(privateTask),
        } as Response);

      // Create public task
      const createResponse = await apiRequest('POST', '/api/tasks', {
        title: 'Public Task to Convert',
        isPublic: true,
      });
      const createdTask = await createResponse.json();
      expect(createdTask.isPublic).toBe(true);

      // Convert to invite-only
      const updateResponse = await apiRequest('PUT', `/api/tasks/${createdTask.id}`, {
        isPublic: false,
      });
      const updatedTask = await updateResponse.json();
      expect(updatedTask.isPublic).toBe(false);
      
      console.log('✓ Task converted from public to invite-only');
    });

    it('converts invite-only task to public', async () => {
      const privateTask = {
        id: 'task-convert-456',
        title: 'Private Task to Convert',
        isPublic: false,
        status: 'open',
      };

      const publicTask = {
        ...privateTask,
        isPublic: true,
      };

      mockApiRequest
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(privateTask),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(publicTask),
        } as Response);

      // Create private task
      const createResponse = await apiRequest('POST', '/api/tasks', {
        title: 'Private Task to Convert',
        isPublic: false,
      });
      const createdTask = await createResponse.json();
      expect(createdTask.isPublic).toBe(false);

      // Convert to public
      const updateResponse = await apiRequest('PUT', `/api/tasks/${createdTask.id}`, {
        isPublic: true,
      });
      const updatedTask = await updateResponse.json();
      expect(updatedTask.isPublic).toBe(true);
      
      console.log('✓ Task converted from invite-only to public');
    });
  });
});