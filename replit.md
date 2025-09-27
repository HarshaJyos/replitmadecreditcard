# Overview

This is a Smart Credit Cards recommendation application built with a full-stack architecture. The project provides personalized credit card recommendations based on user financial profiles and spending habits. It includes a React web client with shadcn/ui components, an Express.js backend API, PostgreSQL database with Drizzle ORM, and a React Native mobile app for cross-platform access.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The application uses a multi-platform frontend approach:

**Web Client**: Built with React 18 and TypeScript, using Vite as the build tool. The UI is constructed with shadcn/ui components built on Radix UI primitives and styled with TailwindCSS. The client uses Wouter for routing and TanStack Query for server state management. Path aliases are configured for clean imports (`@/` for components, `@shared/` for shared types).

**Mobile App**: React Native application using Expo framework with React Native Paper for UI components. Includes navigation stack with React Navigation, authentication flow, and platform-aware API configuration for development and production environments.

## Backend Architecture

**Express.js API**: RESTful API server built with Express.js and TypeScript. Uses ES modules with modern Node.js features. Includes custom middleware for request logging, JSON parsing, and error handling. The API implements JWT-based authentication with bcrypt for password hashing.

**Credit Card Recommendation Engine**: Custom algorithm that calculates match scores based on user profile data including credit score, spending categories, income, and preferences. Scores cards from 0-100% based on compatibility with user requirements.

## Data Storage

**PostgreSQL Database**: Uses Neon Database with connection pooling via postgres.js client. Database schema includes users, user profiles, credit cards, recommendations, and applications tables with proper foreign key relationships.

**Drizzle ORM**: Type-safe database operations with schema-first approach. Uses Drizzle Kit for migrations and database management. Schema definitions are shared between client and server for type consistency.

## Authentication & Authorization

**JWT Authentication**: Stateless authentication using JSON Web Tokens with configurable secrets. Includes user registration, login, and token verification endpoints. Mobile app includes persistent authentication state management.

**Password Security**: Bcrypt hashing for secure password storage with proper salting rounds.

## External Dependencies

- **Database**: Neon Database (PostgreSQL) for production data storage
- **UI Components**: Radix UI primitives for accessible component foundation
- **Styling**: TailwindCSS for utility-first styling approach
- **State Management**: TanStack Query for server state and caching
- **Mobile Framework**: Expo SDK for React Native development and deployment
- **Build Tools**: Vite for fast web development, esbuild for production builds
- **Development**: Replit-specific plugins for development environment integration