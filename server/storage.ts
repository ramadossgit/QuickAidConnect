import {
  users,
  categories,
  tasks,
  taskOffers,
  messages,
  payments,
  reviews,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Task,
  type InsertTask,
  type TaskOffer,
  type InsertTaskOffer,
  type Message,
  type InsertMessage,
  type Payment,
  type InsertPayment,
  type Review,
  type InsertReview,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, like, desc, asc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (custom auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  verifyEmail(userId: string): Promise<void>;
  setPasswordReset(userId: string, token: string, expires: Date): Promise<void>;
  resetPassword(userId: string, hashedPassword: string): Promise<void>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Task operations
  getTasks(filters?: { 
    categoryId?: string; 
    location?: string; 
    isUrgent?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<(Task & { user: User; category: Category; helper?: User })[]>;
  getTask(id: string): Promise<(Task & { user: User; category: Category; helper?: User }) | undefined>;
  getTasksByUser(userId: string, status?: string): Promise<(Task & { user: User; category: Category; helper?: User })[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  
  // Task offer operations
  createTaskOffer(offer: InsertTaskOffer): Promise<TaskOffer>;
  getTaskOffers(taskId: string): Promise<(TaskOffer & { helper: User })[]>;
  updateTaskOffer(id: string, status: string): Promise<TaskOffer>;
  
  // Message operations
  getMessages(taskId: string): Promise<(Message & { sender: User; receiver: User })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<Payment>): Promise<Payment>;
  getPayment(id: string): Promise<Payment | undefined>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviews(userId: string): Promise<(Review & { reviewer: User; task: Task })[]>;
  
  // Helper suggestions
  getNearbyHelpers(location: string, categoryId?: string): Promise<User[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private categories: Map<string, Category> = new Map();
  private tasks: Map<string, Task> = new Map();
  private taskOffers: Map<string, TaskOffer> = new Map();
  private messages: Map<string, Message> = new Map();
  private payments: Map<string, Payment> = new Map();
  private reviews: Map<string, Review> = new Map();

  // Testing methods
  clearUsers() {
    this.users.clear();
  }
  
  clearTasks() {
    this.tasks.clear();
  }
  
  clearCategories() {
    this.categories.clear();
  }

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categoriesData = [
      { id: "tech-help", name: "Tech Help", icon: "🛠️", description: "Computer setup, repairs, and technical support" },
      { id: "pet-care", name: "Pet Care", icon: "🐕", description: "Pet sitting, walking, and care services" },
      { id: "tutoring", name: "Tutoring", icon: "📚", description: "Academic help and language learning" },
      { id: "home-tasks", name: "Home Tasks", icon: "🏠", description: "Cleaning, organization, and home maintenance" },
      { id: "errands", name: "Errands", icon: "🚗", description: "Shopping, deliveries, and personal tasks" },
      { id: "wellness", name: "Wellness", icon: "💆", description: "Fitness, therapy, and wellness services" },
    ];

    categoriesData.forEach(cat => {
      this.categories.set(cat.id, {
        ...cat,
        createdAt: new Date(),
      });
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.passwordResetToken === token);
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || "",
      password: userData.password || "",
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      phoneNumber: userData.phoneNumber || null,
      dateOfBirth: userData.dateOfBirth || null,
      profileImageUrl: userData.profileImageUrl || null,
      location: userData.location || null,
      bio: userData.bio || null,
      skills: userData.skills || [],
      rating: userData.rating || "0.00",
      totalRatings: userData.totalRatings || 0,
      tasksCompleted: userData.tasksCompleted || 0,
      responseTime: userData.responseTime || 30,
      isVerified: userData.isVerified || false,
      backgroundCheck: userData.backgroundCheck || false,
      languages: userData.languages || ["English"],
      isServiceProvider: userData.isServiceProvider || false,
      nationalIdNumber: userData.nationalIdNumber || null,
      nationalIdImageUrl: userData.nationalIdImageUrl || null,
      certifications: userData.certifications || [],
      certificationImageUrls: userData.certificationImageUrls || [],
      emailVerified: userData.emailVerified || false,
      emailVerificationToken: userData.emailVerificationToken || null,
      passwordResetToken: userData.passwordResetToken || null,
      passwordResetExpires: userData.passwordResetExpires || null,
      createdAt: userData.createdAt || new Date(),
      updatedAt: new Date(),
    };

    this.users.set(user.id, user);
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || "",
      password: userData.password || "",
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      phoneNumber: userData.phoneNumber || null,
      dateOfBirth: userData.dateOfBirth || null,
      profileImageUrl: userData.profileImageUrl || null,
      location: userData.location || null,
      bio: userData.bio || null,
      skills: userData.skills || [],
      rating: userData.rating || "0.00",
      totalRatings: userData.totalRatings || 0,
      tasksCompleted: userData.tasksCompleted || 0,
      responseTime: userData.responseTime || 30,
      isVerified: userData.isVerified || false,
      backgroundCheck: userData.backgroundCheck || false,
      languages: userData.languages || ["English"],
      isServiceProvider: userData.isServiceProvider || false,
      nationalIdNumber: userData.nationalIdNumber || null,
      nationalIdImageUrl: userData.nationalIdImageUrl || null,
      certifications: userData.certifications || [],
      certificationImageUrls: userData.certificationImageUrls || [],
      emailVerified: userData.emailVerified || false,
      emailVerificationToken: userData.emailVerificationToken || null,
      passwordResetToken: userData.passwordResetToken || null,
      passwordResetExpires: userData.passwordResetExpires || null,
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    this.users.set(user.id, user);
    return user;
  }

  async verifyEmail(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.emailVerified = true;
      user.emailVerificationToken = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async setPasswordReset(userId: string, token: string, expires: Date): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.passwordResetToken = token;
      user.passwordResetExpires = expires;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async resetPassword(userId: string, hashedPassword: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.password = hashedPassword;
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const category: Category = {
      id: randomUUID(),
      ...categoryData,
      description: categoryData.description || null,
      createdAt: new Date(),
    };
    this.categories.set(category.id, category);
    return category;
  }

  // Task operations  
  async getTasks(filters?: { 
    categoryId?: string; 
    location?: string; 
    isUrgent?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<(Task & { user: User; category: Category; helper?: User })[]> {
    let taskList = Array.from(this.tasks.values());

    if (filters?.categoryId) {
      taskList = taskList.filter(task => task.categoryId === filters.categoryId);
    }
    if (filters?.location) {
      taskList = taskList.filter(task => task.location === filters.location);
    }
    if (filters?.isUrgent) {
      taskList = taskList.filter(task => task.isUrgent);
    }
    
    // Search filtering
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      taskList = taskList.filter(task => 
        task.title.toLowerCase().includes(searchTerm) ||
        task.description.toLowerCase().includes(searchTerm)
      );
    }

    let results = taskList
      .filter(task => task.status === 'open')
      .map(task => ({
        ...task,
        user: this.users.get(task.posterId)!, // Changed from 'poster' to 'user'
        category: this.categories.get(task.categoryId)!,
        helper: task.helperId ? this.users.get(task.helperId) : undefined,
      }))
      .sort((a, b) => {
        // Apply custom sorting if specified
        if (filters?.sortBy === 'budget') {
          const aVal = parseFloat(a.budget || '0');
          const bVal = parseFloat(b.budget || '0');
          const result = filters?.sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
          if (result !== 0) return result;
        }
        
        // Default sorting: urgent first, then by creation date
        if (a.isUrgent && !b.isUrgent) return -1;
        if (!a.isUrgent && b.isUrgent) return 1;
        return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
      });
      
    // Apply pagination
    if (filters?.offset !== undefined || filters?.limit !== undefined) {
      const offset = filters?.offset || 0;
      const limit = filters?.limit;
      results = results.slice(offset, limit ? offset + limit : undefined);
    }
    
    return results;
  }

  async getTask(id: string): Promise<(Task & { user: User; category: Category; helper?: User }) | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;

    return {
      ...task,
      user: this.users.get(task.posterId)!, // Changed from 'poster' to 'user'
      category: this.categories.get(task.categoryId)!,
      helper: task.helperId ? this.users.get(task.helperId) : undefined,
    };
  }

  async getTasksByUser(userId: string, status?: string): Promise<(Task & { user: User; category: Category; helper?: User })[]> {
    let userTasks = Array.from(this.tasks.values()).filter(
      task => task.posterId === userId
    );
    
    // Filter by status if provided
    if (status) {
      userTasks = userTasks.filter(task => task.status === status);
    }

    return userTasks.map(task => ({
      ...task,
      user: this.users.get(task.posterId)!, // Changed from 'poster' to 'user'
      category: this.categories.get(task.categoryId)!,
      helper: task.helperId ? this.users.get(task.helperId) : undefined,
    }));
  }

  async createTask(taskData: InsertTask): Promise<Task> {
    const task: Task = {
      id: randomUUID(),
      ...taskData,
      helperId: taskData.helperId || null,
      budget: taskData.budget || null,
      isBarter: taskData.isBarter || false,
      barterDescription: taskData.barterDescription || null,
      status: taskData.status || "open",
      isUrgent: taskData.isUrgent || false,
      scheduledDate: taskData.scheduledDate ? new Date(taskData.scheduledDate) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const task = this.tasks.get(id);
    if (!task) throw new Error("Task not found");

    const updatedTask = {
      ...task,
      ...updates,
      updatedAt: new Date(),
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  // Task offer operations
  async createTaskOffer(offerData: InsertTaskOffer): Promise<TaskOffer> {
    const offer: TaskOffer = {
      id: randomUUID(),
      ...offerData,
      status: offerData.status || "pending",
      message: offerData.message || null,
      proposedPrice: offerData.proposedPrice || null,
      createdAt: new Date(),
    };
    this.taskOffers.set(offer.id, offer);
    return offer;
  }

  async getTaskOffers(taskId: string): Promise<(TaskOffer & { helper: User })[]> {
    const offers = Array.from(this.taskOffers.values()).filter(
      offer => offer.taskId === taskId
    );

    return offers.map(offer => ({
      ...offer,
      helper: this.users.get(offer.helperId)!,
    }));
  }

  async updateTaskOffer(id: string, status: string): Promise<TaskOffer> {
    const offer = this.taskOffers.get(id);
    if (!offer) throw new Error("Task offer not found");

    const updatedOffer = { ...offer, status };
    this.taskOffers.set(id, updatedOffer);
    return updatedOffer;
  }

  // Message operations
  async getMessages(taskId: string): Promise<(Message & { sender: User; receiver: User })[]> {
    const taskMessages = Array.from(this.messages.values())
      .filter(message => message.taskId === taskId)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());

    return taskMessages.map(message => ({
      ...message,
      sender: this.users.get(message.senderId)!,
      receiver: this.users.get(message.receiverId)!,
    }));
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const message: Message = {
      id: randomUUID(),
      ...messageData,
      metadata: messageData.metadata || null,
      messageType: messageData.messageType || "text",
      isRead: messageData.isRead || false,
      createdAt: new Date(),
    };
    this.messages.set(message.id, message);
    return message;
  }

  async markMessageAsRead(id: string): Promise<void> {
    const message = this.messages.get(id);
    if (message) {
      this.messages.set(id, { ...message, isRead: true });
    }
  }

  // Payment operations
  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const payment: Payment = {
      id: randomUUID(),
      ...paymentData,
      status: paymentData.status || "pending",
      tip: paymentData.tip || null,
      paymentMethod: paymentData.paymentMethod || null,
      stripePaymentIntentId: paymentData.stripePaymentIntentId || null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.payments.set(payment.id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment> {
    const payment = this.payments.get(id);
    if (!payment) throw new Error("Payment not found");

    const updatedPayment = {
      ...payment,
      ...updates,
      completedAt: updates.status === 'completed' ? new Date() : payment.completedAt,
    };
    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  // Review operations
  async createReview(reviewData: InsertReview): Promise<Review> {
    const review: Review = {
      id: randomUUID(),
      ...reviewData,
      comment: reviewData.comment || null,
      punctuality: reviewData.punctuality || null,
      communication: reviewData.communication || null,
      quality: reviewData.quality || null,
      friendliness: reviewData.friendliness || null,
      createdAt: new Date(),
    };
    this.reviews.set(review.id, review);

    // Update user rating
    const user = this.users.get(reviewData.revieweeId);
    if (user) {
      const userReviews = Array.from(this.reviews.values()).filter(r => r.revieweeId === reviewData.revieweeId);
      const totalRating = userReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = (totalRating / userReviews.length).toFixed(2);
      
      this.users.set(user.id, {
        ...user,
        rating: avgRating,
        totalRatings: userReviews.length,
      });
    }

    return review;
  }

  async getReviews(userId: string): Promise<(Review & { reviewer: User; task: Task })[]> {
    const userReviews = Array.from(this.reviews.values()).filter(
      review => review.revieweeId === userId
    );

    return userReviews.map(review => ({
      ...review,
      reviewer: this.users.get(review.reviewerId)!,
      task: this.tasks.get(review.taskId)!,
    }));
  }

  // Helper suggestions
  async getNearbyHelpers(location: string, categoryId?: string): Promise<User[]> {
    const helpers = Array.from(this.users.values()).filter(user => {
      const hasSkills = categoryId ? 
        user.skills?.some(skill => skill.toLowerCase().includes(this.categories.get(categoryId)?.name.toLowerCase() || '')) :
        user.skills && user.skills.length > 0;
      
      return hasSkills && user.location && (user.totalRatings || 0) > 0;
    });

    return helpers.sort((a, b) => parseFloat(b.rating || '0') - parseFloat(a.rating || '0')).slice(0, 10);
  }
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.passwordResetToken, token));
    return user || undefined;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        id: userData.id || undefined, // Let database generate UUID
        email: userData.email!,
        password: userData.password!,
        firstName: userData.firstName!,
        lastName: userData.lastName!,
        phoneNumber: userData.phoneNumber || null,
        dateOfBirth: userData.dateOfBirth || null,
        profileImageUrl: userData.profileImageUrl || null,
        location: userData.location || null,
        bio: userData.bio || null,
        skills: userData.skills || null,
        rating: userData.rating || "0.00",
        totalRatings: userData.totalRatings || 0,
        tasksCompleted: userData.tasksCompleted || 0,
        responseTime: userData.responseTime || 30,
        isVerified: userData.isVerified || false,
        backgroundCheck: userData.backgroundCheck || false,
        languages: userData.languages || ["English"],
        isServiceProvider: userData.isServiceProvider || false,
        nationalIdNumber: userData.nationalIdNumber || null,
        nationalIdImageUrl: userData.nationalIdImageUrl || null,
        certifications: userData.certifications || null,
        certificationImageUrls: userData.certificationImageUrls || null,
        emailVerified: userData.emailVerified || false,
        emailVerificationToken: userData.emailVerificationToken || null,
        passwordResetToken: userData.passwordResetToken || null,
        passwordResetExpires: userData.passwordResetExpires || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async verifyEmail(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        emailVerified: true, 
        emailVerificationToken: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async setPasswordReset(userId: string, token: string, expires: Date): Promise<void> {
    await db
      .update(users)
      .set({ 
        passwordResetToken: token,
        passwordResetExpires: expires,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async resetPassword(userId: string, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(categoryData)
      .returning();
    return category;
  }

  // Task operations (simplified for now - can be expanded)
  async getTasks(filters?: any): Promise<(Task & { user: User; category: Category; helper?: User })[]> {
    // Simplified implementation - return empty array for now
    return [];
  }

  async getTask(id: string): Promise<(Task & { user: User; category: Category; helper?: User }) | undefined> {
    return undefined;
  }

  async getTasksByUser(userId: string, status?: string): Promise<(Task & { user: User; category: Category; helper?: User })[]> {
    return [];
  }

  async createTask(taskData: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values({
        ...taskData,
        helperId: taskData.helperId || null,
        budget: taskData.budget || null,
        isBarter: taskData.isBarter || false,
        status: taskData.status || "open",
        isUrgent: taskData.isUrgent || false,
        scheduledDate: taskData.scheduledDate ? new Date(taskData.scheduledDate) : null,
      })
      .returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  // Placeholder implementations for other methods
  async createTaskOffer(offer: InsertTaskOffer): Promise<TaskOffer> {
    const [taskOffer] = await db.insert(taskOffers).values(offer).returning();
    return taskOffer;
  }

  async getTaskOffers(taskId: string): Promise<(TaskOffer & { helper: User })[]> {
    return [];
  }

  async updateTaskOffer(id: string, status: string): Promise<TaskOffer> {
    const [taskOffer] = await db
      .update(taskOffers)
      .set({ status })
      .where(eq(taskOffers.id, id))
      .returning();
    return taskOffer;
  }

  async getMessages(taskId: string): Promise<(Message & { sender: User; receiver: User })[]> {
    return [];
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(messageData).returning();
    return message;
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id));
  }

  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(paymentData).returning();
    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment> {
    const [payment] = await db
      .update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return payment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment || undefined;
  }

  async createReview(reviewData: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(reviewData).returning();
    return review;
  }

  async getReviews(userId: string): Promise<(Review & { reviewer: User; task: Task })[]> {
    return [];
  }

  async getNearbyHelpers(location: string, categoryId?: string): Promise<User[]> {
    return [];
  }
}

// Use DatabaseStorage instead of MemStorage
export const storage = new DatabaseStorage();
