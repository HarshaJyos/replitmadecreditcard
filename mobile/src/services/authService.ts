import { apiService, User, AuthResponse } from './api';

// Simple in-memory storage for demo purposes
// In production, use @react-native-async-storage/async-storage
class SimpleStorage {
  private storage: { [key: string]: string } = {};

  async getItem(key: string): Promise<string | null> {
    return this.storage[key] || null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.storage[key] = value;
  }

  async removeItem(key: string): Promise<void> {
    delete this.storage[key];
  }
}

const simpleStorage = new SimpleStorage();
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private isAuthenticated: boolean = false;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async initialize(): Promise<void> {
    try {
      const token = await simpleStorage.getItem(TOKEN_KEY);
      const userData = await simpleStorage.getItem(USER_KEY);

      if (token && userData) {
        apiService.setToken(token);
        this.currentUser = JSON.parse(userData);
        
        // Verify token is still valid
        const verificationResult = await apiService.verifyToken();
        if (verificationResult.data) {
          this.isAuthenticated = true;
        } else {
          // Token is invalid, clear stored data
          await this.logout();
        }
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      await this.logout();
    }
  }

  async login(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiService.login(username, password);
      
      if (response.error) {
        return { success: false, error: response.error };
      }

      if (response.data) {
        const { user, token } = response.data;
        
        // Store token and user data
        await simpleStorage.setItem(TOKEN_KEY, token);
        await simpleStorage.setItem(USER_KEY, JSON.stringify(user));
        
        this.currentUser = user;
        this.isAuthenticated = true;
        
        return { success: true };
      }

      return { success: false, error: 'Invalid response from server' };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: 'Login failed' };
    }
  }

  async register(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiService.register(username, password);
      
      if (response.error) {
        return { success: false, error: response.error };
      }

      if (response.data) {
        const { user, token } = response.data;
        
        // Store token and user data
        await simpleStorage.setItem(TOKEN_KEY, token);
        await simpleStorage.setItem(USER_KEY, JSON.stringify(user));
        
        this.currentUser = user;
        this.isAuthenticated = true;
        
        return { success: true };
      }

      return { success: false, error: 'Invalid response from server' };
    } catch (error) {
      console.error('Registration failed:', error);
      return { success: false, error: 'Registration failed' };
    }
  }

  async logout(): Promise<void> {
    try {
      await simpleStorage.removeItem(TOKEN_KEY);
      await simpleStorage.removeItem(USER_KEY);
      
      apiService.clearToken();
      this.currentUser = null;
      this.isAuthenticated = false;
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isUserAuthenticated(): boolean {
    return this.isAuthenticated;
  }

  async getToken(): Promise<string | null> {
    try {
      return await simpleStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  }
}

export const authService = AuthService.getInstance();