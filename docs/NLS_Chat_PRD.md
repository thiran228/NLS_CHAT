# NLS Chat — Product Requirements Document

**Version:** 1.0  
**Date:** May 1, 2026  
**Client:** Alex Shchekin  
**Project Code:** NLS Chat  
**Status:** Active Development  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [User Personas](#4-user-personas)
5. [System Architecture Overview](#5-system-architecture-overview)
6. [Tech Stack](#6-tech-stack)
7. [Functional Requirements](#7-functional-requirements)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Data Architecture](#9-data-architecture)
10. [API Design Principles](#10-api-design-principles)
11. [AI & Agent Architecture](#11-ai--agent-architecture)
12. [Industry Extensibility Model](#12-industry-extensibility-model)
13. [Security & Compliance](#13-security--compliance)
14. [Infrastructure & DevOps](#14-infrastructure--devops)
15. [Phased Rollout Plan](#15-phased-rollout-plan)
16. [Open Questions & Risks](#16-open-questions--risks)

---

## 1. Executive Summary

**NLS Chat** is a multi-agent AI-powered professional services marketplace, initially targeting the legal industry. The platform connects clients with verified service providers (attorneys, law firms) through an intelligent triage and matching engine powered by AI agents ("Lydia") that handle intake, case summarization, urgency detection, and real-time communication.

The core value proposition is eliminating the time attorneys spend on front-end client intake and triage, while giving clients immediate access to qualified, verified legal help — 24/7, via web, mobile, or phone.

The platform is architected for **multi-industry expansion** (healthcare, finance, real estate, etc.), allowing new service verticals to be onboarded via the same provider-client-agent framework with industry-specific configuration.

**Development Timeline:** ~36–42 weeks across 3 phases  
**Total Scope:** ~284–322 Story Points (~45–49 stories)

---

## 2. Problem Statement

### For Clients
- Finding a qualified, verified attorney is time-consuming and opaque
- Initial consultations are expensive for simple intake questions
- Clients don't know what information to gather before engaging a lawyer
- No single platform aggregates provider availability, reviews, and instant access

### For Providers (Attorneys / Firms)
- 30–40% of working hours are spent on front-end triage, not billable work
- Building and maintaining a professional web presence is costly and slow
- No unified system connects their CRM, calendar, case manager, and client communications
- Difficulty capturing inbound leads from multiple channels (phone, web, social)

### For Platforms / Operators
- No extensible B2B2C infrastructure exists for professional services AI marketplaces
- Existing legal tech tools (Clio, MyCase) don't provide a client-facing AI layer
- Monetization in professional services requires ad auctions, subscriptions, and token metering simultaneously

---

## 3. Goals & Success Metrics

### Business Goals
| Goal | Metric | Target (12 months) |
|------|--------|-------------------|
| Provider acquisition | Verified providers onboarded | 500+ |
| Client engagement | Monthly active users | 10,000+ |
| Case resolution | Cases matched to a provider | >80% match rate |
| Revenue | Token overages + ad spend | Break-even by month 9 |
| Retention | 30-day provider retention | >70% |

### Product Goals
| Goal | Metric | Target |
|------|--------|--------|
| Intake speed | Time from upload to case summary | <30 seconds |
| Routing speed | Time from case submit to provider match | <2 seconds |
| Voice latency | OpenAI Realtime p95 latency | <1.5 seconds |
| Chat latency | WebSocket message delivery p95 | <200ms |
| Provider web presence | Pages with SEO index | 100% of active providers |

---

## 4. User Personas

### 4.1 Client (End User)
**Who:** An individual or business seeking professional services (legal, later healthcare, financial, etc.)  
**Needs:** Fast access to a qualified provider, clear guidance on their situation, document handling, affordability  
**Technical Comfort:** Low to medium — must be mobile-first friendly  
**Journey:** Land on platform → AI intake (web/voice/SMS) → document upload → case matched to provider → consult via chat → case resolved

### 4.2 Provider (Attorney / Professional)
**Who:** Solo attorney, partner at a law firm, or credentialed specialist  
**Needs:** Reduce triage time, grow client base, publish professional profile, manage cases, integrate existing tools  
**Technical Comfort:** Low to medium — must require no engineering knowledge to configure AI agent  
**Journey:** Register → profile scraped/built → verification → configure AI agent (RAG) → receive cases → consult clients → refer cases → analytics

### 4.3 Firm Admin
**Who:** Managing partner or operations lead at a multi-attorney firm  
**Needs:** Manage team members, shared token pool, case assignment across attorneys, billing  
**Technical Comfort:** Medium  
**Journey:** Create organization → invite attorneys → assign roles → manage firm profile → review analytics

### 4.4 Platform Admin
**Who:** NLS internal operations team  
**Needs:** User/provider moderation, verification overrides, analytics, monetization oversight  
**Technical Comfort:** High  
**Journey:** Monitor verification queues → approve/reject providers → review analytics KPIs → manage ad campaigns → oversee token consumption

### 4.5 Developer (Third-Party Integrator)
**Who:** Engineers building on NLS APIs or embedding NLS into their own products  
**Needs:** API keys, sandbox, webhooks, embeddable widgets, MCP tools  
**Technical Comfort:** High  
**Journey:** Register → generate API keys → explore docs → build integration → monitor usage → publish widget

---

## 5. System Architecture Overview

The platform follows a **microservices architecture on AWS**, with a clear separation between the frontend (Next.js on Amplify), the backend API layer (Python FastAPI on ECS), the AI service layer (OpenAI + Amazon Bedrock), and the data layer (RDS PostgreSQL + OpenSearch + S3).

### High-Level Component Map

```
┌──────────────────────────────────────────────────────────┐
│                    Frontend Layer                         │
│   Next.js (App Router) · Figma Design System             │
│   /app/ · /provider/ · /admin/ · /developer/             │
└────────────────────────┬─────────────────────────────────┘
                         │ HTTPS / WSS
┌────────────────────────▼─────────────────────────────────┐
│              API Gateway + WebSocket API                  │
│   Cognito JWT Auth · Rate Limiting · CORS · /v1/         │
└──┬─────────────────────┬───────────────────┬─────────────┘
   │                     │                   │
┌──▼──────┐  ┌───────────▼─────┐   ┌────────▼──────────┐
│  Auth   │  │  Core API       │   │  AI Service Layer  │
│ Service │  │  (FastAPI/ECS)  │   │  (FastAPI/ECS)     │
│Cognito  │  │  User/Provider  │   │  OpenAI · Bedrock  │
└─────────┘  │  Cases/Chat     │   │  OpenSearch (RAG)  │
             │  Routing        │   └───────────────────┘
             └───────┬─────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                     Data Layer                           │
│  RDS PostgreSQL · OpenSearch · S3 · Amazon MQ (Events)  │
└─────────────────────────────────────────────────────────┘
```

### Key Subsystems

| Subsystem | Purpose | Primary Stack |
|-----------|---------|---------------|
| **Auth Service** | JWT issuance, user groups, token refresh | AWS Cognito |
| **User Service** | Profile management, onboarding | FastAPI + RDS |
| **Provider Service** | Profiles, verification, firm management | FastAPI + RDS + S3 |
| **Case Service** | Intake, documents, urgency, routing | FastAPI + RDS + Bedrock |
| **AI Service** | Lydia agent, RAG, document analysis | OpenAI + Bedrock + OpenSearch |
| **Chat Service** | Real-time messaging, takeover | FastAPI + WebSocket + RDS |
| **Notification Service** | SMS, email, push | Twilio + SES + FCM |
| **Telephony Service** | Voice intake, call routing | Twilio + OpenAI Realtime |
| **Developer Portal** | API keys, webhooks, MCP server | FastAPI + RDS |
| **Monetization Service** | Token metering, ad auctions, billing | FastAPI + RDS + Stripe |
| **Admin Service** | Analytics, moderation, overrides | FastAPI + RDS |

---

## 6. Tech Stack

### Frontend
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| UI Framework | **Next.js 15** (App Router) | SSR/SSG for provider SEO, file-based routing, React Server Components |
| Design System | **Figma → Tailwind CSS** | Pixel-perfect handoff; utility-first CSS matches component library |
| Auth Client | **AWS Amplify Auth SDK** | Native Cognito integration, silent token refresh |
| Real-time | **WebSocket (native)** | Low-latency chat via API Gateway WebSocket API |
| State Management | **Zustand** | Lightweight, no boilerplate, works with Server Components |
| Form Handling | **React Hook Form + Zod** | Schema validation matching backend |
| Hosting | **AWS Amplify Hosting** | Git-based deploys, CDN edge, env preview branches |

### Backend
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| API Framework | **Python FastAPI** | Async support, automatic OpenAPI, Pydantic validation |
| Runtime | **AWS ECS (Fargate)** | Container-native, auto-scaling, no EC2 management |
| Database | **RDS PostgreSQL 16** | Relational integrity for complex case/routing data |
| Search / Vector | **Amazon OpenSearch Service** | Full-text search + KNN for RAG embeddings |
| Object Storage | **S3** | Documents, media, call transcripts |
| Message Queue | **Amazon MQ (RabbitMQ)** | Async event processing for routing, notifications |
| Auth | **AWS Cognito** | User pools, groups, JWT, MFA |
| Secrets | **AWS Secrets Manager** | No plaintext credentials in repos |

### AI / ML
| Component | Technology |
|-----------|-----------|
| Primary LLM | OpenAI GPT-5.2 (Lydia agent) |
| Legal Domain LLM | Amazon Bedrock (document analysis, case summary) |
| Voice Agent | OpenAI Realtime API (streaming audio) |
| Embeddings | OpenAI `text-embedding-3-small` → OpenSearch KNN |
| Speech-to-Text | OpenAI Whisper (voice messages in chat) |
| OCR / Document | Amazon Textract (scanned PDFs) |

### Third-Party Services
| Service | Purpose |
|---------|---------|
| **Twilio** | Phone numbers, SMS, outbound calls |
| **Stripe** | Payments, subscription billing, ad credits |
| **Stripe Identity / Persona** | Government ID verification |
| **Checkr** | Background checks |
| **SES** | Transactional email |
| **FCM / APNs** | Mobile push notifications |
| **CloudFront** | CDN for provider media (gallery, documents) |

### Observability
| Tool | Purpose |
|------|---------|
| AWS CloudWatch | Metrics, logs, alarms |
| AWS X-Ray | Distributed tracing |
| GitHub Actions | CI/CD (lint, test, build, deploy) |
| AWS ECR | Container image registry |

---

## 7. Functional Requirements

### EPIC 1 — Infrastructure (Phase 1)

#### E1-1: Authentication (Cognito)
- Email + password registration with verification email
- JWT access + refresh token pair on login
- Password reset via email link
- Cognito user groups: `User`, `Provider`, `Admin`, `Developer`
- API Gateway Cognito JWT authorizer on all protected routes
- Token expiry and refresh with correct TTLs

#### E1-2: Database
- RDS PostgreSQL with encryption at rest and in transit
- Private subnet; no public accessibility
- Daily automated backups, 14-day retention
- RDS Proxy connection pooling
- Schema migrations via Alembic (Python)

#### E1-3: Backend Framework
- FastAPI application with Docker
- JWT middleware validating Cognito tokens
- Global error handler returning consistent JSON error shape
- Request validation (Pydantic) rejecting malformed payloads
- `/health` endpoint with DB connectivity status
- OpenAPI spec at `/docs`

#### E1-4: Storage
- S3 bucket with SSE-S3 encryption; all public access blocked
- Bucket versioning enabled
- Pre-signed URL generation (PUT 15min, GET 60min)
- File type and size validation before URL generation

#### E1-5: CI/CD
- Dockerfiles for frontend and backend
- GitHub Actions: lint + test on PR; deploy on merge to `main`
- Docker images pushed to AWS ECR
- ECS service rolling updates with rollback capability
- Secrets from AWS Secrets Manager

#### E1-6: API Gateway + WebSocket
- All traffic routed through API Gateway
- Rate limiting: 100 req/min (standard), 1000 req/min (premium)
- WebSocket API v2 for real-time chat
- CORS for web and mobile origins
- API versioned under `/v1/`

---

### EPIC 2 — Core Platform & User Experience (Phase 1)

#### E2-1: Frontend Shell
- Next.js with TypeScript, App Router
- Route namespaces: `/app/`, `/provider/`, `/admin/`, `/developer/`
- Auth guard redirecting unauthenticated users to `/login`
- Role-based redirect post-login
- Global layout shell with responsive navigation

#### E2-2: User Onboarding + Lydia Init
- Multi-step onboarding: name, email, jurisdiction, legal category (industry-agnostic field)
- User record creation with Cognito `User` group assignment
- Lydia AI agent instance provisioned and linked to user
- Freemium token balance initialized (3M tokens for individuals)
- Welcome message from Lydia on first login
- Onboarding progress is resumable

#### E2-3: Dashboard
- Active and past cases with status badges
- Conversation history with scroll-to-load-more pagination
- Calendar view rendering conversations as date events
- Urgency-flagged items highlighted (P0=red, P1=orange)
- Mobile-responsive layout (320px+)

#### E2-4: Document Upload + AI Case Summary
- File upload supporting PDF, DOCX, JPG, PNG up to 20MB
- S3 upload via pre-signed URL with progress indicator
- Bedrock AI pipeline: structured case summary within 30 seconds
- Extracted fields: document type, parties, key dates, legal category, urgency
- User can edit AI-generated summary before submission
- Fallback to manual case entry form on AI failure

#### E2-5: Provider Profile (SSR/SEO)
- Provider page at `/p/{provider-slug}`
- Fields: photo, name, title, firm, specialties, jurisdictions, languages, credentials
- Reviews section with aggregate rating + 5 most recent
- "Start Consultation" CTA initiating chat with provider AI agent
- Next.js SSR/SSG rendering for SEO
- JSON-LD structured data (`schema.org/Person`) in page `<head>`

#### E2-6: Web Publishing for Providers *(Enhancement)*
- **W-1 AI Website Import:** Provider pastes existing site URL; AI scrapes and extracts content → auto-populates profile builder → provider reviews and publishes
- **W-2 WYSIWYG Profile Builder:** Drag-and-drop editor for bio, service listings, header/footer, social links. Template-based with AI content suggestions
- **W-3 Gallery & Document Publishing:** Unlimited image/document uploads; gallery view; PDF publishing; CDN via CloudFront

---

### EPIC 3 — Provider Onboarding & Management (Phase 1+2)

#### E3-1: Provider Scraper Onboarding
- Registration accepts LinkedIn or website URL
- Playwright scraper returning structured profile within 30 seconds
- Extracted: name, photo, title, firm, specialties, bar number, jurisdictions
- Editable review form before submission
- Manual entry fallback if scraping fails

#### E3-2: Verification Pipeline
- Government ID via Stripe Identity / Persona
- Bar license validation against state bar databases
- Background check via Checkr (pass/fail only, no raw PII stored)
- Verification states: `pending` → `id_verified` → `fully_verified` / `rejected`
- Only `fully_verified` providers appear in routing pool
- Admin manual override with audit log

#### E3-3: RAG Agent Configuration
- Document upload for AI knowledge base (PDF/DOCX)
- Chunk, embed, store in OpenSearch within 5 minutes
- FAQ editor (up to 20 Q&A pairs)
- Intake question configuration
- Availability hours for routing
- AI agent preview mode before publishing

#### E3-4: Firm Multi-Tenancy *(Phase 2)*
- Firm admin creates organization, receives org ID
- Member invitation by email with role: `Attorney`, `Paralegal`, `Secretary`
- Role-based permissions enforcement
- Shared firm token pool (20–50M)
- Firm profile page aggregating all attorney profiles
- Admin can remove members and reassign active cases

#### E3-5: Provider Forms & Document Module *(Enhancement)*
- **F-1 Form Builder & E-Signatures:** Drag-and-drop form builder (text, date, signature, file upload, checkbox, dropdown); pre-built industry templates; digital delivery via email/SMS; e-signature capture; completed forms stored as PDF in case record with audit trail

---

### EPIC 4 — Case Routing & Referral Engine (Phase 1+2)

#### E4-1: Urgency Detection
- Date extraction from case summary and raw document
- Date classification: court date, filing deadline, statute of limitations, general
- Urgency levels: `P0` (<24h), `P1` (<72h), `P2` (<2 weeks), `P3` (no deadline)
- Immediate push notification to matched providers for P0/P1
- Urgency stored on case record and surfaced in routing pool

#### E4-2: Provider Matching Algorithm
- Weighted scoring: Specialty 40%, Jurisdiction 25%, Availability 15%, Rating 10%, Boost 10%
- Returns top 5 ranked providers per case
- Filters to `fully_verified` providers with matching jurisdiction
- Excludes unavailable providers
- Runs within 2 seconds under load
- Logs matching rationale per case for analytics

#### E4-3: Accept/Reject Pool
- Push + in-app notification to matched providers
- Accept/reject UI with optional rejection reason
- First-accept-wins via optimistic locking
- Configurable acceptance window (default: 2 hours)
- Re-queue with next tier if all reject or window expires
- User notified of acceptance or re-queue

#### E4-4: Referral Engine *(Phase 2)*
- Referral initiation from provider's case dashboard
- Conflict-of-interest check before sending
- Referral notification to target with case summary
- Target accepts/rejects via pool mechanism
- Tracked in `referrals` table
- No financial transaction — referral is informational only

---

### EPIC 5 — AI Communication Layer (Phase 1+2)

#### E5-1: Voice Intake (OpenAI Realtime)
- NLS phone number via Twilio routing to Lydia voice agent
- OpenAI Realtime API streaming audio, target <1.5s latency
- Lydia asks structured intake questions (category, jurisdiction, urgency)
- Call transcript stored in S3 linked to user account
- Case record created from voice intake
- Caller consent for recording collected at call start

#### E5-2: Real-Time Chat
- WebSocket chat interface with <200ms message delivery
- Lydia context: user profile, case summary, provider RAG knowledge base
- Voice message support: record → Whisper transcription → send as text
- User can reference uploaded documents inline in chat
- Chat history persisted and linked to case timeline
- Token usage tracked per message

#### E5-3: Provider Conversation Takeover *(Enhancement)*
- **TO-1:** Provider dashboard showing active AI conversations; "Take Over" button; user notified of human joining; AI pauses; "Hand Back to AI" resumes Lydia with human-exchange summary injected as context

#### E5-4: SMS Code Routing *(Enhancement)*
- Users text provider code (e.g., `ALEX123`) to NLS number
- SMS parsed, routed to that provider's AI agent via Twilio
- Provider code table and routing logic

#### E5-5: Notifications
- Channels: SMS (Twilio), email (SES), push (FCM/APNs)
- Deadline reminders at 7, 3, 1 days and day-of
- Provider alert if no response within 1 hour of acceptance
- User/provider configurable quiet hours
- Per-channel opt-in stored per user/provider
- All notifications logged with delivery status

#### E5-6: AI Paralegal *(Phase 2)*
- Explicit user authorization prompt before each outbound action
- Authorization token + action log (type, target, timestamp, user_id)
- PDF/web form filling via Playwright
- Email (SES) and SMS (Twilio) with user-reviewed content
- Outbound Twilio calls with AI-prepared talking points
- Action history displayed in user dashboard

---

### EPIC 6 — Developer Portal & Integrations (Phase 2)

#### E6-1: Developer Portal
- Developer registration separate from user/provider flows
- API key generation (up to 5 per developer with custom scopes)
- Interactive Swagger UI
- Sandbox environment with realistic mock responses
- Usage dashboard (requests, tokens consumed per key)
- Rate limiting: 1,000 req/day free tier

#### E6-2: MCP Server
- MCP endpoint at `api.nlschat.com/mcp/v1`
- Tools: `search_providers`, `submit_case`, `analyze_document`, `chat_with_lydia`
- Tool definitions published in developer portal
- API key authentication for all MCP calls
- Third-party MCP usage tracked separately

#### E6-3: Webhooks
- Register webhook URLs with event type subscriptions
- Delivery within 5 seconds of event
- HMAC-SHA256 signature header for verification
- Retry 3× with exponential backoff on non-200 responses
- Delivery log in developer portal
- Pause/re-enable without losing subscription

#### E6-4: Embeddable Widgets *(Enhancement)*
- **E-1 Chat Widget Embed:** JS snippet rendering NLS AI chat bubble on any website; configurable colors/position/welcome message; authenticated via provider API key; conversations flow into provider NLS dashboard
- **E-2 Widget Management Dashboard:** Section in developer portal for generating, configuring, managing embed codes; preview mode; usage analytics (impressions, conversations started); intake form widget

---

### EPIC 7 — Monetization & Analytics (Phase 1+2)

#### E7-1: Token Metering
- Token consumption recorded per AI interaction to `token_usage` table
- Token balance decremented in real time and displayed in dashboard
- Alert at 80% of freemium limit (in-app + email)
- Alert at 95%; block AI at 100% with upgrade prompt (in-app + email + SMS)
- CSV export of token usage per user/provider for admin

#### E7-2: Ad Auction *(Phase 2)*
- Ad campaign creation with daily budget and max CPM
- "Sponsored" label on boosted providers in search results
- Ad boost multiplier (max 10% weight) in routing algorithm
- Ad credit purchase via Stripe Checkout; depleted per impression
- Credit balance in provider dashboard with campaign pause/resume

#### E7-3: Admin Analytics *(Phase 2)*
- Role-restricted to `Admin` only
- KPI cards: total users, providers, cases this month, token consumption
- Line chart: user/provider growth over time
- Bar chart: case volume by category and jurisdiction
- Funnel: submitted → routed → accepted → resolved
- Revenue section: advertiser spend, subscription revenue, token overage

---

### EPIC 8 — Third-Party Integrations Marketplace (Phase 3)

#### E8-1: Integration Framework
- OAuth/API key credential storage (encrypted)
- Connection status tracking
- Data sync pipeline via Amazon EventBridge
- Provider integrations page: list, connect, disconnect UI

#### E8-2: CRM & Case Management Connectors
- Connectors: Clio, MyCase, PracticePanther
- Bidirectional sync: contacts, cases, notes
- Conflict resolution on concurrent updates

#### E8-3: Billing & Document Connectors
- Billing: LawPay, Headnote — sync invoices and payment status
- Document management: NetDocuments, iManage — sync document repositories

#### E8-4: Integration Monitoring
- Admin dashboard: connection status, sync errors, data volume across providers
- Provider-facing sync logs and error notifications

---

### EPIC 9 — Conversation Sharing & Social (Phase 3)

- **SH-1:** Shareable read-only links for AI conversations; PII sanitized; short URLs (`nlschat.com/s/{id}`); expiration settings; configurable scope (full or selected messages)
- **SH-2:** Share to X, Facebook, LinkedIn, WhatsApp, email, SMS; OG meta tags for rich previews; referral source tracking

---

### EPIC 10 — Shopping Cart & Service Purchasing (Phase 3, Future)

- **SC-1 Service Catalog:** Providers list services with pricing (flat fee, hourly, free consultation) and availability; displayed on profile and surfaced in AI conversations
- **SC-2 In-Platform Checkout:** Stripe-powered checkout; escrow model for dispute protection
- **SC-3 External Checkout Redirect:** Deep-link to provider booking/payment page with pre-filled client info (with consent); conversion tracking

---

## 8. Non-Functional Requirements

### Performance
| Requirement | Target |
|------------|--------|
| API p95 response time | < 300ms |
| Document AI summary | < 30 seconds |
| Provider matching | < 2 seconds |
| WebSocket message delivery | < 200ms p95 |
| Voice intake latency | < 1.5 seconds p95 |
| Webhook delivery | < 5 seconds |
| Sustained load | 100 QPS per service (Phase 1) |

### Availability & Reliability
- **Uptime SLA:** 99.9% for core services (auth, chat, case submission)
- **Database:** Multi-AZ RDS with automated failover
- **Storage:** S3 with versioning and cross-region replication for documents
- **Recovery Time Objective (RTO):** < 1 hour
- **Recovery Point Objective (RPO):** < 15 minutes

### Scalability
- ECS Fargate with auto-scaling policies (CPU/memory triggers)
- RDS Proxy for connection pooling under burst traffic
- OpenSearch with dedicated master nodes for production
- CDN (CloudFront) for all static assets and provider media

### Security
- All data encrypted at rest (SSE-S3, RDS encryption) and in transit (TLS 1.2+)
- OWASP Top 10 audit before each phase launch
- No plaintext secrets in code or environment — AWS Secrets Manager only
- PII minimization: background check results stored as pass/fail only
- HMAC-SHA256 webhook signatures
- Pre-signed S3 URLs with short TTLs
- JWT with short expiry and silent refresh

### Accessibility
- WCAG 2.1 AA compliance for all client-facing pages
- Mobile-first responsive design (320px+)
- Keyboard navigation support
- Screen reader compatible components

### Internationalisation
- Multi-jurisdiction support (jurisdictions stored as structured data, not hardcoded)
- UTC timestamps throughout; display timezone per user preference
- Language field on provider profiles (routing considers language match)
- Architecture supports multi-language UI in future phases

---

## 9. Data Architecture

The full ERD is provided in `NLS_Chat_ERD.md`. Key entities:

### Core Domain Entities
| Entity | Description |
|--------|-------------|
| `users` | Client accounts; linked to Lydia agent instance |
| `providers` | Attorney/professional accounts; linked to verification and AI config |
| `firms` | Multi-attorney organizations |
| `firm_members` | Provider–Firm membership with role (Attorney/Paralegal/Secretary) |
| `cases` | A client's legal matter from intake to resolution |
| `case_documents` | Files attached to a case |
| `conversations` | A chat thread tied to a case |
| `messages` | Individual chat messages (user, AI, or provider) |
| `provider_agents` | AI agent config (RAG docs, FAQs, intake questions, availability) |

### Routing & Matching
| Entity | Description |
|--------|-------------|
| `case_routing_attempts` | Each matching run for a case with scores and results |
| `provider_matches` | Top-N providers returned for a routing attempt |
| `referrals` | Provider-to-provider case referrals |

### Monetization
| Entity | Description |
|--------|-------------|
| `token_balances` | Current token balance per user/provider |
| `token_usage` | Per-interaction consumption log |
| `ad_campaigns` | Provider ad campaigns with budget and CPM |
| `ad_impressions` | Per-impression log for billing |

### Developer Platform
| Entity | Description |
|--------|-------------|
| `developers` | Developer accounts separate from users |
| `api_keys` | Keys per developer with scopes and rate limits |
| `webhooks` | Registered webhook endpoints with event subscriptions |
| `webhook_deliveries` | Delivery log with status and retry info |

### Industry Extensibility
| Entity | Description |
|--------|-------------|
| `industries` | Industry registry (legal, healthcare, finance, etc.) |
| `service_categories` | Categories per industry (e.g., Family Law, Corporate, or GP, Specialist) |
| `provider_credentials` | Industry-specific credentials (bar number, medical license, CPA license) |

---

## 10. API Design Principles

### REST Conventions
- All endpoints under `/v1/`
- Resources named as plural nouns: `/v1/cases`, `/v1/providers`
- HTTP verbs: `GET` (read), `POST` (create), `PUT` (replace), `PATCH` (partial update), `DELETE`
- 200 for success, 201 for created, 400 for validation error, 401 for auth, 403 for forbidden, 404 for not found, 422 for unprocessable entity, 429 for rate limit, 500 for server error
- Consistent error envelope: `{ "error": { "code": "...", "message": "...", "details": {} } }`
- Pagination via cursor (`?after=<cursor>&limit=<n>`)

### WebSocket Protocol
- Connection at `wss://api.nlschat.com/v1/ws/conversations/{conversation_id}`
- Message envelope: `{ "type": "message|typing|system|takeover", "payload": {...}, "timestamp": "ISO8601" }`
- Ping/pong keepalive every 30 seconds
- Reconnect with exponential backoff on disconnect

### OpenAPI
- Full spec auto-generated by FastAPI at `/v1/docs`
- All endpoints, schemas, and error responses documented
- Served via Swagger UI in Developer Portal

---

## 11. AI & Agent Architecture

### Lydia Agent
Lydia is the primary AI agent interacting with clients. Each user has a dedicated Lydia instance with:
- **System prompt** including user profile, active case context, jurisdiction, and prior conversation summary
- **RAG augmentation** pulling from the matched provider's knowledge base during an active consultation
- **Tool use** for date extraction, urgency classification, provider search, and document analysis
- **Context window management** via conversation summarization for long threads

### Provider AI Agent
Each provider has an AI agent (also Lydia-based) that:
- Handles initial client questions before a case is formally submitted
- Is configured with the provider's RAG knowledge base (uploaded documents, FAQs)
- Can operate in preview mode for the provider to test before going live
- Hands off to the human provider on takeover request

### AI Service Layer — Legal Domain
| Service | Description |
|---------|-------------|
| Contract Drafting/Review | Bedrock-powered document analysis and redlining |
| Document Verification | Authenticity checks and notarization routing |
| Legal Consultations | General Q&A from legal knowledge base |
| Intellectual Property | Trademark/patent routing and triage |
| Dispute Resolution | Litigation support and strategy |
| Compliance/Regulatory | Regulatory guidance and checklist |

### RAG Pipeline
1. Provider uploads document (PDF/DOCX)
2. Document chunked (512 tokens, 50-token overlap)
3. Chunks embedded via OpenAI `text-embedding-3-small`
4. Vectors stored in OpenSearch with provider namespace
5. At query time: user query embedded → KNN search → top-k chunks injected into Lydia context

---

## 12. Industry Extensibility Model

The platform is architected to support multiple professional service industries beyond legal. The extensibility model is:

### Configuration-Driven Industries
Each industry is represented as a row in the `industries` table with:
- `id`, `name` (e.g., `legal`, `healthcare`, `finance`, `real_estate`)
- `display_name`, `icon`, `active`
- `credential_type` (bar number, medical license, CPA license, etc.)
- `regulatory_body_check_url` (for license verification)
- `ai_system_prompt_prefix` (industry-specific context injected into Lydia)
- `service_categories` (linked table of categories per industry)

### Industry-Specific Configuration Points
| Component | Legal | Healthcare (Future) | Finance (Future) |
|-----------|-------|-------------------|-----------------|
| Credential Type | Bar License | Medical License | CPA / Series License |
| Regulatory Check | State Bar API | State Medical Board | FINRA / SEC |
| AI Persona | Legal advisor | Medical advisor | Financial advisor |
| Intake Categories | Family Law, Criminal, Corporate, etc. | GP, Specialist, Mental Health, etc. | Tax, Investment, Insurance, etc. |
| Form Templates | Retainer, Engagement Letter | HIPAA Consent, Intake | KYC, Investment Agreement |
| Compliance Layer | Attorney-client privilege | HIPAA | SOC 2 / SEC regulations |

### Onboarding a New Industry
1. Insert a row into `industries` with configuration
2. Add `service_categories` rows for the new industry
3. Configure AI prompt prefix and credential verification endpoint
4. Deploy industry-specific form templates
5. (Optional) Add new CRM/billing integration connectors for that industry

No code changes are required for basic industry onboarding — only data configuration.

---

## 13. Security & Compliance

### Authentication & Authorization
- AWS Cognito for identity management
- JWT short-lived access tokens (15 min) + long-lived refresh tokens (7 days)
- Role-based access control: `User`, `Provider`, `Admin`, `Developer`, `FirmAdmin`
- All API routes protected by Cognito JWT authorizer except public provider profiles

### Data Privacy
- PII minimization: background checks return pass/fail only, no raw PII stored
- Call recording consent collected before any voice intake
- Shared conversations sanitize PII before generating shareable links
- Document access via short-TTL pre-signed URLs — never publicly accessible URLs
- GDPR/CCPA-ready: user data deletion endpoint (`DELETE /v1/users/me`)

### Legal Industry Compliance
- Attorney-client privilege: chat messages are privileged communication; access strictly scoped to the case participants
- Bar license verification before any provider appears in routing pool
- Conflict-of-interest checks before referrals
- E-signature audit trail on all forms

### Infrastructure Security
- VPC with private subnets for database and internal services
- Security groups with least-privilege rules
- No SSH access to production — ECS Exec only with audit trail
- AWS WAF on API Gateway for OWASP protection
- S3 bucket policies blocking all public access
- Secrets Manager for all credentials; rotation policy enabled

---

## 14. Infrastructure & DevOps

### AWS Services Used
| Service | Purpose |
|---------|---------|
| ECS Fargate | Backend API containers |
| RDS PostgreSQL (Multi-AZ) | Primary relational database |
| RDS Proxy | Connection pooling |
| OpenSearch Service | Full-text search + vector search (RAG) |
| S3 | Object storage (documents, transcripts, media) |
| CloudFront | CDN for static assets and provider media |
| API Gateway (REST + WebSocket) | API routing, auth, rate limiting |
| Cognito | Identity and access management |
| Secrets Manager | Credentials and API keys |
| ECR | Container image registry |
| Amplify Hosting | Frontend deployment with CDN |
| SES | Transactional email |
| EventBridge | Async event routing |
| Amazon MQ | Message queuing for async workloads |
| Amazon Bedrock | Managed foundation models |
| CloudWatch + X-Ray | Monitoring and distributed tracing |

### Environments
| Environment | Purpose |
|-------------|---------|
| `development` | Local Docker Compose |
| `staging` | AWS (scaled down) — auto-deploys from `main` |
| `production` | AWS (full scale) — manual promotion from staging |

### CI/CD Pipeline
1. PR opened → GitHub Actions: lint, type-check, unit tests
2. PR merged to `main` → Docker build → push to ECR → deploy to staging ECS
3. Staging smoke tests pass → manual approval
4. Deploy to production ECS with rolling update
5. Rollback: previous ECS task definition revision

---

## 15. Phased Rollout Plan

### Phase 1 (Weeks 1–16): Core Platform
- Infrastructure (Cognito, RDS, S3, ECS, API Gateway)
- User onboarding + Lydia agent
- Dashboard + document upload + AI case summary
- Provider scraper onboarding + verification pipeline
- RAG agent configuration
- Urgency detection + provider matching algorithm
- Accept/reject pool
- Voice intake (Twilio + OpenAI Realtime)
- Real-time chat (WebSocket)
- Notifications (SMS/email/push)
- Token metering
- Phase 1 QA + load testing

**Launch Checkpoint:** Functional MVP — clients can submit cases, get matched, and consult providers

### Phase 2 (Weeks 17–28): Growth Features
- Firm multi-tenancy
- Referral engine
- AI Paralegal
- Developer portal + MCP server + webhooks
- Embeddable widgets
- Provider conversation takeover
- SMS code routing
- Provider forms + e-signatures
- Web publishing (WYSIWYG builder + AI import)
- Ad auction
- Admin analytics dashboard
- Enhanced notifications
- Phase 2 QA + load testing

**Launch Checkpoint:** Platform-ready for provider acquisition and B2B developer integrations

### Phase 3 (Weeks 29–42): Marketplace & Expansion
- Third-party integrations marketplace (Clio, MyCase, LawPay, etc.)
- Conversation sharing + social
- Shopping cart + service purchasing
- Multi-industry onboarding (healthcare, finance, etc.)
- International expansion (multi-language, multi-jurisdiction)

---

## 16. Open Questions & Risks

| # | Question / Risk | Owner | Status |
|---|-----------------|-------|--------|
| 1 | **Monetization / Ad Auction** — Alex requested separate sprint scoping for expanded algorithm-based provider ranking. | Alex + NeuralLeap | Planned for separate session |
| 2 | **Legal Constraints on In-Platform Payments** — Direct payment for legal services may trigger unauthorized practice rules in some jurisdictions. External redirect model may be required first. | Legal review | Deferred to Phase 3 |
| 3 | **State Bar API Availability** — Not all state bar databases have public APIs. Manual verification fallback needed for unsupported states. | Engineering | To be scoped in E3-2 |
| 4 | **HIPAA Compliance** — Healthcare expansion requires HIPAA BAA with AWS and end-to-end PHI handling. Not required for legal Phase 1. | Engineering + Legal | Phase 3 prerequisite |
| 5 | **OpenAI Rate Limits** — GPT-5.2 tier-2 rate limits may constrain concurrent voice + chat at scale. Fallback to Bedrock for non-real-time AI. | Engineering | Monitor in Phase 1 QA |
| 6 | **Conflict-of-Interest Check Scope** — How deep should automated conflict checks go? Name match only, or full matter history? | Alex | Requires definition |
| 7 | **Token Pricing** — What is the per-token cost pass-through to providers vs. absorbed by platform? | Alex | To be finalized before Phase 1 launch |
| 8 | **Attorney-Client Privilege on Voice** — Call transcripts stored in S3. Legal review needed on storage, access controls, and subpoena response policy. | Legal review | Phase 1 pre-launch |

---

*Document maintained by NeuralLeap. Last updated: May 1, 2026.*
