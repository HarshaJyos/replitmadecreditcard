import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProfileSchema, insertRecommendationSchema, insertApplicationSchema } from "@shared/schema";
import { z } from "zod";

// Credit Card Recommendation Algorithm
function calculateCreditCardRecommendations(userProfile: any, creditCards: any[]) {
  return creditCards.map(card => {
    let matchScore = 0;
    
    // Base score
    matchScore += 60;
    
    // Credit score matching
    const creditScoreMap: { [key: string]: number } = {
      'excellent': 4,
      'good': 3,
      'fair': 2,
      'poor': 1
    };
    
    const userCreditLevel = creditScoreMap[userProfile.creditScore || 'good'] || 3;
    const cardCreditLevel = creditScoreMap[card.creditScoreRequired] || 3;
    
    if (userCreditLevel >= cardCreditLevel) {
      matchScore += 20;
    } else {
      matchScore -= 10;
    }
    
    // Category matching
    if (userProfile.primarySpendingCategory === card.category) {
      matchScore += 15;
    }
    
    // Annual fee preference (assume users prefer lower fees)
    if (card.annualFee === 0) {
      matchScore += 10;
    } else if (card.annualFee < 100) {
      matchScore += 5;
    }
    
    // Income-based recommendations
    if (userProfile.annualIncome) {
      if (userProfile.annualIncome >= 75000 && card.category === 'travel') {
        matchScore += 5;
      }
      if (userProfile.annualIncome < 50000 && card.annualFee === 0) {
        matchScore += 10;
      }
    }
    
    // Spending-based recommendations
    if (userProfile.monthlySpending) {
      if (userProfile.monthlySpending >= 2000 && card.rewardRate.includes('2x')) {
        matchScore += 10;
      }
      if (userProfile.monthlySpending >= 3000 && card.rewardRate.includes('3x')) {
        matchScore += 15;
      }
    }
    
    // Ensure score is within valid range
    matchScore = Math.max(50, Math.min(100, matchScore));
    
    return {
      ...card,
      matchScore: Math.round(matchScore),
      reasonCode: JSON.stringify({
        creditScoreMatch: userCreditLevel >= cardCreditLevel,
        categoryMatch: userProfile.primarySpendingCategory === card.category,
        incomeCompatible: true,
        feePreference: card.annualFee === 0 ? 'no-fee' : 'low-fee'
      })
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // User Profile Routes
  app.get("/api/profile/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/profile", async (req, res) => {
    try {
      const profileData = insertUserProfileSchema.parse(req.body);
      const profile = await storage.createUserProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/profile/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const profileData = insertUserProfileSchema.partial().parse(req.body);
      const profile = await storage.updateUserProfile(userId, profileData);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Credit Card Routes
  app.get("/api/credit-cards", async (req, res) => {
    try {
      const { category } = req.query;
      let cards;
      
      if (category && typeof category === 'string') {
        cards = await storage.getCreditCardsByCategory(category);
      } else {
        cards = await storage.getAllCreditCards();
      }
      
      // Parse JSON fields for better client consumption
      const parsedCards = cards.map(card => ({
        ...card,
        benefits: card.benefits ? JSON.parse(card.benefits) : [],
        features: card.features ? JSON.parse(card.features) : []
      }));
      
      res.json(parsedCards);
    } catch (error) {
      console.error("Error fetching credit cards:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/credit-cards/:cardId", async (req, res) => {
    try {
      const { cardId } = req.params;
      const card = await storage.getCreditCard(cardId);
      
      if (!card) {
        return res.status(404).json({ message: "Credit card not found" });
      }
      
      // Parse JSON fields
      const parsedCard = {
        ...card,
        benefits: card.benefits ? JSON.parse(card.benefits) : [],
        features: card.features ? JSON.parse(card.features) : []
      };
      
      res.json(parsedCard);
    } catch (error) {
      console.error("Error fetching credit card:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Recommendation Routes
  app.post("/api/recommendations/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get user profile
      const userProfile = await storage.getUserProfile(userId);
      if (!userProfile) {
        return res.status(404).json({ message: "User profile not found" });
      }
      
      // Get all active credit cards
      const creditCards = await storage.getAllCreditCards();
      
      // Calculate recommendations
      const recommendations = calculateCreditCardRecommendations(userProfile, creditCards);
      
      // Store top 5 recommendations in database
      const topRecommendations = recommendations.slice(0, 5);
      const savedRecommendations = [];
      
      for (const rec of topRecommendations) {
        const recommendation = await storage.createRecommendation({
          userId,
          creditCardId: rec.id,
          matchScore: rec.matchScore,
          reasonCode: rec.reasonCode
        });
        
        savedRecommendations.push({
          ...recommendation,
          creditCard: {
            ...rec,
            benefits: rec.benefits ? JSON.parse(rec.benefits) : [],
            features: rec.features ? JSON.parse(rec.features) : []
          }
        });
      }
      
      res.json(savedRecommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/recommendations/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const recommendations = await storage.getRecommendationsForUser(userId);
      
      // Parse JSON fields in credit cards
      const parsedRecommendations = recommendations.map(rec => ({
        ...rec,
        creditCard: {
          ...rec.creditCard,
          benefits: rec.creditCard.benefits ? JSON.parse(rec.creditCard.benefits) : [],
          features: rec.creditCard.features ? JSON.parse(rec.creditCard.features) : []
        }
      }));
      
      res.json(parsedRecommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Application Routes
  app.post("/api/applications", async (req, res) => {
    try {
      const applicationData = insertApplicationSchema.parse(req.body);
      const application = await storage.createApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating application:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/applications/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const applications = await storage.getUserApplications(userId);
      
      // Parse JSON fields in credit cards
      const parsedApplications = applications.map(app => ({
        ...app,
        creditCard: {
          ...app.creditCard,
          benefits: app.creditCard.benefits ? JSON.parse(app.creditCard.benefits) : [],
          features: app.creditCard.features ? JSON.parse(app.creditCard.features) : []
        }
      }));
      
      res.json(parsedApplications);
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Demo/Test Routes
  app.get("/api/demo/cards", async (req, res) => {
    try {
      // Mock data for testing without user profile
      const mockProfile = {
        annualIncome: 75000,
        creditScore: 'good',
        monthlySpending: 2500,
        primarySpendingCategory: 'travel'
      };
      
      const creditCards = await storage.getAllCreditCards();
      const recommendations = calculateCreditCardRecommendations(mockProfile, creditCards);
      
      // Parse JSON fields
      const parsedRecommendations = recommendations.map(card => ({
        ...card,
        benefits: card.benefits ? JSON.parse(card.benefits) : [],
        features: card.features ? JSON.parse(card.features) : []
      }));
      
      res.json(parsedRecommendations);
    } catch (error) {
      console.error("Error fetching demo recommendations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}