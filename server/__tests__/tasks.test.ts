import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import { Express } from 'express'
import { registerRoutes } from '../routes'
import { app } from '../index'
import { storage } from '../storage'
import { hashPassword } from '../auth'

describe('POST /api/tasks', () => {
  let server: Express
  let testUser: any

  beforeAll(async () => {
    server = app
  })

  beforeEach(async () => {
    // Create a test user for authentication
    const hashedPassword = await hashPassword('testpassword')
    testUser = await storage.createUser({
      email: 'test@example.com',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      isVerified: true,
    })
  })

  describe('when user is authenticated', () => {
    it('should create a task with valid data', async () => {
      // Login first to get session
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword'
        })

      const cookies = loginResponse.headers['set-cookie']

      const taskData = {
        title: 'Need help with gardening',
        description: 'Looking for someone to help with weeding my garden',
        categoryId: 'home-garden',
        budget: '50',
        location: '123 Main St, Anytown',
        scheduledDate: '2024-01-15',
        timeWindow: 'morning',
        isUrgent: false,
        isPublic: true,
        isBarter: false,
      }

      const response = await request(server)
        .post('/api/tasks')
        .set('Cookie', cookies)
        .send(taskData)

      expect(response.status).toBe(201)
      expect(response.body).toMatchObject({
        id: expect.any(String),
        title: taskData.title,
        description: taskData.description,
        categoryId: taskData.categoryId,
        budget: taskData.budget,
        location: taskData.location,
        status: 'open',
        userId: testUser.id,
      })
    })

    it('should reject task with missing required fields', async () => {
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword'
        })

      const cookies = loginResponse.headers['set-cookie']

      const taskData = {
        // Missing required fields: title, description
        categoryId: 'home-garden',
        budget: '50',
      }

      const response = await request(server)
        .post('/api/tasks')
        .set('Cookie', cookies)
        .send(taskData)

      expect(response.status).toBe(400)
      expect(response.body.error).toContain('title')
    })

    it('should handle barter tasks correctly', async () => {
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword'
        })

      const cookies = loginResponse.headers['set-cookie']

      const taskData = {
        title: 'Trade guitar lessons for web design',
        description: 'I can teach guitar in exchange for basic website',
        categoryId: 'tutoring',
        budget: '0',
        location: '456 Oak St, Somewhere',
        scheduledDate: '2024-01-20',
        timeWindow: 'afternoon',
        isBarter: true,
        isUrgent: false,
        isPublic: true,
      }

      const response = await request(server)
        .post('/api/tasks')
        .set('Cookie', cookies)
        .send(taskData)

      expect(response.status).toBe(201)
      expect(response.body.isBarter).toBe(true)
      expect(response.body.budget).toBe('0')
    })
  })

  describe('when user is not authenticated', () => {
    it('should return 401 unauthorized', async () => {
      const taskData = {
        title: 'Need help with gardening',
        description: 'Looking for someone to help with weeding my garden',
        categoryId: 'home-garden',
        budget: '50',
      }

      const response = await request(server)
        .post('/api/tasks')
        .send(taskData)

      expect(response.status).toBe(401)
      expect(response.body.message).toBe('Not authenticated')
    })
  })
})

describe('GET /api/tasks', () => {
  let server: Express
  let testUser: any

  beforeAll(async () => {
    server = app
  })

  beforeEach(async () => {
    const hashedPassword = await hashPassword('testpassword')
    testUser = await storage.createUser({
      email: 'test2@example.com',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      isVerified: true,
    })
  })

  it('should return list of tasks', async () => {
    // Create a task first
    const task = await storage.createTask({
      title: 'Test Task',
      description: 'Test Description',
      categoryId: 'tech-help',
      budget: '25',
      location: 'Test Location',
      userId: testUser.id,
      status: 'open',
      isUrgent: false,
      isPublic: true,
      isBarter: false,
    })

    const response = await request(server).get('/api/tasks/')

    expect(response.status).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    expect(response.body.some((t: any) => t.id === task.id)).toBe(true)
  })

  it('should filter tasks by category', async () => {
    const response = await request(server).get('/api/tasks/tech-help')

    expect(response.status).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    // All tasks should belong to tech-help category
    response.body.forEach((task: any) => {
      expect(task.categoryId).toBe('tech-help')
    })
  })
})