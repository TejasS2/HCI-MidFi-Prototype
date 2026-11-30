import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { StudyPageProps } from '../../types/chat';

/**
 * Integration point for the Study feature (implemented by another group member).
 * Receives the shared `conversations` list and the `selectedConversation`
 * passed when the user clicks "Study Chat ->" from Chat.
 */
export const StudyPage: React.FC<StudyPageProps> = ({
  conversations,
  selectedConversation,
  onSelectConversationForChat,
  onClearSelectedStudyConversation,
}) => {
  return (
    <main className="flex-1 overflow-y-auto bg-white px-6 py-14">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-neutral-900 tracking-tight">Study</h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Study module integration point. This view receives the shared conversation list
            ({conversations.length} chats) and any conversation handed off from Chat.
          </p>
        </div>

        {selectedConversation ? (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-6 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-neutral-500">
                Passed from Chat via “Study Chat →”
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                {selectedConversation.title}
              </h2>
              <div className="text-xs text-neutral-500 flex items-center gap-2">
                <span>{selectedConversation.messages.length} messages</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{selectedConversation.priority} priority</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectConversationForChat(selectedConversation.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Chat</span>
              </button>
              <button
                type="button"
                onClick={onClearSelectedStudyConversation}
                className="px-4 py-2 rounded-full text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                Clear Selection
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-600">
            No specific conversation selected yet. Open any chat and click{' '}
            <span className="font-medium text-neutral-900">Study Chat →</span> to test passing
            a conversation into Study.
          </div>
        )}
      </div>
    </main>
  );
};
