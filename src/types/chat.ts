export type NavigationTab = 'chat' | 'study' | 'practice';

export type MessageRole = 'user' | 'assistant';

export type ConversationCategory = 'academic' | 'software' | 'uploaded' | 'custom';

export type StudyPriority = 'high' | 'medium' | 'low';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  attachmentName?: string;
}

export interface Conversation {
  id: string;
  title: string;
  category: ConversationCategory;
  priority: StudyPriority;
  messages: ChatMessage[];
  updatedAt: string;
  source?: 'builtin' | 'created' | 'uploaded';
}

export interface StudyPageProps {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  onSelectConversationForChat: (conversationId: string) => void;
  onClearSelectedStudyConversation: () => void;
}

export interface PracticePageProps {
  conversations: Conversation[];
  onNavigateToChat: () => void;
}
