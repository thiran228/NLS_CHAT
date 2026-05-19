export interface Provider {
  id: string;
  slug: string;
  full_name: string;
  title: string | null;
  bio: string | null;
  rating_avg: number | null;
  rating_count: number;
  is_published: boolean;
  account_status: string;
  specialties: string[];
  jurisdictions: string[];
  languages: string[];
}

export interface CreateProviderInput {
  full_name: string;
  industry_id: string;
  firm_id: string;
  title?: string;
  bio?: string;
  specialties?: string[];
  jurisdictions?: string[];
  languages?: string[];
  linkedin_url?: string;
  website_url?: string;
}

export interface CreateProviderResponse {
  provider_id: string;
  slug: string;
  account_status: string;
}

export interface UpdateProviderInput {
  full_name?: string;
  title?: string;
  bio?: string;
  specialties?: string[];
  jurisdictions?: string[];
  languages?: string[];
  linkedin_url?: string;
  website_url?: string;
}

export interface Firm {
  firm_id: string;
  name: string;
  slug: string;
  industry_id: string;
  description?: string;
  city?: string;
  country?: string;
  email?: string;
  website_url?: string;
  active: boolean;
}

export interface CreateFirmInput {
  name: string;
  industry_id: string;
  description?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
  email?: string;
  website_url?: string;
  logo_url?: string;
}

export interface CreateFirmResponse {
  firm_id: string;
  slug: string;
}

export interface UpdateFirmInput {
  name?: string;
  description?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
  email?: string;
  website_url?: string;
  logo_url?: string;
}

export interface IntakeQuestion {
  id: number;
  question: string;
}

export interface Agent {
  id: string;
  provider_id: string;
  agent_name: string;
  welcome_message: string | null;
  system_prompt: string | null;
  intake_questions: IntakeQuestion[] | null;
  is_published: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface CreateAgentInput {
  agent_name: string;
  welcome_message?: string;
  system_prompt?: string;
  intake_questions?: IntakeQuestion[];
}

export interface UpdateAgentInput {
  agent_name?: string;
  welcome_message?: string;
  system_prompt?: string;
  intake_questions?: IntakeQuestion[];
  is_published?: boolean;
}
