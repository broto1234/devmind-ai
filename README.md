# DevMind AI

DevMind AI is an AI-powered developer assistant designed to help developers understand, explore, and work with software projects.

The application combines modern web development with LLM capabilities, including streaming responses, structured AI output, document retrieval, tool calling, AI agents, and MCP.

## Features

* AI-powered developer chat
* Streaming AI responses
* Conversation history
* Structured AI responses
* Document and knowledge retrieval
* Semantic search
* Retrieval-Augmented Generation (RAG)
* Developer-focused AI tools
* AI agent workflows
* MCP integration
* Authentication and authorization
* AI application security
* Evaluation and observability

## Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js Route Handlers
* REST APIs
* Gemini API

### Authentication & Security

* Argon2id — password hashing
* database-backed session authentication
* HTTP-only cookies
* Zod request validation
* Redis rate limiting

### Data & AI

* PostgreSQL
* Prisma
* pgvector
* Redis
* Zod
* Embeddings
* RAG
* LLM tool calling
* AI agents
* Model Context Protocol (MCP) SDK

### Infrastructure

* Docker
* Azure

## Architecture

DevMind AI uses a full-stack architecture where Next.js handles the frontend and backend, while external AI services and infrastructure support the application's functionality.

```text
                    ┌─────────────────────┐
                    │    React / Next.js  │
                    │      Frontend       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Next.js Backend   │
                    │    API Routes       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
      ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
      │  Gemini API  │ │ PostgreSQL   │ │    Redis     │
      │  AI / LLM    │ │ + pgvector   │ │ Rate Limiting│
      └──────────────┘ └──────────────┘ └──────────────┘
                    ┌─────────────────────┐
                    │     MCP Server      │
                    │ External AI Tools   │
                    │     & Resources     │
                    └─────────────────────┘
```

### Key Architecture Components

* **Frontend:** React and Next.js provide the user interface.

* **Backend:** Next.js Route Handlers manage API requests, authentication, authorization, and AI workflows.

* **AI Integration:** Gemini powers chat, structured output, embeddings, and AI agents.

* **Database:** PostgreSQL stores application data, while pgvector supports semantic search and RAG.

* **Caching and Rate Limiting:** Redis manages temporary rate-limiting counters.

* **MCP Server:** Exposes DevMind AI tools, resources, and prompts through the Model Context Protocol.

## Security Features

DevMind AI implements several security measures to protect user accounts, application data, and API endpoints.

* **Password Hashing:** Argon2id is used to securely hash user passwords.

* **Session Management:** Database-backed sessions with randomly generated tokens.

* **HTTP-only Cookies:** Session tokens are stored in HTTP-only cookies to reduce exposure to client-side JavaScript.

* **Authentication:** Protected API endpoints require an authenticated user.

* **Authorization:** Users can only access their own documents and conversations.

* **Rate Limiting:** Redis-based rate limiting helps protect sensitive endpoints against excessive requests.

* **Input Validation:** Zod validates incoming API request data.

* **SQL Injection Protection:** Prisma parameterized queries help prevent SQL injection.

* **Security Headers:** HTTP security headers provide additional browser-side protection.

* **Environment Variables:** API keys and database credentials are stored outside the source code.

## Development Roadmap

### Phase 1 — AI Chat

* [x] Gemini API integration
* [x] Next.js API route
* [x] Streaming responses

### Phase 2 — Application Features

* [x] Conversation history
* [x] Structured AI output
* [x] Zod validation

### Phase 3 — Knowledge, Embeddings & RAG

* [x] Embeddings
* [x] Semantic search
* [x] Document processing
* [x] PostgreSQL
* [x] pgvector
* [x] RAG
* [x] Source citations

### Phase 4 — AI Tools, Agents & MCP

* [x] Tool calling
* [x] Developer tools
* [x] Agent workflows
* [x] Agent state and memory
* [x] Agent security and zod
* [x] MCP

### Phase 5 — Authentication, Security & Production

* [x] Authentication
* [x] Rate limiting
* [x] Authorization
* [x] Security
* [ ] AI evaluation
* [ ] Observability
* [ ] Cost optimization

### Phase 6 — Deployment

* [x] Docker-based local development environment
* [ ] Production Docker configuration
* [ ] Azure
* [ ] Production deployment

## Local Development Setup

DevMind AI uses Docker to run PostgreSQL and Redis locally.

### Prerequisites

* Node.js
* npm
* Docker Desktop
* Gemini API key

### 1. Start PostgreSQL with pgvector

Run the following command:

```bash
docker run -d \
  --name devmind-postgres \
  -p 5433:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_local_password \
  -e POSTGRES_DB=devmind_ai \
  -v devmind-postgres-data:/var/lib/postgresql \
  pgvector/pgvector:pg18
```

### 2. Start Redis

```bash
docker run -d \
  --name devmind-redis \
  -p 6379:6379 \
  redis:latest
```

### 3. Configure Environment Variables

Create `.env`:

```env
DATABASE_URL="postgresql://postgres:your_local_password@localhost:5433/devmind_ai?schema=public"
REDIS_URL="redis://localhost:6379"
```

Create `.env.local`:

```env
GEMINI_API_KEY=your_api_key_here
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Set Up the Database

Generate the Prisma client and apply database migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Note:** Never commit `.env` or `.env.local` files or expose API keys in source code.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Project Status

DevMind AI is under active development, with new AI capabilities being added incrementally.
