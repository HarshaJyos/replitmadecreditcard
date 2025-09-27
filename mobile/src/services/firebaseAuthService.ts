// Simplified Firebase Auth Service for React Native/Expo
import { firebaseConfig } from '../config/firebase';

export interface FirebaseUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// Simplified storage using a simple object store
class SimpleStorage {
  private data: { [key: string]: any } = {};

  setItem(key: string, value: string): void {
    this.data[key] = value;
  }

  getItem(key: string): string | null {
    return this.data[key] || null;
  }

  removeItem(key: string): void {
    delete this.data[key];
  }

  clear(): void {
    this.data = {};
  }
}

class FirebaseAuthService {
  private currentUser: FirebaseUser | null = null;
  private authStateListeners: Array<(user: FirebaseUser | null) => void> = [];
  private storage = new SimpleStorage();

  constructor() {
    console.log('Firebase Auth Service initialized with config:', firebaseConfig.projectId);
  }

  async initialize(): Promise<void> {
    try {
      // Try to restore auth state
      await this.restoreAuthState();
    } catch (error) {
      console.log('Auth state restore failed:', error);
    }
  }

  private async storeAuthState(): Promise<void> {
    try {
      if (this.currentUser) {
        this.storage.setItem('firebaseUser', JSON.stringify(this.currentUser));
      } else {
        this.storage.removeItem('firebaseUser');
      }
    } catch (error) {
      console.error('Failed to store auth state:', error);
    }
  }

  private async restoreAuthState(): Promise<void> {
    try {
      const storedUser = this.storage.getItem('firebaseUser');
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
      }
    } catch (error) {
      console.error('Failed to restore auth state:', error);
    }
  }

  // Email and Password Authentication using Firebase REST API
  async signUpWithEmail(email: string, password: string): Promise<{ success: boolean; error?: string; user?: FirebaseUser }> {
    try {
      const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Sign up failed');
      }

      const user: FirebaseUser = {
        uid: data.localId,
        email: data.email,
        displayName: null,
        photoURL: null,
      };

      this.currentUser = user;
      await this.storeAuthState();
      this.authStateListeners.forEach(listener => listener(user));

      return { success: true, user };
    } catch (error: any) {
      console.error('Sign up error:', error);
      return { 
        success: false, 
        error: this.getErrorMessage(error.message) 
      };
    }
  }

  async signInWithEmail(email: string, password: string): Promise<{ success: boolean; error?: string; user?: FirebaseUser }> {
    try {
      const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Sign in failed');
      }

      const user: FirebaseUser = {
        uid: data.localId,
        email: data.email,
        displayName: data.displayName || null,
        photoURL: data.photoUrl || null,
      };

      this.currentUser = user;
      await this.storeAuthState();
      this.authStateListeners.forEach(listener => listener(user));

      return { success: true, user };
    } catch (error: any) {
      console.error('Sign in error:', error);
      return { 
        success: false, 
        error: this.getErrorMessage(error.message) 
      };
    }
  }

  // Google Sign-In (placeholder for future implementation)
  async signInWithGoogle(): Promise<{ success: boolean; error?: string; user?: FirebaseUser }> {
    try {
      // For now, create a demo Google user to show the flow
      const demoUser: FirebaseUser = {
        uid: 'google_demo_' + Date.now(),
        email: 'demo@gmail.com',
        displayName: 'Demo Google User',
        photoURL: 'https://lh3.googleusercontent.com/a/default-user',
      };

      this.currentUser = demoUser;
      await this.storeAuthState();
      this.authStateListeners.forEach(listener => listener(demoUser));

      return { success: true, user: demoUser };
    } catch (error: any) {
      console.error('Google sign in error:', error);
      return { 
        success: false, 
        error: 'Google Sign-In temporarily unavailable' 
      };
    }
  }

  async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      this.currentUser = null;
      this.storage.removeItem('firebaseUser');
      this.authStateListeners.forEach(listener => listener(null));
      return { success: true };
    } catch (error: any) {
      console.error('Sign out error:', error);
      return { 
        success: false, 
        error: 'Failed to sign out' 
      };
    }
  }

  getCurrentUser(): FirebaseUser | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  // Add auth state listener
  onAuthStateChange(callback: (user: FirebaseUser | null) => void): () => void {
    this.authStateListeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  private getErrorMessage(errorMessage: string): string {
    if (errorMessage.includes('EMAIL_EXISTS')) {
      return 'An account with this email already exists.';
    }
    if (errorMessage.includes('INVALID_EMAIL')) {
      return 'Please enter a valid email address.';
    }
    if (errorMessage.includes('WEAK_PASSWORD')) {
      return 'Password should be at least 6 characters.';
    }
    if (errorMessage.includes('EMAIL_NOT_FOUND')) {
      return 'No account found with this email address.';
    }
    if (errorMessage.includes('INVALID_PASSWORD')) {
      return 'Incorrect password.';
    }
    if (errorMessage.includes('TOO_MANY_ATTEMPTS')) {
      return 'Too many failed attempts. Please try again later.';
    }
    if (errorMessage.includes('INVALID_LOGIN_CREDENTIALS')) {
      return 'Invalid email or password. Please check your credentials.';
    }
    return 'An error occurred. Please try again.';
  }
}

export const firebaseAuthService = new FirebaseAuthService();