import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageSquare, XCircle } from 'lucide-react';
import { ChatMessage, Conversation, StudyPriority } from '../../types/chat';
import { generateStudyFollowUpReply } from '../../utils/chatAssistant';
import { ChatInput } from '../chat/ChatInput';
import { renderMessageBody } from '../chat/MessageList';

interface StudyPageProps {
  conversations: Conversation[];
  selectedConversationId: string | null;
  followUpMessagesByConversation: Record<string, ChatMessage[]>;
  onSelectStudyConversation: (conversationId: string | null) => void;
  onViewOriginalChat: (conversationId: string) => void;
  onAppendStudyFollowUp: (conversationId: string, message: ChatMessage) => void;
  onPracticeConversation: (conversation: Conversation) => void;
}

const PRIORITY_GROUPS: { priority: StudyPriority; heading: string }[] = [
  { priority: 'high', heading: 'High Priority' },
  { priority: 'medium', heading: 'Medium Priority' },
  { priority: 'low', heading: 'Low Priority' },
];

export const StudyPage: React.FC<StudyPageProps> = ({
  conversations,
  selectedConversationId,
  followUpMessagesByConversation,
  onSelectStudyConversation,
  onViewOriginalChat,
  onAppendStudyFollowUp,
  onPracticeConversation,
}) => {
  const [inContextQuizActive, setInContextQuizActive] = useState(false);
  const [quickCheckIndex, setQuickCheckIndex] = useState(0);
  const [selectedBoolean, setSelectedBoolean] = useState<boolean | null>(null);
  const [isAnsweringFollowUp, setIsAnsweringFollowUp] = useState(false);

  const selectedConversation =
    conversations.find((c) => c.id === selectedConversationId) ?? null;

  // Reset in-context T/F check state when switching which conversation is studied
  useEffect(() => {
    setInContextQuizActive(false);
    setQuickCheckIndex(0);
    setSelectedBoolean(null);
    setIsAnsweringFollowUp(false);
  }, [selectedConversationId]);

  const handleStudyFollowUp = (content: string, attachmentName?: string) => {
    if (!selectedConversation) return;
    const now = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const userMsg: ChatMessage = {
      id: `study-u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: now,
      attachmentName,
    };
    onAppendStudyFollowUp(selectedConversation.id, userMsg);
    setIsAnsweringFollowUp(true);

    const convSnapshot = selectedConversation;
    window.setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `study-a-${Date.now()}`,
        role: 'assistant',
        content: generateStudyFollowUpReply(content, convSnapshot),
        timestamp: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
      onAppendStudyFollowUp(convSnapshot.id, replyMsg);
      setIsAnsweringFollowUp(false);
    }, 380);
  };

  // ============================================================================
  // VIEW 1: Study Overview (Pages 3 & 17 — High / Medium / Low Priority rows)
  // ============================================================================
  if (!selectedConversation) {
    return (
      <main className="flex-1 overflow-y-auto bg-white px-6 py-10">
        <div className="max-w-4xl mx-auto space-y-10">
          {PRIORITY_GROUPS.map(({ priority, heading }) => {
            const groupChats = conversations.filter((c) => c.priority === priority);
            return (
              <section key={priority} className="space-y-3.5">
                <h2 className="inline-block text-lg font-semibold text-neutral-900 border-b border-neutral-900 pb-1">
                  {heading}
                </h2>

                {groupChats.length === 0 ? (
                  <p className="text-sm text-neutral-400 py-2">
                    No conversations in {heading.toLowerCase()}.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {groupChats.map((conv) => (
                      <div
                        key={conv.id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-300 bg-white px-6 py-4 hover:border-neutral-400 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-base font-medium text-neutral-900 truncate">
                            {conv.title}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => onViewOriginalChat(conv.id)}
                            className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                          >
                            View Chat
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectStudyConversation(conv.id)}
                            className="px-5 py-2 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
                          >
                            Study
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    );
  }

  const { studyContent } = selectedConversation;
  const followUps = followUpMessagesByConversation[selectedConversation.id] ?? [];
  const quickChecks = studyContent.quickChecks;
  const activeCheck = quickChecks[quickCheckIndex] ?? quickChecks[0];

  // ============================================================================
  // VIEW 2: In-Context Knowledge Check (Page 5 — True/False inside Study)
  // ============================================================================
  if (inContextQuizActive && activeCheck) {
    const isAnswered = selectedBoolean !== null;
    const isCorrect = selectedBoolean === activeCheck.answer;
    const hasNextCheck = quickCheckIndex < quickChecks.length - 1;

    return (
      <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setInContextQuizActive(false)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Study Summary</span>
              </button>
              <span className="text-xs text-neutral-500 font-mono tabular-nums">
                Quick Check {quickCheckIndex + 1} / {quickChecks.length}
              </span>
            </div>

            <div className="space-y-6 pt-2">
              <h1 className="text-2xl font-medium text-neutral-950 leading-snug">
                True or False: {activeCheck.statement}
              </h1>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedBoolean(true)}
                  className={`px-8 py-2.5 rounded-full border text-base font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    selectedBoolean === true
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  True
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBoolean(false)}
                  className={`px-8 py-2.5 rounded-full border text-base font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    selectedBoolean === false
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  False
                </button>
              </div>

              {isAnswered && (
                <div
                  className={`rounded-2xl border p-5 space-y-3 ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-red-200 bg-red-50/50'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-700" />
                        <span className="text-emerald-900">Correct!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4.5 h-4.5 text-red-700" />
                        <span className="text-red-900">Incorrect</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-neutral-800 leading-relaxed">
                    {isCorrect ? activeCheck.correctFeedback : activeCheck.incorrectFeedback}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {hasNextCheck && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuickCheckIndex((idx) => idx + 1);
                          setSelectedBoolean(null);
                        }}
                        className="px-4 py-2 rounded-full bg-neutral-900 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Next Question
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setInContextQuizActive(false)}
                      className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Return to Review
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeConversation(selectedConversation)}
                      className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Open Full Practice Session
                    </button>
                  </div>
                </div>
              )}
            </div>

            {followUps.length > 0 && (
              <div className="pt-6 border-t border-neutral-200 space-y-4">
                {followUps.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`text-sm ${
                        msg.role === 'user'
                          ? 'max-w-[75%] rounded-2xl bg-neutral-100 border border-neutral-200 px-4 py-2.5 text-neutral-900'
                          : 'max-w-[85%] rounded-2xl bg-white border border-neutral-200 px-4 py-3 text-neutral-800'
                      }`}
                    >
                      {renderMessageBody(msg.content)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ChatInput onSendMessage={handleStudyFollowUp} disabled={isAnsweringFollowUp} />
      </div>
    );
  }

  // ============================================================================
  // VIEW 3: Individual Study Experience (Pages 4 & 18)
  // ============================================================================
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Top contextual actions */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onSelectStudyConversation(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Study Topics</span>
            </button>

            <button
              type="button"
              onClick={() => onViewOriginalChat(selectedConversation.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>View Original Chat</span>
            </button>
          </div>

          {/* Review heading & structured concepts */}
          <section className="space-y-5">
            <h1 className="text-2xl font-semibold text-neutral-950 tracking-tight leading-snug">
              {studyContent.reviewHeading}
            </h1>

            <p className="text-[15px] text-neutral-700 leading-relaxed">
              {studyContent.summaryIntro}
            </p>

            <div className="space-y-4 pt-1">
              {studyContent.keyConcepts.map((concept, idx) => (
                <div key={idx} className="space-y-1">
                  <h2 className="text-sm font-semibold text-neutral-950">
                    {idx + 1}. {concept.title}
                  </h2>
                  <p className="text-[15px] text-neutral-700 leading-relaxed">
                    {concept.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Your weak points section (Pages 4 & 18) */}
          <section className="pt-6 border-t border-neutral-200 space-y-3">
            <h2 className="text-lg font-semibold text-neutral-950">Your weak points</h2>
            <ul className="space-y-2.5 list-disc pl-5 text-[15px] text-neutral-700 leading-relaxed">
              {studyContent.weakPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </section>

          {/* Follow-up Q&A inside Study */}
          {followUps.length > 0 && (
            <section className="pt-6 border-t border-neutral-200 space-y-4">
              {followUps.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`text-[15px] ${
                      msg.role === 'user'
                        ? 'max-w-[75%] rounded-2xl bg-neutral-100 border border-neutral-200 px-4 py-3 text-neutral-900'
                        : 'max-w-[85%] rounded-2xl bg-white border border-neutral-200 px-5 py-4 text-neutral-800'
                    }`}
                  >
                    {renderMessageBody(msg.content)}
                  </div>
                </div>
              ))}
              {isAnsweringFollowUp && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-white border border-neutral-200 px-4 py-3 text-sm text-neutral-500">
                    Thinking…
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Ready to test prompt + Quiz me button (Pages 4 & 18) */}
          <section className="pt-6 border-t border-neutral-200 space-y-4 pb-2">
            <p className="text-base text-neutral-800">
              Any more questions or are you ready to test your understanding?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuickCheckIndex(0);
                  setSelectedBoolean(null);
                  setInContextQuizActive(true);
                }}
                className="px-5 py-2 rounded-full border border-neutral-900 bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
              >
                Quiz me
              </button>
              <button
                type="button"
                onClick={() => onPracticeConversation(selectedConversation)}
                className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Practice this topic
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Ask a question bar (Pages 4 & 18) */}
      <ChatInput onSendMessage={handleStudyFollowUp} disabled={isAnsweringFollowUp} />
    </div>
  );
};
