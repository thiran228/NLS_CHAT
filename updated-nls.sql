-- ==============================================================================
-- 1. IDENTITY SERVICE DATABASE
-- Source of truth for Clerk mapping and cross-service profile provisioning.
-- ==============================================================================

CREATE TABLE "identities" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL, -- The master link to Clerk
  "email" varchar UNIQUE NOT NULL,
  "roles" jsonb DEFAULT '["user"]', -- Array to handle multi-role (e.g., ['user', 'developer'])
  
  -- State flags to track successful webhook replication across databases
  "is_user_provisioned" boolean DEFAULT false,
  "is_provider_provisioned" boolean DEFAULT false,
  "is_admin_provisioned" boolean DEFAULT false,
  "is_developer_provisioned" boolean DEFAULT false,
  
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);


-- ==============================================================================
-- 2. USER SERVICE DATABASE
-- Client-side profiles. Soft-linked to Clerk via clerk_id.
-- ==============================================================================

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL,
  "full_name" varchar NOT NULL,
  "phone" varchar,
  "avatar_url" varchar,
  "jurisdiction" varchar,
  "preferred_industry_id" uuid, -- Soft link to Provider DB
  "preferred_category_id" uuid, -- Soft link to Provider DB
  "language" varchar,
  "timezone" varchar,
  "account_status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE INDEX "idx_users_clerk_id" ON "users" ("clerk_id");
CREATE INDEX "idx_users_pref_industry" ON "users" ("preferred_industry_id");


-- ==============================================================================
-- 3. PROVIDER SERVICE DATABASE
-- Supply-side catalog (Professionals, Firms, Services).
-- ==============================================================================

CREATE TABLE "industries" (
  "id" uuid PRIMARY KEY,
  "name" varchar UNIQUE,
  "display_name" varchar NOT NULL,
  "icon_url" varchar,
  "credential_label" varchar,
  "regulatory_check_url" text,
  "ai_system_prompt_prefix" text,
  "active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "service_categories" (
  "id" uuid PRIMARY KEY,
  "industry_id" uuid NOT NULL REFERENCES "industries"("id") ON DELETE CASCADE,
  "name" varchar NOT NULL,
  "slug" varchar UNIQUE NOT NULL,
  "icon" varchar,
  "active" boolean DEFAULT true,
  "sort_order" int DEFAULT 0
);

CREATE TABLE "providers" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL, -- Soft link to Identity/Clerk
  "industry_id" uuid NOT NULL REFERENCES "industries"("id"),
  "slug" varchar UNIQUE NOT NULL,
  "full_name" varchar NOT NULL,
  "title" varchar,
  "bio" text,
  "photo_url" varchar,
  "specialties" jsonb,
  "jurisdictions" jsonb,
  "languages" jsonb,
  "is_published" boolean DEFAULT false,
  "rating_avg" numeric,
  "rating_count" int DEFAULT 0,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "firms" (
  "id" uuid PRIMARY KEY,
  "name" varchar NOT NULL,
  "slug" varchar UNIQUE NOT NULL,
  "admin_provider_id" uuid NOT NULL REFERENCES "providers"("id"),
  "industry_id" uuid NOT NULL REFERENCES "industries"("id"),
  "account_status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "firm_members" (
  "id" uuid PRIMARY KEY,
  "firm_id" uuid NOT NULL REFERENCES "firms"("id") ON DELETE CASCADE,
  "provider_id" uuid NOT NULL REFERENCES "providers"("id") ON DELETE CASCADE,
  "role" varchar NOT NULL,
  "can_accept_cases" boolean DEFAULT false,
  "joined_at" timestamptz DEFAULT (now())
);

CREATE TABLE "provider_services" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL REFERENCES "providers"("id") ON DELETE CASCADE,
  "service_category_id" uuid REFERENCES "service_categories"("id"),
  "name" varchar NOT NULL,
  "price_usd" numeric,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "provider_verifications" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL REFERENCES "providers"("id") ON DELETE CASCADE,
  "status" varchar DEFAULT 'pending',
  "id_check_status" varchar,
  "background_check_status" varchar,
  "fully_verified_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "integrations" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL REFERENCES "providers"("id") ON DELETE CASCADE,
  "connector_name" varchar NOT NULL,
  "status" varchar DEFAULT 'disconnected',
  "credentials_encrypted" text NOT NULL,
  "connected_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_providers_clerk_id" ON "providers" ("clerk_id");
CREATE INDEX "idx_providers_industry" ON "providers" ("industry_id");


-- ==============================================================================
-- 4. ADMIN SERVICE DATABASE
-- Internal operations, access control, and platform audit logs.
-- ==============================================================================

CREATE TABLE "admins" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL,
  "role" varchar NOT NULL,
  "permissions" jsonb,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "audit_logs" (
  "id" uuid PRIMARY KEY,
  "actor_id" varchar NOT NULL, -- Clerk ID of whoever took the action
  "action" varchar NOT NULL,
  "resource_type" varchar,
  "resource_id" uuid, -- Soft link to any service's primary key
  "before_state" jsonb,
  "after_state" jsonb,
  "created_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_audit_actor" ON "audit_logs" ("actor_id");
CREATE INDEX "idx_audit_resource" ON "audit_logs" ("resource_id");


-- ==============================================================================
-- 5. DEVELOPER SERVICE DATABASE
-- External API access, B2B embeds, and webhooks.
-- ==============================================================================

CREATE TABLE "developers" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL,
  "company_name" varchar,
  "account_status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "api_keys" (
  "id" uuid PRIMARY KEY,
  "developer_id" uuid NOT NULL REFERENCES "developers"("id") ON DELETE CASCADE,
  "key_hash" varchar UNIQUE NOT NULL,
  "rate_limit_per_day" int DEFAULT 1000,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "webhooks" (
  "id" uuid PRIMARY KEY,
  "developer_id" uuid NOT NULL REFERENCES "developers"("id") ON DELETE CASCADE,
  "url" varchar NOT NULL,
  "secret_hash" varchar NOT NULL,
  "event_subscriptions" jsonb NOT NULL,
  "created_at" timestamptz DEFAULT (now())
);


-- ==============================================================================
-- 6. AI AGENT SERVICE DATABASE
-- RAG document management and provider-specific LLM parameters.
-- ==============================================================================

CREATE TABLE "provider_agents" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL, -- Soft link to Provider DB
  "agent_name" varchar,
  "system_prompt_override" text,
  "intake_questions" jsonb,
  "is_published" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "agent_knowledge_docs" (
  "id" uuid PRIMARY KEY,
  "provider_agent_id" uuid NOT NULL REFERENCES "provider_agents"("id") ON DELETE CASCADE,
  "s3_key" varchar NOT NULL,
  "processing_status" varchar DEFAULT 'pending',
  "indexed_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_agents_provider_id" ON "provider_agents" ("provider_id");


-- ==============================================================================
-- 7. CASE SERVICE DATABASE
-- The transaction/messaging engine. Highly dependent on soft links.
-- ==============================================================================

CREATE TABLE "cases" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL, -- Soft link to User DB
  "industry_id" uuid NOT NULL, -- Soft link to Provider DB
  "assigned_provider_id" uuid, -- Soft link to Provider DB
  "assigned_firm_id" uuid, -- Soft link to Provider DB
  "status" varchar DEFAULT 'draft',
  "ai_summary" text,
  "submitted_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "case_documents" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid NOT NULL REFERENCES "cases"("id") ON DELETE CASCADE,
  "uploaded_by_clerk_id" varchar NOT NULL, -- Soft link back to Identity
  "s3_key" varchar NOT NULL,
  "processing_status" varchar DEFAULT 'pending',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "conversations" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid REFERENCES "cases"("id") ON DELETE CASCADE,
  "user_id" uuid NOT NULL, -- Soft link
  "provider_id" uuid, -- Soft link
  "ai_active" boolean DEFAULT true,
  "status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "messages" (
  "id" uuid PRIMARY KEY,
  "conversation_id" uuid NOT NULL REFERENCES "conversations"("id") ON DELETE CASCADE,
  "sender_id" varchar NOT NULL, -- Clerk ID (user/provider) or 'system'
  "content" text,
  "created_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_cases_user_id" ON "cases" ("user_id");
CREATE INDEX "idx_cases_provider_id" ON "cases" ("assigned_provider_id");
CREATE INDEX "idx_conversations_user" ON "conversations" ("user_id");
CREATE INDEX "idx_messages_sender" ON "messages" ("sender_id");


-- ==============================================================================
-- 8. NOTIFICATION SERVICE DATABASE
-- Agnostic dispatch engine for emails, SMS, and in-app alerts.
-- ==============================================================================

CREATE TABLE "notification_preferences" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar UNIQUE NOT NULL, -- Unifies all user types via Clerk ID
  "email_enabled" boolean DEFAULT true,
  "sms_enabled" boolean DEFAULT true,
  "push_enabled" boolean DEFAULT true,
  "quiet_hours" jsonb,
  "updated_at" timestamptz
);

CREATE TABLE "notifications" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar NOT NULL,
  "notification_type" varchar NOT NULL,
  "channel" varchar NOT NULL,
  "subject" varchar,
  "body" text,
  "status" varchar DEFAULT 'queued',
  "reference_id" uuid, -- Soft link to a case/message
  "created_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_notifications_clerk" ON "notifications" ("clerk_id");


-- ==============================================================================
-- 9. BILLING SERVICE DATABASE
-- LLM token tracking, Stripe integrations, and payouts.
-- ==============================================================================

CREATE TABLE "token_balances" (
  "id" uuid PRIMARY KEY,
  "owner_id" uuid NOT NULL, -- Soft link to user_id or firm_id
  "owner_type" varchar NOT NULL, -- 'user' or 'firm'
  "balance_remaining" bigint NOT NULL,
  "updated_at" timestamptz
);

CREATE TABLE "token_usage" (
  "id" uuid PRIMARY KEY,
  "owner_id" uuid NOT NULL,
  "owner_type" varchar NOT NULL,
  "conversation_id" uuid, -- Soft link to Case DB
  "total_tokens" int NOT NULL,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "subscriptions" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar NOT NULL, -- The identity paying the bill
  "plan" varchar NOT NULL,
  "stripe_customer_id" varchar,
  "status" varchar,
  "current_period_end" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "orders" (
  "id" uuid PRIMARY KEY,
  "clerk_id" varchar NOT NULL,
  "case_id" uuid, -- Soft link to Case DB
  "amount_usd" numeric NOT NULL,
  "stripe_payment_intent_id" varchar,
  "status" varchar DEFAULT 'pending',
  "created_at" timestamptz DEFAULT (now())
);

CREATE INDEX "idx_billing_owner" ON "token_balances" ("owner_id", "owner_type");
CREATE INDEX "idx_billing_clerk" ON "subscriptions" ("clerk_id");