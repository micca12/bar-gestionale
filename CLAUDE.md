# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack restaurant management system ("Bar Gestionale") with:
- **Backend**: Node.js + Express + TypeScript + Prisma + PostgreSQL + Socket.IO
- **Frontend**: React + TypeScript + Vite + Zustand + TailwindCSS + Socket.IO Client

The system supports two user roles:
- **SuperAdmin**: Manages multiple restaurants and creates AdminRistorante accounts
- **AdminRistorante**: Manages a single restaurant (menu, orders, tables)

## Development Commands

### Backend (cd backend)
- `npm run dev` - Start development server with tsx
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run compiled production server
- `npm run db:migrate` - Run Prisma database migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:seed` - Seed database with test data

### Frontend (cd frontend)
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production (TypeScript check + Vite build)
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Architecture

### Database Schema (Prisma)
The system uses PostgreSQL with these key models:
- `Utente` - Users (SuperAdmin/AdminRistorante with unique restaurant relation)
- `Ristorante` - Restaurants (created by SuperAdmin, managed by AdminRistorante)
- `Menu` - Restaurant menus with categories and products
- `Tavolo` - Restaurant tables with QR codes
- `SessioneTavolo` - Table sessions for customer orders
- `Ordine` - Orders with line items and status tracking

### Backend Structure
- `src/server.ts` - Main Express server with all routes, auth middleware, and Socket.IO
- `src/seed.ts` - Database seeding script
- Single-file architecture with modular route sections

### Frontend Structure
- `src/App.tsx` - Main routing with role-based navigation
- `src/stores/authStore.ts` - Zustand store for authentication state
- `src/utils/api.ts` - API client utilities
- `src/config/api.ts` - API configuration
- Role-based protected routes for SuperAdmin and AdminRistorante

### Authentication
- JWT tokens with 24h expiration
- Token stored in localStorage
- Role-based access control with middleware
- Socket.IO integration for real-time features

### Real-time Features
- Admin dashboard updates via Socket.IO
- Order status notifications
- Payment request notifications
- Restaurant-specific rooms for admin notifications

## Test Credentials
- Super Admin: admin@system.com / admin123
- Admin Mario: mario@pizzeria.com / mario123

## Development Notes
- Backend runs on port 3001, frontend on 5173
- CORS configured for localhost development
- Database migrations required for schema changes
- Use TypeScript strict mode for both frontend and backend