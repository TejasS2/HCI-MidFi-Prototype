import React, { useEffect, useRef, useState } from 'react';
import { CirclePlus, Upload } from 'lucide-react';
import { Conversation, StudyPriority } from '../../types/chat';

const PRIORITY_STYLES: Record<
  StudyPriority,
  { label: string; containerClass: string; dotClass: string }
> = {
  high: {
    label: 'High',
    containerClass: 'bg-red-50/90 text-red-700 border-red-200/80',
    dotClass: 'bg-red-500/80',
  },
  medium: {
    label: 'Medium',
    containerClass: 'bg-amber-50/90 text-amber-800 border-amber-200/80',
    dotClass: 'bg-amber-500/80',
  },
  low: {
    label: 'Low',
    containerClass: 'bg-emerald-50/90 text-emerald-700 border-emerald-200/80',
    dotClass: 'bg-emerald-500/80',
  },
};

interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  uploadNotice?: string | null;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onRequestFilePicker: () => void;
  onDropFiles: (files: FileList) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  activeConversationId,
  uploadNotice,
  onNewChat,
  onSelectConversation,
  onRequestFilePicker,
  onDropFiles,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const activeItemRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeConversationId) {
      activeItemRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeConversationId]);

  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onDropFiles(event.dataTransfer.files);
    }
  };

  return (
    <aside
      aria-label="Chat sidebar"
      className="w-68 border-r border-neutral-200 bg-neutral-50/70 flex flex-col shrink-0 h-full"
    >
      {/* Top Controls: New Chat + Upload Chats */}
      <div className="p-4 space-y-3.5 shrink-0">
        <button
          type="button"
          onClick={onNewChat}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-900 hover:bg-neutral-200/70 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <CirclePlus className="w-5 h-5 text-neutral-800 shrink-0 stroke-[1.75]" />
          <span>New Chat</span>
        </button>

        {/* Dashed-border Upload Chats area */}
        <button
          type="button"
          onClick={onRequestFilePicker}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`w-full rounded-xl border-2 border-dashed px-4 py-5 flex flex-col items-center justify-center text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
            isDragOver
              ? 'border-neutral-900 bg-neutral-200/60 text-neutral-950'
              : 'border-neutral-300 bg-white hover:border-neutral-400 hover:bg-neutral-50 text-neutral-700'
          }`}
        >
          <Upload className="w-5 h-5 mb-2 text-neutral-700 stroke-[1.75]" />
          <span className="text-sm font-medium text-neutral-900">Upload Chat</span>
          <span className="text-xs text-neutral-500 mt-1">
            {isDragOver ? 'Drop file to import' : 'Click or drag & drop'}
          </span>
        </button>

        {uploadNotice && (
          <p role="status" className="text-xs text-neutral-600 px-1">
            {uploadNotice}
          </p>
        )}
      </div>

      {/* Old Chats Section */}
      <div className="px-4 pt-1 pb-2 shrink-0">
        <h2 className="text-xs font-semibold text-neutral-500 pb-2 border-b border-neutral-200">
          Old Chats
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {conversations.length === 0 ? (
          <p className="px-2 py-4 text-xs text-neutral-500">No saved conversations yet.</p>
        ) : (
          conversations.map((conversation) => {
            const isSelected = conversation.id === activeConversationId;
            const priorityStyle = PRIORITY_STYLES[conversation.priority];
            return (
              <button
                key={conversation.id}
                ref={isSelected ? activeItemRef : undefined}
                type="button"
                onClick={() => onSelectConversation(conversation.id)}
                aria-current={isSelected ? 'true' : undefined}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                  isSelected
                    ? 'bg-neutral-200/90 border-neutral-300/80 text-neutral-950 font-semibold'
                    : 'border-transparent text-neutral-700 hover:bg-neutral-200/50 hover:text-neutral-950'
                }`}
              >
                <span className="truncate min-w-0">{conversation.title}</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] leading-4 font-medium shrink-0 whitespace-nowrap ${priorityStyle.containerClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${priorityStyle.dotClass}`}
                  />
                  <span>
                    {priorityStyle.label}
                    <span className="sr-only"> priority</span>
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};
