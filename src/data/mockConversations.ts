import { Conversation } from '../types/chat';

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-taylor-series',
    title: 'Taylor Series Convergence',
    category: 'academic',
    priority: 'high',
    updatedAt: 'Today',
    source: 'builtin',
    messages: [
      {
        id: 'msg-ts-1',
        role: 'user',
        timestamp: '2:14 PM',
        content:
          'When does a Taylor series converge to the original function f(x), and how do I find its interval of convergence?',
      },
      {
        id: 'msg-ts-2',
        role: 'assistant',
        timestamp: '2:14 PM',
        content: `A Taylor series converges in the following conditions:

1. **Radius of convergence (Ratio Test):** For a series centered at a, compute L = lim (n → ∞) |a_{n+1} / a_n|. The series converges absolutely whenever L < 1, which gives |x - a| < R.
2. **Endpoint checks:** The Ratio Test is inconclusive when |x - a| = R, so plug both endpoints x = a - R and x = a + R back into the series and test them individually (e.g., Alternating Series Test or p-series).
3. **Convergence to f(x) specifically:** Even if the series converges, it equals f(x) only when the Taylor remainder R_n(x) → 0 as n → ∞. You can verify this with Taylor's Inequality: |R_n(x)| ≤ M · |x - a|^{n+1} / (n + 1)!, where M bounds |f^{(n+1)}(t)| on the interval.`,
      },
      {
        id: 'msg-ts-3',
        role: 'user',
        timestamp: '2:16 PM',
        content:
          'Does e^x converge everywhere, or do I still need to check endpoints?',
      },
      {
        id: 'msg-ts-4',
        role: 'assistant',
        timestamp: '2:16 PM',
        content: `For f(x) = e^x centered at a = 0, the general term is x^n / n!. Applying the Ratio Test gives:

lim (n → ∞) |x^{n+1} / (n + 1)! · n! / x^n| = lim (n → ∞) |x| / (n + 1) = 0 < 1 for every real x.

Because the radius of convergence is R = ∞, there are no finite endpoints to check, and the remainder also goes to 0 for every real number. So the Maclaurin series equals e^x on (-∞, ∞).`,
      },
    ],
  },
  {
    id: 'conv-gradients',
    title: 'Gradients and Level Curves',
    category: 'academic',
    priority: 'high',
    updatedAt: 'Today',
    source: 'builtin',
    messages: [
      {
        id: 'msg-gr-1',
        role: 'user',
        timestamp: '1:40 PM',
        content:
          'Why is the gradient vector always perpendicular to the level curve of a multivariable function f(x, y)?',
      },
      {
        id: 'msg-gr-2',
        role: 'assistant',
        timestamp: '1:40 PM',
        content: `A level curve is the set of points where f(x, y) = c for some constant c. Parameterize a smooth path along that curve as r(t) = (x(t), y(t)).

Because f stays constant along the path:
f(x(t), y(t)) = c

Differentiating both sides with respect to t using the multivariable chain rule gives:
∇f(r(t)) · r'(t) = 0

Since r'(t) is tangent to the level curve and the dot product is zero, ∇f must be orthogonal (perpendicular) to the tangent vector at every point on the level curve. Geometrically, moving along the curve produces zero change in height, while moving in the direction of ∇f gives the steepest rate of increase.`,
      },
      {
        id: 'msg-gr-3',
        role: 'user',
        timestamp: '1:42 PM',
        content:
          'How does this help find the tangent line to x^2 + 4y^2 = 8 at (2, 1)?',
      },
      {
        id: 'msg-gr-4',
        role: 'assistant',
        timestamp: '1:42 PM',
        content: `Treat the ellipse as the level curve f(x, y) = 8 where f(x, y) = x^2 + 4y^2.

1. Compute the gradient: ∇f(x, y) = (2x, 8y).
2. Evaluate at (2, 1): ∇f(2, 1) = (4, 8). This vector is normal to the curve.
3. Write the tangent line using the normal vector:
   4(x - 2) + 8(y - 1) = 0  →  x + 2y = 4.`,
      },
    ],
  },
  {
    id: 'conv-bst-delete',
    title: 'Deleting a Node in a BST',
    category: 'academic',
    priority: 'high',
    updatedAt: 'Yesterday',
    source: 'builtin',
    messages: [
      {
        id: 'msg-bst-1',
        role: 'user',
        timestamp: '4:05 PM',
        content:
          'I always mix up the 2-children case when deleting a node in a Binary Search Tree. Can you walk through it cleanly?',
      },
      {
        id: 'msg-bst-2',
        role: 'assistant',
        timestamp: '4:05 PM',
        content: `BST deletion splits into three cases once you locate the target node:

1. **Leaf node (0 children):** Remove the node and set its parent's pointer to null.
2. **One child:** Replace the node with its single child directly.
3. **Two children:** You cannot simply promote either subtree without breaking the BST ordering invariant. Instead:
   - Find the **in-order successor** (the smallest node in the right subtree — go right once, then left as far as possible) OR the **in-order predecessor** (largest node in the left subtree).
   - Copy that successor's key/value into the target node.
   - Recursively delete the successor node from the right subtree. Because the successor is the leftmost node in the right subtree, it is guaranteed to have at most one child (a right child), reducing it to Case 1 or Case 2.`,
      },
      {
        id: 'msg-bst-3',
        role: 'user',
        timestamp: '4:08 PM',
        content: 'What is the time complexity of deletion in the worst case?',
      },
      {
        id: 'msg-bst-4',
        role: 'assistant',
        timestamp: '4:08 PM',
        content: `Deletion runs in O(h) time, where h is the height of the tree:
- **Balanced BST (e.g., AVL or Red-Black):** O(log n)
- **Skewed/unbalanced BST:** O(n) in the worst case, because finding the target or its in-order successor may traverse the full chain of nodes.`,
      },
    ],
  },
  {
    id: 'conv-transformer',
    title: 'Transformer Architecture',
    category: 'academic',
    priority: 'medium',
    updatedAt: 'Yesterday',
    source: 'builtin',
    messages: [
      {
        id: 'msg-tr-1',
        role: 'user',
        timestamp: '11:20 AM',
        content:
          'Which component in a Transformer actually mixes information across different tokens, and why do we scale dot-product attention by 1/sqrt(d_k)?',
      },
      {
        id: 'msg-tr-2',
        role: 'assistant',
        timestamp: '11:20 AM',
        content: `**Multi-head self-attention** is the only component in a Transformer block that combines information between different token positions. Token embeddings, LayerNorm, and the position-wise MLP (feed-forward network) each operate independently on individual tokens.

**Why scale by 1 / √d_k?**
When the key/query dimension d_k is large, the dot product Q · K^T grows in variance proportionally to d_k. Large raw logits push the softmax function into saturated regions where its gradients become extremely small, slowing down or stalling training. Dividing by √d_k keeps the variance around 1 so softmax stays responsive.`,
      },
      {
        id: 'msg-tr-3',
        role: 'user',
        timestamp: '11:23 AM',
        content:
          'And what is the role of residual connections plus LayerNorm around each sublayer?',
      },
      {
        id: 'msg-tr-4',
        role: 'assistant',
        timestamp: '11:23 AM',
        content: `Residual connections (x + Sublayer(x)) create a direct gradient highway through deep stacks of layers, preventing vanishing gradients and letting each layer learn incremental refinements. LayerNorm stabilizes activation distributions per token across feature dimensions, which makes optimization far less sensitive to batch size and sequence length.`,
      },
    ],
  },
  {
    id: 'conv-induction',
    title: 'Induction Proofs',
    category: 'academic',
    priority: 'low',
    updatedAt: '2 days ago',
    source: 'builtin',
    messages: [
      {
        id: 'msg-ind-1',
        role: 'user',
        timestamp: '9:15 AM',
        content:
          'Why does a mathematical induction proof strictly need a base case if the inductive step is already valid?',
      },
      {
        id: 'msg-ind-2',
        role: 'assistant',
        timestamp: '9:15 AM',
        content: `The inductive step only proves an implication: *if* P(k) is true, *then* P(k + 1) is true. Without a base case, the chain is never anchored to truth.

Classic counterexample: consider the false claim P(n): "n = n + 1".
- Inductive step: assume k = k + 1. Adding 1 to both sides gives k + 1 = k + 2, so P(k) → P(k + 1) is logically valid!
- Yet P(n) is false for every integer because no base case P(0) or P(1) holds.

The base case knocks over the first domino; the inductive step ensures every fallen domino knocks over the next one.`,
      },
      {
        id: 'msg-ind-3',
        role: 'user',
        timestamp: '9:18 AM',
        content: 'When should I use strong induction instead of weak induction?',
      },
      {
        id: 'msg-ind-4',
        role: 'assistant',
        timestamp: '9:18 AM',
        content: `Use **strong induction** when proving P(k + 1) depends on more than just the immediate predecessor P(k)—for example, recurrence relations like Fibonacci numbers (which rely on k and k - 1), binary tree height proofs (which rely on smaller subtrees of arbitrary size), or proving every integer ≥ 2 has a prime factorization.`,
      },
    ],
  },
  {
    id: 'conv-stripe-webhook',
    title: 'Stripe Webhook',
    category: 'software',
    priority: 'high',
    updatedAt: '3 days ago',
    source: 'builtin',
    messages: [
      {
        id: 'msg-sw-1',
        role: 'user',
        timestamp: '3:30 PM',
        content:
          'My Stripe webhook endpoint keeps failing signature verification with "No signatures found matching the expected signature for payload". What am I doing wrong?',
      },
      {
        id: 'msg-sw-2',
        role: 'assistant',
        timestamp: '3:30 PM',
        content: `This almost always happens because your server middleware parsed the request body into JSON before passing it to \`stripe.webhooks.constructEvent()\`. Stripe signs the exact **raw bytes** of the request body—even a single re-serialized space breaks the HMAC check.

In Express, mount \`express.raw({ type: 'application/json' })\` specifically on the webhook route *before* \`express.json()\`:

\`\`\`ts
app.post(
  '/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
    // Handle event.type (e.g., checkout.session.completed)
    res.json({ received: true });
  }
);
\`\`\`

Also verify you are using the webhook signing secret (\`whsec_...\`) for the matching environment (Stripe CLI local secret vs. Dashboard endpoint secret).`,
      },
      {
        id: 'msg-sw-3',
        role: 'user',
        timestamp: '3:33 PM',
        content: 'Should I return 200 immediately before doing heavy database work?',
      },
      {
        id: 'msg-sw-4',
        role: 'assistant',
        timestamp: '3:33 PM',
        content: `Yes. Stripe expects a 2xx response quickly and will retry delivery if the request times out. Verify the signature, record the \`event.id\` for idempotency so retries do not double-process an order, enqueue or kick off any slow downstream work, and return \`200 OK\`.`,
      },
    ],
  },
  {
    id: 'conv-django-intro',
    title: 'Django Intro',
    category: 'software',
    priority: 'medium',
    updatedAt: '4 days ago',
    source: 'builtin',
    messages: [
      {
        id: 'msg-dj-1',
        role: 'user',
        timestamp: '5:10 PM',
        content:
          'What is the difference between a Django project and a Django app, and how does the MVT pattern work?',
      },
      {
        id: 'msg-dj-2',
        role: 'assistant',
        timestamp: '5:10 PM',
        content: `A **Django project** is the overall web application configuration (\`settings.py\`, root \`urls.py\`, WSGI/ASGI entry points). A **Django app** is a modular feature package inside that project—such as \`accounts\`, \`courses\`, or \`billing\`—containing its own models, views, templates, and tests.

**Django's MVT (Model-View-Template) flow:**
1. **URLconf** maps an incoming HTTP path to a View function or class.
2. **View** handles business logic and queries data through the **Model** (Django's ORM).
3. **Template** renders the HTML response using the context dictionary returned by the View.

After defining models, run \`python manage.py makemigrations\` followed by \`python manage.py migrate\` to apply schema changes to the database.`,
      },
    ],
  },
  {
    id: 'conv-flask-syntax',
    title: 'Flask Syntax',
    category: 'software',
    priority: 'low',
    updatedAt: '5 days ago',
    source: 'builtin',
    messages: [
      {
        id: 'msg-fl-1',
        role: 'user',
        timestamp: '10:02 AM',
        content:
          'Can you give me a quick refresher on Flask route syntax with path parameters, query args, and JSON responses?',
      },
      {
        id: 'msg-fl-2',
        role: 'assistant',
        timestamp: '10:02 AM',
        content: `Here is a concise Flask route example covering path parameters, query parameters, and JSON input/output:

\`\`\`python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/items/<int:item_id>", methods=["GET", "POST"])
def handle_item(item_id):
    if request.method == "GET":
        include_meta = request.args.get("meta", "false")
        return jsonify({"id": item_id, "meta": include_meta == "true"})

    payload = request.get_json(silent=True) or {}
    return jsonify({"updated": item_id, "data": payload}), 201
\`\`\`

Key reminders:
- Use \`<int:id>\` or \`<string:slug>\` in the route decorator for typed path parameters.
- Read query string values from \`request.args.get("key")\`.
- Return a tuple \`(body, status_code)\` whenever you need a non-200 HTTP status.`,
      },
    ],
  },
  {
    id: 'conv-relational-db',
    title: 'Relational Databases',
    category: 'software',
    priority: 'medium',
    updatedAt: '1 week ago',
    source: 'builtin',
    messages: [
      {
        id: 'msg-rdb-1',
        role: 'user',
        timestamp: '6:20 PM',
        content:
          'When should I normalize a relational schema to 3NF, and when does an index actually help query performance?',
      },
      {
        id: 'msg-rdb-2',
        role: 'assistant',
        timestamp: '6:20 PM',
        content: `**Third Normal Form (3NF)** eliminates redundant data and update anomalies by ensuring every non-key column depends strictly on the primary key—not on another non-key column. For transactional (OLTP) applications, designing to 3NF is the right default because it keeps writes consistent and avoids conflicting duplicate records.

**When indexes help:**
- Columns frequently used in \`WHERE\`, \`JOIN ... ON\`, and \`ORDER BY\` clauses.
- High-cardinality columns (like \`email\`, \`user_id\`, or \`created_at\`), where a B-tree narrows millions of rows down quickly.
- **Composite indexes** match left-to-right: an index on \`(user_id, created_at)\` accelerates queries filtering by \`user_id\` alone or both columns, but not \`created_at\` alone.

Avoid over-indexing write-heavy tables, since every \`INSERT\`, \`UPDATE\`, and \`DELETE\` must also maintain each index.`,
      },
    ],
  },
];

export function generateMockAssistantReply(
  prompt: string,
  conversationTitle?: string
): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('taylor') || lower.includes('converg') || lower.includes('series')) {
    return `To check convergence for that series, start with the Ratio Test to find the radius of convergence R, then test both boundary points x = a - R and x = a + R separately. If you also need to prove the series equals f(x), bound the remainder term |R_n(x)| using Taylor's Inequality and show it approaches 0 as n → ∞.`;
  }

  if (lower.includes('gradient') || lower.includes('level curve') || lower.includes('directional')) {
    return `Remember that the directional derivative in unit direction u is D_u f = ∇f · u = |∇f| cos(θ). It reaches its maximum value |∇f| when u points in the exact direction of ∇f, and equals 0 when u is tangent to the level curve.`;
  }

  if (lower.includes('bst') || lower.includes('tree') || lower.includes('node') || lower.includes('delete')) {
    return `When tracing BST deletion by hand, always identify which of the three cases applies first: 0 children (unlink), 1 child (splice child directly into parent), or 2 children (copy the in-order successor from the right subtree, then delete that successor node).`;
  }

  if (lower.includes('transformer') || lower.includes('attention') || lower.includes('token')) {
    return `In multi-head self-attention, each head projects token representations into separate Query, Key, and Value subspaces so the model can attend to syntactic, semantic, and positional relationships in parallel before concatenating the outputs.`;
  }

  if (lower.includes('induct') || lower.includes('base case') || lower.includes('proof')) {
    return `When structuring your induction proof, clearly label three parts: (1) Base Case showing P(n_0) holds, (2) Inductive Hypothesis assuming P(k) holds for an arbitrary k ≥ n_0, and (3) Inductive Step algebraically deriving P(k + 1) using the hypothesis.`;
  }

  if (lower.includes('stripe') || lower.includes('webhook')) {
    return `For reliable Stripe webhooks, always read the unparsed raw body buffer for \`constructEvent\`, store processed \`event.id\` values to make handlers idempotent, and test locally with \`stripe listen --forward-to localhost:3000/webhooks/stripe\`.`;
  }

  if (lower.includes('django') || lower.includes('flask') || lower.includes('python')) {
    return `In Python web frameworks, keep route/view handlers thin by moving database queries and validation into dedicated service or model methods. In Django that typically lives on model managers or forms/serializers; in Flask, organize related endpoints with Blueprints.`;
  }

  if (lower.includes('sql') || lower.includes('database') || lower.includes('index') || lower.includes('join')) {
    return `Check the query execution plan with \`EXPLAIN ANALYZE\` to see whether the database is using an Index Scan or falling back to a Sequential Scan. Ensuring foreign keys and selective filter columns are indexed usually resolves the biggest bottlenecks.`;
  }

  if (conversationTitle) {
    return `Great follow-up on **${conversationTitle}**. Breaking this down step by step:\n\n1. Start from the core definition or invariant so each step stays grounded.\n2. Test your understanding on a small concrete example before generalizing.\n3. Watch for edge cases—these are the most common source of mistakes in both exams and production code.\n\nIf you'd like to turn this thread into targeted review material, click **Study Chat →** below to open it in Study.`;
  }

  return `Here is a concise way to think about "${prompt.trim()}":\n\n1. **Core concept:** Identify the key inputs, constraints, and expected behavior first.\n2. **Worked mental model:** Trace a minimal example by hand to verify how each step transforms the state.\n3. **Common pitfall:** Double-check boundary conditions and assumptions that are easy to overlook.\n\nWould you like to walk through a concrete example or move this conversation into Study?`;
}

export function deriveTitleFromPrompt(prompt: string): string {
  const cleaned = prompt.trim().replace(/[?!.]+$/, '');
  if (!cleaned) return 'New Conversation';
  const words = cleaned.split(/\s+/).slice(0, 5).join(' ');
  const titled = words.charAt(0).toUpperCase() + words.slice(1);
  return titled.length > 36 ? `${titled.slice(0, 33).trim()}…` : titled;
}

export function buildUploadedConversation(
  fileName: string,
  fileText?: string
): Conversation {
  const baseName = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const formattedTitle = baseName
    ? baseName
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Imported Chat';

  const now = new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  // Try parsing JSON chat exports if the user uploads a JSON file with messages
  if (fileText && fileName.toLowerCase().endsWith('.json')) {
    try {
      const parsed = JSON.parse(fileText) as {
        title?: string;
        messages?: Array<{ role?: string; content?: string }>;
      };
      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        const validMessages = parsed.messages
          .filter((m) => typeof m.content === 'string' && m.content.trim().length > 0)
          .slice(0, 20)
          .map((m, idx) => ({
            id: `msg-up-${Date.now()}-${idx}`,
            role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: m.content!.trim(),
            timestamp: now,
          }));
        if (validMessages.length > 0) {
          return {
            id: `conv-upload-${Date.now()}`,
            title: parsed.title?.trim() || formattedTitle,
            category: 'uploaded',
            priority: 'medium',
            updatedAt: 'Just now',
            source: 'uploaded',
            messages: validMessages,
          };
        }
      }
    } catch {
      // Fall through to simulated imported conversation
    }
  }

  const snippet =
    fileText && fileText.trim().length > 0
      ? fileText.trim().slice(0, 220) + (fileText.trim().length > 220 ? '…' : '')
      : null;

  return {
    id: `conv-upload-${Date.now()}`,
    title: formattedTitle,
    category: 'uploaded',
    priority: 'medium',
    updatedAt: 'Just now',
    source: 'uploaded',
    messages: [
      {
        id: `msg-up-${Date.now()}-1`,
        role: 'user',
        timestamp: now,
        attachmentName: fileName,
        content: snippet
          ? `Imported notes from ${fileName}:\n\n${snippet}`
          : `Can you summarize the key concepts and tricky edge cases from "${formattedTitle}"?`,
      },
      {
        id: `msg-up-${Date.now()}-2`,
        role: 'assistant',
        timestamp: now,
        content: `Imported **${formattedTitle}** from \`${fileName}\`. Here is a structured recap of the conversation:\n\n- **Core ideas:** Captures the primary definitions and step-by-step reasoning discussed in the uploaded chat.\n- **Areas to revisit:** Focus on edge cases and applying the concept to unseen problems.\n- **Next step:** Continue asking follow-up questions here, or click **Study Chat →** to review this conversation in Study.`,
      },
    ],
  };
}
