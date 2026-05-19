export interface Message {
  id: string;
  sender_type: string;
  content: string | null;
  content_type: string;
  tokens_used: number | null;
  created_at: string;
}
