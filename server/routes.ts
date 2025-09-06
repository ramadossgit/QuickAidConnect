import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, requireAuth } from "./auth";
import { insertTaskSchema, insertTaskOfferSchema, insertMessageSchema, insertReviewSchema } from "@shared/schema";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // Category routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Task routes - Get tasks with optional filters
  app.get('/api/tasks/', async (req, res) => {
    try {
      const { categoryId, location, isUrgent } = req.query;
      const filters = {
        categoryId: categoryId as string,
        location: location as string,
        isUrgent: isUrgent === 'true',
      };
      
      const tasks = await storage.getTasks(filters);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  // Get single task by ID
  app.get('/api/tasks/:id', async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post('/api/tasks', requireAuth, async (req: any, res) => {
    try {
      // Validate the request body
      const validatedData = insertTaskSchema.parse(req.body);
      
      // Create task with authenticated user ID
      const task = await storage.createTask({
        ...validatedData,
        posterId: req.user.claims.sub, // Fixed: use correct auth field for Replit Auth
      });
      
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof Error) {
        console.error("Validation error:", error.message);
        return res.status(400).json({ error: error.message });
      }
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.patch('/api/tasks/:id', requireAuth, async (req: any, res) => {
    try {
      const task = await storage.updateTask(req.params.id, req.body);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.get('/api/users/:id/tasks', requireAuth, async (req: any, res) => {
    try {
      const userId = req.params.id;
      
      // Check authorization - users can only access their own tasks
      if (req.user.id !== userId) {
        return res.status(403).json({ message: "Forbidden - you can only access your own tasks" });
      }
      
      const { status } = req.query;
      const tasks = await storage.getTasksByUser(userId, status as string);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching user tasks:", error);
      res.status(500).json({ message: "Failed to fetch user tasks" });
    }
  });

  // Task offer routes
  app.post('/api/tasks/:taskId/offers', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertTaskOfferSchema.parse({
        ...req.body,
        taskId: req.params.taskId,
        helperId: req.user.claims.sub,
      });
      const offer = await storage.createTaskOffer(validatedData);
      res.status(201).json(offer);
    } catch (error) {
      console.error("Error creating task offer:", error);
      res.status(500).json({ message: "Failed to create task offer" });
    }
  });

  app.get('/api/tasks/:taskId/offers', async (req, res) => {
    try {
      const offers = await storage.getTaskOffers(req.params.taskId);
      res.json(offers);
    } catch (error) {
      console.error("Error fetching task offers:", error);
      res.status(500).json({ message: "Failed to fetch task offers" });
    }
  });

  app.patch('/api/offers/:id', requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      const offer = await storage.updateTaskOffer(req.params.id, status);
      res.json(offer);
    } catch (error) {
      console.error("Error updating task offer:", error);
      res.status(500).json({ message: "Failed to update task offer" });
    }
  });

  // Message routes
  app.get('/api/tasks/:taskId/messages', requireAuth, async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.taskId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/tasks/:taskId/messages', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        taskId: req.params.taskId,
        senderId: req.user.claims.sub,
      });
      const message = await storage.createMessage(validatedData);
      
      // Broadcast message via WebSocket
      broadcastMessage(req.params.taskId, message);
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Helper suggestions
  app.get('/api/helpers/nearby', async (req, res) => {
    try {
      const { location, categoryId } = req.query;
      const helpers = await storage.getNearbyHelpers(location as string || "", categoryId as string);
      res.json(helpers);
    } catch (error) {
      console.error("Error fetching nearby helpers:", error);
      res.status(500).json({ message: "Failed to fetch nearby helpers" });
    }
  });

  // User profile routes
  app.get('/api/users/:id', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get('/api/users/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviews(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Review routes
  app.post('/api/reviews', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertReviewSchema.parse({
        ...req.body,
        reviewerId: req.user.claims.sub,
      });
      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", requireAuth, async (req, res) => {
    try {
      const { amount, taskId } = req.body;
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: { taskId },
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.post('/api/payments', requireAuth, async (req: any, res) => {
    try {
      const payment = await storage.createPayment({
        ...req.body,
        payerId: req.user.claims.sub,
      });
      res.status(201).json(payment);
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.patch('/api/payments/:id', requireAuth, async (req, res) => {
    try {
      const payment = await storage.updatePayment(req.params.id, req.body);
      res.json(payment);
    } catch (error) {
      console.error("Error updating payment:", error);
      res.status(500).json({ message: "Failed to update payment" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth' && message.userId) {
          userId = message.userId;
          if (userId) {
            clients.set(userId, ws);
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  function broadcastMessage(taskId: string, message: any) {
    const messageData = JSON.stringify({
      type: 'new_message',
      taskId,
      message,
    });

    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageData);
      }
    });
  }

  return httpServer;
}
