import React, { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  buildUploadedConversation,
  deriveTitleFromPrompt,
  generateMockAssistantReply,
} from '../../data/mockConversations';
import { ChatMessage, Conversation } from '../../types/chat';
import { ChatInput } from './ChatInput';
import { ChatSidebar } from './ChatSidebar';
import { MessageList } from './MessageList';
import { UploadDialog, UploadDialogStage } from './UploadDialog';

interface ChatPageProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string | null) => void;
  onCreateConversation: (conversation: Conversation) => void;
  onAppendMessage: (conversationId: string, message: ChatMessage) => void;
  onImportConversations: (imported: Conversation[]) => void;
  onStudyChat: (conversation: Conversation) => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onAppendMessage,
  onImportConversations,
  onStudyChat,
}) => {
  const [isThinking, setIsThinking] = useState(false);
  const [uploadStage, setUploadStage] = useState<UploadDialogStage>('idle');
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null);
  const [lastImportedTitle, setLastImportedTitle] = useState<string | null>(null);

  const uploadFileInputRef = useRef<HTMLInputElement>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const hasAssistantResponse =
    activeConversation !== null &&
    activeConversation.messages.some((m) => m.role === 'assistant');

  const showStudyChatButton =
    activeConversation !== null &&
    (activeConversation.messages.length > 0 || hasAssistantResponse);

  const openFilePicker = () => {
    uploadFileInputRef.current?.click();
  };

  const processUploadedFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const displayName =
      fileArray.length === 1
        ? fileArray[0].name
        : `${fileArray[0].name} + ${fileArray.length - 1} more`;

    setUploadingFileName(displayName);
    setUploadStage('uploading');

    Promise.all(
      fileArray.map(
        (file) =>
          new Promise<{ name: string; text?: string }>((resolve) => {
            if (file.size > 512 * 1024) {
              resolve({ name: file.name });
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                name: file.name,
                text: typeof reader.result === 'string' ? reader.result : undefined,
              });
            };
            reader.onerror = () => resolve({ name: file.name });
            reader.readAsText(file);
          })
      )
    ).then((readFiles) => {
      window.setTimeout(() => {
        const importedConversations = readFiles.map((item) =>
          buildUploadedConversation(item.name, item.text)
        );
        onImportConversations(importedConversations);
        setLastImportedTitle(
          importedConversations.length === 1
            ? importedConversations[0].title
            : `${importedConversations.length} conversations`
        );
        setUploadStage('done');
      }, 850);
    });
  };

  const handleUploadInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      processUploadedFiles(event.target.files);
    }
    event.target.value = '';
  };

  const handleUploadMore = () => {
    setUploadStage('idle');
    window.setTimeout(() => {
      openFilePicker();
    }, 0);
  };

  const handleCloseUploadDialog = () => {
    setUploadStage('idle');
    setUploadingFileName(null);
  };

  const handleSendMessage = (content: string, attachmentName?: string) => {
    const now = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: now,
      attachmentName,
    };

    let targetConversationId = activeConversation?.id ?? null;
    let targetConversationTitle = activeConversation?.title;

    if (!targetConversationId) {
      const newTitle = deriveTitleFromPrompt(content);
      const newConversation: Conversation = {
        id: `conv-${Date.now()}`,
        title: newTitle,
        category: 'custom',
        priority: 'medium',
        updatedAt: 'Just now',
        source: 'created',
        messages: [userMessage],
      };
      onCreateConversation(newConversation);
      targetConversationId = newConversation.id;
      targetConversationTitle = newConversation.title;
    } else {
      onAppendMessage(targetConversationId, userMessage);
    }

    setIsThinking(true);
    const replyConversationId = targetConversationId;
    const replyTitle = targetConversationTitle;

    window.setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: `msg-asst-${Date.now()}`,
        role: 'assistant',
        content: generateMockAssistantReply(content, replyTitle),
        timestamp: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
      onAppendMessage(replyConversationId, assistantMessage);
      setIsThinking(false);
    }, 450);
  };

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden bg-white">
      {/* Hidden native file input shared by Upload Chats dropzone & Upload more? Yes button */}
      <input
        ref={uploadFileInputRef}
        type="file"
        multiple
        onChange={handleUploadInputChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Left Persistent Sidebar */}
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={() => {
          onSelectConversation(null);
          setIsThinking(false);
        }}
        onSelectConversation={(id) => {
          onSelectConversation(id);
          setIsThinking(false);
        }}
        onRequestFilePicker={openFilePicker}
        onDropFiles={processUploadedFiles}
      />

      {/* Main Chat Area */}
      <main className="flex-1 min-w-0 flex flex-col bg-white overflow-hidden">
        {activeConversation === null ? (
          /* V3 Empty Chat Screen */
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-neutral-900">
              What&apos;s on your mind?
            </h1>
          </div>
        ) : (
          /* Active Conversation Thread */
          <MessageList
            messages={activeConversation.messages}
            isThinking={isThinking}
          />
        )}

        {/* Study Chat -> button anchored bottom-right of conversation area, above message input */}
        {activeConversation !== null && showStudyChatButton && !isThinking && (
          <div className="px-6 pt-2 pb-1 bg-white shrink-0">
            <div className="max-w-3xl mx-auto flex justify-end">
              <button
                type="button"
                onClick={() => onStudyChat(activeConversation)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <span>Study Chat</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Persistent Rounded Chat Input at Bottom */}
        <ChatInput onSendMessage={handleSendMessage} disabled={isThinking} />
      </main>

      {/* Centered Upload Progress & Confirmation Dialog */}
      <UploadDialog
        stage={uploadStage}
        uploadingFileName={uploadingFileName}
        lastImportedTitle={lastImportedTitle}
        onUploadMore={handleUploadMore}
        onClose={handleCloseUploadDialog}
      />
    </div>
  );
};
