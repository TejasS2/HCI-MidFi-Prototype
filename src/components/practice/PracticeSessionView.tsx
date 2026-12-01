import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  PracticeAnswerRecord,
  PracticeQuestion,
  PracticeSessionState,
} from '../../types/chat';

interface PracticeSessionViewProps {
  session: PracticeSessionState;
  onUpdateSession: (
    updater: (prev: PracticeSessionState | null) => PracticeSessionState | null
  ) => void;
  onExitSession: () => void;
  onStudyConversation: (conversationId: string) => void;
}

function evaluateAnswer(
  question: PracticeQuestion,
  draft: PracticeAnswerRecord | undefined
): boolean {
  if (!draft) return false;
  if (question.type === 'multiple-choice') {
    const selected = draft.selectedIndices?.[0];
    return selected !== undefined && question.correctIndices?.includes(selected) === true;
  }
  if (question.type === 'select-all') {
    const selected = [...(draft.selectedIndices ?? [])].sort((a, b) => a - b);
    const expected = [...(question.correctIndices ?? [])].sort((a, b) => a - b);
    return (
      selected.length === expected.length &&
      selected.every((val, idx) => val === expected[idx])
    );
  }
  // Short answer evaluation
  const text = (draft.shortAnswerText ?? '').trim().toLowerCase();
  if (!text) return false;
  const keywords = question.expectedKeywords ?? [];
  if (keywords.length === 0) return text.length >= 8;
  const matchedCount = keywords.filter((kw) => text.includes(kw.toLowerCase())).length;
  return matchedCount >= Math.min(2, keywords.length);
}

export const PracticeSessionView: React.FC<PracticeSessionViewProps> = ({
  session,
  onUpdateSession,
  onExitSession,
  onStudyConversation,
}) => {
  const { questions, currentIndex, answers, completed } = session;
  const question = questions[currentIndex];

  if (!question) {
    return (
      <main className="flex-1 flex items-center justify-center bg-white p-6">
        <button
          type="button"
          onClick={onExitSession}
          className="px-5 py-2 rounded-full border border-neutral-300 text-sm font-medium text-neutral-900 hover:bg-neutral-100 cursor-pointer"
        >
          Return to Practice Setup
        </button>
      </main>
    );
  }

  // End-of-session summary screen
  if (completed) {
    const total = questions.length;
    const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;
    const missedQuestions = questions.filter((q) => !answers[q.id]?.isCorrect);

    return (
      <main className="flex-1 overflow-y-auto bg-white px-6 py-10">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="space-y-2 pb-6 border-b border-neutral-200">
            <h1 className="text-2xl font-semibold text-neutral-950 tracking-tight">
              Practice Session Complete
            </h1>
            <p className="text-base text-neutral-600 tabular-nums">
              You answered <span className="font-semibold text-neutral-950">{correctCount}</span>{' '}
              out of <span className="font-semibold text-neutral-950">{total}</span> questions
              correctly.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900">Question Breakdown</h2>
            <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl bg-white">
              {questions.map((q, idx) => {
                const record = answers[q.id];
                const isSubmitted = Boolean(record?.submitted);
                const isCorrect = Boolean(record?.isCorrect);
                return (
                  <div
                    key={q.id}
                    className="p-4 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="text-xs text-neutral-500 flex items-center gap-2 tabular-nums">
                        <span>Question {idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.topicTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            !isSubmitted
                              ? 'text-neutral-500 font-medium'
                              : isCorrect
                                ? 'text-emerald-700 font-medium'
                                : 'text-red-700 font-medium'
                          }
                        >
                          {!isSubmitted ? 'Unanswered' : isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-900">{q.prompt}</p>
                    </div>

                    {!isCorrect && (
                      <button
                        type="button"
                        onClick={() => onStudyConversation(q.conversationId)}
                        className="px-3.5 py-1.5 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Study Topic →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSession((prev) =>
                  prev ? { ...prev, completed: false, currentIndex: 0 } : null
                )
              }
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Review Questions</span>
            </button>

            <div className="flex items-center gap-3">
              {missedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStudyConversation(missedQuestions[0].conversationId)}
                  className="px-5 py-2.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  Study Missed Topic
                </button>
              )}
              <button
                type="button"
                onClick={onExitSession}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Practice Session</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const currentAnswer: PracticeAnswerRecord = answers[question.id] ?? {
    selectedIndices: [],
    shortAnswerText: '',
    submitted: false,
    isCorrect: false,
  };

  const hasDraftInput =
    question.type === 'short-answer'
      ? (currentAnswer.shortAnswerText ?? '').trim().length > 0
      : (currentAnswer.selectedIndices ?? []).length > 0;

  const setMultipleChoice = (optionIndex: number) => {
    if (currentAnswer.submitted) return;
    onUpdateSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: {
            ...currentAnswer,
            selectedIndices: [optionIndex],
          },
        },
      };
    });
  };

  const toggleSelectAll = (optionIndex: number) => {
    if (currentAnswer.submitted) return;
    const existing = currentAnswer.selectedIndices ?? [];
    const next = existing.includes(optionIndex)
      ? existing.filter((i) => i !== optionIndex)
      : [...existing, optionIndex];

    onUpdateSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: {
            ...currentAnswer,
            selectedIndices: next,
          },
        },
      };
    });
  };

  const setShortAnswer = (text: string) => {
    if (currentAnswer.submitted) return;
    onUpdateSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: {
            ...currentAnswer,
            shortAnswerText: text,
          },
        },
      };
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!hasDraftInput || currentAnswer.submitted) return;
    const isCorrect = evaluateAnswer(question, currentAnswer);
    onUpdateSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: {
            ...currentAnswer,
            submitted: true,
            isCorrect,
          },
        },
      };
    });
  };

  const goPrev = () => {
    onUpdateSession((prev) =>
      prev && prev.currentIndex > 0
        ? { ...prev, currentIndex: prev.currentIndex - 1 }
        : prev
    );
  };

  const goNext = () => {
    onUpdateSession((prev) => {
      if (!prev) return null;
      if (prev.currentIndex < prev.questions.length - 1) {
        return { ...prev, currentIndex: prev.currentIndex + 1 };
      }
      return { ...prev, completed: true };
    });
  };

  const typeLabel =
    question.type === 'multiple-choice'
      ? 'Multiple Choice'
      : question.type === 'select-all'
        ? 'Select All'
        : 'Short Answer';

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <main className="flex-1 overflow-y-auto bg-white px-6 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Row: <- Prev, 1/N counter, Next -> (matching V3 Page 11) */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <span className="text-base font-medium text-neutral-700 font-mono tabular-nums">
              {currentIndex + 1}/{questions.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitSession}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              End Session
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{isLastQuestion ? 'Finish' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question + Feedback Grid (Page 11 layout: question/options on left, Correct!/Incorrect explanation card on right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="text-xs text-neutral-500 flex items-center gap-2">
                <span>{question.topicTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{typeLabel}</span>
              </div>
              <h1 className="text-xl font-medium text-neutral-950 leading-snug">
                {question.prompt}
              </h1>
            </div>

            {question.type === 'multiple-choice' && question.options && (
              <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
                {question.options.map((option, idx) => {
                  const isSelected = currentAnswer.selectedIndices?.includes(idx) ?? false;
                  const isCorrectOption = question.correctIndices?.includes(idx) ?? false;

                  let rowStyle =
                    'border-neutral-200 bg-white hover:border-neutral-400 text-neutral-900';
                  if (currentAnswer.submitted) {
                    if (isCorrectOption) {
                      rowStyle = 'border-emerald-500 bg-emerald-50/60 text-neutral-950';
                    } else if (isSelected && !isCorrectOption) {
                      rowStyle = 'border-red-400 bg-red-50/60 text-neutral-950';
                    } else {
                      rowStyle = 'border-neutral-200 bg-white text-neutral-500';
                    }
                  } else if (isSelected) {
                    rowStyle = 'border-neutral-900 bg-neutral-50 text-neutral-950';
                  }

                  return (
                    <label
                      key={idx}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors ${
                        currentAnswer.submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${rowStyle}`}
                    >
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        checked={isSelected}
                        disabled={currentAnswer.submitted}
                        onChange={() => setMultipleChoice(idx)}
                        className="w-4 h-4 accent-neutral-900 shrink-0"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {question.type === 'select-all' && question.options && (
              <div className="space-y-2.5" aria-label="Select all that apply">
                {question.options.map((option, idx) => {
                  const isSelected = currentAnswer.selectedIndices?.includes(idx) ?? false;
                  const isCorrectOption = question.correctIndices?.includes(idx) ?? false;

                  let rowStyle =
                    'border-neutral-200 bg-white hover:border-neutral-400 text-neutral-900';
                  if (currentAnswer.submitted) {
                    if (isCorrectOption) {
                      rowStyle = 'border-emerald-500 bg-emerald-50/60 text-neutral-950';
                    } else if (isSelected && !isCorrectOption) {
                      rowStyle = 'border-red-400 bg-red-50/60 text-neutral-950';
                    } else {
                      rowStyle = 'border-neutral-200 bg-white text-neutral-500';
                    }
                  } else if (isSelected) {
                    rowStyle = 'border-neutral-900 bg-neutral-50 text-neutral-950';
                  }

                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors ${
                        currentAnswer.submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${rowStyle}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={currentAnswer.submitted}
                        onChange={() => toggleSelectAll(idx)}
                        className="w-4 h-4 mt-0.5 rounded accent-neutral-900 shrink-0"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {question.type === 'short-answer' && (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={currentAnswer.shortAnswerText ?? ''}
                  disabled={currentAnswer.submitted}
                  onChange={(e) => setShortAnswer(e.target.value)}
                  placeholder="Write your answer here…"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-600 disabled:bg-neutral-50 resize-none"
                />
              </div>
            )}

            <div className="pt-1 flex items-center gap-3">
              <button
                type="submit"
                disabled={!hasDraftInput || currentAnswer.submitted}
                className="px-6 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {currentAnswer.submitted ? 'Submitted' : 'Submit'}
              </button>

              {currentAnswer.submitted && (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <span>{isLastQuestion ? 'View Summary' : 'Next Question'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          {/* Feedback & Explanation Card (faithful to V3 Page 11) */}
          <div className="lg:col-span-5">
            {currentAnswer.submitted ? (
              <div
                className={`rounded-2xl border p-6 space-y-3 ${
                  currentAnswer.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-red-200 bg-red-50/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  {currentAnswer.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-700 shrink-0" />
                  )}
                  <h2
                    className={`text-lg font-semibold ${
                      currentAnswer.isCorrect ? 'text-emerald-800' : 'text-red-800'
                    }`}
                  >
                    {currentAnswer.isCorrect ? 'Correct!' : 'Incorrect'}
                  </h2>
                </div>

                <p className="text-sm text-neutral-800 leading-relaxed">
                  {question.explanation}
                </p>

                {question.type === 'short-answer' && question.sampleAnswer && (
                  <div className="pt-2 border-t border-neutral-200/80 text-xs text-neutral-600 leading-relaxed">
                    <span className="font-semibold text-neutral-800">Sample answer: </span>
                    {question.sampleAnswer}
                  </div>
                )}

                {!currentAnswer.isCorrect && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onStudyConversation(question.conversationId)}
                      className="text-xs font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-600 cursor-pointer"
                    >
                      Review “{question.topicTitle}” in Study →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-neutral-200 p-6 text-sm text-neutral-500">
                Select or enter an answer and click{' '}
                <span className="font-medium text-neutral-800">Submit</span> to see feedback
                and an explanation.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
