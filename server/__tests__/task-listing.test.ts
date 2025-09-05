import request from 'supertest';
import express from 'express';
import { registerRoutes } from '../routes';
import { storage } from '../storage';

describe('Task Listing API', () => {
  let app: express.Application;
  let server: any;
  let authCookie: string;
  let userId: string;

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    server = await registerRoutes(app);
  });

  afterAll(() => {
    if (server) {
      server.close();
    }
  });

  beforeEach(async () => {
    // Reset storage before each test
    if ('clearUsers' in storage) {
      (storage as any).clearUsers();
    }
    if ('clearTasks' in storage) {
      (storage as any).clearTasks();
    }
    if ('clearCategories' in storage) {
      (storage as any).clearCategories();
    }

    // Create and login a test user
    const registerResponse = await request(app)
      .post('/api/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '+1234567890'
      });

    userId = registerResponse.body.id;

    const loginResponse = await request(app)
      .post('/api/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    authCookie = loginResponse.headers['set-cookie'];

    // Create test categories
    await storage.createCategory({ id: '1', name: 'Home Improvement', description: 'Home related tasks', iconName: 'home' });
    await storage.createCategory({ id: '2', name: 'Moving', description: 'Moving and transport', iconName: 'truck' });
    await storage.createCategory({ id: '3', name: 'Delivery', description: 'Delivery services', iconName: 'package' });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Create test tasks with different properties for filtering
      await storage.createTask({
        id: '1',
        title: 'Fix leaky faucet',
        description: 'Kitchen faucet needs repair',
        categoryId: '1',
        location: 'Downtown',
        scheduledDate: '2024-02-15',
        timeWindow: 'morning',
        budget: 50,
        isUrgent: false,
        status: 'open',
        userId: userId,
        paymentType: 'cash'
      });

      await storage.createTask({
        id: '2',
        title: 'Help with moving',
        description: 'Need help moving furniture',
        categoryId: '2',
        location: 'Uptown',
        scheduledDate: '2024-02-16',
        timeWindow: 'afternoon',
        budget: 100,
        isUrgent: true,
        status: 'open',
        userId: userId,
        paymentType: 'cash'
      });

      await storage.createTask({
        id: '3',
        title: 'Package delivery',
        description: 'Deliver package across town',
        categoryId: '3',
        location: 'Downtown',
        scheduledDate: '2024-02-17',
        timeWindow: 'evening',
        budget: 25,
        isUrgent: false,
        status: 'in_progress',
        userId: userId,
        paymentType: 'barter'
      });
    });

    it('should return all open tasks when no filters applied', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body).toHaveLength(2); // Only open tasks
      expect(response.body.every((task: any) => task.status === 'open')).toBe(true);
    });

    it('should filter tasks by category', async () => {
      const response = await request(app)
        .get('/api/tasks?categoryId=1')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].categoryId).toBe('1');
      expect(response.body[0].title).toBe('Fix leaky faucet');
    });

    it('should filter tasks by location', async () => {
      const response = await request(app)
        .get('/api/tasks?location=Downtown')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].location).toBe('Downtown');
      expect(response.body[0].title).toBe('Fix leaky faucet');
    });

    it('should filter urgent tasks', async () => {
      const response = await request(app)
        .get('/api/tasks?isUrgent=true')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].isUrgent).toBe(true);
      expect(response.body[0].title).toBe('Help with moving');
    });

    it('should combine multiple filters', async () => {
      const response = await request(app)
        .get('/api/tasks?categoryId=2&isUrgent=true')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].categoryId).toBe('2');
      expect(response.body[0].isUrgent).toBe(true);
    });

    it('should return empty array when no tasks match filters', async () => {
      const response = await request(app)
        .get('/api/tasks?categoryId=999')
        .expect(200);

      expect(response.body).toHaveLength(0);
    });

    it('should include task creator information', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body[0]).toHaveProperty('user');
      expect(response.body[0].user).toHaveProperty('name');
      expect(response.body[0].user).toHaveProperty('email');
      expect(response.body[0].user).not.toHaveProperty('password');
    });

    it('should include category information', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body[0]).toHaveProperty('category');
      expect(response.body[0].category).toHaveProperty('name');
      expect(response.body[0].category).toHaveProperty('iconName');
    });
  });

  describe('GET /api/tasks/:id', () => {
    let taskId: string;

    beforeEach(async () => {
      const task = await storage.createTask({
        id: '1',
        title: 'Test Task',
        description: 'Test Description',
        categoryId: '1',
        location: 'Test Location',
        scheduledDate: '2024-02-15',
        timeWindow: 'morning',
        budget: 50,
        isUrgent: false,
        status: 'open',
        userId: userId,
        paymentType: 'cash'
      });
      taskId = task.id;
    });

    it('should return task details by ID', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(200);

      expect(response.body.id).toBe(taskId);
      expect(response.body.title).toBe('Test Task');
      expect(response.body.description).toBe('Test Description');
    });

    it('should include user and category information', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('category');
      expect(response.body.user.name).toBe('Test User');
      expect(response.body.category.name).toBe('Home Improvement');
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .get('/api/tasks/non-existent-id')
        .expect(404);

      expect(response.body.message).toBe('Task not found');
    });
  });

  describe('GET /api/users/:id/tasks', () => {
    beforeEach(async () => {
      // Create tasks for the user
      await storage.createTask({
        id: '1',
        title: 'User Task 1',
        description: 'First user task',
        categoryId: '1',
        location: 'Location 1',
        scheduledDate: '2024-02-15',
        timeWindow: 'morning',
        budget: 50,
        isUrgent: false,
        status: 'open',
        userId: userId,
        paymentType: 'cash'
      });

      await storage.createTask({
        id: '2',
        title: 'User Task 2',
        description: 'Second user task',
        categoryId: '2',
        location: 'Location 2',
        scheduledDate: '2024-02-16',
        timeWindow: 'afternoon',
        budget: 75,
        isUrgent: true,
        status: 'completed',
        userId: userId,
        paymentType: 'cash'
      });
    });

    it('should return tasks for authenticated user', async () => {
      const response = await request(app)
        .get(`/api/users/${userId}/tasks`)
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body.every((task: any) => task.userId === userId)).toBe(true);
    });

    it('should filter user tasks by status', async () => {
      const response = await request(app)
        .get(`/api/users/${userId}/tasks?status=open`)
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].status).toBe('open');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get(`/api/users/${userId}/tasks`)
        .expect(401);

      expect(response.body.message).toContain('Unauthorized');
    });

    it('should return 403 when accessing another user\'s tasks', async () => {
      // Create another user
      await request(app)
        .post('/api/register')
        .send({
          email: 'other@example.com',
          password: 'password123',
          name: 'Other User',
          phone: '+1234567891'
        });

      const otherLoginResponse = await request(app)
        .post('/api/login')
        .send({
          email: 'other@example.com',
          password: 'password123'
        });

      const otherUserId = otherLoginResponse.body.id;

      const response = await request(app)
        .get(`/api/users/${otherUserId}/tasks`)
        .set('Cookie', authCookie)
        .expect(403);

      expect(response.body.message).toContain('Forbidden');
    });
  });

  describe('Task Search and Pagination', () => {
    beforeEach(async () => {
      // Create multiple tasks for testing search and pagination
      for (let i = 1; i <= 15; i++) {
        await storage.createTask({
          id: i.toString(),
          title: `Task ${i}`,
          description: `Description for task ${i}`,
          categoryId: '1',
          location: i <= 7 ? 'Downtown' : 'Uptown',
          scheduledDate: '2024-02-15',
          timeWindow: 'morning',
          budget: i * 10,
          isUrgent: i % 3 === 0,
          status: 'open',
          userId: userId,
          paymentType: 'cash'
        });
      }
    });

    it('should support pagination with limit and offset', async () => {
      const response = await request(app)
        .get('/api/tasks?limit=5&offset=0')
        .expect(200);

      expect(response.body).toHaveLength(5);
      expect(response.body[0].title).toBe('Task 1');
    });

    it('should return correct page of results', async () => {
      const response = await request(app)
        .get('/api/tasks?limit=5&offset=5')
        .expect(200);

      expect(response.body).toHaveLength(5);
      expect(response.body[0].title).toBe('Task 6');
    });

    it('should search tasks by title', async () => {
      const response = await request(app)
        .get('/api/tasks?search=Task%2010')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe('Task 10');
    });

    it('should search tasks by description', async () => {
      const response = await request(app)
        .get('/api/tasks?search=Description%20for%20task%205')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].description).toContain('Description for task 5');
    });

    it('should sort tasks by budget ascending', async () => {
      const response = await request(app)
        .get('/api/tasks?sortBy=budget&sortOrder=asc&limit=3')
        .expect(200);

      expect(response.body).toHaveLength(3);
      expect(response.body[0].budget).toBe(10);
      expect(response.body[1].budget).toBe(20);
      expect(response.body[2].budget).toBe(30);
    });

    it('should sort tasks by budget descending', async () => {
      const response = await request(app)
        .get('/api/tasks?sortBy=budget&sortOrder=desc&limit=3')
        .expect(200);

      expect(response.body).toHaveLength(3);
      expect(response.body[0].budget).toBe(150);
      expect(response.body[1].budget).toBe(140);
      expect(response.body[2].budget).toBe(130);
    });
  });
});