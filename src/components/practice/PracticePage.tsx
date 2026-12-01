import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, X, XCircle } from 'lucide-react';
import {
  ActivePracticeSession,
  Conversation,
  PracticeConfig,
  PracticeQuestionType,
  QuestionSubmission,
  StudyPriority,
} from '../../types/chat';
import {
  buildPracticeQuestions,
  evaluatePracticeAnswer,
  getExplicitlyIncludedConversations,
} from '../../utils/practiceHelpers';
import { AdditionalChatsModal } from './AdditionalChatsModal';

interface PracticePageProps {
  conversations: Conversation[];
  config: PracticeConfig;
  activeSession: ActivePracticeSession | null;
  onUpdateConfig: (updater: (prev: PracticeConfig) => PracticeConfig) => void;
  onStartSession: (session: ActivePracticeSession) => void;
  onUpdateSession: (
    updater: (prev: ActivePracticeSession | null) => ActivePracticeSession | null
  ) => void;
  onEndSession: () => void;
}

const QUESTION_TYPES: { id: PracticeQuestionType; label: string }[] = [
  { id: 'multiple-choice', label: 'Multiple Choice' },
  { id: 'select-all', label: 'Select All' },
  { id: 'short-answer', label: 'Short Answer' },
];

const PRIORITY_OPTIONS: { id: StudyPriority; label: string }[] = [
  { id: 'high', label: 'High Priority' },
  { id: 'medium', label: 'Medium Priority' },
  { id: 'low', label: 'Low Priority' },
];

export const PracticePage: React.FC<PracticePageProps> = ({
  conversations,
  config,
  activeSession,
  onUpdateConfig,
  onStartSession,
  onUpdateSession,
  onEndSession,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const includedConversations = getExplicitlyIncludedConversations(
    conversations,
    config
  );

  const handleToggleQuestionType = (type: PracticeQuestionType) => {
    onUpdateConfig((prev) => ({
      ...prev,
      questionTypes: prev.questionTypes.includes(type)
        ? prev.questionTypes.filter((t) => t !== type)
        : [...prev.questionTypes, type],
    }));
  };

  const handleTogglePriority = (priority: StudyPriority) => {
    onUpdateConfig((prev) => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter((p) => p !== priority)
        : [...prev.priorities, priority],
      // Clear exclusions when user adjusts priority filter
      excludedConversationIds: [],
    }));
  };

  const handleRemoveIncludedConversation = (conversationId: string) => {
    onUpdateConfig((prev) => ({
      ...prev,
      selectedConversationIds: prev.selectedConversationIds.filter(
        (id) => id !== conversationId
      ),
      excludedConversationIds: prev.excludedConversationIds.includes(conversationId)
        ? prev.excludedConversationIds
        : [...prev.excludedConversationIds, conversationId],
    }));
  };

  const handleAddAdditionalChats = (selectedIds: string[]) => {
    const uncheckedPreviouslyIncluded = includedConversations
      .map((c) => c.id)
      .filter((id) => !selectedIds.includes(id));

    onUpdateConfig((prev) => ({
      ...prev,
      selectedConversationIds: selectedIds,
      excludedConversationIds: Array.from(
        new Set([
          ...prev.excludedConversationIds.filter((id) => !selectedIds.includes(id)),
          ...uncheckedPreviouslyIncluded,
        ])
      ),
    }));
    setPickerOpen(false);
  };

  const handleCreateSession = (event: React.FormEvent) => {
    event.preventDefault();
    const questions = buildPracticeQuestions(conversations, config);
    if (questions.length === 0) return;

    onStartSession({
      questions,
      currentIndex: 0,
      submissions: {},
      completed: false,
    });
  };

  // ============================================================================
  // VIEW 1: Create a Practice Session (Pages 9, 10, 12)
  // ============================================================================
  if (!activeSession) {
    return (
      <main className="flex-1 overflow-y-auto bg-white px-6 py-10">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] gap-10 items-start">
          {/* Left Form Card: Create a Practice Session */}
          <form
            onSubmit={handleCreateSession}
            className="rounded-2xl border border-neutral-300 bg-white p-7 space-y-6"
          >
            <h1 className="text-2xl font-semibold text-neutral-950 tracking-tight">
              Create a Practice Session
            </h1>

            {/* # Questions */}
            <div className="flex items-center gap-4">
              <label
                htmlFor="practice-question-count"
                className="text-sm font-medium text-neutral-800 whitespace-nowrap"
              >
                # Questions:
              </label>
              <input
                id="practice-question-count"
                type="number"
                min={1}
                max={20}
                value={config.questionCount === 0 ? '' : config.questionCount}
                placeholder="5"
                onChange={(e) => {
                  const raw = e.target.value;
                  onUpdateConfig((prev) => ({
                    ...prev,
                    questionCount: raw === '' ? 0 : Math.max(1, Math.min(20, Number(raw))),
                  }));
                }}
                className="w-24 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-mono tabular-nums text-neutral-900 focus:outline-none focus:border-neutral-700"
              />
            </div>

            {/* Question Type */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-neutral-900">
                Question Type:
              </legend>
              <div className="space-y-2 pt-1">
                {QUESTION_TYPES.map((qt) => (
                  <label
                    key={qt.id}
                    className="flex items-center gap-3 text-sm text-neutral-800 cursor-pointer w-fit"
                  >
                    <input
                      type="checkbox"
                      checked={config.questionTypes.includes(qt.id)}
                      onChange={() => handleToggleQuestionType(qt.id)}
                      className="w-4 h-4 rounded border-neutral-400 accent-neutral-900"
                    />
                    <span>{qt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Topic Priorities (optional) */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-neutral-900">
                Topic Priorities
              </legend>
              <div className="space-y-2 pt-1">
                {PRIORITY_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-3 text-sm text-neutral-800 cursor-pointer w-fit"
                  >
                    <input
                      type="checkbox"
                      checked={config.priorities.includes(opt.id)}
                      onChange={() => handleTogglePriority(opt.id)}
                      className="w-4 h-4 rounded border-neutral-400 accent-neutral-900"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Topics: Mixed or Custom (optional) */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-neutral-900">Topics</legend>
              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-3 text-sm text-neutral-800 cursor-pointer w-fit">
                  <input
                    type="radio"
                    name="practice-topic-mode"
                    checked={config.topicMode === 'mixed'}
                    onChange={() =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        topicMode: 'mixed',
                      }))
                    }
                    className="w-4 h-4 accent-neutral-900"
                  />
                  <span>Mixed</span>
                </label>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-3 text-sm text-neutral-800 cursor-pointer shrink-0">
                    <input
                      type="radio"
                      name="practice-topic-mode"
                      checked={config.topicMode === 'custom'}
                      onChange={() =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          topicMode: 'custom',
                        }))
                      }
                      className="w-4 h-4 accent-neutral-900"
                    />
                    <span>Custom:</span>
                  </label>
                  <input
                    type="text"
                    value={config.customTopic}
                    placeholder="e.g., Django"
                    aria-label="Custom topic"
                    onFocus={() =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        topicMode: 'custom',
                      }))
                    }
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        topicMode: 'custom',
                        customTopic: e.target.value,
                        excludedConversationIds: [],
                      }))
                    }
                    className="flex-1 max-w-xs rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-700"
                  />
                </div>
              </div>
            </fieldset>

            <div className="pt-2">
              <button
                type="submit"
                className="px-7 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
              >
                Create
              </button>
            </div>
          </form>

          {/* Right Panel: Included Topics (Pages 9, 10, 12) */}
          <aside className="space-y-5 pt-2">
            <h2 className="inline-block text-lg font-semibold text-neutral-900 border-b border-neutral-900 pb-1">
              Included Topics
            </h2>

            {includedConversations.length === 0 ? (
              <p className="text-base text-neutral-500">None Yet</p>
            ) : (
              <ul className="space-y-2">
                {includedConversations.map((conv) => (
                  <li
                    key={conv.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-sm text-neutral-900"
                  >
                    <span className="truncate">{conv.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIncludedConversation(conv.id)}
                      aria-label={`Remove ${conv.title}`}
                      className="p-0.5 text-neutral-400 hover:text-neutral-900 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                Select More
              </button>
            </div>
          </aside>
        </div>

        <AdditionalChatsModal
          isOpen={pickerOpen}
          conversations={conversations}
          initialSelectedIds={includedConversations.map((c) => c.id)}
          onCancel={() => setPickerOpen(false)}
          onAdd={handleAddAdditionalChats}
        />
      </main>
    );
  }

  // ============================================================================
  // VIEW 2: Session Completion Summary
  // ============================================================================
  if (activeSession.completed) {
    const total = activeSession.questions.length;
    const correctCount = activeSession.questions.filter(
      (q) => activeSession.submissions[q.id]?.isCorrect
    ).length;

    return (
      <main className="flex-1 overflow-y-auto bg-white px-6 py-12">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-neutral-950 tracking-tight">
              Practice Session Complete
            </h1>
            <p className="text-base text-neutral-600 font-mono tabular-nums">
              Score: {correctCount} / {total} correct
            </p>
          </div>

          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {activeSession.questions.map((q, idx) => {
              const sub = activeSession.submissions[q.id];
              return (
                <div
                  key={q.id}
                  className="py-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs text-neutral-500">
                      <span className="font-mono tabular-nums">Question {idx + 1}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{q.topic}</span>
                    </div>
                    <p className="text-sm text-neutral-900 leading-snug">{q.prompt}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-medium ${
                        sub?.submitted
                          ? sub.isCorrect
                            ? 'text-emerald-700'
                            : 'text-red-700'
                          : 'text-neutral-400'
                      }`}
                    >
                      {sub?.submitted
                        ? sub.isCorrect
                          ? 'Correct'
                          : 'Incorrect'
                        : 'Skipped'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSession((prev) =>
                          prev
                            ? { ...prev, currentIndex: idx, completed: false }
                            : null
                        )
                      }
                      className="text-xs font-medium text-neutral-700 underline hover:text-neutral-950 cursor-pointer"
                    >
                      Review
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEndSession}
              className="px-6 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Return to Practice
            </button>
            <button
              type="button"
              onClick={() => {
                const freshQuestions = buildPracticeQuestions(conversations, config);
                onStartSession({
                  questions: freshQuestions,
                  currentIndex: 0,
                  submissions: {},
                  completed: false,
                });
              }}
              className="px-6 py-2.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Start Another Session
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ============================================================================
  // VIEW 3: Active Practice Question Screen (Pages 13, 14, 19)
  // ============================================================================
  const currentQuestion = activeSession.questions[activeSession.currentIndex];
  const currentSubmission: QuestionSubmission =
    activeSession.submissions[currentQuestion.id] ?? { submitted: false };

  const totalQuestions = activeSession.questions.length;
  const isFirst = activeSession.currentIndex === 0;
  const isLast = activeSession.currentIndex === totalQuestions - 1;

  const updateCurrentSubmission = (patch: Partial<QuestionSubmission>) => {
    onUpdateSession((prev) => {
      if (!prev) return null;
      const existing = prev.submissions[currentQuestion.id] ?? { submitted: false };
      return {
        ...prev,
        submissions: {
          ...prev.submissions,
          [currentQuestion.id]: {
            ...existing,
            ...patch,
          },
        },
      };
    });
  };

  const canSubmit = (() => {
    if (currentQuestion.type === 'multiple-choice') {
      return currentSubmission.selectedOptionIndex !== undefined;
    }
    if (currentQuestion.type === 'select-all') {
      return (currentSubmission.selectedOptionIndices?.length ?? 0) > 0;
    }
    return (currentSubmission.textAnswer ?? '').trim().length > 0;
  })();

  const handleSubmitAnswer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    const { isCorrect, feedback } = evaluatePracticeAnswer(
      currentQuestion,
      currentSubmission
    );
    updateCurrentSubmission({
      submitted: true,
      isCorrect,
      feedback,
    });
  };

  return (
    <main className="flex-1 overflow-y-auto bg-white px-6 py-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Top Row: <- Prev + 1/N on left, Next -> on right (Pages 13, 14, 19) */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={isFirst}
              onClick={() =>
                onUpdateSession((prev) =>
                  prev && prev.currentIndex > 0
                    ? { ...prev, currentIndex: prev.currentIndex - 1 }
                    : prev
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <span className="text-base font-medium text-neutral-700 font-mono tabular-nums">
              {activeSession.currentIndex + 1}/{totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onEndSession}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer whitespace-nowrap"
            >
              Exit Session
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={() =>
                  onUpdateSession((prev) => (prev ? { ...prev, completed: true } : null))
                }
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Finish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onUpdateSession((prev) =>
                    prev && prev.currentIndex < prev.questions.length - 1
                      ? { ...prev, currentIndex: prev.currentIndex + 1 }
                      : prev
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Question Context Metadata (unboxed text, zero pills) */}
        <div className="text-xs text-neutral-500 flex items-center gap-2">
          <span>{currentQuestion.topic}</span>
          <span aria-hidden="true">·</span>
          <span>
            {currentQuestion.type === 'multiple-choice'
              ? 'Multiple Choice'
              : currentQuestion.type === 'select-all'
                ? 'Select All That Apply'
                : 'Short Answer'}
          </span>
        </div>

        {/* Question Prompt & Answer Form */}
        <form onSubmit={handleSubmitAnswer} className="space-y-6">
          <h1 className="text-xl sm:text-2xl font-medium text-neutral-950 leading-snug">
            {currentQuestion.prompt}
          </h1>

          {/* Multiple Choice (Radio buttons — Page 13) */}
          {currentQuestion.type === 'multiple-choice' && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = currentSubmission.selectedOptionIndex === idx;
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-[15px] cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-neutral-900 bg-neutral-50 text-neutral-950'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      checked={isSelected}
                      onChange={() =>
                        updateCurrentSubmission({
                          selectedOptionIndex: idx,
                          submitted: false,
                        })
                      }
                      className="mt-1 w-4 h-4 accent-neutral-900 shrink-0"
                    />
                    <span className="leading-snug">{option}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Select All That Apply (Checkboxes) */}
          {currentQuestion.type === 'select-all' && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const selectedIndices = currentSubmission.selectedOptionIndices ?? [];
                const isChecked = selectedIndices.includes(idx);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-[15px] cursor-pointer transition-colors ${
                      isChecked
                        ? 'border-neutral-900 bg-neutral-50 text-neutral-950'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        const next = isChecked
                          ? selectedIndices.filter((i) => i !== idx)
                          : [...selectedIndices, idx];
                        updateCurrentSubmission({
                          selectedOptionIndices: next,
                          submitted: false,
                        });
                      }}
                      className="mt-1 w-4 h-4 rounded accent-neutral-900 shrink-0"
                    />
                    <span className="leading-snug">{option}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Short Answer / Coding Textarea (Page 19) */}
          {currentQuestion.type === 'short-answer' && (
            <div>
              <textarea
                rows={6}
                value={currentSubmission.textAnswer ?? ''}
                onChange={(e) =>
                  updateCurrentSubmission({
                    textAnswer: e.target.value,
                    submitted: false,
                  })
                }
                placeholder="Your response"
                aria-label="Your response"
                spellCheck={!currentQuestion.isCoding}
                className={`w-full rounded-xl border border-neutral-300 bg-white p-4 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-700 leading-relaxed ${
                  currentQuestion.isCoding ? 'font-mono text-sm' : 'text-[15px]'
                }`}
              />
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-7 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              Submit
            </button>
          </div>
        </form>

        {/* Answer Feedback Panel (V3 Improvement — Page 14) */}
        {currentSubmission.submitted && (
          <div
            className={`rounded-2xl border p-6 space-y-2.5 ${
              currentSubmission.isCorrect
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-red-200 bg-red-50/50'
            }`}
          >
            <div className="flex items-center gap-2 text-base font-semibold">
              {currentSubmission.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span className="text-emerald-900">Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-700" />
                  <span className="text-red-900">Incorrect</span>
                </>
              )}
            </div>

            <p className="text-[15px] text-neutral-800 leading-relaxed">
              {currentSubmission.feedback}
            </p>

            {!currentSubmission.isCorrect &&
              currentQuestion.type === 'short-answer' &&
              currentQuestion.expectedAnswer && (
                <div className="pt-2">
                  <div className="text-xs font-medium text-neutral-500 mb-1">
                    Reference Answer
                  </div>
                  <pre className="rounded-lg bg-neutral-900 text-neutral-100 p-3 text-xs font-mono overflow-x-auto">
                    <code>{currentQuestion.expectedAnswer}</code>
                  </pre>
                </div>
              )}

            <div className="pt-3">
              {isLast ? (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSession((prev) =>
                      prev ? { ...prev, completed: true } : null
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-neutral-900 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Session Summary</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSession((prev) =>
                      prev && prev.currentIndex < prev.questions.length - 1
                        ? { ...prev, currentIndex: prev.currentIndex + 1 }
                        : prev
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-neutral-900 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
