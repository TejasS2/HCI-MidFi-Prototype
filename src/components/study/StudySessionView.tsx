import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw } from 'lucide-react';
import { getStudyMaterialForConversation } from '../../data/studyAndPracticeData';
import { Conversation, StudyPriority } from '../../types/chat';

interface StudySessionViewProps {
  conversation: Conversation;
  cardStatuses: Record<string, 'known' | 'review'>;
  onBack: () => void;
  onViewChat: (conversationId: string) => void;
  onUpdatePriority: (conversationId: string, priority: StudyPriority) => void;
  onMarkStudied: (conversationId: string, studied: boolean) => void;
  onRecordCardStatus: (
    conversationId: string,
    cardId: string,
    status: 'known' | 'review'
  ) => void;
  onPracticeTopic: (conversationId: string) => void;
}

const PRIORITIES: { value: StudyPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const StudySessionView: React.FC<StudySessionViewProps> = ({
  conversation,
  cardStatuses,
  onBack,
  onViewChat,
  onUpdatePriority,
  onMarkStudied,
  onRecordCardStatus,
  onPracticeTopic,
}) => {
  const material = getStudyMaterialForConversation(conversation);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleReveal = (cardId: string) => {
    setRevealedIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const knownCount = material.cards.filter((c) => cardStatuses[c.id] === 'known').length;

  return (
    <main className="flex-1 overflow-y-auto bg-white px-6 py-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Top bar inside Study Session */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Study Topics</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onViewChat(conversation.id)}
              className="px-4 py-1.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              View Chat
            </button>
            <button
              type="button"
              onClick={() => onPracticeTopic(conversation.id)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Practice Topic</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title & Priority Selector */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold text-neutral-950 tracking-tight">
              {conversation.title}
            </h1>
            <div className="text-sm text-neutral-500 flex items-center gap-2 tabular-nums">
              <span>{conversation.messages.length} chat messages</span>
              <span aria-hidden="true">·</span>
              <span>
                {knownCount}/{material.cards.length} concepts recalled
              </span>
              {conversation.studied && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">Studied</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">Priority</span>
            <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
              {PRIORITIES.map((p) => {
                const active = conversation.priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onUpdatePriority(conversation.id, p.value)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Key Takeaways */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-neutral-900 pb-2 border-b border-neutral-200">
            Key Takeaways
          </h2>
          <ul className="space-y-2.5 text-[15px] text-neutral-800 leading-relaxed list-disc pl-5">
            {material.takeaways.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>
        </section>

        {/* Active Recall Cards */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-neutral-900 pb-2 border-b border-neutral-200">
            Active Recall Prompts
          </h2>

          <div className="space-y-4">
            {material.cards.map((card, index) => {
              const isRevealed = Boolean(revealedIds[card.id]);
              const status = cardStatuses[card.id];

              return (
                <div
                  key={card.id}
                  className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-neutral-500 tabular-nums">
                        Concept {index + 1} of {material.cards.length}
                        {status === 'known' && (
                          <span className="text-emerald-700 font-medium"> · Got it</span>
                        )}
                        {status === 'review' && (
                          <span className="text-amber-700 font-medium"> · Needs review</span>
                        )}
                      </div>
                      <p className="text-[15px] font-medium text-neutral-950 leading-relaxed">
                        {card.prompt}
                      </p>
                    </div>
                  </div>

                  {isRevealed ? (
                    <div className="space-y-4 pt-3 border-t border-neutral-100">
                      <p className="text-sm text-neutral-700 leading-relaxed">{card.answer}</p>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onRecordCardStatus(conversation.id, card.id, 'review')
                            }
                            className={`px-3.5 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                              status === 'review'
                                ? 'border-amber-600 bg-amber-50 text-amber-800'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                            }`}
                          >
                            Need More Review
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRecordCardStatus(conversation.id, card.id, 'known')
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                              status === 'known'
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Got It</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleReveal(card.id)}
                          className="text-xs text-neutral-500 hover:text-neutral-900 cursor-pointer"
                        >
                          Hide Answer
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleReveal(card.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Reveal Answer</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Completion Action */}
        <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onMarkStudied(conversation.id, !conversation.studied)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              conversation.studied
                ? 'border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            {conversation.studied ? (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Mark as Unstudied</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Mark as Studied</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer"
          >
            Done for now
          </button>
        </div>
      </div>
    </main>
  );
};
