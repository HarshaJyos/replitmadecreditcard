import { 
  type User, 
  type InsertUser,
  type UserProfile,
  type InsertUserProfile,
  type CreditCard,
  type InsertCreditCard,
  type Recommendation,
  type InsertRecommendation,
  type Application,
  type InsertApplication,
  users,
  userProfiles,
  creditCards,
  recommendations,
  applications
} from "@shared/schema";
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from "crypto";

// Database connection
const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
const db = drizzle(client);

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;
  
  // Credit card operations
  getAllCreditCards(): Promise<CreditCard[]>;
  getCreditCard(id: string): Promise<CreditCard | undefined>;
  getCreditCardsByCategory(category: string): Promise<CreditCard[]>;
  createCreditCard(card: InsertCreditCard): Promise<CreditCard>;
  
  // Recommendation operations
  getRecommendationsForUser(userId: string): Promise<(Recommendation & { creditCard: CreditCard })[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  
  // Application operations
  getUserApplications(userId: string): Promise<(Application & { creditCard: CreditCard })[]>;
  createApplication(application: InsertApplication): Promise<Application>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
    return result[0];
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const result = await db.insert(userProfiles).values(profile).returning();
    return result[0];
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const result = await db.update(userProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return result[0];
  }

  // Credit card operations
  async getAllCreditCards(): Promise<CreditCard[]> {
    return await db.select().from(creditCards).where(eq(creditCards.isActive, true));
  }

  async getCreditCard(id: string): Promise<CreditCard | undefined> {
    const result = await db.select().from(creditCards).where(eq(creditCards.id, id)).limit(1);
    return result[0];
  }

  async getCreditCardsByCategory(category: string): Promise<CreditCard[]> {
    return await db.select().from(creditCards)
      .where(and(eq(creditCards.category, category), eq(creditCards.isActive, true)));
  }

  async createCreditCard(card: InsertCreditCard): Promise<CreditCard> {
    const result = await db.insert(creditCards).values(card).returning();
    return result[0];
  }

  // Recommendation operations
  async getRecommendationsForUser(userId: string): Promise<(Recommendation & { creditCard: CreditCard })[]> {
    const result = await db.select({
      id: recommendations.id,
      userId: recommendations.userId,
      creditCardId: recommendations.creditCardId,
      matchScore: recommendations.matchScore,
      reasonCode: recommendations.reasonCode,
      createdAt: recommendations.createdAt,
      creditCard: {
        id: creditCards.id,
        name: creditCards.name,
        issuer: creditCards.issuer,
        annualFee: creditCards.annualFee,
        rewardRate: creditCards.rewardRate,
        signupBonus: creditCards.signupBonus,
        category: creditCards.category,
        creditScoreRequired: creditCards.creditScoreRequired,
        benefits: creditCards.benefits,
        features: creditCards.features,
        purchaseAPR: creditCards.purchaseAPR,
        balanceTransferFee: creditCards.balanceTransferFee,
        cashAdvanceFee: creditCards.cashAdvanceFee,
        latePaymentFee: creditCards.latePaymentFee,
        foreignTransactionFee: creditCards.foreignTransactionFee,
        isActive: creditCards.isActive,
        createdAt: creditCards.createdAt,
        updatedAt: creditCards.updatedAt,
      }
    })
    .from(recommendations)
    .leftJoin(creditCards, eq(recommendations.creditCardId, creditCards.id))
    .where(eq(recommendations.userId, userId));
    
    return result.map(row => ({
      ...row,
      creditCard: row.creditCard as CreditCard
    })) as (Recommendation & { creditCard: CreditCard })[];
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const result = await db.insert(recommendations).values(recommendation).returning();
    return result[0];
  }

  // Application operations
  async getUserApplications(userId: string): Promise<(Application & { creditCard: CreditCard })[]> {
    const result = await db.select({
      id: applications.id,
      userId: applications.userId,
      creditCardId: applications.creditCardId,
      status: applications.status,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      creditCard: {
        id: creditCards.id,
        name: creditCards.name,
        issuer: creditCards.issuer,
        annualFee: creditCards.annualFee,
        rewardRate: creditCards.rewardRate,
        signupBonus: creditCards.signupBonus,
        category: creditCards.category,
        creditScoreRequired: creditCards.creditScoreRequired,
        benefits: creditCards.benefits,
        features: creditCards.features,
        purchaseAPR: creditCards.purchaseAPR,
        balanceTransferFee: creditCards.balanceTransferFee,
        cashAdvanceFee: creditCards.cashAdvanceFee,
        latePaymentFee: creditCards.latePaymentFee,
        foreignTransactionFee: creditCards.foreignTransactionFee,
        isActive: creditCards.isActive,
        createdAt: creditCards.createdAt,
        updatedAt: creditCards.updatedAt,
      }
    })
    .from(applications)
    .leftJoin(creditCards, eq(applications.creditCardId, creditCards.id))
    .where(eq(applications.userId, userId));
    
    return result.map(row => ({
      ...row,
      creditCard: row.creditCard as CreditCard
    })) as (Application & { creditCard: CreditCard })[];
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const result = await db.insert(applications).values(application).returning();
    return result[0];
  }
}

// Legacy in-memory storage class for backwards compatibility
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private profiles: Map<string, UserProfile>;
  private cards: Map<string, CreditCard>;
  private userRecommendations: Map<string, Recommendation[]>;
  private userApplications: Map<string, Application[]>;

  constructor() {
    this.users = new Map();
    this.profiles = new Map();
    this.cards = new Map();
    this.userRecommendations = new Map();
    this.userApplications = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    return this.profiles.get(userId);
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const id = randomUUID();
    const userProfile: UserProfile = {
      id,
      userId: profile.userId,
      annualIncome: profile.annualIncome ?? null,
      creditScore: profile.creditScore ?? null,
      monthlySpending: profile.monthlySpending ?? null,
      primarySpendingCategory: profile.primarySpendingCategory ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.profiles.set(profile.userId, userProfile);
    return userProfile;
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const existing = this.profiles.get(userId);
    if (!existing) {
      throw new Error('Profile not found');
    }
    const updated: UserProfile = {
      ...existing,
      ...profile,
      updatedAt: new Date(),
    };
    this.profiles.set(userId, updated);
    return updated;
  }

  async getAllCreditCards(): Promise<CreditCard[]> {
    return Array.from(this.cards.values()).filter(card => card.isActive);
  }

  async getCreditCard(id: string): Promise<CreditCard | undefined> {
    return this.cards.get(id);
  }

  async getCreditCardsByCategory(category: string): Promise<CreditCard[]> {
    return Array.from(this.cards.values()).filter(
      card => card.category === category && card.isActive
    );
  }

  async createCreditCard(card: InsertCreditCard): Promise<CreditCard> {
    const id = randomUUID();
    const creditCard: CreditCard = {
      id,
      name: card.name,
      issuer: card.issuer,
      annualFee: card.annualFee ?? 0,
      rewardRate: card.rewardRate,
      signupBonus: card.signupBonus ?? null,
      category: card.category,
      creditScoreRequired: card.creditScoreRequired,
      benefits: card.benefits ?? null,
      features: card.features ?? null,
      purchaseAPR: card.purchaseAPR ?? null,
      balanceTransferFee: card.balanceTransferFee ?? null,
      cashAdvanceFee: card.cashAdvanceFee ?? null,
      latePaymentFee: card.latePaymentFee ?? null,
      foreignTransactionFee: card.foreignTransactionFee ?? null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.cards.set(id, creditCard);
    return creditCard;
  }

  async getRecommendationsForUser(userId: string): Promise<(Recommendation & { creditCard: CreditCard })[]> {
    const userRecs = this.userRecommendations.get(userId) || [];
    return userRecs.map(rec => ({
      ...rec,
      creditCard: this.cards.get(rec.creditCardId)!
    }));
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const rec: Recommendation = {
      id,
      userId: recommendation.userId,
      creditCardId: recommendation.creditCardId,
      matchScore: recommendation.matchScore,
      reasonCode: recommendation.reasonCode ?? null,
      createdAt: new Date(),
    };
    
    const userRecs = this.userRecommendations.get(recommendation.userId) || [];
    userRecs.push(rec);
    this.userRecommendations.set(recommendation.userId, userRecs);
    
    return rec;
  }

  async getUserApplications(userId: string): Promise<(Application & { creditCard: CreditCard })[]> {
    const userApps = this.userApplications.get(userId) || [];
    return userApps.map(app => ({
      ...app,
      creditCard: this.cards.get(app.creditCardId)!
    }));
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const app: Application = {
      id,
      userId: application.userId,
      creditCardId: application.creditCardId,
      status: application.status ?? 'pending',
      appliedAt: new Date(),
      updatedAt: new Date(),
    };
    
    const userApps = this.userApplications.get(application.userId) || [];
    userApps.push(app);
    this.userApplications.set(application.userId, userApps);
    
    return app;
  }
}

// Use database storage instead of in-memory storage
export const storage = new DatabaseStorage();