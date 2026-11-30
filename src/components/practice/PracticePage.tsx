import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { PracticePageProps } from '../../types/chat';

/**
 * Integration point for the Practice feature (implemented by another group member).
 * Receives the shared `conversations` list so Practice can build sessions from saved chats.
 */
export const PracticePage: React.FC<PracticePageProps> = ({
  conversations,
  onNavigateToChat,
}) => {
  return (
    <main className="flex-1 overflow-y-auto bg-white px-6 py-14">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-neutral-900 tracking-tight">Practice</h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Practice module integration point. This view has access to the shared conversation
            store ({conversations.length} available chats).
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={onNavigateToChat}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </button>
        </div>
      </div>
    </main>
  );
};
