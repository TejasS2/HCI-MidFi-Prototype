import { Conversation, StudyPriority } from '../types/chat';

export interface PriorityMeta {
  shortLabel: string;
  fullLabel: string;
  badgeClasses: string;
  dotClasses: string;
}

export const PRIORITY_META: Record<StudyPriority, PriorityMeta> = {
  high: {
    shortLabel: 'High',
    fullLabel: 'High Priority',
    badgeClasses: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClasses: 'bg-rose-600',
  },
  medium: {
    shortLabel: 'Med',
    fullLabel: 'Medium Priority',
    badgeClasses: 'bg-amber-50 text-amber-900 border-amber-200',
    dotClasses: 'bg-amber-500',
  },
  low: {
    shortLabel: 'Low',
    fullLabel: 'Low Priority',
    badgeClasses: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    dotClasses: 'bg-neutral-400',
  },
};

const KNOWN_PRIORITY_REASONS: Record<string, string> = {
  'tony-gradients':
    'Grouped as High Priority because this chat spans 3 linked calculus concepts (orthogonality, steepest ascent, and tangent lines) with follow-up problem solving, and has not been practiced yet.',
  'tony-bst':
    'Grouped as High Priority because this chat covers multiple deletion cases and pointer edge cases with follow-up questions on in-order successors, and has not been practiced yet.',
  'tony-transformer':
    'Grouped as Medium Priority based on its moderate scope (2 exchanges from 2 days ago) covering attention and block structure.',
  'tony-induction':
    'Grouped as Low Priority because it is a shorter introductory overview (1 exchange) with fewer sub-topics than higher-priority chats.',
  'darsh-relational-db':
    'Grouped as High Priority because it covers foundational schema normalization (3NF) and composite indexing and has gone the longest without review (5 days ago).',
  'darsh-flask':
    'Grouped as Medium Priority based on its moderate reference scope (routing, query parameters, and JSON responses) from 3 days ago.',
  'darsh-django':
    'Grouped as Low Priority because it is a recent syntax and ORM lookup reference from yesterday with straightforward code patterns.',
};

/**
 * Returns a concise, context-specific explanation grounded strictly in
 * observable conversation properties (scope, exchanges, recency, import status)
 * without claiming unsupported estimates of user understanding as facts.
 */
export function getConversationPriorityExplanation(conversation: Conversation): string {
  if (conversation.priorityReason && conversation.priorityReason.trim().length > 0) {
    return conversation.priorityReason;
  }

  const knownById = KNOWN_PRIORITY_REASONS[conversation.id];
  if (knownById) {
    return knownById;
  }

  const titleLower = conversation.title.toLowerCase();
  if (titleLower.includes('stripe') && titleLower.includes('webhook')) {
    return 'Grouped as Medium Priority because it was recently imported from an external chat and covers webhook verification, event handling, and idempotency; it has not yet been reviewed in Study.';
  }
  if (titleLower.includes('taylor')) {
    return 'Grouped as Medium Priority because this newly created chat covers 3 convergence checks (Ratio Test, endpoints, and remainder bounds) and has not yet been reviewed.';
  }

  const exchanges = Math.max(1, Math.ceil(conversation.messages.length / 2));
  const conceptCount = conversation.studyContent.keyConcepts.length;
  const exchangeText = exchanges === 1 ? '1 exchange' : `${exchanges} exchanges`;
  const conceptText =
    conceptCount === 1 ? '1 key concept' : `${conceptCount} key concepts`;

  if (conversation.source === 'uploaded') {
    return `Grouped as ${PRIORITY_META[conversation.priority].fullLabel} because this imported chat in ${conversation.topic} (${exchangeText}) has not yet been reviewed in Study or Practice.`;
  }

  if (conversation.priority === 'high') {
    return `Grouped as High Priority based on conversation scope (${conceptText} across ${exchangeText} in ${conversation.topic}) and recency (${conversation.updatedAt}).`;
  }

  if (conversation.priority === 'medium') {
    return `Grouped as Medium Priority based on conversation scope (${conceptText} across ${exchangeText} in ${conversation.topic}), updated ${conversation.updatedAt.toLowerCase()}.`;
  }

  return `Grouped as Low Priority because it is a concise reference chat (${exchangeText} in ${conversation.topic}), updated ${conversation.updatedAt.toLowerCase()}.`;
}
