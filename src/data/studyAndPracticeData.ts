import {
  Conversation,
  PracticeConfig,
  PracticeQuestion,
  PracticeQuestionType,
  StudyMaterial,
} from '../types/chat';

const STUDY_MATERIALS: Record<string, StudyMaterial> = {
  'conv-taylor-series': {
    takeaways: [
      'Use the Ratio Test to determine the radius of convergence R where L = lim |a_{n+1} / a_n| < 1.',
      'Always test both finite endpoints x = a - R and x = a + R individually since the Ratio Test is inconclusive at L = 1.',
      'A Taylor series equals f(x) specifically when the remainder R_n(x) approaches 0 as n → ∞ (verified via Taylor’s Inequality).',
    ],
    cards: [
      {
        id: 'ts-c1',
        prompt: 'Why must you check endpoints separately after applying the Ratio Test?',
        answer:
          'At the boundary points |x - a| = R, the Ratio Test limit equals 1, which is inconclusive. Each endpoint must be substituted into the series and tested with another convergence test (like p-series or Alternating Series).',
      },
      {
        id: 'ts-c2',
        prompt: 'What guarantees that a convergent Taylor series actually equals f(x)?',
        answer:
          'The Taylor remainder R_n(x) = f(x) - T_n(x) must satisfy lim (n → ∞) R_n(x) = 0, often shown by bounding |R_n(x)| ≤ M |x - a|^{n+1} / (n + 1)!.',
      },
      {
        id: 'ts-c3',
        prompt: 'What is the interval of convergence for the Maclaurin series of e^x?',
        answer:
          '(-∞, ∞). The Ratio Test limit is lim |x| / (n + 1) = 0 < 1 for every real x, so R = ∞ with no finite endpoints.',
      },
    ],
  },
  'conv-gradients': {
    takeaways: [
      'The gradient ∇f(x, y) is always orthogonal (perpendicular) to the level curve f(x, y) = c.',
      'Proof comes from differentiating f(r(t)) = c with the chain rule: ∇f(r(t)) · r\'(t) = 0.',
      '∇f points in the direction of steepest ascent, and its magnitude |∇f| is the maximum directional derivative.',
    ],
    cards: [
      {
        id: 'gr-c1',
        prompt: 'How does the multivariable chain rule prove ∇f is perpendicular to a level curve?',
        answer:
          'Along a parameterized curve r(t) where f(r(t)) = c, differentiating both sides gives ∇f(r(t)) · r\'(t) = 0. Since r\'(t) is tangent to the curve, ∇f is orthogonal to the tangent.',
      },
      {
        id: 'gr-c2',
        prompt: 'How do you write the tangent line to f(x, y) = c at (x_0, y_0) using the gradient?',
        answer:
          'Use ∇f(x_0, y_0) = (f_x, f_y) as the normal vector: f_x(x_0, y_0)(x - x_0) + f_y(x_0, y_0)(y - y_0) = 0.',
      },
    ],
  },
  'conv-bst-delete': {
    takeaways: [
      'BST deletion has 3 cases: 0 children (unlink leaf), 1 child (splice child directly), and 2 children (replace with in-order successor or predecessor).',
      'The in-order successor is the leftmost node in the right subtree and is guaranteed to have at most one child.',
      'Worst-case runtime is O(h): O(log n) for balanced trees, O(n) for skewed trees.',
    ],
    cards: [
      {
        id: 'bst-c1',
        prompt: 'How do you handle deleting a BST node that has two children?',
        answer:
          'Find its in-order successor (smallest node in the right subtree) or predecessor, copy that key into the target node, and recursively delete the successor node (which has at most one child).',
      },
      {
        id: 'bst-c2',
        prompt: 'Why is the in-order successor guaranteed to be easy to delete?',
        answer:
          'Because it is the leftmost node in the right subtree, it cannot have a left child—so deleting it reduces immediately to the 0-child or 1-child case.',
      },
    ],
  },
  'conv-transformer': {
    takeaways: [
      'Multi-head self-attention is the only Transformer sublayer that mixes information across different token positions.',
      'Dot products Q · K^T are scaled by 1 / √d_k to keep logit variance near 1 and prevent softmax saturation.',
      'Residual connections preserve gradient flow in deep stacks while LayerNorm stabilizes per-token activation scales.',
    ],
    cards: [
      {
        id: 'tr-c1',
        prompt: 'Which Transformer block component combines data across different tokens?',
        answer:
          'Multi-head attention. Embeddings, LayerNorm, and the MLP operate independently on each individual token.',
      },
      {
        id: 'tr-c2',
        prompt: 'Why do we divide Q · K^T by √d_k before applying softmax?',
        answer:
          'As d_k grows, raw dot products grow in variance, pushing softmax into flat saturated regions with vanishing gradients. Scaling by 1 / √d_k keeps variance controlled.',
      },
    ],
  },
  'conv-induction': {
    takeaways: [
      'The inductive step only proves the conditional implication P(k) → P(k + 1), never truth on its own.',
      'A base case anchors the domino chain; without it, false claims like n = n + 1 still pass the inductive step.',
      'Use strong induction when P(k + 1) relies on multiple earlier values (e.g., Fibonacci recurrences or tree height).',
    ],
    cards: [
      {
        id: 'ind-c1',
        prompt: 'Why can an induction proof fail even when the inductive step is algebraically valid?',
        answer:
          'Without a verified base case, the implication P(k) → P(k + 1) never starts from a true statement (for example, n = n + 1 satisfies the step but is never true).',
      },
      {
        id: 'ind-c2',
        prompt: 'When should you choose strong induction over weak induction?',
        answer:
          'Whenever proving P(k + 1) requires assuming P(j) for several earlier values j ≤ k rather than only the immediate predecessor P(k).',
      },
    ],
  },
  'conv-stripe-webhook': {
    takeaways: [
      'Stripe signature verification requires the exact unparsed raw request body bytes, not pre-parsed JSON.',
      'Mount express.raw({ type: "application/json" }) on the webhook route before express.json().',
      'Verify event.id for idempotency and return 200 OK promptly before running slow downstream jobs.',
    ],
    cards: [
      {
        id: 'sw-c1',
        prompt: 'What is the most common cause of Stripe webhook signature verification failures?',
        answer:
          'Parsing the body with JSON middleware (such as express.json()) before calling stripe.webhooks.constructEvent(), which alters the raw byte payload used to compute the HMAC signature.',
      },
      {
        id: 'sw-c2',
        prompt: 'Why should webhook handlers track processed event IDs?',
        answer:
          'Stripe automatically retries webhook deliveries on timeouts or network errors. Tracking event.id makes your handler idempotent so orders or credits are not processed twice.',
      },
    ],
  },
  'conv-django-intro': {
    takeaways: [
      'A Django project holds site-wide configuration, whereas a Django app is a reusable feature module inside it.',
      'Django follows MVT: URLconf routes to a View, which queries Models and renders a Template.',
      'Schema updates follow a two-step flow: makemigrations generates migration files, and migrate applies them.',
    ],
    cards: [
      {
        id: 'dj-c1',
        prompt: 'How does a Django project differ from a Django app?',
        answer:
          'A project is the overall site configuration (settings.py, root urls.py), while an app is a focused, modular feature package (like accounts or billing) with its own models, views, and templates.',
      },
      {
        id: 'dj-c2',
        prompt: 'What is the difference between makemigrations and migrate in Django?',
        answer:
          'makemigrations inspects model changes and writes migration files; migrate executes those pending migrations against the database.',
      },
    ],
  },
  'conv-flask-syntax': {
    takeaways: [
      'Typed path parameters use converters like <int:item_id> or <string:slug> directly in @app.route.',
      'Query string parameters come from request.args.get(), while JSON bodies come from request.get_json().',
      'Return (jsonify(data), status_code) to send custom HTTP status codes like 201 Created.',
    ],
    cards: [
      {
        id: 'fl-c1',
        prompt: 'How do you read query parameters versus JSON body data in a Flask route?',
        answer:
          'Read URL query strings from request.args.get("key") and parsed JSON request bodies from request.get_json().',
      },
      {
        id: 'fl-c2',
        prompt: 'How do you return a JSON payload with a 201 status code in Flask?',
        answer: 'Return a tuple: return jsonify({...}), 201.',
      },
    ],
  },
  'conv-relational-db': {
    takeaways: [
      'Third Normal Form (3NF) prevents update anomalies by ensuring non-key columns depend only on the primary key.',
      'B-tree indexes speed up high-cardinality WHERE, JOIN, and ORDER BY queries at the cost of extra write overhead.',
      'Composite indexes follow the leftmost prefix rule: (user_id, created_at) accelerates user_id lookups, not created_at alone.',
    ],
    cards: [
      {
        id: 'rdb-c1',
        prompt: 'What does Third Normal Form (3NF) prevent in transactional schemas?',
        answer:
          'It eliminates transitive dependencies so non-key columns depend only on the primary key, preventing duplicate data and inconsistent update anomalies.',
      },
      {
        id: 'rdb-c2',
        prompt: 'If a table has a composite index on (user_id, created_at), which queries benefit?',
        answer:
          'Queries filtering on user_id alone, or on both user_id and created_at. A query filtering only on created_at cannot use the leftmost prefix of that index.',
      },
    ],
  },
};

const PRACTICE_QUESTION_BANK: PracticeQuestion[] = [
  // Transformer Architecture (including exact Page 11 question!)
  {
    id: 'q-tr-1',
    conversationId: 'conv-transformer',
    topicTitle: 'Transformer Architecture',
    type: 'multiple-choice',
    prompt: 'Data between tokens is combined in which part of the transformer?',
    options: ['Multihead attention', 'MLP', 'Layer Norm', 'Embedding'],
    correctIndices: [0],
    explanation:
      'The correct answer is Multihead attention. All other components act on the individual token, but attention acts on all the tokens.',
  },
  {
    id: 'q-tr-2',
    conversationId: 'conv-transformer',
    topicTitle: 'Transformer Architecture',
    type: 'short-answer',
    prompt:
      'Why does scaled dot-product attention divide Q · K^T by sqrt(d_k) before applying softmax?',
    expectedKeywords: ['softmax', 'variance', 'gradient', 'saturat', 'large'],
    sampleAnswer:
      'Dividing by sqrt(d_k) keeps the variance of the dot products controlled so large values do not push softmax into saturated regions with tiny gradients.',
    explanation:
      'Without dividing by √d_k, dot-product magnitudes grow with dimension d_k, pushing softmax into flat regions where gradients vanish and training stalls.',
  },
  {
    id: 'q-tr-3',
    conversationId: 'conv-transformer',
    topicTitle: 'Transformer Architecture',
    type: 'select-all',
    prompt:
      'Select all Transformer components that operate independently on each individual token position:',
    options: [
      'Position-wise MLP (Feed-Forward Network)',
      'Multi-head self-attention',
      'Layer Normalization',
      'Token Embedding lookup',
    ],
    correctIndices: [0, 2, 3],
    explanation:
      'The MLP, Layer Normalization, and Token Embeddings each transform a single token vector independently. Only multi-head self-attention mixes information across tokens.',
  },

  // Taylor Series Convergence
  {
    id: 'q-ts-1',
    conversationId: 'conv-taylor-series',
    topicTitle: 'Taylor Series Convergence',
    type: 'multiple-choice',
    prompt:
      'After finding radius of convergence R using the Ratio Test, why must you test x = a - R and x = a + R separately?',
    options: [
      'Because the Ratio Test always diverges at boundary points',
      'Because the Ratio Test yields L = 1 at the endpoints, which is inconclusive',
      'Because Taylor’s Inequality only applies at x = a',
      'Because alternating series never converge at endpoints',
    ],
    correctIndices: [1],
    explanation:
      'At |x - a| = R, the Ratio Test limit equals 1, giving no conclusion. Each endpoint can independently converge or diverge, so both must be tested directly.',
  },
  {
    id: 'q-ts-2',
    conversationId: 'conv-taylor-series',
    topicTitle: 'Taylor Series Convergence',
    type: 'select-all',
    prompt:
      'Select all conditions involved in verifying that a Taylor series converges to f(x) on an interval:',
    options: [
      'The series has a positive radius of convergence R covering the interior points',
      'Finite endpoints x = a ± R are checked individually',
      'The Taylor remainder R_n(x) approaches 0 as n → ∞',
      'f(x) must be a polynomial of finite degree',
    ],
    correctIndices: [0, 1, 2],
    explanation:
      'Non-polynomial functions like e^x or sin(x) have convergent Taylor series too. You need the radius of convergence, endpoint checks, and R_n(x) → 0 to confirm equality with f(x).',
  },

  // Gradients and Level Curves
  {
    id: 'q-gr-1',
    conversationId: 'conv-gradients',
    topicTitle: 'Gradients and Level Curves',
    type: 'multiple-choice',
    prompt:
      'What is the geometric relationship between the gradient vector ∇f(x, y) and the level curve f(x, y) = c passing through (x, y)?',
    options: [
      '∇f is tangent to the level curve',
      '∇f is perpendicular (orthogonal) to the level curve',
      '∇f always points toward the origin',
      '∇f equals zero everywhere on a level curve',
    ],
    correctIndices: [1],
    explanation:
      'Differentiating f(r(t)) = c along the curve gives ∇f · r\'(t) = 0. Because r\'(t) is tangent to the level curve, ∇f must be perpendicular to it.',
  },
  {
    id: 'q-gr-2',
    conversationId: 'conv-gradients',
    topicTitle: 'Gradients and Level Curves',
    type: 'short-answer',
    prompt:
      'Given f(x, y) = x^2 + 4y^2, what is the gradient vector ∇f(2, 1)?',
    expectedKeywords: ['4', '8'],
    sampleAnswer: '∇f(x, y) = (2x, 8y), so at (2, 1) the gradient is (4, 8).',
    explanation:
      'Take partial derivatives: f_x = 2x and f_y = 8y. Plugging in x = 2 and y = 1 gives ∇f(2, 1) = (4, 8).',
  },

  // Deleting a Node in a BST
  {
    id: 'q-bst-1',
    conversationId: 'conv-bst-delete',
    topicTitle: 'Deleting a Node in a BST',
    type: 'multiple-choice',
    prompt:
      'When deleting a node with two children in a Binary Search Tree, which node can replace its value while preserving the BST invariant?',
    options: [
      'Any leaf node in the tree',
      'The root node of the entire tree',
      'The in-order successor (leftmost node in the right subtree)',
      'The rightmost node in the right subtree',
    ],
    correctIndices: [2],
    explanation:
      'The in-order successor is the smallest value larger than the deleted node, so placing it there keeps everything in the left subtree smaller and everything in the right subtree larger.',
  },
  {
    id: 'q-bst-2',
    conversationId: 'conv-bst-delete',
    topicTitle: 'Deleting a Node in a BST',
    type: 'select-all',
    prompt:
      'Select all true statements about Binary Search Tree deletion:',
    options: [
      'Deleting a node with 0 children simply removes it from its parent',
      'The in-order successor in the right subtree has at most one child',
      'Worst-case deletion time in an unbalanced BST is O(n)',
      'Deletion always runs in O(1) time once the node is found',
    ],
    correctIndices: [0, 1, 2],
    explanation:
      'Finding the in-order successor for a two-child node can still take O(h) time, so deletion is not O(1) even after locating the node. All other statements are true.',
  },

  // Induction Proofs
  {
    id: 'q-ind-1',
    conversationId: 'conv-induction',
    topicTitle: 'Induction Proofs',
    type: 'multiple-choice',
    prompt:
      'Why is a base case strictly necessary in a mathematical induction proof?',
    options: [
      'It proves the inductive step is algebraically reversible',
      'It anchors the chain of implications P(k) → P(k + 1) to an actually true starting statement',
      'It guarantees the proof works for negative integers',
      'It replaces the need for an inductive hypothesis',
    ],
    correctIndices: [1],
    explanation:
      'The inductive step only shows that IF P(k) is true, THEN P(k + 1) is true. Without a true base case, even false statements like n = n + 1 pass the inductive step.',
  },
  {
    id: 'q-ind-2',
    conversationId: 'conv-induction',
    topicTitle: 'Induction Proofs',
    type: 'short-answer',
    prompt: 'When is strong induction more appropriate than weak induction?',
    expectedKeywords: ['earlier', 'previous', 'multiple', 'fibonacci', 'tree', 'k - 1', 'j <= k'],
    sampleAnswer:
      'Use strong induction when proving P(k + 1) depends on multiple earlier cases (such as k and k - 1 in Fibonacci or arbitrary smaller subtrees) rather than just P(k).',
    explanation:
      'Strong induction lets you assume P(j) holds for all earlier values up through k, which is needed for recurrences like Fibonacci or structural proofs on trees.',
  },

  // Stripe Webhook
  {
    id: 'q-sw-1',
    conversationId: 'conv-stripe-webhook',
    topicTitle: 'Stripe Webhook',
    type: 'multiple-choice',
    prompt:
      'Why does stripe.webhooks.constructEvent() often fail when express.json() runs globally before the webhook route?',
    options: [
      'Stripe only accepts XML webhook payloads',
      'express.json() alters the raw request body bytes needed to verify the HMAC signature',
      'express.json() strips the stripe-signature HTTP header',
      'Stripe requires a GET request instead of POST',
    ],
    correctIndices: [1],
    explanation:
      'Stripe computes its HMAC signature over the exact raw bytes of the HTTP payload. Parsing with express.json() destroys the raw buffer, so express.raw({ type: "application/json" }) must run on that route instead.',
  },
  {
    id: 'q-sw-2',
    conversationId: 'conv-stripe-webhook',
    topicTitle: 'Stripe Webhook',
    type: 'select-all',
    prompt:
      'Select all best practices when implementing a Stripe webhook endpoint:',
    options: [
      'Pass the raw request body buffer to stripe.webhooks.constructEvent()',
      'Record processed event.id values to make handling idempotent across retries',
      'Return a 200 status promptly before running slow background jobs',
      'Reuse the same webhook signing secret across local CLI and production',
    ],
    correctIndices: [0, 1, 2],
    explanation:
      'Local Stripe CLI testing and live Dashboard endpoints each have their own distinct signing secret (whsec_...). Raw body verification, idempotency, and fast 2xx responses are all essential.',
  },

  // Django Intro
  {
    id: 'q-dj-1',
    conversationId: 'conv-django-intro',
    topicTitle: 'Django Intro',
    type: 'multiple-choice',
    prompt:
      'In Django’s MVT architecture, which layer handles business logic and queries data through Models before returning a response?',
    options: ['Template', 'URLconf', 'View', 'Migration'],
    correctIndices: [2],
    explanation:
      'In Django’s Model-View-Template pattern, the View executes business logic and fetches data via Models, then passes context to the Template for rendering.',
  },
  {
    id: 'q-dj-2',
    conversationId: 'conv-django-intro',
    topicTitle: 'Django Intro',
    type: 'short-answer',
    prompt:
      'Which two manage.py commands do you run in order to create and apply database schema changes after editing a Django model?',
    expectedKeywords: ['makemigrations', 'migrate'],
    sampleAnswer:
      'Run python manage.py makemigrations first, then python manage.py migrate.',
    explanation:
      'makemigrations generates the migration files describing your model changes, and migrate executes them against the database.',
  },

  // Flask Syntax
  {
    id: 'q-fl-1',
    conversationId: 'conv-flask-syntax',
    topicTitle: 'Flask Syntax',
    type: 'multiple-choice',
    prompt:
      'How do you define a typed integer path parameter in a Flask route decorator?',
    options: [
      '@app.route("/items/:item_id")',
      '@app.route("/items/<int:item_id>")',
      '@app.route("/items/{int:item_id}")',
      '@app.route("/items/?item_id=int")',
    ],
    correctIndices: [1],
    explanation:
      'Flask uses angle brackets with an optional type converter such as <int:item_id> directly inside @app.route().',
  },

  // Relational Databases
  {
    id: 'q-rdb-1',
    conversationId: 'conv-relational-db',
    topicTitle: 'Relational Databases',
    type: 'multiple-choice',
    prompt:
      'A table has a composite B-tree index on (user_id, created_at). Which query can NOT use this index effectively via the leftmost prefix rule?',
    options: [
      'WHERE user_id = 42',
      'WHERE user_id = 42 AND created_at > "2026-01-01"',
      'WHERE user_id = 42 ORDER BY created_at DESC',
      'WHERE created_at > "2026-01-01"',
    ],
    correctIndices: [3],
    explanation:
      'Composite B-tree indexes match from left to right. Filtering only by created_at skips the leading user_id column, so the database generally cannot use the index effectively.',
  },
  {
    id: 'q-rdb-2',
    conversationId: 'conv-relational-db',
    topicTitle: 'Relational Databases',
    type: 'select-all',
    prompt:
      'Select all accurate statements about relational database normalization and indexing:',
    options: [
      '3NF ensures non-key columns depend only on the primary key',
      'Indexes speed up reads on selective WHERE and JOIN columns',
      'Adding many indexes can slow down INSERT, UPDATE, and DELETE writes',
      'Indexes eliminate the need for primary keys',
    ],
    correctIndices: [0, 1, 2],
    explanation:
      'Primary keys enforce entity identity and uniqueness, while secondary indexes accelerate lookups at the expense of write maintenance overhead.',
  },
];

export function getStudyMaterialForConversation(
  conversation: Conversation
): StudyMaterial {
  if (STUDY_MATERIALS[conversation.id]) {
    return STUDY_MATERIALS[conversation.id];
  }

  const assistantMsgs = conversation.messages.filter((m) => m.role === 'assistant');
  const userMsgs = conversation.messages.filter((m) => m.role === 'user');

  const firstSummary =
    assistantMsgs[0]?.content.split('\n')[0]?.replace(/\*\*/g, '').trim() ||
    `Review the core definitions and examples discussed in "${conversation.title}".`;

  return {
    takeaways: [
      firstSummary,
      `Focus on edge cases and step-by-step reasoning covered in "${conversation.title}".`,
      'Revisit this topic in Practice to test active recall without looking at notes.',
    ],
    cards: [
      {
        id: `${conversation.id}-c1`,
        prompt:
          userMsgs[0]?.content ||
          `What is the main concept explained in "${conversation.title}"?`,
        answer:
          assistantMsgs[0]?.content.replace(/\*\*/g, '') ||
          `Summarize the primary takeaway from ${conversation.title} in your own words.`,
      },
      {
        id: `${conversation.id}-c2`,
        prompt: `What is one common mistake or edge case to watch for in "${conversation.title}"?`,
        answer:
          'Verify assumptions, boundary conditions, and trace a small concrete example before generalizing.',
      },
    ],
  };
}

function buildDynamicQuestionForConversation(
  conversation: Conversation,
  preferredType: PracticeQuestionType
): PracticeQuestion {
  const firstUserPrompt = conversation.messages.find((m) => m.role === 'user')?.content;
  const firstAssistantReply = conversation.messages
    .find((m) => m.role === 'assistant')
    ?.content.replace(/\*\*/g, '');

  if (preferredType === 'short-answer') {
    return {
      id: `q-dyn-sa-${conversation.id}`,
      conversationId: conversation.id,
      topicTitle: conversation.title,
      type: 'short-answer',
      prompt: `In your own words, summarize the key idea from "${conversation.title}".`,
      expectedKeywords: conversation.title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2),
      sampleAnswer:
        firstAssistantReply?.slice(0, 220) ||
        `Explain the main concept and edge cases from ${conversation.title}.`,
      explanation:
        firstAssistantReply?.slice(0, 260) ||
        `Review the "${conversation.title}" conversation in Chat or Study for the full breakdown.`,
    };
  }

  return {
    id: `q-dyn-mc-${conversation.id}`,
    conversationId: conversation.id,
    topicTitle: conversation.title,
    type: 'multiple-choice',
    prompt: firstUserPrompt
      ? `Based on "${conversation.title}", which approach best addresses: "${firstUserPrompt.slice(0, 95)}${firstUserPrompt.length > 95 ? '…' : ''}"?`
      : `Which study strategy best reinforces the material from "${conversation.title}"?`,
    options: [
      'Apply the core definition step by step and check boundary/edge cases',
      'Memorize only the final output without tracing intermediate steps',
      'Skip verifying assumptions when inputs change',
      'Avoid testing with concrete examples',
    ],
    correctIndices: [0],
    explanation:
      'Ground every solution in the core definition, trace a concrete example, and verify edge cases rather than memorizing surface outputs.',
  };
}

export function buildPracticeQuestions(
  config: PracticeConfig,
  conversations: Conversation[]
): PracticeQuestion[] {
  const parsedCount = parseInt(config.questionCount, 10);
  const targetCount =
    Number.isFinite(parsedCount) && parsedCount > 0 ? Math.min(parsedCount, 20) : 5;

  // Determine target conversation IDs based on Included Topics, Priorities, and Custom filter
  const matchedIds = new Set<string>(config.includedConversationIds);

  if (config.priorities.length > 0) {
    conversations.forEach((conv) => {
      if (config.priorities.includes(conv.priority)) {
        matchedIds.add(conv.id);
      }
    });
  }

  if (config.topicMode === 'custom' && config.customTopic.trim().length > 0) {
    const query = config.customTopic.trim().toLowerCase();
    conversations.forEach((conv) => {
      if (
        conv.title.toLowerCase().includes(query) ||
        conv.messages.some((m) => m.content.toLowerCase().includes(query))
      ) {
        matchedIds.add(conv.id);
      }
    });
  }

  // Because V3 specifies bottom fields are optional, fall back to all conversations if none selected
  const activeConversationIds =
    matchedIds.size > 0
      ? matchedIds
      : new Set(conversations.map((c) => c.id));

  // Build candidate pool from bank + dynamic questions for any custom/uploaded chats
  let pool: PracticeQuestion[] = PRACTICE_QUESTION_BANK.filter((q) =>
    activeConversationIds.has(q.conversationId)
  );

  conversations.forEach((conv) => {
    if (
      activeConversationIds.has(conv.id) &&
      !pool.some((q) => q.conversationId === conv.id)
    ) {
      const preferredType: PracticeQuestionType =
        config.questionTypes.length === 1 && config.questionTypes[0] === 'short-answer'
          ? 'short-answer'
          : 'multiple-choice';
      pool.push(buildDynamicQuestionForConversation(conv, preferredType));
    }
  });

  // Filter by selected question types if user checked any
  if (config.questionTypes.length > 0) {
    const typeFiltered = pool.filter((q) => config.questionTypes.includes(q.type));
    if (typeFiltered.length > 0) {
      pool = typeFiltered;
    }
  }

  // If custom topic didn't match any existing chat, still generate a relevant fallback pool
  if (pool.length === 0) {
    pool = [...PRACTICE_QUESTION_BANK];
  }

  // Order deterministically so Transformer Architecture appears cleanly when included
  return pool.slice(0, Math.min(targetCount, pool.length));
}
