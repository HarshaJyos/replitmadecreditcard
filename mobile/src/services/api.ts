import { Platform } from 'react-native';

// Platform-aware API URL configuration
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Development URLs
    if (Platform.OS === 'web') {
      return 'http://localhost:5000/api';
    } else if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api'; // Android emulator
    } else if (Platform.OS === 'ios') {
      return 'http://localhost:5000/api'; // iOS simulator
    }
    return 'http://10.0.2.2:5000/api'; // Fallback for development
  }
  return process.env.EXPO_PUBLIC_API_URL || 'https://your-production-url.com/api';
};

const API_BASE_URL = getApiBaseUrl();

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

export interface User {
  id: string;
  username: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  annualIncome?: number;
  creditScore?: string;
  monthlySpending?: number;
  primarySpendingCategory?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  issuer: string;
  annualFee: number;
  rewardRate: string;
  signupBonus?: string;
  category: string;
  creditScoreRequired: string;
  benefits: string[];
  features: string[];
  purchaseAPR?: string;
  balanceTransferFee?: string;
  cashAdvanceFee?: string;
  latePaymentFee?: string;
  matchScore?: number;
}

export interface Recommendation {
  id: string;
  userId: string;
  creditCardId: string;
  matchScore: number;
  reasonCode?: string;
  createdAt: string;
  creditCard: CreditCard;
}

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (this.token) {
        headers.Authorization = `Bearer ${this.token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.message || 'An error occurred',
          data: null,
        };
      }

      return {
        data,
        message: data.message,
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        error: 'Network error occurred',
        data: null,
      };
    }
  }

  // Authentication APIs
  async register(username: string, password: string): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async login(username: string, password: string): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (response.data?.token) {
      this.setToken(response.data.token);
    }

    return response;
  }

  async verifyToken(): Promise<ApiResponse<{ user: User }>> {
    return this.request<{ user: User }>('/auth/verify', {
      method: 'POST',
    });
  }

  // User Profile APIs
  async getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>(`/profile/${userId}`);
  }

  async createUserProfile(profile: {
    userId: string;
    annualIncome?: number;
    creditScore?: string;
    monthlySpending?: number;
    primarySpendingCategory?: string;
  }): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>('/profile', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  }

  async updateUserProfile(userId: string, profile: {
    annualIncome?: number;
    creditScore?: string;
    monthlySpending?: number;
    primarySpendingCategory?: string;
  }): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>(`/profile/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  }

  // Credit Card APIs
  async getCreditCards(category?: string): Promise<ApiResponse<CreditCard[]>> {
    const queryParam = category ? `?category=${encodeURIComponent(category)}` : '';
    return this.request<CreditCard[]>(`/credit-cards${queryParam}`);
  }

  async getCreditCard(cardId: string): Promise<ApiResponse<CreditCard>> {
    return this.request<CreditCard>(`/credit-cards/${cardId}`);
  }

  // Recommendation APIs
  async generateRecommendations(userId: string): Promise<ApiResponse<Recommendation[]>> {
    return this.request<Recommendation[]>(`/recommendations/${userId}`, {
      method: 'POST',
    });
  }

  async getRecommendations(userId: string): Promise<ApiResponse<Recommendation[]>> {
    return this.request<Recommendation[]>(`/recommendations/${userId}`);
  }

  // Demo API for testing
  async getDemoCards(): Promise<ApiResponse<CreditCard[]>> {
    return this.request<CreditCard[]>('/demo/cards');
  }

  // Application APIs
  async createApplication(userId: string, creditCardId: string): Promise<ApiResponse<any>> {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify({ userId, creditCardId }),
    });
  }

  async getUserApplications(userId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/applications/${userId}`);
  }
}

export const apiService = new ApiService();