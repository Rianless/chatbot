export interface Character {
  id: string;
  name: string;
  description: string;
  personality: string;
  scenario: string;
  greeting: string;
  image_url: string | null;
  tags: string;
  is_public: number; // 0 or 1
  created_at: string;
}

export interface ChatSession {
  id: string;
  character_id: string;
  created_at: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ChatMessageUI {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
