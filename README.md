
# DevMind AI

**An AI-powered developer assistant built with Next.js, TypeScript, Gemini, PostgreSQL, and Redis.**

DevMind AI is a full-stack AI application designed to help developers explore software knowledge, retrieve relevant information, and interact with an AI assistant.

The project demonstrates practical AI application engineering, combining LLM integration, streaming responses, embeddings, semantic search, Retrieval-Augmented Generation (RAG), tool calling, AI agents, and the Model Context Protocol (MCP).

**Live Demo:** https://devmind-ai-latest.onrender.com/

---

## Features

### AI Chat
- AI-powered developer assistant
- Streaming AI responses using Server-Sent Events (SSE)
- Persistent conversation history
- Markdown-formatted AI responses
- Gemini API integration

### AI and Knowledge Retrieval
- Structured AI output
- Zod schema validation
- Text embeddings
- Document chunking
- Semantic search
- Retrieval-Augmented Generation (RAG)
- Context-aware AI responses

### AI Tools and Agents
- LLM tool calling
- Backend tool execution
- Multi-tool agent workflows
- Tool input validation
- Iteration limits and error handling
- Model Context Protocol (MCP) server
- MCP tools, resources, and prompts

### Authentication and Security
- User registration and login
- Argon2id password hashing
- Database-backed session authentication
- HTTP-only session cookies
- Authentication and authorization
- User-specific document and conversation access
- Zod request validation
- Redis-based rate limiting
- SQL injection protection through parameterized queries
- HTTP security headers

### Production and Reliability
- AI evaluation
- AI observability
- Token usage tracking
- Estimated AI cost tracking
- Redis caching
- Error handling and retry logic
- Docker-based deployment
- GitHub Actions CI/CD workflows

---

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Next.js Route Handlers, REST APIs |
| AI | Google Gemini API |
| AI Engineering | Streaming, Embeddings, RAG, Tool Calling, AI Agents, MCP |
| Database | PostgreSQL, Supabase, Prisma |
| Vector Search | pgvector |
| Caching and Rate Limiting | Redis, Upstash |
| Validation | Zod |
| Authentication | Argon2id, database-backed sessions |
| Containerization | Docker |
| CI/CD | GitHub Actions |
| Application Hosting | Render |
| AI Evaluation | Custom evaluation dataset, automated checks, LLM-as-judge |

---


## Architecture

DevMind AI uses a full-stack architecture where Next.js handles the frontend and backend, while managed cloud services provide database storage, caching, and AI capabilities.

```mermaid
flowchart TB
    User["User / Browser"]

    subgraph Render["Render - Application Hosting"]
        Frontend["Next.js Frontend<br/>React + TypeScript"]
        Backend["Next.js Backend<br/>API Routes + Authentication"]
        Frontend --> Backend
    end

    User --> Frontend

    Backend --> Gemini["Google Gemini API<br/>LLM + Embeddings"]

    Backend --> Supabase["Supabase<br/>PostgreSQL + pgvector<br/>Users, Messages, Documents, Vectors"]

    Backend --> Redis["Upstash Redis<br/>Caching + Rate Limiting"]

    MCP["MCP Server<br/>Tools + Resources + Prompts"]

    Backend -.-> MCP

    classDef app fill:#2563eb,color:#fff,stroke:#1d4ed8
    classDef service fill:#0f766e,color:#fff,stroke:#115e59
    class Frontend,Backend app
    class Gemini,Supabase,Redis,MCP service
```

### Key Architecture Components

**Frontend and Backend**
- Next.js and React provide the user interface.
- Next.js Route Handlers manage API requests.
- Custom React hooks manage chat and authentication state.

**AI Integration**
- Gemini handles AI conversations and structured output.
- Streaming responses are delivered using Server-Sent Events.
- Embeddings support semantic document retrieval.

**Database**
- PostgreSQL stores users, sessions, conversations, messages, documents, and document chunks.
- Prisma manages database access.
- pgvector supports vector similarity search.

**Caching and Rate Limiting**
- Upstash Redis provides temporary caching and request rate limiting.
- Redis reduces repeated work and helps protect sensitive endpoints.

**MCP**
- The MCP server exposes application tools, resources, and prompts through the Model Context Protocol.

---

## AI Request Flow

When a user sends a message:

1. The browser sends a request to the Next.js backend.
2. The backend validates the request and checks authentication.
3. Redis handles rate limiting and applicable cache checks.
4. The backend retrieves or generates the required AI response using Gemini.
5. Conversation messages are stored in PostgreSQL.
6. The response is streamed back to the browser.

For document-based questions, the RAG workflow additionally retrieves relevant document chunks using semantic search before generating a grounded response.

---

## Security

Security is implemented throughout the application.

- Argon2id password hashing.
- Randomly generated session tokens.
- SHA-256 hashing of stored session tokens.
- HTTP-only cookies.
- Database-backed session validation.
- User-specific resource authorization.
- Zod request validation.
- Parameterized database queries.
- Redis-based rate limiting.
- HTTP security headers.
- Environment variables for sensitive configuration.

---

## Project Structure

```text
devmind-ai/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── conversations/
│   │   ├── documents/
│   │   └── ...
│   ├── components/
│   │   └── chat/
│   ├── hooks/
│   ├── lib/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── chunking/
│   │   ├── embeddings/
│   │   ├── evaluation/
│   │   └── ...
│   └── ...
├── mcp/
│   └── server.mts
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── .github/
│   └── workflows/
├── Dockerfile
├── docker-compose.yml
└── package.json
```

---

## Local Development Setup

### Prerequisites

- Node.js 24
- npm
- Docker Desktop
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/broto1234/devmind-ai.git

cd devmind-ai
```

### 2. Start PostgreSQL with pgvector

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

### 3. Start Redis

```bash
docker run -d \
  --name devmind-redis \
  -p 6379:6379 \
  redis:latest
```

### 4. Configure environment variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://postgres:your_local_password@localhost:5433/devmind_ai?schema=public"

REDIS_URL="redis://localhost:6379"
```

Create a `.env.local` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never commit environment files or expose API keys.

### 5. Install dependencies

```bash
npm install
```

### 6. Generate Prisma Client

```bash
npx prisma generate
```

### 7. Apply database migrations

```bash
npx prisma migrate dev
```

### 8. Start the development server

```bash
npm run dev
```

Open:

http://localhost:3000

---

## CI/CD and Deployment

GitHub Actions automates the project's quality checks and Docker image publishing.

### Continuous Integration

On pushes and pull requests targeting `main`, the CI workflow runs:

- Dependency installation
- Prisma Client generation
- Next.js type generation
- TypeScript checks
- ESLint
- Next.js production build

### Docker Image Publishing

A separate GitHub Actions workflow builds and publishes the application Docker image to GitHub Container Registry (GHCR).

### Production Infrastructure

| Service | Responsibility |
|---|---|
| Render | Hosts the Next.js application |
| Supabase | Managed PostgreSQL database |
| Upstash | Managed Redis |
| Google Gemini | AI model and embedding services |
| GitHub Actions | CI and Docker image publishing |
| GHCR | Docker image registry |

**Live Application:** https://devmind-ai-latest.onrender.com/

---

## Development Roadmap

### Phase 1 — AI Fundamentals and Chat
- [x] Gemini API integration
- [x] Streaming responses
- [x] Conversation history

### Phase 2 — Structured AI Output
- [x] Structured responses
- [x] Zod schema validation

### Phase 3 — Embeddings and RAG
- [x] Text embeddings
- [x] Document chunking
- [x] PostgreSQL and pgvector
- [x] Semantic search
- [x] Document ingestion
- [x] Retrieval-Augmented Generation

### Phase 4 — Tools, Agents and MCP
- [x] Backend tool calling
- [x] Multiple tool execution
- [x] AI agent workflows
- [x] Agent security
- [x] MCP server
- [x] MCP tools, resources and prompts

### Phase 5 — Authentication, Security and Reliability
- [x] User authentication
- [x] Session management
- [x] Authorization
- [x] Redis rate limiting
- [x] Request validation
- [x] Security headers
- [x] AI evaluation
- [x] Observability
- [x] Cost optimization
- [x] Redis caching

### Phase 6 — CI/CD and Production Deployment
- [x] Docker configuration
- [x] GitHub Actions CI
- [x] Docker image publishing
- [x] PostgreSQL production setup
- [x] Redis production setup
- [x] Production deployment

### Future Improvements
- [ ] Complete remaining security review
- [ ] Improve production rate-limit error handling
- [ ] Automated deployment after Docker image publishing
- [ ] Azure deployment and infrastructure as code
- [ ] Expand automated AI evaluation datasets

---

## Learning Objectives

This project was built to develop practical experience in:

- Full-stack application development.
- AI application engineering.
- LLM integration and prompt engineering.
- Streaming and structured AI output.
- Embeddings and vector search.
- Retrieval-Augmented Generation.
- Tool calling and AI agents.
- Model Context Protocol.
- Authentication and application security.
- Database design and authorization.
- Observability and cost optimization.
- Docker, CI/CD and production deployment.

---

## Author

**Satyobroto Talukder**

Full-Stack Developer | AI Application Engineering

GitHub: https://github.com/broto1234

---

## Project Status

DevMind AI is deployed and available as a live application.

The project demonstrates the development and deployment of a full-stack AI application, from frontend and backend engineering to AI integration, data retrieval, security, observability, and production infrastructure.