export interface Case {
  id: string;
  title: string;
  status: string;
  urgency_level: string;
  intake_channel: string;
  created_at: string;
}

export interface CreateCaseInput {
  title: string;
  description: string;
  industry_id: string;
  service_category_id: string;
  jurisdiction: string;
  urgency_level?: string;
}
