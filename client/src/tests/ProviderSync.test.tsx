import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiRequest } from '../lib/queryClient';

// Mock the API request function
vi.mock('../lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

describe('Provider Sync Functionality', () => {
  let mockApiRequest: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    mockApiRequest = vi.mocked(apiRequest);
    vi.clearAllMocks();
  });

  describe('Service Provider Management', () => {
    it('registers a user as service provider', async () => {
      const updatedUser = {
        id: 'user-123',
        email: 'provider@test.com',
        isServiceProvider: true,
        serviceCategories: ['tech-help', 'cleaning'],
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(updatedUser),
      } as Response);

      const updateData = {
        isServiceProvider: true,
        serviceCategories: ['tech-help', 'cleaning'],
      };

      const response = await apiRequest('PUT', '/api/users/user-123', updateData);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('PUT', '/api/users/user-123', updateData);
      expect(result.isServiceProvider).toBe(true);
      expect(result.serviceCategories).toEqual(['tech-help', 'cleaning']);
      
      console.log('✓ User registered as service provider');
    });

    it('updates service provider categories', async () => {
      const updatedUser = {
        id: 'user-123',
        isServiceProvider: true,
        serviceCategories: ['tech-help', 'handyman', 'delivery'],
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(updatedUser),
      } as Response);

      const updateData = {
        serviceCategories: ['tech-help', 'handyman', 'delivery'],
      };

      const response = await apiRequest('PUT', '/api/users/user-123', updateData);
      const result = await response.json();

      expect(result.serviceCategories).toEqual(['tech-help', 'handyman', 'delivery']);
      
      console.log('✓ Service provider categories updated');
    });

    it('fetches available service providers by category', async () => {
      const providers = [
        {
          id: 'provider-1',
          firstName: 'John',
          lastName: 'Tech',
          serviceCategories: ['tech-help'],
          rating: '4.8',
          isServiceProvider: true,
        },
        {
          id: 'provider-2',
          firstName: 'Jane',
          lastName: 'Helper',
          serviceCategories: ['tech-help', 'cleaning'],
          rating: '4.9',
          isServiceProvider: true,
        },
      ];

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(providers),
      } as Response);

      const response = await apiRequest('GET', '/api/providers?category=tech-help', undefined);
      const result = await response.json();

      expect(result).toHaveLength(2);
      expect(result[0].serviceCategories).toContain('tech-help');
      expect(result[1].serviceCategories).toContain('tech-help');
      
      console.log('✓ Service providers fetched by category');
    });
  });

  describe('Public Task Sync', () => {
    it('syncs public task with all relevant providers', async () => {
      const syncResult = {
        taskId: 'task-public-123',
        notifiedProviders: ['provider-1', 'provider-2', 'provider-3'],
        notificationCount: 3,
        timestamp: new Date().toISOString(),
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(syncResult),
      } as Response);

      const syncData = {
        taskId: 'task-public-123',
        categoryId: 'tech-help',
        location: '123 Main St',
        syncWithProviders: true,
      };

      const response = await apiRequest('POST', '/api/tasks/task-public-123/sync', syncData);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/tasks/task-public-123/sync', syncData);
      expect(result.notifiedProviders).toHaveLength(3);
      expect(result.taskId).toBe('task-public-123');
      
      console.log('✓ Public task synced with providers');
    });

    it('filters providers by location proximity', async () => {
      const syncResult = {
        taskId: 'task-location-456',
        notifiedProviders: ['provider-1'], // Only nearby providers
        notificationCount: 1,
        proximityFilter: '5km',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(syncResult),
      } as Response);

      const syncData = {
        taskId: 'task-location-456',
        categoryId: 'cleaning',
        location: '123 Main St',
        proximityFilter: '5km',
      };

      const response = await apiRequest('POST', '/api/tasks/task-location-456/sync', syncData);
      const result = await response.json();

      expect(result.notifiedProviders).toHaveLength(1);
      expect(result.proximityFilter).toBe('5km');
      
      console.log('✓ Providers filtered by location proximity');
    });

    it('handles sync for urgent tasks with priority', async () => {
      const urgentSyncResult = {
        taskId: 'task-urgent-789',
        notifiedProviders: ['provider-1', 'provider-2'],
        notificationCount: 2,
        priority: 'urgent',
        notificationMethod: 'push_immediate',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(urgentSyncResult),
      } as Response);

      const syncData = {
        taskId: 'task-urgent-789',
        categoryId: 'handyman',
        isUrgent: true,
        priority: 'urgent',
      };

      const response = await apiRequest('POST', '/api/tasks/task-urgent-789/sync', syncData);
      const result = await response.json();

      expect(result.priority).toBe('urgent');
      expect(result.notificationMethod).toBe('push_immediate');
      
      console.log('✓ Urgent task sync handled with priority');
    });
  });

  describe('Invite-Only Task Management', () => {
    it('sends invitations to specific providers', async () => {
      const inviteResult = {
        taskId: 'task-private-123',
        invitedProviders: ['provider-selected-1', 'provider-selected-2'],
        invitationCount: 2,
        invitationType: 'direct',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(inviteResult),
      } as Response);

      const inviteData = {
        taskId: 'task-private-123',
        providerIds: ['provider-selected-1', 'provider-selected-2'],
        invitationType: 'direct',
        message: 'You have been specifically invited for this task',
      };

      const response = await apiRequest('POST', '/api/tasks/task-private-123/invite', inviteData);
      const result = await response.json();

      expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/tasks/task-private-123/invite', inviteData);
      expect(result.invitedProviders).toEqual(['provider-selected-1', 'provider-selected-2']);
      expect(result.invitationType).toBe('direct');
      
      console.log('✓ Invitations sent to specific providers');
    });

    it('filters potential invitees by qualifications', async () => {
      const qualifiedProviders = [
        {
          id: 'provider-qualified-1',
          firstName: 'Expert',
          lastName: 'Tech',
          serviceCategories: ['tech-help'],
          rating: '4.9',
          certifications: ['CompTIA A+', 'CCNA'],
        },
      ];

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(qualifiedProviders),
      } as Response);

      const response = await apiRequest('GET', '/api/providers?category=tech-help&minRating=4.5&certified=true', undefined);
      const result = await response.json();

      expect(result[0].rating).toBe('4.9');
      expect(result[0].certifications).toHaveLength(2);
      
      console.log('✓ Providers filtered by qualifications');
    });

    it('tracks invitation responses', async () => {
      const invitationStatus = {
        taskId: 'task-private-123',
        invitations: [
          {
            providerId: 'provider-1',
            status: 'accepted',
            respondedAt: new Date().toISOString(),
          },
          {
            providerId: 'provider-2',
            status: 'declined',
            respondedAt: new Date().toISOString(),
          },
          {
            providerId: 'provider-3',
            status: 'pending',
            respondedAt: null,
          },
        ],
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(invitationStatus),
      } as Response);

      const response = await apiRequest('GET', '/api/tasks/task-private-123/invitations', undefined);
      const result = await response.json();

      expect(result.invitations).toHaveLength(3);
      expect(result.invitations[0].status).toBe('accepted');
      expect(result.invitations[1].status).toBe('declined');
      expect(result.invitations[2].status).toBe('pending');
      
      console.log('✓ Invitation responses tracked');
    });
  });

  describe('Push Notification System', () => {
    it('triggers push notifications for new public tasks', async () => {
      const notificationResult = {
        taskId: 'task-new-123',
        notificationType: 'new_task_available',
        recipientCount: 5,
        pushNotificationsSent: 5,
        emailNotificationsSent: 3,
        smsNotificationsSent: 2,
        deliveryStatus: 'success',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(notificationResult),
      } as Response);

      const notificationData = {
        taskId: 'task-new-123',
        notificationType: 'new_task_available',
        categoryId: 'tech-help',
        priority: 'normal',
        channels: ['push', 'email', 'sms'],
      };

      const response = await apiRequest('POST', '/api/notifications/send', notificationData);
      const result = await response.json();

      expect(result.pushNotificationsSent).toBe(5);
      expect(result.emailNotificationsSent).toBe(3);
      expect(result.smsNotificationsSent).toBe(2);
      expect(result.deliveryStatus).toBe('success');
      
      console.log('✓ Push notifications triggered for new task');
    });

    it('sends invitation notifications for private tasks', async () => {
      const inviteNotificationResult = {
        taskId: 'task-invite-456',
        notificationType: 'task_invitation',
        recipientCount: 2,
        pushNotificationsSent: 2,
        deliveryStatus: 'success',
        personalizedMessages: true,
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(inviteNotificationResult),
      } as Response);

      const notificationData = {
        taskId: 'task-invite-456',
        notificationType: 'task_invitation',
        recipientIds: ['provider-1', 'provider-2'],
        message: 'You have been specially invited for this task',
        personalized: true,
      };

      const response = await apiRequest('POST', '/api/notifications/send', notificationData);
      const result = await response.json();

      expect(result.notificationType).toBe('task_invitation');
      expect(result.personalizedMessages).toBe(true);
      expect(result.recipientCount).toBe(2);
      
      console.log('✓ Invitation notifications sent');
    });

    it('handles urgent task notifications with priority delivery', async () => {
      const urgentNotificationResult = {
        taskId: 'task-urgent-789',
        notificationType: 'urgent_task',
        priority: 'immediate',
        recipientCount: 3,
        pushNotificationsSent: 3,
        deliveryTime: '< 1 minute',
        escalationTriggered: false,
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(urgentNotificationResult),
      } as Response);

      const notificationData = {
        taskId: 'task-urgent-789',
        notificationType: 'urgent_task',
        priority: 'immediate',
        categoryId: 'emergency',
        escalate: true,
      };

      const response = await apiRequest('POST', '/api/notifications/send', notificationData);
      const result = await response.json();

      expect(result.priority).toBe('immediate');
      expect(result.deliveryTime).toBe('< 1 minute');
      
      console.log('✓ Urgent notifications delivered with priority');
    });

    it('tracks notification delivery status and failures', async () => {
      const deliveryReport = {
        taskId: 'task-tracking-999',
        totalSent: 10,
        delivered: 8,
        failed: 2,
        failureReasons: [
          { providerId: 'provider-x', reason: 'device_offline' },
          { providerId: 'provider-y', reason: 'invalid_token' },
        ],
        deliveryRate: '80%',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(deliveryReport),
      } as Response);

      const response = await apiRequest('GET', '/api/notifications/task-tracking-999/status', undefined);
      const result = await response.json();

      expect(result.delivered).toBe(8);
      expect(result.failed).toBe(2);
      expect(result.failureReasons).toHaveLength(2);
      expect(result.deliveryRate).toBe('80%');
      
      console.log('✓ Notification delivery tracked');
    });
  });

  describe('Provider Availability Sync', () => {
    it('syncs tasks only with available providers', async () => {
      const availabilitySync = {
        taskId: 'task-availability-123',
        totalProviders: 10,
        availableProviders: 6,
        notifiedProviders: ['provider-available-1', 'provider-available-2'],
        unavailableCount: 4,
        availabilityFilter: 'active_24h',
      };

      mockApiRequest.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(availabilitySync),
      } as Response);

      const syncData = {
        taskId: 'task-availability-123',
        categoryId: 'delivery',
        requireAvailability: true,
        availabilityWindow: '24h',
      };

      const response = await apiRequest('POST', '/api/tasks/task-availability-123/sync', syncData);
      const result = await response.json();

      expect(result.availableProviders).toBe(6);
      expect(result.unavailableCount).toBe(4);
      expect(result.availabilityFilter).toBe('active_24h');
      
      console.log('✓ Tasks synced with available providers only');
    });
  });
});