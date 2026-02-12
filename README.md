# Bun + Hono + Drizzle-ORM + Vite + React + Mantine

A simple started template for full stack dev with SSR


## Mostly based on and thanks to

- **[Youtube - The React, Bun & Hono Tutorial 2024 - Sam Meech-Ward](https://www.youtube.com/watch?v=jXyTIQOfTTk)** 
- **[Github - bskimball](https://github.com/bskimball/tanstack-hono)**


## Features

- **RPC/Type Safety** - Share types across backend and frontend, can use Hono client to call fetch from the frontend.
- **SSR** - SSR with Vite.
- **Modern UI/UX** - Built with Mantine components and Tailwind CSS.
- **Form Validation/Management** - Use common Zod schema both backend validation and showing client-site real-time errors with Mantine Forms.
- **Data Fetching** - Optimized data fetching with TanStack Query.
- **Routing** - Type-safe routing with TanStack Router.
- **Database** - PostgreSQL with Drizzle ORM for type-safe database operations.
- **Authentication** - Secure authentication with Better Auth.
- **Date Handling** - Date manipulation with dayjs.
- **Image Optimizer Plugin** - vite-plugin-image-optimizer to optimize image size during build.
- **Testing** - Unit/route/frontend tests with Bun and Vite.


## Authentication

The template uses Better Auth for authentication. This provides:
- Email based login
- User management
- Session handling

## Tech Stack

### Backend
- **[Bun](https://bun.sh/)** - Fast JavaScript runtime, package manager, and build tool
- **[Hono](https://hono.dev/)** - Lightweight, ultrafast web framework
- **[Drizzle ORM](https://orm.drizzle.team/)** - TypeScript ORM with zero runtime
- **[PostgreSQL](https://www.postgresql.org/)** - Robust relational database
- **[Better Auth](https://www.better-auth.com/)** - Authentication library
- **[Zod](https://zod.dev/)** - TypeScript-first schema validation

### Frontend
- **[Vite](https://vitejs.dev/)** - Next-generation frontend tooling
- **[React](https://reactjs.org/)** - UI library
- **[TanStack Router](https://tanstack.com/router)** - Type-safe router
- **[TanStack Query](https://tanstack.com/query)** - Data synchronization
- **[Mantine](https://mantine.dev/)** - Modern React components library
- **[Mantine Form](https://mantine.dev/form/package/)** - Mantine forms with Zod validation
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework

## 📁 Project Structure

```
hono-react-drizzle/
|-- entry-server.tsx          # Server and SSR entrypoint
|-- entry-client.tsx          # Client entrypoint
├── server/                   # Backend app
│   ├── auth/                 # Authentication logic
│   ├── db/                   # Database schema and relations
│   ├── migrations/           # Database migrations
│   ├── routes/               # API routes
│   ├── services/             # Business logic services
│   ├── tests/                # Backend tests
│   |   |-- unit/             # Backend unit tests
│   |   |-- routes/           # Backend route tests with Hono client
│   ├── types/                # Zod schema definitions
│   ├── utils/                # Utility functions
│   ├── app.ts                # Hono routes file
│   ├── api.ts                # Hono api routes type export for frontend
│   └── index.ts              # Server entry point
├── frontend/                 # Frontend app
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── routes/           # Frontend routes
│   │   ├── lib/              # Utility libraries
│   │   └── ...
│   ├── tests/                # Frontend tests
│   ├── public/               # Static assets
│   ├── dist/                 # Built frontend files
│   └── ...
├── drizzle.config.ts         # Database configuration
├── package.json              # Root dependencies and scripts
└── README.md                 # Refer: recursion
```

## Installation

### Prerequisites
- [Bun](https://bun.sh/) (latest version)
- [PostgreSQL] Postgres database

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd <cloned-dir>
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Env setup

  Check .env.test and add your database url and better-auth credentials

4. **Database Setup**
   
   Ensure you have PostgreSQL running and create a database for the application.
   
   Update your database connection string in the environment variables or drizzle configuration.

## Development

### Start Development Servers

**Backend (from root directory):**
```bash
bun run dev
```

The server will typically run on `http://localhost:3000`.

### Database Operations

**Generate migrations:**
```bash
bun run db:gen:migration
```

**Run migrations:**
```bash
bun run db:migrate
```


## Testing

### Run backend tests

**Backend (from root directory):**
```bash
bun run test:server
```

### Run frontend tests

Uses **happy-dom** for frontend tests
Check out `frontend/tests/router-utils.tsx` to see how test component is wrapped in providers and router
**Frontend (from root directory):**
```bash
bun run test:frontend
```


### Building for Production

**Build project:**
```bash
bun run build
```

**Start production server:**
```bash
bun run start
```

## Available Scripts

### Root Level
- `bun run dev` - Start development server with watch mode
- `bun run build` - Build project for production
- `bun run start` - Start production server
- `bun run db:gen:migration` - Generate database migrations
- `bun run db:migrate` - Run database migrations
- `bun run test:server` - Run server tests
- `bun run test:frontend` - Run frontend tests with happy-dom

## Configuration

### Environment Variables
Create a `.env` file in the root directory with the following variables:
Note: To generate better-auth secret, refer to https://www.better-auth.com/docs/installation#set-environment-variables

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/your_database

# Authentication
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=your_better_auth_url

# Any additional env vars you may have
```

### Database Configuration
The Drizzle configuration is in `drizzle.config.ts`. Update the database connection and migration settings as needed.

## Docker Setup

The project includes Docker support for containerized deployment:

```bash
# Build Docker image
docker build -t hono-react-drizzle .

# Run container
docker run -p 3000:3000 hono-react-drizzle
```


### TODO
- Cleanup migrations for tests
