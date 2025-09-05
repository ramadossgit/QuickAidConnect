# QuickAid - Local Task Assistance Platform

## Overview

QuickAid is a mobile-first web application that connects neighbors for quick tasks and services. The platform enables users to post tasks they need help with and find local helpers within their community. Key features include task posting, real-time chat, payment processing, and review systems.

The application follows a modern full-stack architecture with a React frontend, Express.js backend, PostgreSQL database, and integrates with external services like Stripe for payments and Google Cloud Storage for file uploads.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with route-based code splitting
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Forms**: React Hook Form with Zod validation schemas
- **Mobile-First Design**: Responsive design optimized for mobile devices with bottom navigation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with WebSocket support for real-time features
- **Authentication**: Replit Auth integration with OpenID Connect (OIDC)
- **Session Management**: Express sessions with PostgreSQL storage
- **File Processing**: Server-side build with esbuild for production

### Database Design
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: Neon Database serverless PostgreSQL with connection pooling
- **Key Tables**: Users, categories, tasks, task offers, messages, payments, reviews, and sessions

### Authentication & Security
- **Primary Auth**: Replit Auth with OIDC for seamless integration
- **Session Storage**: PostgreSQL-backed sessions for scalability
- **User Management**: Automatic user creation and profile management
- **Security**: HTTPS enforcement, secure cookie settings, and input validation

### Real-time Features
- **WebSocket Integration**: Real-time chat functionality for task coordination
- **Live Updates**: Automatic message synchronization between users
- **Connection Management**: WebSocket connection pooling and reconnection handling

## External Dependencies

### Payment Processing
- **Stripe Integration**: Complete payment processing with Stripe Elements
- **Payment Methods**: Credit cards, digital wallets, and barter system support
- **Security**: PCI compliance through Stripe's secure payment handling

### Cloud Storage
- **Google Cloud Storage**: File upload and management for task images and attachments
- **Uppy Integration**: Modern file upload interface with drag-and-drop support
- **AWS S3 Compatibility**: Additional S3 integration for alternative storage options

### Development Tools
- **Replit Platform**: Native Replit development environment integration
- **Hot Module Replacement**: Development server with instant updates
- **Error Handling**: Runtime error overlay for development debugging

### UI and Styling
- **Shadcn/ui**: Production-ready React components with accessibility features
- **Radix UI**: Headless UI primitives for complex interactive components
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Responsive Design**: Mobile-first approach with breakpoint management

### Form and Data Validation
- **Zod Schemas**: Runtime type validation for forms and API requests
- **React Hook Form**: Performant form management with validation integration
- **Type Safety**: End-to-end TypeScript integration from frontend to database