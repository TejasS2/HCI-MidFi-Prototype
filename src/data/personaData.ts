import {
  Conversation,
  PersonaId,
  PersonaWorkspaceState,
  PracticeConfig,
  StudyContent,
  PracticeQuestion,
} from '../types/chat';

export interface PersonaProfile {
  id: PersonaId;
  name: string;
  role: string;
}

export const PERSONA_PROFILES: Record<PersonaId, PersonaProfile> = {
  tony: {
    id: 'tony',
    name: 'Tony Chen',
    role: 'CS Student',
  },
  darsh: {
    id: 'darsh',
    name: 'Darsh Agarwal',
    role: 'Software Engineer',
  },
};

export const DEFAULT_PRACTICE_CONFIG: PracticeConfig = {
  questionCount: 5,
  questionTypes: [],
  priorities: [],
  topicMode: 'mixed',
  customTopic: '',
  selectedConversationIds: [],
  excludedConversationIds: [],
};

// ============================================================================
// TONY CHEN — Initial Academic Conversations (4 chats; Taylor Series created in Task 1a)
// Priorities from Final Paper Prototype Page 3:
//   High: Gradients and Level Curves, Deleting a Node in a BST
//   Medium: Transformer Architecture
//   Low: Induction Proofs
// ============================================================================

const TONY_INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'tony-gradients',
    personaId: 'tony',
    title: 'Gradients and Level Curves',
    topic: 'Multivariable Calculus',
    priority: 'high',
    source: 'builtin',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg-tg-1',
        role: 'user',
        timestamp: '3:12 PM',
        content:
          'Why is the gradient vector ∇f(x, y) always perpendicular to the level curve of f(x, y)?',
      },
      {
        id: 'msg-tg-2',
        role: 'assistant',
        timestamp: '3:12 PM',
        content: `A level curve is the set of points where \`f(x, y) = c\` for some constant \`c\`. Suppose \`r(t) = (x(t), y(t))\` is a smooth parameterization tracing along that level curve.

Because the function value never changes along the curve:
\`f(x(t), y(t)) = c\`

Differentiate both sides with respect to \`t\` using the multivariable chain rule:
\`∇f(r(t)) · r'(t) = 0\`

Since \`r'(t)\` is the tangent vector to the level curve and the dot product is zero, **∇f is always orthogonal (perpendicular) to the level curve** (assuming \`∇f ≠ 0\`).

Geometrically:
- Moving **along** the level curve gives a directional derivative of **0** (no change in height).
- Moving in the direction of **∇f** gives the **steepest rate of increase**, equal to \`||∇f||\`.`,
      },
      {
        id: 'msg-tg-3',
        role: 'user',
        timestamp: '3:15 PM',
        content:
          'How do I use that to find the tangent line to x² + 4y² = 8 at the point (2, 1)?',
      },
      {
        id: 'msg-tg-4',
        role: 'assistant',
        timestamp: '3:15 PM',
        content: `Treat the curve as the level curve \`f(x, y) = 8\` where \`f(x, y) = x² + 4y²\`.

1. **Compute the gradient:** \`∇f(x, y) = (2x, 8y)\`
2. **Evaluate at (2, 1):** \`∇f(2, 1) = (4, 8)\` — this vector is normal (perpendicular) to the curve at \`(2, 1)\`.
3. **Write the tangent line using the normal vector:**
   \`4(x - 2) + 8(y - 1) = 0\`
   Simplifying gives \`x + 2y = 4\`.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Gradients and Level Curves:',
      summaryIntro:
        'The gradient vector connects partial derivatives to the geometry of contour plots, directional derivatives, and tangent lines.',
      keyConcepts: [
        {
          title: 'Orthogonality to Level Curves',
          detail:
            'Along any level curve f(x(t), y(t)) = c, the chain rule gives ∇f · r\'(t) = 0, proving ∇f is perpendicular to the tangent vector r\'(t).',
        },
        {
          title: 'Direction of Steepest Ascent',
          detail:
            'The directional derivative D_u f = ∇f · u = ||∇f|| cos(θ) is maximized when unit vector u points along ∇f, and minimized along −∇f.',
        },
        {
          title: 'Tangent Line from Normal Vector',
          detail:
            'Because ∇f(x₀, y₀) is normal to f(x, y) = c, the tangent line is directly f_x(x₀, y₀)(x − x₀) + f_y(x₀, y₀)(y − y₀) = 0.',
        },
      ],
      weakPoints: [
        'Forgetting to normalize the direction vector u to unit length (||u|| = 1) before computing the directional derivative D_u f = ∇f · u.',
        'Confusing the direction of the gradient (normal to the level curve) with the direction of the tangent line itself.',
        'Mixing up the 2D level curve f(x, y) = c with the 3D surface z = f(x, y) when writing normal vectors.',
      ],
      quickChecks: [
        {
          id: 'qc-grad-1',
          statement: 'Gradients are perpendicular to level curves.',
          answer: true,
          correctFeedback:
            'Correct! Because f stays constant along a level curve r(t), differentiating gives ∇f · r\'(t) = 0, so the gradient is perpendicular to the tangent of the level curve.',
          incorrectFeedback:
            'Incorrect. The statement is True: differentiating f(x(t), y(t)) = c along a level curve gives ∇f · r\'(t) = 0, which means ∇f is perpendicular to the level curve.',
        },
        {
          id: 'qc-grad-2',
          statement:
            'To compute a directional derivative D_u f = ∇f · u, the direction vector u can have any nonzero length.',
          answer: false,
          correctFeedback:
            'Correct! The direction vector u must be a unit vector (||u|| = 1); otherwise the dot product scales the rate of change by ||u||.',
          incorrectFeedback:
            'Incorrect. The statement is False: u must be normalized to a unit vector (||u|| = 1) before taking the dot product ∇f · u.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-grad-mc-1',
        conversationId: 'tony-gradients',
        topic: 'Gradients and Level Curves',
        type: 'multiple-choice',
        prompt:
          'At a point where ∇f(x₀, y₀) ≠ 0, how is the gradient vector oriented relative to the level curve f(x, y) = c passing through (x₀, y₀)?',
        options: [
          'Perpendicular to the level curve, pointing toward higher values of f',
          'Tangent to the level curve, pointing in the direction of constant f',
          'Parallel to the x-axis regardless of the function',
          'Perpendicular to the level curve, pointing toward lower values of f',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Since ∇f · r\'(t) = 0 along a level curve, ∇f is perpendicular to the curve, and D_u f is maximized when u aligns with +∇f.',
        incorrectExplanation:
          'The correct answer is "Perpendicular to the level curve, pointing toward higher values of f." Differentiating f(r(t)) = c yields ∇f · r\'(t) = 0 (perpendicular, not tangent), and positive ∇f gives steepest ascent while −∇f gives steepest descent.',
      },
      {
        id: 'pq-grad-mc-2',
        conversationId: 'tony-gradients',
        topic: 'Gradients and Level Curves',
        type: 'multiple-choice',
        prompt:
          'If ∇f(1, 2) = (3, 4), what is the maximum possible value of the directional derivative D_u f(1, 2) over all unit vectors u?',
        options: ['5', '7', '12', '25'],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! The maximum directional derivative equals ||∇f(1, 2)|| = √(3² + 4²) = 5.',
        incorrectExplanation:
          'The correct answer is 5. Because D_u f = ||∇f|| cos(θ) reaches its maximum when cos(θ) = 1, the maximum rate of increase is the Euclidean norm ||∇f|| = √(3² + 4²) = 5 (not the sum 3 + 4 or squared norm 25).',
      },
      {
        id: 'pq-grad-sa-1',
        conversationId: 'tony-gradients',
        topic: 'Gradients and Level Curves',
        type: 'select-all',
        prompt:
          'Which of the following statements are true about the gradient ∇f(x, y) of a differentiable function? (Select all that apply)',
        options: [
          'The maximum rate of change of f at a point is ||∇f||',
          'Moving along a level curve produces a directional derivative of 0',
          '∇f points in the direction of steepest decrease of f',
          '∇f(x₀, y₀) serves as a normal vector to the tangent line of f(x, y) = c',
        ],
        correctOptionIndices: [0, 1, 3],
        correctExplanation:
          'Correct! ||∇f|| is the maximum rate of increase, directional change along a level curve is 0, and ∇f is normal to the level curve.',
        incorrectExplanation:
          'The correct selections are statements 1, 2, and 4. The gradient +∇f points toward steepest increase (not decrease—that is −∇f). Along a level curve f is constant so the derivative is 0, and ∇f is orthogonal to the tangent line.',
      },
      {
        id: 'pq-grad-short-1',
        conversationId: 'tony-gradients',
        topic: 'Gradients and Level Curves',
        type: 'short-answer',
        prompt:
          'For f(x, y) = x² + 4y², compute the gradient vector ∇f(2, 1). Write your answer as an ordered pair (a, b).',
        expectedAnswer: '(4, 8)',
        acceptedPatterns: ['\\(?\\s*4\\s*,\\s*8\\s*\\)?', '<\\s*4\\s*,\\s*8\\s*>'],
        acceptedKeywords: ['4', '8'],
        correctExplanation:
          'Correct! ∂f/∂x = 2x = 4 and ∂f/∂y = 8y = 8 at (2, 1), so ∇f(2, 1) = (4, 8).',
        incorrectExplanation:
          'The correct answer is (4, 8). Compute the partial derivatives first: f_x = 2x and f_y = 8y. Plugging in x = 2 and y = 1 gives (2·2, 8·1) = (4, 8).',
      },
    ],
  },
  {
    id: 'tony-bst',
    personaId: 'tony',
    title: 'Deleting a Node in a BST',
    topic: 'Data Structures & Algorithms',
    priority: 'high',
    source: 'builtin',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg-tb-1',
        role: 'user',
        timestamp: '5:20 PM',
        content:
          'I keep getting confused on the 2-children case when deleting a node in a Binary Search Tree. Can you explain how it works without breaking the BST property?',
      },
      {
        id: 'msg-tb-2',
        role: 'assistant',
        timestamp: '5:20 PM',
        content: `Deleting a node in a Binary Search Tree (BST) has **three cases** once you locate the target node:

1. **0 children (leaf):** Unlink the node directly by setting its parent's child pointer to \`null\`.
2. **1 child:** Splice the node out by connecting its parent directly to its single child.
3. **2 children:** You cannot simply promote the left or right child without risking violations of the BST ordering invariant (\`left < node < right\`). Instead:
   - Find the **in-order successor** (the smallest node in the right subtree: step right once, then left as far as possible) — or equivalently the **in-order predecessor** (largest node in the left subtree).
   - Copy the successor's value into the target node.
   - Recursively delete the successor node from the right subtree.

Why is deleting the successor guaranteed to be easy? Because the successor is the **leftmost** node in the right subtree, it can never have a left child—so it always falls into Case 1 (leaf) or Case 2 (one right child).`,
      },
      {
        id: 'msg-tb-3',
        role: 'user',
        timestamp: '5:24 PM',
        content: 'What is the worst-case time complexity of BST deletion?',
      },
      {
        id: 'msg-tb-4',
        role: 'assistant',
        timestamp: '5:24 PM',
        content: `Deletion takes \`O(h)\` time where \`h\` is the height of the tree:
- **Balanced BST (AVL / Red-Black):** \`O(log n)\`
- **Unbalanced / skewed BST:** \`O(n)\` in the worst case, since locating the target or walking down to its in-order successor can traverse a chain of all \`n\` nodes.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Deleting a Node in a BST:',
      summaryIntro:
        'BST deletion preserves the sorted invariant (left < root < right) by reducing the hard two-child case to a simpler zero- or one-child removal.',
      keyConcepts: [
        {
          title: 'Three Structural Cases',
          detail:
            'Leaf nodes are unlinked directly; single-child nodes are bypassed by connecting parent to child; two-child nodes swap values with the in-order successor (or predecessor).',
        },
        {
          title: 'Finding the In-Order Successor',
          detail:
            'Go to node.right once, then follow .left pointers until left is null. This guarantees the smallest key strictly greater than the deleted node.',
        },
        {
          title: 'Why the Successor Has At Most One Child',
          detail:
            'If the successor had a left child, that left child would be smaller and would have been the true successor. Thus deleting the successor never triggers the two-child case again.',
        },
      ],
      weakPoints: [
        'Forgetting to actually delete the duplicate successor node from the right subtree after copying its key.',
        'Assuming the in-order successor is always a leaf—it can still have a right child that must be reattached to its parent.',
        'Stating O(log n) as the unconditional worst-case complexity without noting O(n) for unbalanced trees.',
      ],
      quickChecks: [
        {
          id: 'qc-bst-1',
          statement:
            'In a BST, the in-order successor of a node with two children can have a left child.',
          answer: false,
          correctFeedback:
            'Correct! Because the in-order successor is the leftmost node in the right subtree, it cannot have a left child (though it may have a right child).',
          incorrectFeedback:
            'Incorrect. The statement is False: if it had a left child, that left child would be smaller and would be the actual in-order successor.',
        },
        {
          id: 'qc-bst-2',
          statement:
            'Deleting a node from an unbalanced BST takes O(n) time in the worst case.',
          answer: true,
          correctFeedback:
            'Correct! Deletion runs in O(h) time, and an unbalanced BST can degenerate into a linked list of height h = n.',
          incorrectFeedback:
            'Incorrect. The statement is True: BST deletion takes O(h) time, which is O(n) when the tree is skewed rather than balanced.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-bst-mc-1',
        conversationId: 'tony-bst',
        topic: 'Deleting a Node in a BST',
        type: 'multiple-choice',
        prompt:
          'When deleting a BST node that has two children using its in-order successor, where is that successor located?',
        options: [
          'The leftmost node in the target node’s right subtree',
          'The rightmost node in the target node’s right subtree',
          'The leftmost node in the target node’s left subtree',
          'The immediate parent of the target node',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! The leftmost node in the right subtree is the smallest key greater than the deleted node, keeping all left keys smaller and remaining right keys larger.',
        incorrectExplanation:
          'The correct answer is "The leftmost node in the target node’s right subtree." That node holds the smallest value larger than the deleted node. Choosing the rightmost node in the right subtree or leftmost in the left subtree breaks BST ordering.',
      },
      {
        id: 'pq-bst-mc-2',
        conversationId: 'tony-bst',
        topic: 'Deleting a Node in a BST',
        type: 'multiple-choice',
        prompt:
          'Why is deleting the in-order successor from the right subtree guaranteed not to trigger the two-children case again?',
        options: [
          'The in-order successor has no left child, so it has at most one child',
          'The in-order successor is always the root of the right subtree',
          'The in-order successor can never have a right child',
          'BST deletion automatically rebalances the tree first',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Because the successor is the leftmost node in the right subtree, its left pointer is guaranteed to be null, leaving at most one (right) child.',
        incorrectExplanation:
          'The correct answer is that the in-order successor has no left child, so it has at most one child. It can still have a right child (so it is not always a leaf), but never two children.',
      },
      {
        id: 'pq-bst-sa-1',
        conversationId: 'tony-bst',
        topic: 'Deleting a Node in a BST',
        type: 'select-all',
        prompt:
          'Which of the following are valid replacements when deleting a BST node with two children? (Select all that apply)',
        options: [
          'In-order successor (minimum of right subtree)',
          'In-order predecessor (maximum of left subtree)',
          'Minimum of the left subtree',
          'Any arbitrary leaf in the tree',
        ],
        correctOptionIndices: [0, 1],
        correctExplanation:
          'Correct! Either the in-order successor or the in-order predecessor preserves the BST invariant for both subtrees.',
        incorrectExplanation:
          'The correct selections are the in-order successor (minimum of right subtree) and the in-order predecessor (maximum of left subtree). Replacing with the minimum of the left subtree or an arbitrary leaf violates the left < root < right ordering rule.',
      },
      {
        id: 'pq-bst-short-1',
        conversationId: 'tony-bst',
        topic: 'Deleting a Node in a BST',
        type: 'short-answer',
        prompt:
          'What is the worst-case time complexity of deleting a node from an unbalanced Binary Search Tree with n nodes? (Use Big-O notation)',
        expectedAnswer: 'O(n)',
        acceptedPatterns: ['o\\s*\\(\\s*n\\s*\\)'],
        acceptedKeywords: ['o(n)'],
        correctExplanation:
          'Correct! In the worst case an unbalanced BST has height n, so searching for the node or successor takes O(n) time.',
        incorrectExplanation:
          'The correct answer is O(n). While a balanced BST supports O(log n) deletion, a skewed/unbalanced BST has height h = n, making O(h) = O(n) in the worst case.',
      },
    ],
  },
  {
    id: 'tony-transformer',
    personaId: 'tony',
    title: 'Transformer Architecture',
    topic: 'Machine Learning',
    priority: 'medium',
    source: 'builtin',
    updatedAt: '2 days ago',
    messages: [
      {
        id: 'msg-tt-1',
        role: 'user',
        timestamp: '11:05 AM',
        content:
          'Which component inside a Transformer block actually combines information between different tokens, and why is dot-product attention divided by √d_k?',
      },
      {
        id: 'msg-tt-2',
        role: 'assistant',
        timestamp: '11:05 AM',
        content: `**Multi-head self-attention** is the component that combines information across different tokens in the sequence. By contrast, Token Embeddings, LayerNorm, and the feed-forward MLP each operate independently on individual token vectors.

**Why scale by \`1 / √d_k\`?**
When the key/query dimension \`d_k\` is large, the dot products \`Q · Kᵀ\` grow in variance proportionally to \`d_k\`. Large magnitude logits push \`softmax\` into saturated flat regions where gradients become tiny, stalling training. Dividing by \`√d_k\` keeps the variance near 1 so gradients stay well-behaved.`,
      },
      {
        id: 'msg-tt-3',
        role: 'user',
        timestamp: '11:08 AM',
        content: 'What do residual connections and LayerNorm do around each sublayer?',
      },
      {
        id: 'msg-tt-4',
        role: 'assistant',
        timestamp: '11:08 AM',
        content: `Residual connections (\`x + Sublayer(x)\`) create an unobstructed gradient path through deep Transformer stacks, preventing vanishing gradients. LayerNorm normalizes each token's feature vector independently across its hidden dimension, stabilizing activations regardless of batch size or sequence length.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Transformer Architecture:',
      summaryIntro:
        'A Transformer layer alternates cross-token communication (multi-head attention) with per-token transformation (MLP), stabilized by residual connections and LayerNorm.',
      keyConcepts: [
        {
          title: 'Cross-Token Mixing in Multi-Head Attention',
          detail:
            'Multi-head attention computes pairwise similarity between Queries and Keys across all tokens to produce weighted sums of Values—making it the sole cross-token mixing step.',
        },
        {
          title: 'Per-Token Components',
          detail:
            'Embeddings, LayerNorm, and the position-wise MLP each apply the same transformation independently to every individual token representation.',
        },
        {
          title: 'Scaled Dot-Product Stability',
          detail:
            'Dividing QKᵀ by √d_k prevents large dot products from saturating softmax and causing vanishing gradients.',
        },
      ],
      weakPoints: [
        'Assuming the MLP or LayerNorm mixes information across neighboring tokens rather than acting position-wise on each token alone.',
        'Forgetting why √d_k specifically (rather than d_k) normalizes the standard deviation of the dot product.',
      ],
      quickChecks: [
        {
          id: 'qc-tr-1',
          statement:
            'The position-wise MLP layer in a Transformer combines information across multiple tokens simultaneously.',
          answer: false,
          correctFeedback:
            'Correct! The MLP acts independently on each token; multi-head attention is what combines information between tokens.',
          incorrectFeedback:
            'Incorrect. The statement is False: MLP, LayerNorm, and Embedding all act on individual tokens, whereas multi-head attention mixes information across tokens.',
        },
        {
          id: 'qc-tr-2',
          statement:
            'Scaling dot-product attention by 1/√d_k helps prevent softmax saturation and vanishing gradients.',
          answer: true,
          correctFeedback:
            'Correct! Scaling keeps the variance of QKᵀ near 1 so softmax does not push into extremely flat regions.',
          incorrectFeedback:
            'Incorrect. The statement is True: without 1/√d_k scaling, large d_k causes huge dot products that saturate softmax and shrink gradients.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-tr-mc-1',
        conversationId: 'tony-transformer',
        topic: 'Transformer Architecture',
        type: 'multiple-choice',
        prompt: 'Data between tokens is combined in which part of the transformer?',
        options: ['Multi-head attention', 'MLP', 'LayerNorm', 'Embedding'],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Multi-head attention computes attention weights across all tokens, combining information across the sequence.',
        incorrectExplanation:
          'The correct answer is Multi-head attention. All other components (MLP, LayerNorm, and Embedding) act on each individual token independently, whereas multi-head attention operates across all tokens to aggregate cross-token context.',
      },
      {
        id: 'pq-tr-sa-1',
        conversationId: 'tony-transformer',
        topic: 'Transformer Architecture',
        type: 'select-all',
        prompt:
          'Which Transformer components operate independently on each individual token position? (Select all that apply)',
        options: ['MLP', 'LayerNorm', 'Embedding', 'Multi-head attention'],
        correctOptionIndices: [0, 1, 2],
        correctExplanation:
          'Correct! MLP, LayerNorm, and Embedding all act position-wise on individual tokens without mixing across token positions.',
        incorrectExplanation:
          'The correct selections are MLP, LayerNorm, and Embedding. Only multi-head attention mixes data between different token positions.',
      },
      {
        id: 'pq-tr-short-1',
        conversationId: 'tony-transformer',
        topic: 'Transformer Architecture',
        type: 'short-answer',
        prompt:
          'In scaled dot-product attention, why do we divide QKᵀ by √d_k before applying softmax?',
        expectedAnswer:
          'Dividing by sqrt(d_k) keeps the variance of the dot products near 1 so softmax does not saturate into regions with vanishing gradients.',
        acceptedKeywords: ['softmax', 'gradient', 'variance', 'saturat', 'large'],
        correctExplanation:
          'Correct! Scaling by 1/√d_k keeps logit magnitudes controlled so softmax does not saturate and gradients remain healthy.',
        incorrectExplanation:
          'The key reason is to keep the variance of QKᵀ controlled (around 1) as d_k grows, preventing large logits from pushing softmax into saturated regions with near-zero gradients.',
      },
    ],
  },
  {
    id: 'tony-induction',
    personaId: 'tony',
    title: 'Induction Proofs',
    topic: 'Discrete Mathematics',
    priority: 'low',
    source: 'builtin',
    updatedAt: '4 days ago',
    messages: [
      {
        id: 'msg-ti-1',
        role: 'user',
        timestamp: '9:10 AM',
        content:
          'Why does an induction proof still fail if the inductive step works but I forget the base case?',
      },
      {
        id: 'msg-ti-2',
        role: 'assistant',
        timestamp: '9:10 AM',
        content: `The inductive step only proves a conditional implication: **if** \`P(k)\` is true, **then** \`P(k + 1)\` is true. Without a base case, you never establish that \`P\` is true for any starting value.

Consider the false claim \`P(n): n = n + 1\`:
- Assume \`k = k + 1\`. Adding 1 to both sides gives \`k + 1 = k + 2\`, so the inductive step \`P(k) → P(k + 1)\` is completely valid!
- Yet \`P(n)\` is false for every integer because no base case holds.

Think of dominoes: the inductive step proves every domino knocks over the next, while the base case actually pushes the first domino.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Induction Proofs:',
      summaryIntro:
        'Mathematical induction proves statements for all integers n ≥ n₀ by anchoring a base case and establishing an unbroken implication chain.',
      keyConcepts: [
        {
          title: 'Role of the Base Case',
          detail:
            'Establishes truth at the starting value n₀ so the inductive implication has a true foundation to propagate from.',
        },
        {
          title: 'Weak vs. Strong Induction',
          detail:
            'Weak induction assumes P(k) to prove P(k+1); strong induction assumes P(n₀), …, P(k) when P(k+1) depends on multiple earlier values (like Fibonacci recurrences or trees).',
        },
      ],
      weakPoints: [
        'Forgetting to verify multiple base cases when a recurrence depends on both k and k − 1.',
        'Assuming P(k + 1) instead of P(k) during the inductive step (circular reasoning).',
      ],
      quickChecks: [
        {
          id: 'qc-ind-1',
          statement:
            'A valid inductive step P(k) → P(k + 1) is sufficient by itself to prove P(n) for all n ≥ 1.',
          answer: false,
          correctFeedback:
            'Correct! Without a verified base case, even a false statement like n = n + 1 can satisfy P(k) → P(k + 1).',
          incorrectFeedback:
            'Incorrect. The statement is False: you always need a base case to anchor the implication chain.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-ind-mc-1',
        conversationId: 'tony-induction',
        topic: 'Induction Proofs',
        type: 'multiple-choice',
        prompt:
          'Why is the base case strictly required in a proof by mathematical induction?',
        options: [
          'The inductive step only proves P(k) → P(k+1), which can hold even for false statements without an anchor',
          'The base case replaces the need to write an inductive hypothesis',
          'It is only required when using strong induction',
          'It proves that P(n) is true for negative integers',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Without a true base case, the implication P(k) → P(k+1) never gets triggered for any integer.',
        incorrectExplanation:
          'The correct answer is that the inductive step only proves the implication P(k) → P(k+1). For example, "n = n + 1" has a valid inductive step but is always false because no base case is true.',
      },
      {
        id: 'pq-ind-sa-1',
        conversationId: 'tony-induction',
        topic: 'Induction Proofs',
        type: 'select-all',
        prompt:
          'Which proof situations typically call for strong induction instead of weak induction? (Select all that apply)',
        options: [
          'Proving every integer n ≥ 2 has a prime factorization',
          'Proving a property of Fibonacci numbers defined by F(n) = F(n−1) + F(n−2)',
          'Proving structural properties of binary trees using arbitrary smaller subtrees',
          'Checking whether a single constant equation like 2 + 2 = 4 holds',
        ],
        correctOptionIndices: [0, 1, 2],
        correctExplanation:
          'Correct! Prime factorization, Fibonacci recurrences, and tree subproblems all depend on values smaller than k, not just k itself.',
        incorrectExplanation:
          'The correct selections are prime factorization, Fibonacci recurrences, and binary tree properties—each needs hypotheses for earlier values smaller than k, whereas 2 + 2 = 4 is a direct arithmetic identity.',
      },
    ],
  },
];

// Template created dynamically when Tony asks about Taylor Series during Task 1a
export function createTaylorSeriesConversation(
  userPrompt: string,
  attachmentName?: string
): Conversation {
  const now = new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  return {
    id: `tony-taylor-${Date.now()}`,
    personaId: 'tony',
    title: 'Taylor Series Convergence',
    topic: 'Calculus II',
    priority: 'medium',
    source: 'created',
    updatedAt: 'Just now',
    messages: [
      {
        id: `msg-ts-user-${Date.now()}`,
        role: 'user',
        timestamp: now,
        content: userPrompt,
        attachmentName,
      },
      {
        id: `msg-ts-asst-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: now,
        content: `A Taylor series converges in the following conditions:

1. **Radius of convergence (Ratio Test):** For a Taylor series \`Σ [f^(n)(a) / n!] (x - a)^n\` centered at \`a\`, compute:
   \`L = lim (n → ∞) |a_(n+1) / a_n|\`
   The series converges absolutely whenever \`L < 1\`, which determines the radius of convergence \`R\` (\`|x - a| < R\`).
2. **Endpoint testing:** The Ratio Test is inconclusive when \`|x - a| = R\`, so substitute both endpoints \`x = a - R\` and \`x = a + R\` back into the series and test them individually (e.g., Alternating Series Test, p-series, or Divergence Test).
3. **Convergence to \`f(x)\` specifically:** A Taylor series converges *to the original function* \`f(x)\` if and only if the Taylor remainder approaches zero:
   \`lim (n → ∞) R_n(x) = 0\`
   You can verify this using **Taylor's Inequality**: \`|R_n(x)| ≤ M · |x - a|^(n+1) / (n + 1)!\`, where \`M\` bounds \`|f^(n+1)(t)|\` on the interval between \`a\` and \`x\`.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Taylor Series Convergence:',
      summaryIntro:
        'Determining when a Taylor series converges—and when it actually equals f(x)—combines power series convergence tests with remainder bounds.',
      keyConcepts: [
        {
          title: 'Ratio Test & Radius of Convergence R',
          detail:
            'Setting lim |a_(n+1) / a_n| < 1 gives the open interval (a − R, a + R) of absolute convergence.',
        },
        {
          title: 'Checking Boundary Endpoints',
          detail:
            'Endpoints x = a − R and x = a + R must always be substituted and checked individually because L = 1 is inconclusive.',
        },
        {
          title: 'Remainder Convergence R_n(x) → 0',
          detail:
            'Convergence of the series equals f(x) only when the Taylor remainder vanishes as n → ∞, bounded via Taylor’s Inequality.',
        },
      ],
      weakPoints: [
        'Stopping after finding the open interval (a − R, a + R) without checking whether the two endpoints converge or diverge.',
        'Assuming that because a Taylor series converges at x, it automatically equals f(x) without verifying R_n(x) → 0.',
      ],
      quickChecks: [
        {
          id: 'qc-ts-1',
          statement:
            'When the Ratio Test gives L = 1 at an endpoint of a Taylor series, the series automatically diverges there.',
          answer: false,
          correctFeedback:
            'Correct! L = 1 is inconclusive—each endpoint must be plugged into the series and checked with another test.',
          incorrectFeedback:
            'Incorrect. The statement is False: L = 1 means the Ratio Test gives no conclusion, so endpoints can converge (conditionally or absolutely) or diverge.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-ts-mc-1',
        conversationId: 'tony-taylor',
        topic: 'Taylor Series Convergence',
        type: 'multiple-choice',
        prompt:
          'What condition guarantees that a Taylor series centered at a converges specifically to the function f(x)?',
        options: [
          'The Taylor remainder R_n(x) approaches 0 as n → ∞',
          'The first derivative f\'(a) equals 0',
          'The function f(x) is continuous at a',
          'The Ratio Test gives L = 1 at x',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Because f(x) = T_n(x) + R_n(x), the Taylor polynomials T_n(x) converge to f(x) if and only if R_n(x) → 0.',
        incorrectExplanation:
          'The correct answer is "The Taylor remainder R_n(x) approaches 0 as n → ∞." Continuity alone is not sufficient, f\'(a) = 0 is unrelated, and L = 1 is inconclusive.',
      },
      {
        id: 'pq-ts-short-1',
        conversationId: 'tony-taylor',
        topic: 'Taylor Series Convergence',
        type: 'short-answer',
        prompt:
          'After finding the radius of convergence R with the Ratio Test, what must you still check to determine the complete interval of convergence?',
        expectedAnswer: 'Test both endpoints x = a - R and x = a + R individually.',
        acceptedKeywords: ['endpoint', 'boundary', 'a - r', 'a + r'],
        correctExplanation:
          'Correct! Since the Ratio Test is inconclusive when L = 1, you must test both endpoints x = a − R and x = a + R separately.',
        incorrectExplanation:
          'You must test both endpoints (x = a − R and x = a + R) individually, because the Ratio Test yields L = 1 at the boundary and cannot determine endpoint convergence.',
      },
    ],
  };
}

// ============================================================================
// DARSH AGARWAL — Initial Software Engineering Conversations (3 chats; Stripe Webhook imported in Task 4)
// Priorities from Final Paper Prototype Page 17:
//   High: Relational Databases
//   Medium: Stripe Webhook (after import), Flask Syntax
//   Low: Django Intro
// ============================================================================

const DARSH_INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'darsh-django',
    personaId: 'darsh',
    title: 'Django Intro',
    topic: 'Django Web Framework',
    priority: 'low',
    source: 'builtin',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg-dd-1',
        role: 'user',
        timestamp: '2:05 PM',
        content:
          'I am picking up Django for the first time this week. Can you give me a practical overview of models, ORM queries, views, and URL routing?',
      },
      {
        id: 'msg-dd-2',
        role: 'assistant',
        timestamp: '2:05 PM',
        content: `Django follows the **MVT (Model-View-Template)** architecture, where each feature lives in a reusable Django app inside your project.

### 1. Defining a Model (\`models.py\`)
\`\`\`python
from django.db import models

class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=120)
    published_year = models.IntegerField()
\`\`\`

### 2. Querying with the Django ORM
Django attaches a default manager \`objects\` to every model and uses double-underscore field lookups (\`__gte\`, \`__icontains\`, \`__exact\`):
\`\`\`python
# Books published in 2020 or later
recent_books = Book.objects.filter(published_year__gte=2020)

# Fetch a single record by primary key
book = Book.objects.get(id=1)

# Create and save a record in one call
Book.objects.create(title="Designing Data-Intensive Apps", author="Kleppmann", published_year=2017)

# Sort descending by published_year
ordered = Book.objects.order_by("-published_year")
\`\`\`

### 3. Views & URL Routing (\`views.py\` & \`urls.py\`)
\`\`\`python
# views.py
from django.http import JsonResponse

def book_detail(request, book_id):
    book = Book.objects.get(id=book_id)
    return JsonResponse({"title": book.title, "author": book.author})

# urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("books/<int:book_id>/", views.book_detail, name="book_detail"),
]
\`\`\`

Remember to run \`python manage.py makemigrations\` and \`python manage.py migrate\` whenever you modify \`models.py\`.`,
      },
      {
        id: 'msg-dd-3',
        role: 'user',
        timestamp: '2:09 PM',
        content: 'When should I use filter() vs get() in Django ORM?',
      },
      {
        id: 'msg-dd-4',
        role: 'assistant',
        timestamp: '2:09 PM',
        content: `- **\`filter(...)\`** returns a **QuerySet** (0, 1, or many records). It never raises an exception if no rows match, and you can chain methods like \`.exclude()\` and \`.order_by()\` lazily.
- **\`get(...)\`** returns a **single model instance**, and raises \`DoesNotExist\` if 0 rows match or \`MultipleObjectsReturned\` if more than 1 row matches. In views, \`get_object_or_404(Book, id=book_id)\` is often preferred so missing records return HTTP 404 cleanly.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Django Intro:',
      summaryIntro:
        'Django combines declarative Python models, a lazy QuerySet ORM with double-underscore lookups, and explicit URL-to-view routing.',
      keyConcepts: [
        {
          title: 'ORM Field Lookups',
          detail:
            'Use double underscores inside filter()/exclude() such as published_year__gte=2020, title__icontains="python", or author__exact="...".',
        },
        {
          title: 'QuerySet vs. Single Object',
          detail:
            'filter() always returns a chainable QuerySet; get() expects exactly one matching row and throws DoesNotExist or MultipleObjectsReturned otherwise.',
        },
        {
          title: 'Typed URL Path Converters',
          detail:
            'Map routes in urlpatterns with path("books/<int:book_id>/", views.book_detail), automatically casting book_id to an int.',
        },
        {
          title: 'Schema Migrations',
          detail:
            'Changes to models.py do not touch the database until you generate migration files (makemigrations) and apply them (migrate).',
        },
      ],
      weakPoints: [
        'Using single-underscore or Python comparison operators (published_year >= 2020) inside .filter() instead of Django’s double-underscore lookup (published_year__gte=2020).',
        'Calling .get() on non-unique fields where multiple rows could match instead of using .filter().',
        'Forgetting to pass request as the first argument of a Django view function.',
      ],
      quickChecks: [
        {
          id: 'qc-dj-1',
          statement:
            'In Django ORM, Book.objects.filter(published_year__gte=2020) raises a DoesNotExist exception if no books match.',
          answer: false,
          correctFeedback:
            'Correct! filter() returns an empty QuerySet when nothing matches; only get() raises DoesNotExist.',
          incorrectFeedback:
            'Incorrect. The statement is False: filter() safely returns an empty QuerySet, whereas get() raises DoesNotExist when zero rows match.',
        },
        {
          id: 'qc-dj-2',
          statement:
            'Django models automatically update database tables as soon as you save models.py without running migrations.',
          answer: false,
          correctFeedback:
            'Correct! You must run makemigrations and migrate to apply model schema changes to the database.',
          incorrectFeedback:
            'Incorrect. The statement is False: Django requires python manage.py makemigrations followed by python manage.py migrate.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-dj-short-1',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'You have a Django model named Book with fields title, author, and published_year. Write a Django ORM query that retrieves all books published in 2020 or later.',
        expectedAnswer: 'Book.objects.filter(published_year__gte=2020)',
        acceptedPatterns: [
          'book\\.objects\\.filter\\(\\s*published_year__gte\\s*=\\s*2020\\s*\\)',
          'book\\.objects\\.filter\\(\\s*published_year__gt\\s*=\\s*2019\\s*\\)',
        ],
        correctExplanation:
          'Correct! Book.objects.filter(published_year__gte=2020) uses the __gte (greater than or equal to) lookup to return all matching Book records.',
        incorrectExplanation:
          'The expected answer is Book.objects.filter(published_year__gte=2020). In Django ORM, comparisons inside .filter() use keyword arguments with double-underscore lookups (__gte for >=) rather than Python operators like >=.',
      },
      {
        id: 'pq-dj-short-2',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'Using the same Book model (title, author, published_year), write a single Django ORM statement that creates and saves a new book titled "Clean Code" by "Robert Martin" published in 2008.',
        expectedAnswer:
          'Book.objects.create(title="Clean Code", author="Robert Martin", published_year=2008)',
        acceptedPatterns: [
          'book\\.objects\\.create\\(.*title\\s*=\\s*[\'"]clean code[\'"].*author\\s*=\\s*[\'"]robert martin[\'"].*published_year\\s*=\\s*2008.*\\)',
          'book\\.objects\\.create\\(.*published_year\\s*=\\s*2008.*\\)',
        ],
        acceptedKeywords: ['book.objects.create', 'clean code', 'robert martin', '2008'],
        correctExplanation:
          'Correct! Book.objects.create(...) instantiates the model and inserts it into the database in one step.',
        incorrectExplanation:
          'The expected answer is Book.objects.create(title="Clean Code", author="Robert Martin", published_year=2008). Using objects.create() constructs and persists the row immediately without needing a separate .save() call.',
      },
      {
        id: 'pq-dj-short-3',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'Write a Django ORM query on Book that returns all books ordered from newest to oldest by published_year.',
        expectedAnswer: 'Book.objects.order_by("-published_year")',
        acceptedPatterns: [
          'book\\.objects\\.(all\\(\\)\\.)?order_by\\(\\s*[\'"]-published_year[\'"]\\s*\\)',
        ],
        correctExplanation:
          'Correct! Prefixing the field name with "-" inside order_by() sorts in descending order (newest first).',
        incorrectExplanation:
          'The expected answer is Book.objects.order_by("-published_year") (or Book.objects.all().order_by("-published_year")). In Django ORM, a leading hyphen "-" specifies descending sort order.',
      },
      {
        id: 'pq-dj-short-4',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'Write a Django URL pattern using path() that maps "books/<int:book_id>/" to the view function views.book_detail.',
        expectedAnswer: 'path("books/<int:book_id>/", views.book_detail)',
        acceptedPatterns: [
          'path\\(\\s*[\'"]books/<int:book_id>/[\'"]\\s*,\\s*views\\.book_detail(\\s*,.*)?\\)',
        ],
        correctExplanation:
          'Correct! path() binds the typed <int:book_id> segment and passes book_id as an integer keyword argument to views.book_detail.',
        incorrectExplanation:
          'The expected answer is path("books/<int:book_id>/", views.book_detail). Django’s path() helper uses angle-bracket converters like <int:book_id> and takes the view callable as the second argument.',
      },
      {
        id: 'pq-dj-short-5',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'Write a Django ORM query on Book that retrieves all books whose author is "Martin Kleppmann" while excluding any book published before 2015.',
        expectedAnswer:
          'Book.objects.filter(author="Martin Kleppmann").exclude(published_year__lt=2015)',
        acceptedPatterns: [
          'book\\.objects\\.filter\\(\\s*author\\s*=\\s*[\'"]martin kleppmann[\'"]\\s*\\)\\.exclude\\(\\s*published_year__lt\\s*=\\s*2015\\s*\\)',
          'book\\.objects\\.filter\\(\\s*author\\s*=\\s*[\'"]martin kleppmann[\'"]\\s*,\\s*published_year__gte\\s*=\\s*2015\\s*\\)',
          'book\\.objects\\.filter\\(\\s*published_year__gte\\s*=\\s*2015\\s*,\\s*author\\s*=\\s*[\'"]martin kleppmann[\'"]\\s*\\)',
        ],
        correctExplanation:
          'Correct! Both chaining .exclude(published_year__lt=2015) and combining published_year__gte=2015 inside .filter() produce the right QuerySet.',
        incorrectExplanation:
          'An expected answer is Book.objects.filter(author="Martin Kleppmann").exclude(published_year__lt=2015) (or Book.objects.filter(author="Martin Kleppmann", published_year__gte=2015)). QuerySets are chainable and use __lt / __gte field lookups.',
      },
      {
        id: 'pq-dj-mc-1',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'multiple-choice',
        prompt:
          'What happens if you call Book.objects.get(author="Ada") and three books match that author?',
        options: [
          'Django raises Book.MultipleObjectsReturned',
          'Django returns the first matching Book silently',
          'Django returns a QuerySet containing all three books',
          'Django returns None',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! get() is strictly for single-row lookups and raises MultipleObjectsReturned when more than one row matches.',
        incorrectExplanation:
          'The correct answer is "Django raises Book.MultipleObjectsReturned." Use filter() when multiple records may match; get() expects exactly one row.',
      },
      {
        id: 'pq-dj-sa-1',
        conversationId: 'darsh-django',
        topic: 'Django Intro',
        type: 'select-all',
        prompt:
          'Which commands are required to apply a new field added to models.py to your database? (Select all that apply)',
        options: [
          'python manage.py makemigrations',
          'python manage.py migrate',
          'python manage.py runserver',
          'python manage.py startapp',
        ],
        correctOptionIndices: [0, 1],
        correctExplanation:
          'Correct! makemigrations generates the migration script from models.py, and migrate executes it against the database.',
        incorrectExplanation:
          'The correct selections are makemigrations and migrate. runserver only starts the development server, and startapp scaffolds a new app directory.',
      },
    ],
  },
  {
    id: 'darsh-flask',
    personaId: 'darsh',
    title: 'Flask Syntax',
    topic: 'Flask Microframework',
    priority: 'medium',
    source: 'builtin',
    updatedAt: '3 days ago',
    messages: [
      {
        id: 'msg-df-1',
        role: 'user',
        timestamp: '10:15 AM',
        content:
          'Can you give me a quick refresher on Flask route syntax for path parameters, query params, and JSON responses?',
      },
      {
        id: 'msg-df-2',
        role: 'assistant',
        timestamp: '10:15 AM',
        content: `Here is a concise Flask route example covering path parameters, query args, and JSON bodies:

\`\`\`python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/orders/<int:order_id>", methods=["GET", "POST"])
def handle_order(order_id):
    if request.method == "GET":
        verbose = request.args.get("verbose", "false")
        return jsonify({"order_id": order_id, "verbose": verbose == "true"})

    data = request.get_json(silent=True) or {}
    return jsonify({"updated": order_id, "payload": data}), 201
\`\`\`

Key points:
- Use typed route converters like \`<int:order_id>\` in \`@app.route\`.
- Access query string params via \`request.args.get("key")\` and JSON payloads via \`request.get_json()\`.
- Return a \`(response, status_code)\` tuple when sending non-200 status codes like \`201\` or \`400\`.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Flask Syntax:',
      summaryIntro:
        'Flask uses decorator-based routing and a thread-local request object to handle HTTP verbs, path variables, query parameters, and JSON responses.',
      keyConcepts: [
        {
          title: 'Decorator Routing & Converters',
          detail:
            '@app.route("/orders/<int:order_id>", methods=["GET", "POST"]) declares URLs, typed path variables, and allowed HTTP methods.',
        },
        {
          title: 'Reading Query Params vs. JSON Bodies',
          detail:
            'Query parameters live on request.args; JSON request bodies are parsed with request.get_json(silent=True).',
        },
        {
          title: 'Returning Status Codes',
          detail:
            'Return jsonify({...}), 201 to set both the JSON response body and a custom HTTP status code.',
        },
      ],
      weakPoints: [
        'Forgetting to list "POST" in methods=[...] on @app.route (Flask defaults to GET only and returns 405 Method Not Allowed).',
        'Mixing up request.args (URL query params) with request.get_json() (POST body).',
      ],
      quickChecks: [
        {
          id: 'qc-fl-1',
          statement:
            'By default, a Flask @app.route decorator without a methods argument accepts both GET and POST requests.',
          answer: false,
          correctFeedback:
            'Correct! Flask routes only allow GET (and HEAD/OPTIONS) unless you explicitly pass methods=["POST"].',
          incorrectFeedback:
            'Incorrect. The statement is False: without specifying methods=[...], Flask routes default to GET only and reject POST with HTTP 405.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-fl-mc-1',
        conversationId: 'darsh-flask',
        topic: 'Flask Syntax',
        type: 'multiple-choice',
        prompt:
          'In Flask, which attribute or method reads URL query string parameters like ?status=paid?',
        options: [
          'request.args.get("status")',
          'request.get_json()["status"]',
          'request.path["status"]',
          'app.query("status")',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! request.args holds the parsed URL query string parameters.',
        incorrectExplanation:
          'The correct answer is request.args.get("status"). request.get_json() parses the JSON request body, while request.path is just the raw path string.',
      },
      {
        id: 'pq-fl-short-1',
        conversationId: 'darsh-flask',
        topic: 'Flask Syntax',
        type: 'short-answer',
        isCoding: true,
        prompt:
          'Write a Flask route decorator that maps POST requests on "/webhooks/stripe" to a handler function.',
        expectedAnswer: '@app.route("/webhooks/stripe", methods=["POST"])',
        acceptedPatterns: [
          '@app\\.route\\(\\s*[\'"]/webhooks/stripe[\'"]\\s*,\\s*methods\\s*=\\s*\\[\\s*[\'"]post[\'"]\\s*\\]\\s*\\)',
          '@app\\.post\\(\\s*[\'"]/webhooks/stripe[\'"]\\s*\\)',
        ],
        correctExplanation:
          'Correct! Both @app.route("/webhooks/stripe", methods=["POST"]) and @app.post("/webhooks/stripe") register a POST route in Flask.',
        incorrectExplanation:
          'The expected answer is @app.route("/webhooks/stripe", methods=["POST"]) (or @app.post("/webhooks/stripe")). Without specifying POST, Flask defaults to GET only.',
      },
    ],
  },
  {
    id: 'darsh-relational-db',
    personaId: 'darsh',
    title: 'Relational Databases',
    topic: 'SQL & Schema Design',
    priority: 'high',
    source: 'builtin',
    updatedAt: '5 days ago',
    messages: [
      {
        id: 'msg-dr-1',
        role: 'user',
        timestamp: '4:40 PM',
        content:
          'When should we normalize an order service schema to 3NF, and how do composite B-tree indexes actually get used by Postgres?',
      },
      {
        id: 'msg-dr-2',
        role: 'assistant',
        timestamp: '4:40 PM',
        content: `For transactional (OLTP) services like an order database, **Third Normal Form (3NF)** is the right default: every non-key attribute depends only on the primary key, eliminating duplicate writes and update anomalies.

**How composite B-tree indexes work:**
An index on \`(customer_id, created_at)\` obeys the **leftmost prefix rule**:
- Speeds up \`WHERE customer_id = $1\`
- Speeds up \`WHERE customer_id = $1 AND created_at >= $2\`
- Does **not** efficiently accelerate \`WHERE created_at >= $2\` alone, because rows are sorted by \`customer_id\` first.

Also pair foreign keys with indexes on child tables when you frequently join or cascade deletes, and always verify assumptions with \`EXPLAIN ANALYZE\`.`,
      },
    ],
    studyContent: {
      reviewHeading: 'Here is a review of what we discussed about Relational Databases:',
      summaryIntro:
        'Clean OLTP database design balances 3NF data integrity with targeted B-tree indexing matched to real query predicates.',
      keyConcepts: [
        {
          title: 'Third Normal Form (3NF)',
          detail:
            'Eliminates transitive dependencies so each fact is stored once, preventing inconsistent updates across orders and customers.',
        },
        {
          title: 'Composite Index Leftmost Prefix Rule',
          detail:
            'A B-tree index on (A, B) accelerates queries filtering on A or (A, B), but generally not queries filtering on B alone.',
        },
        {
          title: 'Read vs. Write Tradeoff',
          detail:
            'Every extra index speeds up matching reads while adding overhead to INSERT, UPDATE, and DELETE operations.',
        },
      ],
      weakPoints: [
        'Putting a low-selectivity or non-leading column second in a composite index and expecting queries on only the second column to use it.',
        'Forgetting that Postgres does not automatically create indexes on foreign key columns.',
      ],
      quickChecks: [
        {
          id: 'qc-rdb-1',
          statement:
            'A B-tree index on (customer_id, created_at) can efficiently speed up queries that filter only by created_at.',
          answer: false,
          correctFeedback:
            'Correct! Because of the leftmost prefix rule, filtering only on the trailing column created_at generally cannot use the index effectively.',
          incorrectFeedback:
            'Incorrect. The statement is False: a composite B-tree index on (customer_id, created_at) is ordered by customer_id first, so queries filtering only on created_at usually fall back to a scan.',
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'pq-rdb-mc-1',
        conversationId: 'darsh-relational-db',
        topic: 'Relational Databases',
        type: 'multiple-choice',
        prompt:
          'Given a composite B-tree index on orders(customer_id, created_at), which query benefits LEAST from this index?',
        options: [
          'SELECT * FROM orders WHERE created_at >= \'2026-01-01\'',
          'SELECT * FROM orders WHERE customer_id = 42',
          'SELECT * FROM orders WHERE customer_id = 42 AND created_at >= \'2026-01-01\'',
          'SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC',
        ],
        correctOptionIndex: 0,
        correctExplanation:
          'Correct! Filtering only on the trailing column created_at violates the leftmost prefix rule of a composite B-tree index.',
        incorrectExplanation:
          'The correct answer is "SELECT * FROM orders WHERE created_at >= \'2026-01-01\'." Because the index is sorted by customer_id first, queries without customer_id cannot use the leftmost prefix efficiently.',
      },
      {
        id: 'pq-rdb-sa-1',
        conversationId: 'darsh-relational-db',
        topic: 'Relational Databases',
        type: 'select-all',
        prompt:
          'Which statements accurately describe relational indexing and normalization? (Select all that apply)',
        options: [
          '3NF prevents update anomalies by removing transitive dependencies on non-key columns',
          'Adding many indexes increases write overhead on INSERT and UPDATE statements',
          'EXPLAIN ANALYZE shows whether a query uses an Index Scan or Sequential Scan',
          'Adding an index always makes INSERT statements faster',
        ],
        correctOptionIndices: [0, 1, 2],
        correctExplanation:
          'Correct! 3NF eliminates transitive dependencies, extra indexes slow writes, and EXPLAIN ANALYZE reveals the actual scan strategy.',
        incorrectExplanation:
          'The correct selections are statements 1, 2, and 3. Indexes speed up matching reads, but they make INSERT/UPDATE/DELETE slower because each index must also be updated.',
      },
    ],
  },
];

// Rich Study & Practice enrichment attached when Stripe_Webhook.json is imported (Task 4)
export function getStripeWebhookStudyContent(): StudyContent {
  return {
    reviewHeading: 'Here is a review about the Stripe Webhook:',
    summaryIntro:
      'Your Java Spring Boot webhook endpoint connects Stripe payment notifications to the order service reliably and securely—even when users close their browser or Stripe retries deliveries.',
    keyConcepts: [
      {
        title: 'Why a Webhook Is Used for Payment Events',
        detail:
          'Browser redirects after checkout are unreliable (tabs close, networks drop). A server-to-server webhook ensures Stripe delivers authoritative payment outcomes directly to your order service.',
      },
      {
        title: 'Why Webhook Signatures Must Be Verified',
        detail:
          'Calling Webhook.constructEvent(rawPayload, sigHeader, endpointSecret) checks the HMAC signature against the exact raw body, blocking forged requests from marking unpaid orders as PAID.',
      },
      {
        title: 'Why Duplicate Events Must Be Handled Safely (Idempotency)',
        detail:
          'Stripe guarantees at-least-once delivery and retries on timeouts. Storing processed Stripe event.getId() values with a UNIQUE constraint inside the same @Transactional boundary prevents double fulfillment.',
      },
      {
        title: 'Event-Driven Order Status Updates & Reliability',
        detail:
          'The order service transitions state only on verified events (payment_intent.succeeded → PAID, payment_intent.payment_failed → FAILED) and returns HTTP 200 promptly so Stripe does not keep retrying.',
      },
    ],
    weakPoints: [
      'Parsing the HTTP body into a JSON DTO before passing it to Webhook.constructEvent—Stripe signs the exact raw bytes, so re-serializing breaks signature verification.',
      'Assuming Stripe sends each event strictly once instead of guarding against duplicate deliveries with an idempotency table keyed on event.id.',
      'Updating order status on client-side redirect callbacks rather than waiting for the verified payment_intent.succeeded webhook event.',
    ],
    quickChecks: [
      {
        id: 'qc-sw-1',
        statement:
          'Stripe guarantees that each webhook event will be delivered to your endpoint at most once.',
        answer: false,
        correctFeedback:
          'Correct! Stripe guarantees at-least-once delivery, so your order service must deduplicate events using event.id.',
        incorrectFeedback:
          'Incorrect. The statement is False: Stripe provides at-least-once delivery and retries on network errors or slow responses, which is why idempotency tracking is required.',
      },
      {
        id: 'qc-sw-2',
        statement:
          'Webhook signature verification requires the raw, unmodified request body string or bytes.',
        answer: true,
        correctFeedback:
          'Correct! Even minor whitespace changes from parsing and re-serializing JSON will invalidate the Stripe-Signature HMAC check.',
        incorrectFeedback:
          'Incorrect. The statement is True: Stripe computes the HMAC over the exact raw request payload, so you must verify before JSON deserialization.',
      },
    ],
  };
}

export function getStripeWebhookPracticeQuestions(conversationId: string): PracticeQuestion[] {
  return [
    {
      id: `pq-sw-mc-1-${conversationId}`,
      conversationId,
      topic: 'Stripe Webhook',
      type: 'multiple-choice',
      prompt:
        'Why should the Java order service verify the Stripe-Signature header using Webhook.constructEvent() before updating an order to PAID?',
      options: [
        'To prove the request genuinely originated from Stripe and was not tampered with or spoofed',
        'To automatically decrypt the customer’s credit card number',
        'To guarantee Stripe will never send duplicate events',
        'To convert the JSON payload into a Spring @Entity automatically',
      ],
      correctOptionIndex: 0,
      correctExplanation:
        'Correct! Verifying Stripe-Signature with your endpoint secret prevents attackers from forging webhook calls to mark unpaid orders as PAID.',
      incorrectExplanation:
        'The correct answer is to prove the request genuinely came from Stripe and was not forged. Signature verification handles authenticity/integrity, not card decryption or duplicate prevention.',
    },
    {
      id: `pq-sw-sa-1-${conversationId}`,
      conversationId,
      topic: 'Stripe Webhook',
      type: 'select-all',
      prompt:
        'Which design choices improve the reliability and safety of a Stripe payment webhook in an order service? (Select all that apply)',
      options: [
        'Tracking processed event.id values inside the same database transaction as the order update',
        'Passing the exact raw request body string to Webhook.constructEvent()',
        'Returning HTTP 200 promptly once verified so Stripe does not trigger unnecessary retries',
        'Updating the order to PAID strictly from the frontend checkout success page',
      ],
      correctOptionIndices: [0, 1, 2],
      correctExplanation:
        'Correct! Idempotency keys, raw-body signature verification, and prompt 200 responses are core webhook best practices.',
      incorrectExplanation:
        'The correct selections are options 1, 2, and 3. Relying only on the frontend success redirect is unsafe because users can close the browser or spoof client calls.',
    },
    {
      id: `pq-sw-short-1-${conversationId}`,
      conversationId,
      topic: 'Stripe Webhook',
      type: 'short-answer',
      prompt:
        'Why must your order service handle duplicate Stripe webhook deliveries safely, and what field uniquely identifies an event for deduplication?',
      expectedAnswer:
        'Stripe uses at-least-once delivery and retries failed/timed-out requests; store event.id (event.getId()) in a unique processed_events table to ignore duplicates.',
      acceptedKeywords: ['event.id', 'event id', 'idempot', 'at-least-once', 'retry', 'duplicate'],
      correctExplanation:
        'Correct! Because Stripe retries deliveries (at-least-once), recording the unique event ID ensures duplicate deliveries do not double-fulfill an order.',
      incorrectExplanation:
        'Stripe guarantees at-least-once delivery (retrying on timeouts or errors), so you should record each Stripe event.id (event.getId()) in a unique table to make processing idempotent.',
    },
  ];
}

export function createInitialWorkspaceForPersona(personaId: PersonaId): PersonaWorkspaceState {
  const conversations =
    personaId === 'tony'
      ? structuredClone(TONY_INITIAL_CONVERSATIONS)
      : structuredClone(DARSH_INITIAL_CONVERSATIONS);

  return {
    conversations,
    activeConversationId: null,
    studyConversationId: null,
    studyFollowUpMessages: {},
    practiceConfig: structuredClone(DEFAULT_PRACTICE_CONFIG),
    activePracticeSession: null,
  };
}
