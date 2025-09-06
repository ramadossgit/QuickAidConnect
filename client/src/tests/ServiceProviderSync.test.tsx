import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Types for service provider and user sync
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isServiceProvider: boolean;
  serviceCategories?: string[];
  location?: string;
  rating?: number;
}

interface ServiceProviderSyncProps {
  currentUser?: User;
  tasks?: Task[];
  onSyncServiceProviders?: (taskId: string) => void;
  onUpdateUserRole?: (userId: string, isServiceProvider: boolean, categories?: string[]) => void;
  onNotifyServiceProviders?: (taskId: string, providerIds: string[]) => void;
}

interface Task {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  categoryId: string;
  location: string;
  posterId: string;
  serviceProviders?: string[];
  invitedProviders?: string[];
  notifications?: TaskNotification[];
}

interface TaskNotification {
  id: string;
  taskId: string;
  providerId: string;
  type: 'invite' | 'new_task' | 'update';
  sent: boolean;
  timestamp: Date;
}

// Mock component for testing service provider sync functionality
const ServiceProviderSync: React.FC<ServiceProviderSyncProps> = ({ 
  currentUser,
  tasks = [], 
  onSyncServiceProviders = vi.fn(),
  onUpdateUserRole = vi.fn(),
  onNotifyServiceProviders = vi.fn()
}) => {
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [isServiceProvider, setIsServiceProvider] = React.useState(currentUser?.isServiceProvider || false);

  const handleToggleServiceProvider = () => {
    const newStatus = !isServiceProvider;
    setIsServiceProvider(newStatus);
    onUpdateUserRole(currentUser?.id || '', newStatus, selectedCategories);
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked 
      ? [...selectedCategories, category]
      : selectedCategories.filter(c => c !== category);
    setSelectedCategories(newCategories);
    
    if (isServiceProvider) {
      onUpdateUserRole(currentUser?.id || '', isServiceProvider, newCategories);
    }
  };

  const handleSyncTask = (taskId: string) => {
    onSyncServiceProviders(taskId);
  };

  const handleInviteProviders = (taskId: string, providerIds: string[]) => {
    onNotifyServiceProviders(taskId, providerIds);
  };

  const serviceCategories = ['tech-help', 'cleaning', 'delivery', 'handyman', 'tutoring'];
  const mockProviders = [
    { id: 'provider-1', name: 'John Service', categories: ['tech-help'] },
    { id: 'provider-2', name: 'Jane Helper', categories: ['cleaning', 'delivery'] },
    { id: 'provider-3', name: 'Mike Fix', categories: ['handyman'] },
  ];

  return (
    <div data-testid="service-provider-sync">
      {/* User Role Management */}
      <div data-testid="user-role-section">
        <h2>Service Provider Settings</h2>
        <label>
          <input
            type="checkbox"
            data-testid="toggle-service-provider"
            checked={isServiceProvider}
            onChange={handleToggleServiceProvider}
          />
          I am a service provider
        </label>
        
        {isServiceProvider && (
          <div data-testid="category-selection">
            <h3>Service Categories</h3>
            {serviceCategories.map(category => (
              <label key={category}>
                <input
                  type="checkbox"
                  data-testid={`category-${category}`}
                  checked={selectedCategories.includes(category)}
                  onChange={(e) => handleCategoryChange(category, e.target.checked)}
                />
                {category}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Task Management with Provider Sync */}
      <div data-testid="task-sync-section">
        <h2>Tasks</h2>
        {tasks.map(task => (
          <div key={task.id} data-testid={`task-sync-${task.id}`}>
            <h3 data-testid={`task-title-${task.id}`}>{task.title}</h3>
            <p data-testid={`task-type-${task.id}`}>
              {task.isPublic ? 'Public Task' : 'Invite Only Task'}
            </p>
            <p data-testid={`task-category-${task.id}`}>Category: {task.categoryId}</p>
            
            {/* Public tasks show sync button */}
            {task.isPublic && (
              <button 
                data-testid={`button-sync-${task.id}`}
                onClick={() => handleSyncTask(task.id)}
              >
                Sync with Service Providers
              </button>
            )}
            
            {/* Invite-only tasks show invite options */}
            {!task.isPublic && (
              <div data-testid={`invite-section-${task.id}`}>
                <h4>Invite Service Providers</h4>
                {mockProviders
                  .filter(provider => provider.categories.includes(task.categoryId))
                  .map(provider => (
                    <div key={provider.id} data-testid={`provider-${provider.id}-${task.id}`}>
                      <span>{provider.name}</span>
                      <button
                        data-testid={`button-invite-${provider.id}-${task.id}`}
                        onClick={() => handleInviteProviders(task.id, [provider.id])}
                      >
                        Invite
                      </button>
                    </div>
                  ))
                }
              </div>
            )}
            
            {/* Display synced/invited providers */}
            {task.serviceProviders && task.serviceProviders.length > 0 && (
              <div data-testid={`synced-providers-${task.id}`}>
                <h4>Notified Providers: {task.serviceProviders.length}</h4>
              </div>
            )}
            
            {task.invitedProviders && task.invitedProviders.length > 0 && (
              <div data-testid={`invited-providers-${task.id}`}>
                <h4>Invited Providers: {task.invitedProviders.length}</h4>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Service Provider Dashboard */}
      {isServiceProvider && (
        <div data-testid="provider-dashboard">
          <h2>Available Tasks for Me</h2>
          {tasks
            .filter(task => 
              task.isPublic && selectedCategories.includes(task.categoryId)
            )
            .map(task => (
              <div key={task.id} data-testid={`available-task-${task.id}`}>
                <h3>{task.title}</h3>
                <p>Category: {task.categoryId}</p>
                <button data-testid={`button-apply-${task.id}`}>
                  Apply for Task
                </button>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
};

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

describe('Service Provider Sync Functionality', () => {
  let user: ReturnType<typeof userEvent.setup>;
  let mockCurrentUser: User;
  let mockTasks: Task[];
  let mockOnSyncServiceProviders: ReturnType<typeof vi.fn>;
  let mockOnUpdateUserRole: ReturnType<typeof vi.fn>;
  let mockOnNotifyServiceProviders: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    user = userEvent.setup();
    mockOnSyncServiceProviders = vi.fn();
    mockOnUpdateUserRole = vi.fn();
    mockOnNotifyServiceProviders = vi.fn();
    
    mockCurrentUser = {
      id: 'user-1',
      email: 'user@example.com',
      firstName: 'Test',
      lastName: 'User',
      isServiceProvider: false,
    };
    
    mockTasks = [
      {
        id: 'task-1',
        title: 'Fix my computer',
        description: 'Computer won\\'t start',
        isPublic: true,
        categoryId: 'tech-help',
        location: '123 Main St',
        posterId: 'user-1',
      },
      {
        id: 'task-2', 
        title: 'Private tutoring',
        description: 'Math help needed',
        isPublic: false,
        categoryId: 'tutoring',
        location: '456 Oak Ave',
        posterId: 'user-1',
      }
    ];
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('User Role Management', () => {
    it('allows user to become a service provider', async () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const serviceProviderToggle = screen.getByTestId('toggle-service-provider');
      expect(serviceProviderToggle).not.toBeChecked();
      
      await user.click(serviceProviderToggle);
      
      expect(mockOnUpdateUserRole).toHaveBeenCalledWith('user-1', true, []);
      expect(screen.getByTestId('category-selection')).toBeInTheDocument();
    });

    it('allows service provider to select categories', async () => {
      const serviceProviderUser = { ...mockCurrentUser, isServiceProvider: true };
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={serviceProviderUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const techHelpCategory = screen.getByTestId('category-tech-help');
      const cleaningCategory = screen.getByTestId('category-cleaning');
      
      await user.click(techHelpCategory);
      expect(mockOnUpdateUserRole).toHaveBeenCalledWith('user-1', true, ['tech-help']);
      
      await user.click(cleaningCategory);
      expect(mockOnUpdateUserRole).toHaveBeenCalledWith('user-1', true, ['tech-help', 'cleaning']);
    });

    it('shows provider dashboard when user is service provider', async () => {
      const serviceProviderUser = { 
        ...mockCurrentUser, 
        isServiceProvider: true,
        serviceCategories: ['tech-help']
      };
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={serviceProviderUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      expect(screen.getByTestId('provider-dashboard')).toBeInTheDocument();
    });
  });

  describe('Public Task Sync', () => {
    it('displays sync button for public tasks', () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      expect(screen.getByTestId('button-sync-task-1')).toBeInTheDocument();
      expect(screen.queryByTestId('button-sync-task-2')).not.toBeInTheDocument();
    });

    it('syncs public task with service providers', async () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const syncButton = screen.getByTestId('button-sync-task-1');
      await user.click(syncButton);
      
      expect(mockOnSyncServiceProviders).toHaveBeenCalledWith('task-1');
    });

    it('shows available public tasks to service providers in their categories', async () => {
      const serviceProviderUser = { 
        ...mockCurrentUser, 
        isServiceProvider: true 
      };
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={serviceProviderUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      // First select tech-help category
      const techHelpCategory = screen.getByTestId('category-tech-help');
      await user.click(techHelpCategory);
      
      // Should see the tech-help task in available tasks
      expect(screen.getByTestId('available-task-task-1')).toBeInTheDocument();
      // Should not see the tutoring task since we haven't selected that category
      expect(screen.queryByTestId('available-task-task-2')).not.toBeInTheDocument();
    });
  });

  describe('Invite-Only Task Management', () => {
    it('displays invite section for invite-only tasks', () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      expect(screen.getByTestId('invite-section-task-2')).toBeInTheDocument();
      expect(screen.queryByTestId('invite-section-task-1')).not.toBeInTheDocument();
    });

    it('shows relevant service providers for invite-only tasks', () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      // For tutoring task, no providers match (our mock providers don't have tutoring)
      // But the invite section should still be there
      expect(screen.getByTestId('invite-section-task-2')).toBeInTheDocument();
    });

    it('allows inviting specific providers to invite-only tasks', async () => {
      // Update mock task to have a category that matches our providers
      const tasksWithMatchingCategory = [
        ...mockTasks.slice(0, 1),
        {
          ...mockTasks[1],
          categoryId: 'tech-help' // This matches provider-1
        }
      ];
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={tasksWithMatchingCategory}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const inviteButton = screen.getByTestId('button-invite-provider-1-task-2');
      await user.click(inviteButton);
      
      expect(mockOnNotifyServiceProviders).toHaveBeenCalledWith('task-2', ['provider-1']);
    });
  });

  describe('Provider Notification Display', () => {
    it('displays synced providers count for public tasks', () => {
      const tasksWithSyncedProviders = [
        {
          ...mockTasks[0],
          serviceProviders: ['provider-1', 'provider-2']
        },
        ...mockTasks.slice(1)
      ];
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={tasksWithSyncedProviders}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const syncedSection = screen.getByTestId('synced-providers-task-1');
      expect(syncedSection).toHaveTextContent('Notified Providers: 2');
    });

    it('displays invited providers count for invite-only tasks', () => {
      const tasksWithInvitedProviders = [
        ...mockTasks.slice(0, 1),
        {
          ...mockTasks[1],
          invitedProviders: ['provider-1']
        }
      ];
      
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={tasksWithInvitedProviders}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      const invitedSection = screen.getByTestId('invited-providers-task-2');
      expect(invitedSection).toHaveTextContent('Invited Providers: 1');
    });
  });

  describe('Task Type Indicators', () => {
    it('correctly identifies public and invite-only tasks', () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      expect(screen.getByTestId('task-type-task-1')).toHaveTextContent('Public Task');
      expect(screen.getByTestId('task-type-task-2')).toHaveTextContent('Invite Only Task');
    });

    it('shows different functionality for different task types', () => {
      renderWithQueryClient(
        <ServiceProviderSync 
          currentUser={mockCurrentUser}
          tasks={mockTasks}
          onSyncServiceProviders={mockOnSyncServiceProviders}
          onUpdateUserRole={mockOnUpdateUserRole}
          onNotifyServiceProviders={mockOnNotifyServiceProviders}
        />
      );
      
      // Public task should have sync button
      expect(screen.getByTestId('button-sync-task-1')).toBeInTheDocument();
      
      // Invite-only task should have invite section
      expect(screen.getByTestId('invite-section-task-2')).toBeInTheDocument();
      
      // But not vice versa
      expect(screen.queryByTestId('button-sync-task-2')).not.toBeInTheDocument();
      expect(screen.queryByTestId('invite-section-task-1')).not.toBeInTheDocument();
    });
  });
});