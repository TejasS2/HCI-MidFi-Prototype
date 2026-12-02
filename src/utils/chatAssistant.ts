import {
  createTaylorSeriesConversation,
  getStripeWebhookPracticeQuestions,
  getStripeWebhookStudyContent,
} from '../data/personaData';
import {
  ChatActionLink,
  ChatMessage,
  Conversation,
  PersonaId,
  PracticeConfig,
  StudyPriority,
} from '../types/chat';

export type UploadParseResult =
  | { ok: true; conversation: Conversation }
  | { ok: false; error: string };

const UNSUPPORTED_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.svg',
  '.pdf',
  '.zip',
  '.mp3',
  '.mp4',
  '.exe',
  '.dmg',
  '.py',
  '.java',
  '.js',
  '.ts',
];

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildGenericStudyAndPractice(
  conversationId: string,
  title: string,
  messages: ChatMessage[]
) {
  const firstAssistant =
    messages.find((m) => m.role === 'assistant')?.content ??
    `Key ideas and explanations from ${title}.`;
  const snippet = firstAssistant.replace(/```[\s\S]*?```/g, '').trim().slice(0, 220);

  return {
    studyContent: {
      reviewHeading: `Here is a review of what we discussed about ${title}:`,
      summaryIntro:
        snippet.length > 0
          ? `${snippet}${firstAssistant.length > 220 ? '…' : ''}`
          : `A concise synthesis of the concepts and decisions from your ${title} conversation.`,
      keyConcepts: [
        {
          title: 'Core Concepts',
          detail: `Revisit the main reasoning and definitions introduced during the ${title} discussion.`,
        },
        {
          title: 'Practical Application',
          detail: `Focus on how the decisions in ${title} hold up under real constraints and edge cases.`,
        },
      ],
      weakPoints: [
        `Recalling the specific reasoning behind the solution in ${title} without looking back at the full chat.`,
        `Applying the core idea from ${title} to a slightly modified problem or scenario.`,
      ],
      quickChecks: [
        {
          id: `qc-gen-${conversationId}`,
          statement: `Understanding why a design or proof works in ${title} is just as important as remembering the final answer.`,
          answer: true,
          correctFeedback:
            'Correct! Active recall of the underlying reasoning helps you explain and adapt the solution later.',
          incorrectFeedback:
            'Incorrect. The statement is True: recalling the reasoning and trade-offs is essential for applying the material independently.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: `pq-gen-short-${conversationId}`,
        conversationId,
        topic: title,
        type: 'short-answer' as const,
        prompt: `In your own words, summarize the main takeaway or design decision from your "${title}" conversation.`,
        expectedAnswer: `Explain the core rule, mechanism, or design trade-off discussed in ${title}.`,
        acceptedKeywords: title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3),
        correctExplanation: `Correct! You captured key ideas from ${title}.`,
        incorrectExplanation: `A strong summary should explicitly reference the central concept and reasoning from ${title}. Revisit the Study summary if you want a quick refresher.`,
      },
    ],
  };
}

export function parseUploadedConversationFile(
  fileName: string,
  fileText: string | null,
  personaId: PersonaId
): UploadParseResult {
  const lowerName = fileName.toLowerCase();

  if (UNSUPPORTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    return {
      ok: false,
      error: `“${fileName}” is not a supported conversation export. Please upload a .json, .txt, or .md chat export file.`,
    };
  }

  if (!fileText || fileText.trim().length === 0) {
    return {
      ok: false,
      error: `“${fileName}” is empty and cannot be imported as a conversation.`,
    };
  }

  const now = formatCurrentTime();
  const baseName = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const fallbackTitle = baseName
    ? baseName
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Imported Conversation';

  let parsedTitle = fallbackTitle;
  let parsedMessages: ChatMessage[] = [];

  if (lowerName.endsWith('.json')) {
    let raw: unknown;
    try {
      raw = JSON.parse(fileText);
    } catch {
      return {
        ok: false,
        error: `Could not parse “${fileName}” as valid JSON. Please check the file format and try again.`,
      };
    }

    // Handle array of Claude conversations or single object
    const rootObj = Array.isArray(raw) ? raw[0] : raw;
    if (!rootObj || typeof rootObj !== 'object') {
      return {
        ok: false,
        error: `“${fileName}” does not contain a recognizable conversation structure.`,
      };
    }

    const record = rootObj as Record<string, unknown>;
    if (typeof record.name === 'string' && record.name.trim()) {
      parsedTitle = record.name.trim();
    } else if (typeof record.title === 'string' && record.title.trim()) {
      parsedTitle = record.title.trim();
    }

    // Format 1: Claude export { chat_messages: [{ sender: "human"|"assistant", text: "..." }] }
    if (Array.isArray(record.chat_messages)) {
      parsedMessages = record.chat_messages
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const m = item as Record<string, unknown>;
          const text =
            typeof m.text === 'string'
              ? m.text
              : typeof m.content === 'string'
                ? m.content
                : '';
          if (!text.trim()) return null;
          const sender = String(m.sender ?? m.role ?? 'assistant').toLowerCase();
          return {
            id: `msg-up-${Date.now()}-${idx}`,
            role: sender === 'human' || sender === 'user' ? 'user' : 'assistant',
            content: text.trim(),
            timestamp: now,
          } satisfies ChatMessage;
        })
        .filter((m): m is ChatMessage => m !== null);
    }
    // Format 2: Generic { messages: [{ role: "user"|"assistant", content: "..." }] }
    else if (Array.isArray(record.messages)) {
      parsedMessages = record.messages
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const m = item as Record<string, unknown>;
          const content =
            typeof m.content === 'string'
              ? m.content
              : typeof m.text === 'string'
                ? m.text
                : '';
          if (!content.trim()) return null;
          const role = String(m.role ?? m.sender ?? 'assistant').toLowerCase();
          return {
            id: `msg-up-${Date.now()}-${idx}`,
            role: role === 'user' || role === 'human' ? 'user' : 'assistant',
            content: content.trim(),
            timestamp: now,
          } satisfies ChatMessage;
        })
        .filter((m): m is ChatMessage => m !== null);
    }

    if (parsedMessages.length === 0) {
      return {
        ok: false,
        error: `No chat messages were found in “${fileName}”. Expected a Claude export ("chat_messages") or standard ("messages") JSON format.`,
      };
    }
  } else {
    // Plain text or markdown import
    const trimmed = fileText.trim();
    parsedMessages = [
      {
        id: `msg-up-${Date.now()}-1`,
        role: 'user',
        timestamp: now,
        attachmentName: fileName,
        content: trimmed.slice(0, 1400),
      },
      {
        id: `msg-up-${Date.now()}-2`,
        role: 'assistant',
        timestamp: now,
        content: `Imported **${parsedTitle}** from \`${fileName}\`. You can ask follow-up questions here or open **Study Chat →** to review the key takeaways.`,
      },
    ];
  }

  const combinedText = `${fileName} ${parsedTitle} ${parsedMessages
    .map((m) => m.content)
    .join(' ')}`.toLowerCase();

  const isStripeWebhook =
    combinedText.includes('stripe') && combinedText.includes('webhook');

  const conversationId = `conv-upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (isStripeWebhook) {
    return {
      ok: true,
      conversation: {
        id: conversationId,
        personaId,
        title: 'Stripe Webhook',
        topic: 'Payments & Backend Design',
        priority: 'medium',
        source: 'uploaded',
        updatedAt: 'Just now',
        messages: parsedMessages,
        studyContent: getStripeWebhookStudyContent(),
        practiceQuestions: getStripeWebhookPracticeQuestions(conversationId),
      },
    };
  }

  const generated = buildGenericStudyAndPractice(
    conversationId,
    parsedTitle,
    parsedMessages
  );

  return {
    ok: true,
    conversation: {
      id: conversationId,
      personaId,
      title: parsedTitle,
      topic: 'Imported Chat',
      priority: 'medium',
      source: 'uploaded',
      updatedAt: 'Just now',
      messages: parsedMessages,
      studyContent: generated.studyContent,
      practiceQuestions: generated.practiceQuestions,
    },
  };
}

export function deriveTitleFromPrompt(prompt: string): string {
  const cleaned = prompt.trim().replace(/[?!.]+$/, '');
  if (!cleaned) return 'New Conversation';
  const words = cleaned.split(/\s+/).slice(0, 5).join(' ');
  const titled = words.charAt(0).toUpperCase() + words.slice(1);
  return titled.length > 36 ? `${titled.slice(0, 33).trim()}…` : titled;
}

function findReferencedConversation(
  promptLower: string,
  conversations: Conversation[]
): Conversation | null {
  for (const conv of conversations) {
    const titleWords = conv.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'node', 'intro'].includes(w));
    if (promptLower.includes(conv.title.toLowerCase())) {
      return conv;
    }
    if (titleWords.some((word) => promptLower.includes(word))) {
      return conv;
    }
  }
  return null;
}

export interface ChatPromptResolution {
  newConversation?: Conversation;
  assistantReply?: {
    content: string;
    actions?: ChatActionLink[];
  };
}

export function resolveChatPrompt(
  prompt: string,
  personaId: PersonaId,
  conversations: Conversation[],
  activeConversation: Conversation | null,
  attachmentName?: string
): ChatPromptResolution {
  const lower = prompt.toLowerCase().trim();
  const isTaylorQuery =
    lower.includes('taylor') || (lower.includes('series') && lower.includes('converg'));
  const existingTaylor = conversations.find((c) =>
    c.title.toLowerCase().includes('taylor')
  );

  const asksToRetrieve =
    /(earlier|previous|before|recall|remember|find|retrieve|last time|already asked|old chat|past chat|what did (i|we|you) (ask|say|discuss))/i.test(
      lower
    );

  // Task 1a: Tony asks about Taylor series convergence for the first time (not yet in history)
  if (isTaylorQuery && !existingTaylor && activeConversation === null) {
    return {
      newConversation: createTaylorSeriesConversation(prompt, attachmentName),
    };
  }

  // Task 1b: Retrieving an earlier Taylor series answer when it already exists
  if (isTaylorQuery && existingTaylor && activeConversation === null) {
    const savedAnswer =
      existingTaylor.messages.find((m) => m.role === 'assistant')?.content ?? '';
    return {
      assistantReply: {
        content: `I found your earlier **${existingTaylor.title}** conversation. Here is the answer from that chat:\n\n${savedAnswer}`,
        actions: [
          {
            label: `Open "${existingTaylor.title}"`,
            action: { type: 'open-conversation', conversationId: existingTaylor.id },
          },
          {
            label: 'Study Chat →',
            action: { type: 'open-study', conversationId: existingTaylor.id },
          },
        ],
      },
    };
  }

  // General retrieval request for another existing conversation
  if (asksToRetrieve) {
    const matched = findReferencedConversation(lower, conversations);
    if (matched) {
      const savedAnswer =
        matched.messages.find((m) => m.role === 'assistant')?.content ?? '';
      return {
        assistantReply: {
          content: `Here is what we previously discussed in **${matched.title}**:\n\n${savedAnswer}`,
          actions: [
            {
              label: `Open "${matched.title}"`,
              action: { type: 'open-conversation', conversationId: matched.id },
            },
          ],
        },
      };
    }
  }

  // Natural-language request to identify the most important / highest priority topic to study
  const asksPriority =
    /(most important|highest priority|top priority|what should i (study|review)|which (chat|topic) (should|is most)|only have time to (study|review) one|priorit)/i.test(
      lower
    );

  const asksPractice =
    /(practice|quiz|test myself|test me|exam review|10-minute|10 minute|5-minute|5 minute|coding question|drill)/i.test(
      lower
    );

  if (asksPractice) {
    const referenced = findReferencedConversation(lower, conversations);
    const wantsHighPriority =
      /(high priority|highest priority|most important|top priority)/i.test(lower);
    const wantsCodingOrShort =
      /(code|coding|write code|short answer|django)/i.test(lower);
    const countMatch = lower.match(/\b(\d+)\s*(questions?|q)\b/);
    const preset: Partial<PracticeConfig> = {
      questionCount: countMatch ? Math.max(1, Math.min(20, Number(countMatch[1]))) : 5,
    };

    if (referenced) {
      preset.topicMode = 'custom';
      preset.customTopic = referenced.title.split(' ')[0];
      preset.selectedConversationIds = [referenced.id];
      if (wantsCodingOrShort) {
        preset.questionTypes = ['short-answer'];
      }
      return {
        assistantReply: {
          content: `I can set up a Practice session focused on **${referenced.title}**${
            wantsCodingOrShort ? ' with coding / short-answer questions' : ''
          }. Click below to review your settings and start practicing.`,
          actions: [
            {
              label: `Practice ${referenced.title} →`,
              action: { type: 'open-practice', preset },
            },
          ],
        },
      };
    }

    if (wantsHighPriority) {
      const highChats = conversations.filter((c) => c.priority === 'high');
      preset.priorities = ['high'];
      return {
        assistantReply: {
          content: `I prepared a Practice session targeting your **High Priority** topics${
            highChats.length > 0
              ? ` (${highChats.map((c) => c.title).join(', ')})`
              : ''
          }. Open Practice below to start or adjust your question count and types.`,
          actions: [
            {
              label: 'Open High-Priority Practice →',
              action: { type: 'open-practice', preset },
            },
          ],
        },
      };
    }

    return {
      assistantReply: {
        content:
          'You can configure a custom Practice session by question count, question type, priority, or specific conversations. Click below to open Practice.',
        actions: [
          {
            label: 'Create a Practice Session →',
            action: { type: 'open-practice', preset },
          },
        ],
      },
    };
  }

  if (asksPriority) {
    const highChats = conversations.filter((c) => c.priority === 'high');
    const medChats = conversations.filter((c) => c.priority === 'medium');
    const listText =
      highChats.length > 0
        ? highChats.map((c) => `- **${c.title}** (High Priority)`).join('\n')
        : medChats.map((c) => `- **${c.title}** (Medium Priority)`).join('\n');

    const actions: ChatActionLink[] = highChats.map((c) => ({
      label: `Study ${c.title} →`,
      action: { type: 'open-study', conversationId: c.id },
    }));
    actions.push({
      label: 'Open Study Overview',
      action: { type: 'open-study' },
    });

    return {
      assistantReply: {
        content: `Based on your current Study priorities, your most important ${
          highChats.length === 1 ? 'conversation is' : 'conversations are'
        }:\n\n${listText}\n\nYou can jump straight into studying ${
          highChats.length === 1 ? 'it' : 'either one'
        } below, or view all priority tiers in **Study**.`,
        actions,
      },
    };
  }

  // Natural-language request to study or review a specific conversation
  const asksStudy = /(study|review|design choices|explain .* decisions)/i.test(lower);
  if (asksStudy) {
    const matched = findReferencedConversation(lower, conversations) ?? activeConversation;
    if (matched) {
      return {
        assistantReply: {
          content: `I have a structured Study breakdown ready for **${matched.title}**, including key concepts and weak points to watch out for.`,
          actions: [
            {
              label: `Study ${matched.title} →`,
              action: { type: 'open-study', conversationId: matched.id },
            },
          ],
        },
      };
    }
  }

  // Standard contextual topic answer (without unsolicited feature nudges)
  const topicContext = activeConversation?.title ?? '';
  return {
    assistantReply: {
      content: generateContextualAnswer(prompt, topicContext, personaId),
    },
  };
}

function generateContextualAnswer(
  prompt: string,
  conversationTitle: string,
  personaId: PersonaId
): string {
  const lower = `${prompt} ${conversationTitle}`.toLowerCase();

  if (lower.includes('taylor') || lower.includes('converg')) {
    return `A Taylor series converges in the following conditions:

1. **Radius of convergence:** Apply the Ratio Test \`L = lim (n → ∞) |a_(n+1) / a_n|\` and solve \`L < 1\` to get \`|x - a| < R\`.
2. **Endpoints:** Plug \`x = a - R\` and \`x = a + R\` into the series separately since \`L = 1\` is inconclusive.
3. **Convergence to \`f(x)\`:** Verify the Taylor remainder \`R_n(x) → 0\` as \`n → ∞\`, typically bounded by Taylor's Inequality \`|R_n(x)| ≤ M |x - a|^(n+1) / (n + 1)!\`.`;
  }

  if (lower.includes('gradient') || lower.includes('level curve')) {
    return `For a differentiable function \`f(x, y)\`, the directional derivative in unit direction \`u\` is \`D_u f = ∇f · u = ||∇f|| cos(θ)\`. Moving tangent to a level curve gives \`θ = 90°\` (\`D_u f = 0\`), confirming \`∇f\` is perpendicular to the level curve, while \`u = ∇f / ||∇f||\` gives the steepest ascent.`;
  }

  if (lower.includes('bst') || lower.includes('binary search tree')) {
    return `For BST deletion, always remember the 2-children reduction: copy the **in-order successor** (leftmost node in the right subtree) into the target node, then delete that successor from the right subtree. Because the successor has no left child, removing it is always a 0-child or 1-child case.`;
  }

  if (lower.includes('transformer') || lower.includes('attention')) {
    return `Inside a Transformer block, **multi-head self-attention** is where information is mixed across different tokens via \`softmax(QKᵀ / √d_k) V\`. By contrast, Token Embeddings, LayerNorm, and the MLP operate position-wise on each token independently.`;
  }

  if (lower.includes('induct')) {
    return `A complete induction proof needs both parts: (1) a **base case** anchoring truth at \`n₀\`, and (2) an **inductive step** showing \`P(k) → P(k + 1)\`. Use **strong induction** whenever \`P(k + 1)\` relies on multiple earlier values rather than just \`P(k)\`.`;
  }

  if (lower.includes('stripe') || lower.includes('webhook')) {
    return `In the Java order service, the Stripe webhook verifies the \`Stripe-Signature\` header against the raw request body via \`Webhook.constructEvent()\`, deduplicates retries using \`event.getId()\` in a transactional idempotency table, and transitions order status only on verified events like \`payment_intent.succeeded\`.`;
  }

  if (lower.includes('django')) {
    return `In Django, models define your database schema in \`models.py\`, and you query them through the ORM manager \`Model.objects\`. For filtering, use double-underscore lookups like \`Book.objects.filter(published_year__gte=2020)\`, and map URLs in \`urls.py\` with typed path converters such as \`path("books/<int:book_id>/", views.book_detail)\`.`;
  }

  if (lower.includes('flask')) {
    return `In Flask, declare routes with \`@app.route("/path", methods=["GET", "POST"])\`, read query string arguments from \`request.args\`, parse JSON bodies with \`request.get_json()\`, and return \`jsonify(data), status_code\`.`;
  }

  if (lower.includes('database') || lower.includes('sql') || lower.includes('index')) {
    return `Keep OLTP tables normalized to 3NF to avoid update anomalies, design composite B-tree indexes with the most selective equality column on the left (leftmost prefix rule), and verify query plans with \`EXPLAIN ANALYZE\`.`;
  }

  return personaId === 'darsh'
    ? `Here is a concise technical breakdown for "${prompt.trim()}":\n\n1. **Design goal:** Clarify the exact boundary conditions, failure modes, and data invariants before writing code.\n2. **Implementation trade-off:** Favor explicit validation, idempotency, and readable abstractions over implicit side effects.\n3. **Verification:** Test both the happy path and edge cases (timeouts, retries, or malformed inputs).`
    : `Here is a structured explanation for "${prompt.trim()}":\n\n1. **Core definition:** Start by stating the formal condition or invariant clearly.\n2. **Worked intuition:** Test the idea on a small concrete example to verify why each step holds.\n3. **Common edge case:** Double-check boundary conditions where standard shortcuts can break down.`;
}

export function generateStudyFollowUpReply(
  question: string,
  conversation: Conversation
): string {
  const lower = question.toLowerCase();
  if (lower.includes('weak') || lower.includes('mistake')) {
    return `The main pitfalls to watch for in **${conversation.title}** are:\n\n${conversation.studyContent.weakPoints
      .map((wp) => `- ${wp}`)
      .join('\n')}`;
  }
  if (lower.includes('why') && conversation.title.toLowerCase().includes('stripe')) {
    return `Using a webhook instead of a client redirect guarantees your Java order service receives authoritative payment confirmation from Stripe even if the customer closes their browser. Verifying \`Stripe-Signature\` prevents forged payment confirmations, and storing \`event.getId()\` prevents duplicate retries from double-fulfilling the order.`;
  }
  return generateContextualAnswer(question, conversation.title, conversation.personaId);
}

export function createGenericNewConversation(
  prompt: string,
  personaId: PersonaId,
  assistantContent: string,
  actions?: ChatActionLink[],
  attachmentName?: string
): Conversation {
  const now = formatCurrentTime();
  const id = `conv-${Date.now()}`;
  const title = deriveTitleFromPrompt(prompt);
  const messages: ChatMessage[] = [
    {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: now,
      attachmentName,
    },
    {
      id: `msg-a-${Date.now() + 1}`,
      role: 'assistant',
      content: assistantContent,
      timestamp: now,
      actions,
    },
  ];
  const generated = buildGenericStudyAndPractice(id, title, messages);
  const priority: StudyPriority = 'medium';

  return {
    id,
    personaId,
    title,
    topic: personaId === 'tony' ? 'Coursework' : 'Engineering',
    priority,
    source: 'created',
    updatedAt: 'Just now',
    messages,
    studyContent: generated.studyContent,
    practiceQuestions: generated.practiceQuestions,
  };
}
