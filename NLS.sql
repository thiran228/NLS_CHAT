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
  "industry_id" uuid NOT NULL,
  "name" varchar NOT NULL,
  "slug" varchar UNIQUE NOT NULL,
  "icon" varchar,
  "active" boolean DEFAULT true,
  "sort_order" int DEFAULT 0
);

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY,
  "cognito_sub" varchar UNIQUE NOT NULL,
  "email" varchar UNIQUE NOT NULL,
  "full_name" varchar NOT NULL,
  "phone" varchar,
  "avatar_url" varchar,
  "jurisdiction" varchar,
  "preferred_industry_id" uuid,
  "preferred_category_id" uuid,
  "language" varchar,
  "timezone" varchar,
  "account_status" varchar DEFAULT 'active',
  "email_verified_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "providers" (
  "id" uuid PRIMARY KEY,
  "user_account_id" uuid NOT NULL,
  "industry_id" uuid NOT NULL,
  "slug" varchar UNIQUE NOT NULL,
  "full_name" varchar NOT NULL,
  "title" varchar,
  "bio" text,
  "photo_url" varchar,
  "firm_name" varchar,
  "specialties" jsonb,
  "jurisdictions" jsonb,
  "languages" jsonb,
  "linkedin_url" varchar,
  "website_url" varchar,
  "source_url" varchar,
  "provider_code" varchar UNIQUE,
  "account_status" varchar DEFAULT 'onboarding',
  "is_published" boolean DEFAULT false,
  "rating_avg" numeric,
  "rating_count" int DEFAULT 0,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "admins" (
  "id" uuid PRIMARY KEY,
  "user_account_id" uuid NOT NULL,
  "role" varchar NOT NULL,
  "permissions" jsonb,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "developers" (
  "id" uuid PRIMARY KEY,
  "user_account_id" uuid NOT NULL,
  "company_name" varchar,
  "website_url" varchar,
  "account_status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "provider_credentials" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "industry_id" uuid NOT NULL,
  "credential_type" varchar NOT NULL,
  "credential_number" varchar NOT NULL,
  "issuing_authority" varchar,
  "jurisdiction_code" varchar,
  "issued_date" date,
  "expiry_date" date,
  "verified" boolean DEFAULT false,
  "verified_at" timestamptz
);

CREATE TABLE "provider_verifications" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "status" varchar DEFAULT 'pending',
  "id_check_provider" varchar,
  "id_check_reference" varchar,
  "id_check_status" varchar,
  "background_check_provider" varchar,
  "background_check_reference" varchar,
  "background_check_status" varchar,
  "admin_override_by" uuid,
  "admin_override_reason" text,
  "id_verified_at" timestamptz,
  "fully_verified_at" timestamptz,
  "rejected_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "verification_badges" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "badge_type" varchar NOT NULL,
  "active" boolean DEFAULT true,
  "issued_at" timestamptz DEFAULT (now()),
  "expires_at" timestamptz
);

CREATE TABLE "firms" (
  "id" uuid PRIMARY KEY,
  "name" varchar NOT NULL,
  "slug" varchar UNIQUE NOT NULL,
  "website_url" varchar,
  "logo_url" varchar,
  "admin_provider_id" uuid NOT NULL,
  "industry_id" uuid NOT NULL,
  "account_status" varchar DEFAULT 'active',
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "firm_members" (
  "id" uuid PRIMARY KEY,
  "firm_id" uuid NOT NULL,
  "provider_id" uuid NOT NULL,
  "role" varchar NOT NULL,
  "can_accept_cases" boolean DEFAULT false,
  "can_view_cases" boolean DEFAULT true,
  "can_manage_calendar" boolean DEFAULT false,
  "joined_at" timestamptz DEFAULT (now()),
  "removed_at" timestamptz
);

CREATE TABLE "provider_agents" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "agent_name" varchar,
  "system_prompt_override" text,
  "intake_questions" jsonb,
  "availability" jsonb,
  "is_published" boolean DEFAULT false,
  "preview_mode" boolean DEFAULT true,
  "published_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "agent_knowledge_docs" (
  "id" uuid PRIMARY KEY,
  "provider_agent_id" uuid NOT NULL,
  "filename" varchar NOT NULL,
  "s3_key" varchar NOT NULL,
  "file_size_bytes" bigint,
  "mime_type" varchar,
  "processing_status" varchar DEFAULT 'pending',
  "chunk_count" int,
  "indexed_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "agent_faqs" (
  "id" uuid PRIMARY KEY,
  "provider_agent_id" uuid NOT NULL,
  "question" text NOT NULL,
  "answer" text NOT NULL,
  "sort_order" int DEFAULT 0,
  "active" boolean DEFAULT true
);

CREATE TABLE "cases" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "industry_id" uuid NOT NULL,
  "service_category_id" uuid,
  "title" varchar,
  "description" text,
  "jurisdiction" varchar,
  "status" varchar DEFAULT 'draft',
  "urgency_level" varchar,
  "intake_channel" varchar,
  "assigned_provider_id" uuid,
  "assigned_firm_id" uuid,
  "ai_summary" text,
  "extracted_dates" jsonb,
  "extracted_parties" jsonb,
  "user_edited_summary" boolean DEFAULT false,
  "submitted_at" timestamptz,
  "matched_at" timestamptz,
  "resolved_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "case_documents" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid NOT NULL,
  "uploaded_by_user_id" uuid,
  "filename" varchar NOT NULL,
  "s3_key" varchar NOT NULL,
  "file_size_bytes" bigint,
  "mime_type" varchar,
  "document_type" varchar,
  "ai_analysis" text,
  "processing_status" varchar DEFAULT 'pending',
  "analyzed_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "case_routing_attempts" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid NOT NULL,
  "attempt_number" int NOT NULL DEFAULT 1,
  "status" varchar DEFAULT 'pending',
  "trigger_reason" varchar,
  "expires_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "resolved_at" timestamptz
);

CREATE TABLE "provider_match_scores" (
  "id" uuid PRIMARY KEY,
  "routing_attempt_id" uuid NOT NULL,
  "provider_id" uuid NOT NULL,
  "score_total" numeric NOT NULL,
  "score_specialty" numeric,
  "score_jurisdiction" numeric,
  "score_availability" numeric,
  "score_rating" numeric,
  "score_boost" numeric,
  "rank" int NOT NULL,
  "status" varchar DEFAULT 'pending',
  "rejection_reason" text,
  "notified_at" timestamptz,
  "responded_at" timestamptz
);

CREATE TABLE "referrals" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid NOT NULL,
  "source_provider_id" uuid NOT NULL,
  "target_provider_id" uuid NOT NULL,
  "status" varchar DEFAULT 'pending',
  "note" text,
  "conflict_check_passed" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT (now()),
  "responded_at" timestamptz
);

CREATE TABLE "conversations" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid,
  "user_id" uuid NOT NULL,
  "provider_id" uuid,
  "conversation_type" varchar,
  "status" varchar DEFAULT 'active',
  "ai_active" boolean DEFAULT true,
  "taken_over_by" uuid,
  "taken_over_at" timestamptz,
  "handed_back_at" timestamptz,
  "handback_summary" text,
  "last_message_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "messages" (
  "id" uuid PRIMARY KEY,
  "conversation_id" uuid NOT NULL,
  "sender_type" varchar NOT NULL,
  "sender_id" uuid,
  "content" text,
  "content_type" varchar DEFAULT 'text',
  "s3_key" varchar,
  "transcription" text,
  "document_refs" jsonb,
  "tokens_used" int DEFAULT 0,
  "is_edited" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "voice_calls" (
  "id" uuid PRIMARY KEY,
  "case_id" uuid,
  "user_id" uuid NOT NULL,
  "twilio_call_sid" varchar UNIQUE NOT NULL,
  "twilio_phone_number" varchar,
  "caller_phone" varchar,
  "status" varchar,
  "duration_seconds" int,
  "transcript_s3_key" varchar,
  "consent_recorded" boolean DEFAULT false,
  "started_at" timestamptz,
  "ended_at" timestamptz
);

CREATE TABLE "shared_conversations" (
  "id" uuid PRIMARY KEY,
  "conversation_id" uuid NOT NULL,
  "created_by_user_id" uuid NOT NULL,
  "share_token" varchar UNIQUE NOT NULL,
  "pii_sanitized" boolean DEFAULT true,
  "full_conversation" boolean DEFAULT true,
  "selected_message_ids" jsonb,
  "expires_at" timestamptz,
  "view_count" int DEFAULT 0,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "notification_preferences" (
  "id" uuid PRIMARY KEY,
  "recipient_id" uuid NOT NULL,
  "recipient_type" varchar NOT NULL,
  "email_enabled" boolean DEFAULT true,
  "sms_enabled" boolean DEFAULT true,
  "push_enabled" boolean DEFAULT true,
  "in_app_enabled" boolean DEFAULT true,
  "quiet_hours" jsonb,
  "updated_at" timestamptz
);

CREATE TABLE "notifications" (
  "id" uuid PRIMARY KEY,
  "recipient_id" uuid NOT NULL,
  "recipient_type" varchar NOT NULL,
  "notification_type" varchar NOT NULL,
  "channel" varchar NOT NULL,
  "subject" varchar,
  "body" text,
  "status" varchar DEFAULT 'queued',
  "external_message_id" varchar,
  "reference_id" uuid,
  "reference_type" varchar,
  "scheduled_at" timestamptz,
  "sent_at" timestamptz,
  "delivered_at" timestamptz,
  "retry_count" int DEFAULT 0,
  "failure_reason" text,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "token_balances" (
  "id" uuid PRIMARY KEY,
  "owner_id" uuid NOT NULL,
  "owner_type" varchar NOT NULL,
  "balance_total" bigint NOT NULL,
  "balance_used" bigint DEFAULT 0,
  "balance_remaining" bigint NOT NULL,
  "plan_tier" varchar,
  "reset_at" timestamptz,
  "updated_at" timestamptz
);

CREATE TABLE "token_usage" (
  "id" uuid PRIMARY KEY,
  "owner_id" uuid NOT NULL,
  "owner_type" varchar NOT NULL,
  "conversation_id" uuid,
  "message_id" uuid,
  "model_name" varchar,
  "prompt_tokens" int DEFAULT 0,
  "completion_tokens" int DEFAULT 0,
  "total_tokens" int NOT NULL,
  "cost_usd" numeric,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "subscriptions" (
  "id" uuid PRIMARY KEY,
  "owner_id" uuid NOT NULL,
  "owner_type" varchar NOT NULL,
  "plan" varchar NOT NULL,
  "stripe_subscription_id" varchar,
  "stripe_customer_id" varchar,
  "status" varchar,
  "current_period_start" timestamptz,
  "current_period_end" timestamptz,
  "cancelled_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "ad_campaigns" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "name" varchar NOT NULL,
  "daily_budget_usd" numeric NOT NULL,
  "max_cpm_usd" numeric NOT NULL,
  "credits_remaining" numeric NOT NULL,
  "stripe_payment_intent_id" varchar,
  "status" varchar DEFAULT 'active',
  "boost_multiplier" numeric DEFAULT 0.05,
  "target_categories" jsonb,
  "target_jurisdictions" jsonb,
  "start_date" timestamptz,
  "end_date" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "ad_impressions" (
  "id" uuid PRIMARY KEY,
  "campaign_id" uuid NOT NULL,
  "case_id" uuid,
  "user_id" uuid,
  "cpm_charged" numeric,
  "cost_usd" numeric,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "api_keys" (
  "id" uuid PRIMARY KEY,
  "developer_id" uuid NOT NULL,
  "name" varchar NOT NULL,
  "key_hash" varchar UNIQUE NOT NULL,
  "key_prefix" varchar NOT NULL,
  "scopes" jsonb,
  "rate_limit_per_day" int DEFAULT 1000,
  "requests_today" bigint DEFAULT 0,
  "requests_total" bigint DEFAULT 0,
  "tokens_consumed_total" bigint DEFAULT 0,
  "is_active" boolean DEFAULT true,
  "last_used_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "expires_at" timestamptz
);

CREATE TABLE "webhooks" (
  "id" uuid PRIMARY KEY,
  "developer_id" uuid NOT NULL,
  "name" varchar,
  "url" varchar NOT NULL,
  "secret_hash" varchar NOT NULL,
  "event_subscriptions" jsonb NOT NULL,
  "is_active" boolean DEFAULT true,
  "consecutive_failures" int DEFAULT 0,
  "last_success_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "webhook_deliveries" (
  "id" uuid PRIMARY KEY,
  "webhook_id" uuid NOT NULL,
  "event_type" varchar NOT NULL,
  "reference_id" uuid,
  "http_status" int,
  "response_body" text,
  "success" boolean NOT NULL,
  "attempt_number" int DEFAULT 1,
  "delivered_at" timestamptz,
  "next_retry_at" timestamptz
);

CREATE TABLE "embed_widgets" (
  "id" uuid PRIMARY KEY,
  "developer_id" uuid NOT NULL,
  "provider_id" uuid,
  "name" varchar NOT NULL,
  "widget_type" varchar,
  "config" jsonb,
  "api_key_id" uuid,
  "impressions_total" bigint DEFAULT 0,
  "conversations_started" bigint DEFAULT 0,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "integrations" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "connector_name" varchar NOT NULL,
  "connector_type" varchar,
  "auth_type" varchar,
  "credentials_encrypted" text NOT NULL,
  "status" varchar DEFAULT 'disconnected',
  "last_error" text,
  "last_sync_at" timestamptz,
  "token_expires_at" timestamptz,
  "connected_at" timestamptz,
  "updated_at" timestamptz
);

CREATE TABLE "integration_sync_logs" (
  "id" uuid PRIMARY KEY,
  "integration_id" uuid NOT NULL,
  "sync_type" varchar,
  "direction" varchar,
  "records_synced" int DEFAULT 0,
  "records_failed" int DEFAULT 0,
  "error_detail" text,
  "started_at" timestamptz DEFAULT (now()),
  "completed_at" timestamptz
);

CREATE TABLE "form_templates" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "industry_id" uuid NOT NULL,
  "name" varchar NOT NULL,
  "template_type" varchar,
  "fields" jsonb NOT NULL,
  "is_published" boolean DEFAULT false,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "form_submissions" (
  "id" uuid PRIMARY KEY,
  "form_template_id" uuid NOT NULL,
  "case_id" uuid,
  "submitted_by_user_id" uuid NOT NULL,
  "field_values" jsonb,
  "status" varchar DEFAULT 'pending',
  "pdf_s3_key" varchar,
  "esignature_provider" varchar,
  "esignature_reference" varchar,
  "sent_at" timestamptz,
  "signed_at" timestamptz,
  "completed_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "provider_pages" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "template_name" varchar,
  "page_sections" jsonb,
  "is_published" boolean DEFAULT false,
  "custom_domain" varchar,
  "seo_title" varchar,
  "seo_description" text,
  "og_data" jsonb,
  "jsonld_schema" text,
  "view_count" int DEFAULT 0,
  "published_at" timestamptz,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "provider_media" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "media_type" varchar,
  "filename" varchar NOT NULL,
  "s3_key" varchar NOT NULL,
  "cloudfront_url" varchar,
  "file_size_bytes" bigint,
  "mime_type" varchar,
  "caption" varchar,
  "sort_order" int DEFAULT 0,
  "is_public" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "reviews" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "case_id" uuid NOT NULL,
  "reviewer_user_id" uuid NOT NULL,
  "rating" int NOT NULL,
  "comment" text,
  "is_verified_client" boolean DEFAULT false,
  "is_flagged" boolean DEFAULT false,
  "flag_reason" varchar,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "audit_logs" (
  "id" uuid PRIMARY KEY,
  "actor_type" varchar NOT NULL,
  "actor_id" uuid,
  "action" varchar NOT NULL,
  "resource_type" varchar,
  "resource_id" uuid,
  "before_state" jsonb,
  "after_state" jsonb,
  "ip_address" varchar,
  "user_agent" varchar,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "analytics_events" (
  "id" uuid PRIMARY KEY,
  "event_name" varchar NOT NULL,
  "user_id" uuid,
  "provider_id" uuid,
  "case_id" uuid,
  "industry_id" uuid,
  "properties" jsonb,
  "source" varchar,
  "utm_source" varchar,
  "utm_medium" varchar,
  "utm_campaign" varchar,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "provider_services" (
  "id" uuid PRIMARY KEY,
  "provider_id" uuid NOT NULL,
  "service_category_id" uuid,
  "name" varchar NOT NULL,
  "description" text,
  "pricing_type" varchar,
  "price_usd" numeric,
  "currency" varchar DEFAULT 'USD',
  "duration_minutes" int,
  "available_online" boolean DEFAULT true,
  "checkout_type" varchar,
  "external_checkout_url" varchar,
  "is_active" boolean DEFAULT true,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz
);

CREATE TABLE "orders" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "provider_service_id" uuid NOT NULL,
  "case_id" uuid,
  "status" varchar DEFAULT 'pending',
  "amount_usd" numeric NOT NULL,
  "stripe_payment_intent_id" varchar,
  "stripe_checkout_session_id" varchar,
  "notes" text,
  "paid_at" timestamptz,
  "completed_at" timestamptz,
  "created_at" timestamptz DEFAULT (now())
);

COMMENT ON COLUMN "industries"."name" IS 'legal, healthcare, finance, real_estate';

COMMENT ON COLUMN "industries"."credential_label" IS 'Bar Number, License No, etc.';

COMMENT ON COLUMN "industries"."regulatory_check_url" IS 'State bar API, Medical Board API, etc.';

COMMENT ON COLUMN "industries"."ai_system_prompt_prefix" IS 'Injected into Lydia system prompt at runtime';

COMMENT ON COLUMN "service_categories"."name" IS 'Family Law, Corporate, GP, Specialist, etc.';

COMMENT ON COLUMN "users"."cognito_sub" IS 'AWS Cognito user sub';

COMMENT ON COLUMN "users"."jurisdiction" IS 'Primary jurisdiction code';

COMMENT ON COLUMN "users"."language" IS 'ISO 639-1';

COMMENT ON COLUMN "users"."timezone" IS 'IANA timezone';

COMMENT ON COLUMN "users"."account_status" IS 'active, suspended, deleted';

COMMENT ON COLUMN "providers"."user_account_id" IS 'Cognito-backed account';

COMMENT ON COLUMN "providers"."slug" IS 'URL slug for /p/{slug}';

COMMENT ON COLUMN "providers"."specialties" IS 'Array of service_category slugs';

COMMENT ON COLUMN "providers"."jurisdictions" IS 'Array of jurisdiction codes';

COMMENT ON COLUMN "providers"."languages" IS 'Array of ISO 639-1 codes';

COMMENT ON COLUMN "providers"."source_url" IS 'Scraped from URL';

COMMENT ON COLUMN "providers"."provider_code" IS 'SMS routing code e.g. ALEX123';

COMMENT ON COLUMN "providers"."account_status" IS 'active, suspended, onboarding';

COMMENT ON COLUMN "admins"."role" IS 'super_admin, moderator, support';

COMMENT ON COLUMN "developers"."account_status" IS 'active, suspended';

COMMENT ON COLUMN "provider_credentials"."credential_type" IS 'bar_license, medical_license, cpa_license';

COMMENT ON COLUMN "provider_credentials"."issuing_authority" IS 'State / Board name';

COMMENT ON COLUMN "provider_verifications"."status" IS 'pending, id_verified, fully_verified, rejected';

COMMENT ON COLUMN "provider_verifications"."id_check_provider" IS 'stripe_identity, persona';

COMMENT ON COLUMN "provider_verifications"."id_check_status" IS 'pass, fail, pending';

COMMENT ON COLUMN "provider_verifications"."background_check_provider" IS 'checkr';

COMMENT ON COLUMN "provider_verifications"."background_check_status" IS 'pass, fail, pending';

COMMENT ON COLUMN "verification_badges"."badge_type" IS 'identity_verified, background_checked, bar_verified';

COMMENT ON COLUMN "firms"."account_status" IS 'active, suspended';

COMMENT ON COLUMN "firm_members"."role" IS 'attorney, paralegal, secretary';

COMMENT ON COLUMN "provider_agents"."intake_questions" IS 'Array of { question, required }';

COMMENT ON COLUMN "provider_agents"."availability" IS '{ mon: [{ start, end }], ... }';

COMMENT ON COLUMN "agent_knowledge_docs"."processing_status" IS 'pending, processing, indexed, failed';

COMMENT ON COLUMN "cases"."status" IS 'draft, submitted, routing, matched, active, resolved, closed, abandoned';

COMMENT ON COLUMN "cases"."urgency_level" IS 'P0 (<24h), P1 (<72h), P2 (<2wk), P3 (none)';

COMMENT ON COLUMN "cases"."intake_channel" IS 'web, voice, sms, widget';

COMMENT ON COLUMN "cases"."extracted_dates" IS 'Array of { date, classification }';

COMMENT ON COLUMN "case_documents"."document_type" IS 'contract, id, court_order, other';

COMMENT ON COLUMN "case_documents"."processing_status" IS 'pending, analyzed, failed';

COMMENT ON COLUMN "case_routing_attempts"."status" IS 'pending, sent, accepted, expired, no_accepts';

COMMENT ON COLUMN "case_routing_attempts"."trigger_reason" IS 'initial, re_queue, referral';

COMMENT ON COLUMN "provider_match_scores"."score_specialty" IS 'Weight: 40%';

COMMENT ON COLUMN "provider_match_scores"."score_jurisdiction" IS 'Weight: 25%';

COMMENT ON COLUMN "provider_match_scores"."score_availability" IS 'Weight: 15%';

COMMENT ON COLUMN "provider_match_scores"."score_rating" IS 'Weight: 10%';

COMMENT ON COLUMN "provider_match_scores"."score_boost" IS 'Ad boost weight: 10%';

COMMENT ON COLUMN "provider_match_scores"."status" IS 'pending, accepted, rejected, expired';

COMMENT ON COLUMN "referrals"."status" IS 'pending, accepted, rejected';

COMMENT ON COLUMN "conversations"."provider_id" IS 'NULL = AI-only conversation';

COMMENT ON COLUMN "conversations"."conversation_type" IS 'intake, consultation, follow_up';

COMMENT ON COLUMN "conversations"."status" IS 'active, paused, closed';

COMMENT ON COLUMN "conversations"."ai_active" IS 'False = human takeover in progress';

COMMENT ON COLUMN "conversations"."handback_summary" IS 'Summary injected into AI context on hand-back';

COMMENT ON COLUMN "messages"."sender_type" IS 'user, provider, ai, system';

COMMENT ON COLUMN "messages"."sender_id" IS 'users.id or providers.id';

COMMENT ON COLUMN "messages"."content_type" IS 'text, audio, document_ref, system_event';

COMMENT ON COLUMN "messages"."s3_key" IS 'Audio file S3 key if content_type = audio';

COMMENT ON COLUMN "messages"."transcription" IS 'Whisper transcript of audio message';

COMMENT ON COLUMN "messages"."document_refs" IS 'Array of case_document IDs referenced inline';

COMMENT ON COLUMN "voice_calls"."status" IS 'in_progress, completed, failed, no_answer';

COMMENT ON COLUMN "shared_conversations"."full_conversation" IS 'False = selected messages only';

COMMENT ON COLUMN "notification_preferences"."recipient_id" IS 'users.id or providers.id';

COMMENT ON COLUMN "notification_preferences"."recipient_type" IS 'user, provider';

COMMENT ON COLUMN "notification_preferences"."quiet_hours" IS '{ start: "22:00", end: "08:00", tz: "America/New_York" }';

COMMENT ON COLUMN "notifications"."recipient_id" IS 'users.id or providers.id';

COMMENT ON COLUMN "notifications"."recipient_type" IS 'user, provider';

COMMENT ON COLUMN "notifications"."notification_type" IS 'case_matched, deadline_reminder, takeover, new_message, token_alert';

COMMENT ON COLUMN "notifications"."channel" IS 'email, sms, push, in_app';

COMMENT ON COLUMN "notifications"."status" IS 'queued, sent, delivered, failed';

COMMENT ON COLUMN "notifications"."external_message_id" IS 'Twilio SID or SES Message ID';

COMMENT ON COLUMN "notifications"."reference_id" IS 'case_id, conversation_id, etc.';

COMMENT ON COLUMN "token_balances"."owner_id" IS 'users.id or firms.id';

COMMENT ON COLUMN "token_balances"."owner_type" IS 'user, firm';

COMMENT ON COLUMN "token_balances"."plan_tier" IS 'freemium, individual, firm';

COMMENT ON COLUMN "token_balances"."reset_at" IS 'Monthly reset date';

COMMENT ON COLUMN "token_usage"."owner_id" IS 'users.id or firms.id';

COMMENT ON COLUMN "token_usage"."owner_type" IS 'user, firm';

COMMENT ON COLUMN "token_usage"."model_name" IS 'gpt-5.2, bedrock-claude, whisper, etc.';

COMMENT ON COLUMN "subscriptions"."owner_id" IS 'users.id, firms.id, or providers.id';

COMMENT ON COLUMN "subscriptions"."owner_type" IS 'user, firm, provider';

COMMENT ON COLUMN "subscriptions"."plan" IS 'freemium, pro, firm_starter, firm_pro';

COMMENT ON COLUMN "subscriptions"."status" IS 'active, past_due, cancelled';

COMMENT ON COLUMN "ad_campaigns"."status" IS 'active, paused, exhausted, cancelled';

COMMENT ON COLUMN "ad_campaigns"."boost_multiplier" IS 'Max 0.10 (10%)';

COMMENT ON COLUMN "ad_campaigns"."target_categories" IS 'Array of service_category slugs';

COMMENT ON COLUMN "ad_campaigns"."target_jurisdictions" IS 'Array of jurisdiction codes';

COMMENT ON COLUMN "api_keys"."key_hash" IS 'SHA-256 hash; never store plaintext';

COMMENT ON COLUMN "api_keys"."key_prefix" IS 'First 8 chars for display e.g. nlsk_abc1';

COMMENT ON COLUMN "api_keys"."scopes" IS 'Array: search_providers, submit_case, analyze_document, chat';

COMMENT ON COLUMN "webhooks"."secret_hash" IS 'HMAC-SHA256 signing secret (hashed)';

COMMENT ON COLUMN "webhooks"."event_subscriptions" IS 'Array: case.matched, case.resolved, provider.verified';

COMMENT ON COLUMN "embed_widgets"."widget_type" IS 'chat, intake_form';

COMMENT ON COLUMN "embed_widgets"."config" IS '{ primaryColor, position, welcomeMessage }';

COMMENT ON COLUMN "integrations"."connector_name" IS 'clio, mycase, practicepanther, lawpay, netdocuments';

COMMENT ON COLUMN "integrations"."connector_type" IS 'crm, billing, document_mgmt, calendar';

COMMENT ON COLUMN "integrations"."auth_type" IS 'oauth2, api_key';

COMMENT ON COLUMN "integrations"."credentials_encrypted" IS 'AES-256 encrypted JSON; key in AWS Secrets Manager';

COMMENT ON COLUMN "integrations"."status" IS 'connected, disconnected, error';

COMMENT ON COLUMN "integration_sync_logs"."sync_type" IS 'contacts, cases, invoices, documents';

COMMENT ON COLUMN "integration_sync_logs"."direction" IS 'inbound, outbound, bidirectional';

COMMENT ON COLUMN "form_templates"."template_type" IS 'intake, retainer, engagement_letter, consent, custom';

COMMENT ON COLUMN "form_templates"."fields" IS 'Array of { id, label, type, required, options }';

COMMENT ON COLUMN "form_submissions"."field_values" IS '{ fieldId: value }';

COMMENT ON COLUMN "form_submissions"."status" IS 'pending, signed, completed, expired';

COMMENT ON COLUMN "form_submissions"."esignature_provider" IS 'docusign, signwell';

COMMENT ON COLUMN "provider_pages"."page_sections" IS 'Array of { type, content, sort_order }';

COMMENT ON COLUMN "provider_media"."media_type" IS 'photo, document, video';

COMMENT ON COLUMN "reviews"."rating" IS '1–5';

COMMENT ON COLUMN "reviews"."is_verified_client" IS 'True if reviewer has a resolved case with this provider';

COMMENT ON COLUMN "audit_logs"."actor_type" IS 'user, provider, admin, system';

COMMENT ON COLUMN "audit_logs"."action" IS 'provider.verified, case.assigned, admin.override, etc.';

COMMENT ON COLUMN "analytics_events"."event_name" IS 'page_view, case_submitted, provider_matched, widget_impression';

COMMENT ON COLUMN "analytics_events"."source" IS 'web, mobile, voice, sms, widget, api';

COMMENT ON COLUMN "provider_services"."pricing_type" IS 'flat_fee, hourly, free_consultation, custom';

COMMENT ON COLUMN "provider_services"."currency" IS 'ISO 4217';

COMMENT ON COLUMN "provider_services"."checkout_type" IS 'in_platform, external_redirect';

COMMENT ON COLUMN "orders"."status" IS 'pending, paid, in_escrow, completed, refunded, cancelled';

ALTER TABLE "service_categories" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "users" ADD FOREIGN KEY ("preferred_industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "users" ADD FOREIGN KEY ("preferred_category_id") REFERENCES "service_categories" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "providers" ADD FOREIGN KEY ("user_account_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "providers" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "admins" ADD FOREIGN KEY ("user_account_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "developers" ADD FOREIGN KEY ("user_account_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_credentials" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_credentials" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_verifications" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_verifications" ADD FOREIGN KEY ("admin_override_by") REFERENCES "admins" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "verification_badges" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "firms" ADD FOREIGN KEY ("admin_provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "firms" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "firm_members" ADD FOREIGN KEY ("firm_id") REFERENCES "firms" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "firm_members" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_agents" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "agent_knowledge_docs" ADD FOREIGN KEY ("provider_agent_id") REFERENCES "provider_agents" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "agent_faqs" ADD FOREIGN KEY ("provider_agent_id") REFERENCES "provider_agents" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cases" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cases" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cases" ADD FOREIGN KEY ("service_category_id") REFERENCES "service_categories" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cases" ADD FOREIGN KEY ("assigned_provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cases" ADD FOREIGN KEY ("assigned_firm_id") REFERENCES "firms" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "case_documents" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "case_documents" ADD FOREIGN KEY ("uploaded_by_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "case_routing_attempts" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_match_scores" ADD FOREIGN KEY ("routing_attempt_id") REFERENCES "case_routing_attempts" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_match_scores" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "referrals" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "referrals" ADD FOREIGN KEY ("source_provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "referrals" ADD FOREIGN KEY ("target_provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "conversations" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "conversations" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "conversations" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "conversations" ADD FOREIGN KEY ("taken_over_by") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "messages" ADD FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "voice_calls" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "voice_calls" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "shared_conversations" ADD FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "shared_conversations" ADD FOREIGN KEY ("created_by_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "token_usage" ADD FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "token_usage" ADD FOREIGN KEY ("message_id") REFERENCES "messages" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ad_campaigns" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ad_impressions" ADD FOREIGN KEY ("campaign_id") REFERENCES "ad_campaigns" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ad_impressions" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ad_impressions" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "api_keys" ADD FOREIGN KEY ("developer_id") REFERENCES "developers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "webhooks" ADD FOREIGN KEY ("developer_id") REFERENCES "developers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "webhook_deliveries" ADD FOREIGN KEY ("webhook_id") REFERENCES "webhooks" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "embed_widgets" ADD FOREIGN KEY ("developer_id") REFERENCES "developers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "embed_widgets" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "embed_widgets" ADD FOREIGN KEY ("api_key_id") REFERENCES "api_keys" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "integrations" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "integration_sync_logs" ADD FOREIGN KEY ("integration_id") REFERENCES "integrations" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "form_templates" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "form_templates" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "form_submissions" ADD FOREIGN KEY ("form_template_id") REFERENCES "form_templates" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "form_submissions" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "form_submissions" ADD FOREIGN KEY ("submitted_by_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_pages" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_media" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "reviews" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "reviews" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "reviews" ADD FOREIGN KEY ("reviewer_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "analytics_events" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "analytics_events" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "analytics_events" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "analytics_events" ADD FOREIGN KEY ("industry_id") REFERENCES "industries" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_services" ADD FOREIGN KEY ("provider_id") REFERENCES "providers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "provider_services" ADD FOREIGN KEY ("service_category_id") REFERENCES "service_categories" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "orders" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "orders" ADD FOREIGN KEY ("provider_service_id") REFERENCES "provider_services" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "orders" ADD FOREIGN KEY ("case_id") REFERENCES "cases" ("id") DEFERRABLE INITIALLY IMMEDIATE;
