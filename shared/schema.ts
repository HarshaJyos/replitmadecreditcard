import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// User profile table for storing financial and preference information
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  annualIncome: integer("annual_income"),
  creditScore: varchar("credit_score", { length: 20 }), // 'excellent', 'good', 'fair', 'poor'
  monthlySpending: integer("monthly_spending"),
  primarySpendingCategory: varchar("primary_spending_category", { length: 50 }),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Credit cards table
export const creditCards = pgTable("credit_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  issuer: varchar("issuer", { length: 100 }).notNull(),
  annualFee: integer("annual_fee").notNull().default(0),
  rewardRate: text("reward_rate").notNull(),
  signupBonus: text("signup_bonus"),
  category: varchar("category", { length: 50 }).notNull(), // 'travel', 'cash-back', 'dining', etc.
  creditScoreRequired: varchar("credit_score_required", { length: 20 }).notNull(),
  benefits: text("benefits"), // JSON string of benefits array
  features: text("features"), // JSON string of features
  purchaseAPR: varchar("purchase_apr", { length: 100 }),
  balanceTransferFee: varchar("balance_transfer_fee", { length: 100 }),
  cashAdvanceFee: varchar("cash_advance_fee", { length: 100 }),
  latePaymentFee: varchar("late_payment_fee", { length: 100 }),
  foreignTransactionFee: decimal("foreign_transaction_fee", { precision: 5, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Credit card recommendations table
export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  creditCardId: varchar("credit_card_id").notNull().references(() => creditCards.id, { onDelete: "cascade" }),
  matchScore: integer("match_score").notNull(), // Percentage match (0-100)
  reasonCode: text("reason_code"), // JSON string explaining why this card was recommended
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Credit card applications table
export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  creditCardId: varchar("credit_card_id").notNull().references(() => creditCards.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // 'pending', 'approved', 'denied', 'cancelled'
  appliedAt: timestamp("applied_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Zod schemas for validation
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCreditCardSchema = createInsertSchema(creditCards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRecommendationSchema = createInsertSchema(recommendations).omit({
  id: true,
  createdAt: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  appliedAt: true,
  updatedAt: true,
});

// Export types
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;

export type CreditCard = typeof creditCards.$inferSelect;
export type InsertCreditCard = z.infer<typeof insertCreditCardSchema>;

export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
