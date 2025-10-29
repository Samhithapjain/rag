# OptiChain – AI Supply Chain Optimizer

## Overview

OptiChain is an AI-powered supply chain optimization platform that enables users to upload CSV data, visualize supply chain metrics, and query their data using natural language. The application provides intelligent insights for inventory management, supplier performance tracking, and logistics optimization through an interactive dashboard and AI-powered query interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18+ with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens
- **Form Handling**: React Hook Form with Zod validation

**Design System:**
- **Typography**: Inter (UI/body text) and Poppins (headings)
- **Component Library**: Comprehensive shadcn/ui components (buttons, cards, dialogs, forms, etc.)
- **Theming**: Light/dark mode support via ThemeProvider context
- **Color Palette**: HSL-based color system with CSS variables for theme flexibility
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints

**Key Pages:**
1. **Landing Page** (`/`): Hero section with gradient background and CTA to dashboard
2. **Dashboard** (`/dashboard`): Interactive metrics cards showing inventory, supplier performance, and logistics data
3. **Query Interface** (`/query`): CSV upload functionality and AI-powered natural language query system

**Architecture Decisions:**
- **Client-side routing** chosen for fast navigation without full page reloads
- **Component-based architecture** using shadcn/ui for consistency and maintainability
- **TanStack Query** for efficient data fetching, caching, and synchronization with backend
- **Form validation** integrated at the UI level using Zod schemas shared between client and server

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (via Neon serverless driver)
- **File Processing**: Multer for file uploads, PapaParse for CSV parsing
- **Session Management**: connect-pg-simple for PostgreSQL-backed sessions

**API Structure:**
- **RESTful endpoints** under `/api` namespace
- **POST /api/upload-csv**: Handles CSV file uploads (10MB limit, CSV-only validation)
- **POST /api/query**: Processes natural language queries against uploaded data
- **File upload validation**: MIME type checking and file size limits enforced at middleware level

**Data Storage Strategy:**
- **In-memory storage** (MemStorage class) for development and testing
- **Interface-based design** (IStorage) allows easy migration to database-backed storage
- **Data models**: Users, CSV uploads, and query responses stored separately
- **Session data**: PostgreSQL-backed sessions for production scalability

**Architecture Decisions:**
- **Separation of concerns**: Storage interface abstracts data layer from business logic
- **Middleware pattern** for request logging, JSON parsing, and error handling
- **Type-safe API** using shared Zod schemas between frontend and backend
- **CSV parsing** performed server-side to handle large datasets efficiently

### Database Schema

**Current Implementation:**
- **Users table**: ID (UUID), username (unique), password (hashed)
- **In-memory structures**: CSV uploads and query responses (not yet persisted to database)

**Schema Design (TypeScript interfaces):**
- **CSVUpload**: ID, filename, parsed data array, upload timestamp
- **QueryRequest**: Query string, optional CSV ID reference
- **QueryResponse**: ID, query, AI response, timestamp
- **DashboardMetric**: Structured data for dashboard cards (title, value, trend, color-coding)

**Architecture Decisions:**
- **Drizzle ORM** chosen for type-safe database queries and migrations
- **PostgreSQL** selected for relational data integrity and JSON support
- **UUID primary keys** for distributed system compatibility
- **Schema-first design** with Zod validation ensuring data consistency

### AI Integration

**OpenAI Integration:**
- **Provider**: Replit AI Integrations service (OpenAI-compatible API)
- **Model**: GPT-5 (latest available model as of August 2025)
- **Token limits**: 8,192 max completion tokens
- **Context handling**: CSV data limited to first 50 rows to avoid token limits
- **Query processing**: System prompt specializes the AI as "OptiChain" supply chain assistant

**Architecture Decisions:**
- **Serverless AI access** via Replit integration eliminates need for API key management
- **Context optimization**: Only relevant data samples sent to reduce costs and latency
- **Error handling**: Graceful fallback messages when AI service is unavailable
- **Specialization**: System prompts tuned for supply chain domain expertise

## External Dependencies

### Third-Party Services

1. **Replit AI Integrations**
   - Purpose: OpenAI-compatible API access without direct API keys
   - Integration: Environment variables for base URL and API key
   - Billing: Charged to Replit credits

2. **Neon Database** (implied by `@neondatabase/serverless`)
   - Purpose: Serverless PostgreSQL hosting
   - Integration: DATABASE_URL environment variable
   - Features: Connection pooling, serverless scaling

### Key NPM Packages

**Frontend:**
- `@tanstack/react-query`: Server state management
- `@radix-ui/*`: Headless UI components (17+ packages for comprehensive component library)
- `wouter`: Lightweight routing
- `react-hook-form` + `@hookform/resolvers`: Form state and validation
- `zod`: Runtime type validation
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority` + `clsx`: Dynamic className composition

**Backend:**
- `express`: Web server framework
- `drizzle-orm`: Type-safe ORM
- `@neondatabase/serverless`: PostgreSQL driver for Neon
- `multer`: Multipart form data handling (file uploads)
- `papaparse`: CSV parsing
- `connect-pg-simple`: PostgreSQL session store
- `openai`: OpenAI API client

**Build Tools:**
- `vite`: Frontend build tool and dev server
- `esbuild`: Backend bundling
- `tsx`: TypeScript execution for development
- `drizzle-kit`: Database migrations and schema management

### Environment Configuration

**Required Environment Variables:**
- `DATABASE_URL`: PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: Replit AI service endpoint
- `AI_INTEGRATIONS_OPENAI_API_KEY`: Replit AI service authentication
- `NODE_ENV`: Environment mode (development/production)

**Build Configuration:**
- **Vite config**: Custom aliases for `@/`, `@shared/`, `@assets/`
- **TypeScript config**: Path mappings matching Vite aliases
- **Tailwind config**: Extended theme with custom color system and border radii
- **PostCSS**: Autoprefixer for cross-browser compatibility