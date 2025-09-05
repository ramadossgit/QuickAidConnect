import request from 'supertest';
import express from 'express';
import { registerRoutes } from '../routes';
import { storage } from '../storage';

describe('Authentication API', () => {
  let app: express.Application;
  let server: any;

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
  });

  describe('POST /api/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '+1234567890'
      };

      const response = await request(app)
        .post('/api/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(userData.email);
      expect(response.body.name).toBe(userData.name);
      expect(response.body.phone).toBe(userData.phone);
      expect(response.body).not.toHaveProperty('password'); // Password should not be returned
    });

    it('should return 400 for invalid email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        name: 'Test User',
        phone: '+1234567890'
      };

      const response = await request(app)
        .post('/api/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('email');
    });

    it('should return 400 for missing required fields', async () => {
      const userData = {
        email: 'test@example.com'
        // Missing password, name, phone
      };

      const response = await request(app)
        .post('/api/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should return 409 when user already exists', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '+1234567890'
      };

      // Register user first time
      await request(app)
        .post('/api/register')
        .send(userData)
        .expect(201);

      // Try to register same user again
      const response = await request(app)
        .post('/api/register')
        .send(userData)
        .expect(409);

      expect(response.body.message).toContain('already exists');
    });

    it('should hash the password before storing', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '+1234567890'
      };

      await request(app)
        .post('/api/register')
        .send(userData)
        .expect(201);

      // Check that stored password is hashed
      const user = await storage.getUserByEmail(userData.email);
      expect(user?.password).not.toBe(userData.password);
      expect(user?.password).toContain('.'); // Should contain salt separator
    });
  });

  describe('POST /api/login', () => {
    beforeEach(async () => {
      // Create a test user
      await request(app)
        .post('/api/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
          phone: '+1234567890'
        });
    });

    it('should login successfully with valid credentials', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe('test@example.com');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should return 401 for invalid email', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid');
    });

    it('should return 401 for invalid password', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid');
    });

    it('should return 400 for missing credentials', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com'
          // Missing password
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('POST /api/logout', () => {
    let authCookie: string;

    beforeEach(async () => {
      // Register and login to get authenticated session
      await request(app)
        .post('/api/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
          phone: '+1234567890'
        });

      const loginResponse = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      authCookie = loginResponse.headers['set-cookie'];
    });

    it('should logout successfully when authenticated', async () => {
      const response = await request(app)
        .post('/api/logout')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.message).toBe('Logged out successfully');
    });

    it('should work even when not authenticated', async () => {
      const response = await request(app)
        .post('/api/logout')
        .expect(200);

      expect(response.body.message).toBe('Logged out successfully');
    });
  });

  describe('GET /api/user', () => {
    let authCookie: string;

    beforeEach(async () => {
      // Register and login to get authenticated session
      await request(app)
        .post('/api/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
          phone: '+1234567890'
        });

      const loginResponse = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      authCookie = loginResponse.headers['set-cookie'];
    });

    it('should return user data when authenticated', async () => {
      const response = await request(app)
        .get('/api/user')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe('test@example.com');
      expect(response.body.name).toBe('Test User');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/user')
        .expect(401);

      expect(response.body.message).toContain('Unauthorized');
    });
  });

  describe('Authentication middleware', () => {
    let authCookie: string;

    beforeEach(async () => {
      // Register and login to get authenticated session
      await request(app)
        .post('/api/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
          phone: '+1234567890'
        });

      const loginResponse = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      authCookie = loginResponse.headers['set-cookie'];
    });

    it('should protect routes that require authentication', async () => {
      // Test with a protected route (task creation)
      await request(app)
        .post('/api/tasks')
        .send({
          title: 'Test Task',
          description: 'Test Description',
          categoryId: '1',
          location: 'Test Location',
          scheduledDate: '2024-01-15',
          timeWindow: 'morning'
        })
        .expect(401);
    });

    it('should allow access to protected routes when authenticated', async () => {
      // Test with a protected route (task creation)
      const response = await request(app)
        .post('/api/tasks')
        .set('Cookie', authCookie)
        .send({
          title: 'Test Task',
          description: 'Test Description',
          categoryId: '1',
          location: 'Test Location',
          scheduledDate: '2024-01-15',
          timeWindow: 'morning'
        });

      // Should not be 401 (might be 400 or 201 depending on validation)
      expect(response.status).not.toBe(401);
    });
  });
});