import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

interface Task {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  budget: string;
  categoryId: string;
  location: string;
  startTime: string;
  endTime: string;
  scheduledDate: string;
}

interface TaskManagementProps {
  tasks?: Task[];
  onCreateTask?: (task: Partial<Task>) => void;
  onUpdateTask?: (task: Partial<Task>) => void;
  onDeleteTask?: (taskId: string) => void;
}

// Mock a task management component for testing CRUD operations
const TaskManagement: React.FC<TaskManagementProps> = ({ 
  tasks = [], 
  onCreateTask = vi.fn(), 
  onUpdateTask = vi.fn(), 
  onDeleteTask = vi.fn() 
}) => {
  const [isEditing, setIsEditing] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState<Partial<Task>>({});

  const handleEdit = (task: Task) => {
    setIsEditing(task.id);
    setEditForm(task);
  };

  const handleSaveEdit = () => {
    onUpdateTask(editForm);
    setIsEditing(null);
    setEditForm({});
  };

  return (
    <div data-testid="task-management">
      <button 
        data-testid="button-create-task" 
        onClick={() => onCreateTask({
          title: 'New Task',
          description: 'Test description',
          isPublic: true,
          categoryId: 'tech-help',
          location: 'Test Location',
          budget: '25',
          startTime: '09:00',
          endTime: '11:00',
          scheduledDate: '2024-01-15'
        })}
      >
        Create Task
      </button>
      
      {tasks.map(task => (
        <div key={task.id} data-testid={`task-${task.id}`} className="task-item">
          {isEditing === task.id ? (
            <div data-testid={`edit-form-${task.id}`}>
              <input
                data-testid={`edit-title-${task.id}`}
                value={editForm.title || ''}
                onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Task title"
              />
              <textarea
                data-testid={`edit-description-${task.id}`}
                value={editForm.description || ''}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Task description"
              />
              <label>
                <input
                  type="checkbox"
                  data-testid={`edit-public-${task.id}`}
                  checked={editForm.isPublic || false}
                  onChange={(e) => setEditForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                />
                Public Task
              </label>
              <button 
                data-testid={`button-save-${task.id}`}
                onClick={handleSaveEdit}
              >
                Save
              </button>
              <button 
                data-testid={`button-cancel-edit-${task.id}`}
                onClick={() => setIsEditing(null)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div data-testid={`task-display-${task.id}`}>
              <h3 data-testid={`task-title-${task.id}`}>{task.title}</h3>
              <p data-testid={`task-description-${task.id}`}>{task.description}</p>
              <span data-testid={`task-type-${task.id}`}>
                {task.isPublic ? 'Public' : 'Invite Only'}
              </span>
              <span data-testid={`task-budget-${task.id}`}>
                Budget: ${task.budget}
              </span>
              <button 
                data-testid={`button-edit-${task.id}`}
                onClick={() => handleEdit(task)}
              >
                Edit
              </button>
              <button 
                data-testid={`button-delete-${task.id}`}
                onClick={() => onDeleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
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

describe('Task Management CRUD Operations', () => {
  let user: ReturnType<typeof userEvent.setup>;
  let mockTasks: Task[];
  let mockOnCreateTask: ReturnType<typeof vi.fn>;
  let mockOnUpdateTask: ReturnType<typeof vi.fn>;
  let mockOnDeleteTask: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    user = userEvent.setup();
    mockOnCreateTask = vi.fn();
    mockOnUpdateTask = vi.fn();
    mockOnDeleteTask = vi.fn();
    
    mockTasks = [
      {
        id: 'task-1',
        title: 'Help with moving',
        description: 'Need help moving furniture',
        isPublic: true,
        budget: '50',
        categoryId: 'general',
        location: '123 Main St',
        startTime: '09:00',
        endTime: '12:00',
        scheduledDate: '2024-01-15'
      },
      {
        id: 'task-2', 
        title: 'Private tutoring',
        description: 'Math tutoring session',
        isPublic: false,
        budget: '30',
        categoryId: 'education',
        location: '456 Oak Ave',
        startTime: '14:00',
        endTime: '16:00',
        scheduledDate: '2024-01-16'
      }
    ];
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Task Creation', () => {
    it('creates a new public task', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      const createButton = screen.getByTestId('button-create-task');
      await user.click(createButton);
      
      expect(mockOnCreateTask).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'Test description',
        isPublic: true,
        categoryId: 'tech-help',
        location: 'Test Location',
        budget: '25',
        startTime: '09:00',
        endTime: '11:00',
        scheduledDate: '2024-01-15'
      });
    });
  });

  describe('Task Display', () => {
    it('displays public tasks correctly', () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      const publicTask = screen.getByTestId('task-task-1');
      expect(publicTask).toBeInTheDocument();
      
      expect(screen.getByTestId('task-title-task-1')).toHaveTextContent('Help with moving');
      expect(screen.getByTestId('task-description-task-1')).toHaveTextContent('Need help moving furniture');
      expect(screen.getByTestId('task-type-task-1')).toHaveTextContent('Public');
      expect(screen.getByTestId('task-budget-task-1')).toHaveTextContent('Budget: $50');
    });

    it('displays invite-only tasks correctly', () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      const privateTask = screen.getByTestId('task-task-2');
      expect(privateTask).toBeInTheDocument();
      
      expect(screen.getByTestId('task-title-task-2')).toHaveTextContent('Private tutoring');
      expect(screen.getByTestId('task-description-task-2')).toHaveTextContent('Math tutoring session');
      expect(screen.getByTestId('task-type-task-2')).toHaveTextContent('Invite Only');
      expect(screen.getByTestId('task-budget-task-2')).toHaveTextContent('Budget: $30');
    });
  });

  describe('Task Updates', () => {
    it('allows editing a task', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      const editButton = screen.getByTestId('button-edit-task-1');
      await user.click(editButton);
      
      // Check that edit form appears
      expect(screen.getByTestId('edit-form-task-1')).toBeInTheDocument();
      expect(screen.getByTestId('edit-title-task-1')).toBeInTheDocument();
      expect(screen.getByTestId('edit-description-task-1')).toBeInTheDocument();
    });

    it('saves task updates', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      // Start editing
      const editButton = screen.getByTestId('button-edit-task-1');
      await user.click(editButton);
      
      // Modify the task
      const titleInput = screen.getByTestId('edit-title-task-1');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Task Title');
      
      const descriptionInput = screen.getByTestId('edit-description-task-1');
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Updated description');
      
      // Change from public to private
      const publicCheckbox = screen.getByTestId('edit-public-task-1');
      await user.click(publicCheckbox);
      
      // Save changes
      const saveButton = screen.getByTestId('button-save-task-1');
      await user.click(saveButton);
      
      expect(mockOnUpdateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Updated Task Title',
          description: 'Updated description',
          isPublic: false
        })
      );
    });

    it('cancels task editing', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      // Start editing
      const editButton = screen.getByTestId('button-edit-task-1');
      await user.click(editButton);
      
      // Cancel editing
      const cancelButton = screen.getByTestId('button-cancel-edit-task-1');
      await user.click(cancelButton);
      
      // Edit form should be hidden, display should be back
      expect(screen.queryByTestId('edit-form-task-1')).not.toBeInTheDocument();
      expect(screen.getByTestId('task-display-task-1')).toBeInTheDocument();
    });
  });

  describe('Task Deletion', () => {
    it('deletes a task', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      const deleteButton = screen.getByTestId('button-delete-task-1');
      await user.click(deleteButton);
      
      expect(mockOnDeleteTask).toHaveBeenCalledWith('task-1');
    });

    it('deletes both public and invite-only tasks', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      // Delete public task
      const deletePublicButton = screen.getByTestId('button-delete-task-1');
      await user.click(deletePublicButton);
      expect(mockOnDeleteTask).toHaveBeenCalledWith('task-1');
      
      // Delete private task
      const deletePrivateButton = screen.getByTestId('button-delete-task-2');
      await user.click(deletePrivateButton);
      expect(mockOnDeleteTask).toHaveBeenCalledWith('task-2');
    });
  });

  describe('Task Type Switching', () => {
    it('can change task from public to invite-only', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      // Edit the public task
      const editButton = screen.getByTestId('button-edit-task-1');
      await user.click(editButton);
      
      // Toggle from public to private
      const publicCheckbox = screen.getByTestId('edit-public-task-1');
      expect(publicCheckbox).toBeChecked();
      await user.click(publicCheckbox);
      expect(publicCheckbox).not.toBeChecked();
      
      // Save
      const saveButton = screen.getByTestId('button-save-task-1');
      await user.click(saveButton);
      
      expect(mockOnUpdateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          isPublic: false
        })
      );
    });

    it('can change task from invite-only to public', async () => {
      renderWithQueryClient(
        <TaskManagement 
          tasks={mockTasks}
          onCreateTask={mockOnCreateTask}
          onUpdateTask={mockOnUpdateTask}
          onDeleteTask={mockOnDeleteTask}
        />
      );
      
      // Edit the private task
      const editButton = screen.getByTestId('button-edit-task-2');
      await user.click(editButton);
      
      // Toggle from private to public
      const publicCheckbox = screen.getByTestId('edit-public-task-2');
      expect(publicCheckbox).not.toBeChecked();
      await user.click(publicCheckbox);
      expect(publicCheckbox).toBeChecked();
      
      // Save
      const saveButton = screen.getByTestId('button-save-task-2');
      await user.click(saveButton);
      
      expect(mockOnUpdateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          isPublic: true
        })
      );
    });
  });
});