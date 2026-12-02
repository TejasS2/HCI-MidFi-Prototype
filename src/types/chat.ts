export type NavigationTab = 'chat' | 'study' | 'practice';

export type PersonaId = 'tony' | 'darsh';

export type MessageRole = 'user' | 'assistant';

export type StudyPriority = 'high' | 'medium' | 'low';

export type ConversationSource = 'builtin' | 'created' | 'uploaded';

export type PracticeQuestionType = 'multiple-choice' | 'select-all' | 'short-answer';

export interface ChatActionLink {
  label: string;
  action:
    | { type: 'open-conversation'; conversationId: string }
    | { type: 'open-study'; conversationId?: string }
    | {
        type: 'open-practice';
        preset?: Partial<PracticeConfig>;
      };
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  attachmentName?: string;
  actions?: ChatActionLink[];
}

export interface TrueFalseCheck {
  id: string;
  statement: string;
  answer: boolean;
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface StudyContent {
  reviewHeading: string;
  summaryIntro: string;
  keyConcepts: {
    title: string;
    detail: string;
  }[];
  weakPoints: string[];
  quickChecks: TrueFalseCheck[];
}

export interface PracticeQuestion {
  id: string;
  conversationId: string;
  topic: string;
  type: PracticeQuestionType;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  correctOptionIndices?: number[];
  expectedAnswer?: string;
  acceptedPatterns?: string[];
  acceptedKeywords?: string[];
  correctExplanation: string;
  incorrectExplanation: string;
  isCoding?: boolean;
}

export interface Conversation {
  id: string;
  personaId: PersonaId;
  title: string;
  topic: string;
  priority: StudyPriority;
  priorityReason?: string;
  source: ConversationSource;
  updatedAt: string;
  messages: ChatMessage[];
  studyContent: StudyContent;
  practiceQuestions: PracticeQuestion[];
}

export interface PracticeConfig {
  questionCount: number;
  questionTypes: PracticeQuestionType[];
  priorities: StudyPriority[];
  topicMode: 'mixed' | 'custom';
  customTopic: string;
  selectedConversationIds: string[];
  excludedConversationIds: string[];
}

export interface QuestionSubmission {
  selectedOptionIndex?: number;
  selectedOptionIndices?: number[];
  textAnswer?: string;
  submitted: boolean;
  isCorrect?: boolean;
  feedback?: string;
}

export interface ActivePracticeSession {
  questions: PracticeQuestion[];
  currentIndex: number;
  submissions: Record<string, QuestionSubmission>;
  completed: boolean;
}

export interface PersonaWorkspaceState {
  conversations: Conversation[];
  activeConversationId: string | null;
  studyConversationId: string | null;
  studyFollowUpMessages: Record<string, ChatMessage[]>;
  studyQuickCheckAnswers?: Record<string, boolean>;
  studyQuizState?: {
    conversationId: string;
    active: boolean;
    checkIndex: number;
  } | null;
  practiceConfig: PracticeConfig;
  activePracticeSession: ActivePracticeSession | null;
}

export interface AppPersistedState {
  activePersona: PersonaId;
  activeTab: NavigationTab;
  workspaces: Record<PersonaId, PersonaWorkspaceState>;
}
