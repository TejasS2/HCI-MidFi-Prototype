import {
  Conversation,
  PracticeConfig,
  PracticeQuestion,
  PracticeQuestionType,
  QuestionSubmission,
} from '../types/chat';

/**
 * Computes which conversations are explicitly included based on the user's
 * Practice configuration (Topic Priorities, Custom Topic text, and manual
 * Additional Chats selection), minus any manually removed conversations.
 */
export function getExplicitlyIncludedConversations(
  conversations: Conversation[],
  config: PracticeConfig
): Conversation[] {
  const hasPriorities = config.priorities.length > 0;
  const customQuery =
    config.topicMode === 'custom' ? config.customTopic.trim().toLowerCase() : '';
  const hasCustomQuery = customQuery.length > 0;
  const hasManual = config.selectedConversationIds.length > 0;

  if (!hasPriorities && !hasCustomQuery && !hasManual) {
    return [];
  }

  const includedIds = new Set<string>();

  if (hasPriorities) {
    for (const conv of conversations) {
      if (config.priorities.includes(conv.priority)) {
        includedIds.add(conv.id);
      }
    }
  }

  if (hasCustomQuery) {
    for (const conv of conversations) {
      const haystack = `${conv.title} ${conv.topic}`.toLowerCase();
      if (haystack.includes(customQuery)) {
        includedIds.add(conv.id);
      }
    }
  }

  for (const id of config.selectedConversationIds) {
    if (conversations.some((c) => c.id === id)) {
      includedIds.add(id);
    }
  }

  for (const excludedId of config.excludedConversationIds) {
    includedIds.delete(excludedId);
  }

  return conversations.filter((c) => includedIds.has(c.id));
}

/**
 * Builds the question list for a Practice session using the shared persona
 * conversations and configuration. Optional fields fall back cleanly to
 * sensible defaults so the user is never blocked by a missing-field error.
 */
export function buildPracticeQuestions(
  conversations: Conversation[],
  config: PracticeConfig
): PracticeQuestion[] {
  const explicitConversations = getExplicitlyIncludedConversations(conversations, config);

  // If user left lower optional fields unconfigured, default to all persona conversations
  const sourceConversations =
    explicitConversations.length > 0 ? explicitConversations : conversations;

  const allowedTypes: PracticeQuestionType[] =
    config.questionTypes.length > 0
      ? config.questionTypes
      : ['multiple-choice', 'select-all', 'short-answer'];

  const requestedCount =
    Number.isFinite(config.questionCount) && config.questionCount > 0
      ? Math.min(20, Math.floor(config.questionCount))
      : 5;

  // Gather questions strictly matching the selected topics and selected types
  let pool: PracticeQuestion[] = [];
  for (const conv of sourceConversations) {
    const matching = conv.practiceQuestions.filter((q) =>
      allowedTypes.includes(q.type)
    );
    pool.push(...matching);
  }

  // If strict type filter produced zero questions for the selected topic(s),
  // gracefully include remaining questions from those same selected topics
  if (pool.length === 0) {
    for (const conv of sourceConversations) {
      pool.push(...conv.practiceQuestions);
    }
  }

  // Prioritize questions cleanly: interleave across selected topics so multi-topic
  // sessions feel balanced (while keeping single-topic sessions like Django in exact order)
  if (sourceConversations.length > 1) {
    const byConv = new Map<string, PracticeQuestion[]>();
    for (const q of pool) {
      const list = byConv.get(q.conversationId) ?? [];
      list.push(q);
      byConv.set(q.conversationId, list);
    }
    const interleaved: PracticeQuestion[] = [];
    let added = true;
    while (added) {
      added = false;
      for (const conv of sourceConversations) {
        const list = byConv.get(conv.id);
        if (list && list.length > 0) {
          interleaved.push(list.shift()!);
          added = true;
        }
      }
    }
    pool = interleaved;
  }

  return pool.slice(0, requestedCount);
}

function normalizeCodeAnswer(input: string): string {
  return input
    .trim()
    .replace(/;+$/, '')
    .replace(/^[a-zA-Z_][a-zA-Z0-9_]*\s*=\s*/, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)\s*/g, ')')
    .replace(/\s*=\s*/g, '=')
    .replace(/\s*,\s*/g, ',')
    .toLowerCase();
}

export function evaluatePracticeAnswer(
  question: PracticeQuestion,
  submission: QuestionSubmission
): { isCorrect: boolean; feedback: string } {
  if (question.type === 'multiple-choice') {
    const isCorrect = submission.selectedOptionIndex === question.correctOptionIndex;
    return {
      isCorrect,
      feedback: isCorrect ? question.correctExplanation : question.incorrectExplanation,
    };
  }

  if (question.type === 'select-all') {
    const expected = [...(question.correctOptionIndices ?? [])].sort((a, b) => a - b);
    const actual = [...(submission.selectedOptionIndices ?? [])].sort((a, b) => a - b);
    const isCorrect =
      expected.length === actual.length &&
      expected.every((val, idx) => val === actual[idx]);
    return {
      isCorrect,
      feedback: isCorrect ? question.correctExplanation : question.incorrectExplanation,
    };
  }

  // Short-answer (conceptual or Python/Django coding)
  const rawAnswer = (submission.textAnswer ?? '').trim();
  if (!rawAnswer) {
    return {
      isCorrect: false,
      feedback: question.incorrectExplanation,
    };
  }

  const normalized = normalizeCodeAnswer(rawAnswer);
  const rawLower = rawAnswer.toLowerCase();

  if (question.acceptedPatterns && question.acceptedPatterns.length > 0) {
    const patternMatched = question.acceptedPatterns.some((pattern) => {
      try {
        const regex = new RegExp(pattern, 'i');
        return regex.test(rawAnswer) || regex.test(normalized);
      } catch {
        return false;
      }
    });
    if (patternMatched) {
      return { isCorrect: true, feedback: question.correctExplanation };
    }
  }

  if (question.acceptedKeywords && question.acceptedKeywords.length > 0) {
    const matchedKeywords = question.acceptedKeywords.filter((kw) =>
      rawLower.includes(kw.toLowerCase())
    );
    const threshold = question.isCoding
      ? question.acceptedKeywords.length
      : Math.min(2, question.acceptedKeywords.length);
    if (matchedKeywords.length >= threshold) {
      return { isCorrect: true, feedback: question.correctExplanation };
    }
  }

  if (
    question.expectedAnswer &&
    normalizeCodeAnswer(question.expectedAnswer) === normalized
  ) {
    return { isCorrect: true, feedback: question.correctExplanation };
  }

  return {
    isCorrect: false,
    feedback: question.incorrectExplanation,
  };
}
