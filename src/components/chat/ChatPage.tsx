import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ChatActionLink,
  ChatMessage,
  Conversation,
  PersonaId,
} from '../../types/chat';
import {
  createGenericNewConversation,
  parseUploadedConversationFile,
  resolveChatPrompt,
} from '../../utils/chatAssistant';
import { ChatInput } from './ChatInput';
import { ChatSidebar } from './ChatSidebar';
import { MessageList } from './MessageList';
import { UploadDialog, UploadDialogStage } from './UploadDialog';

interface ChatPageProps {
  personaId: PersonaId;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string | null) => void;
  onCreateConversation: (conversation: Conversation) => void;
  onAppendMessage: (conversationId: string, message: ChatMessage) => void;
  onImportConversations: (imported: Conversation[]) => void;
  onStudyChat: (conversation: Conversation) => void;
  onTriggerChatAction: (action: ChatActionLink['action']) => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  personaId,
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onAppendMessage,
  onImportConversations,
  onStudyChat,
  onTriggerChatAction,
}) => {
  const [isThinking, setIsThinking] = useState(false);
  const [uploadStage, setUploadStage] = useState<UploadDialogStage>('idle');
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null);
  const [lastImportedTitle, setLastImportedTitle] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const uploadFileInputRef = useRef<HTMLInputElement>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const showStudyChatButton =
    activeConversation !== null && activeConversation.messages.length > 0;

  useEffect(() => {
    const input = uploadFileInputRef.current;
    if (!input) return;

    const handleFilePickerCancel = () => {
      setUploadNotice('Upload cancelled.');
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setUploadNotice(null);
        noticeTimerRef.current = null;
      }, 4000);
    };

    input.addEventListener('cancel', handleFilePickerCancel);
    return () => {
      input.removeEventListener('cancel', handleFilePickerCancel);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const clearUploadNotice = () => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setUploadNotice(null);
  };

  const openFilePicker = () => {
    clearUploadNotice();
    uploadFileInputRef.current?.click();
  };

  const processUploadedFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    clearUploadNotice();

    const displayName =
      fileArray.length === 1
        ? fileArray[0].name
        : `${fileArray[0].name} + ${fileArray.length - 1} more`;

    setUploadingFileName(displayName);
    setUploadError(null);
    setUploadWarning(null);
    setUploadStage('uploading');

    Promise.all(
      fileArray.map(
        (file) =>
          new Promise<{ name: string; text: string | null }>((resolve) => {
            if (file.size > 1024 * 1024) {
              resolve({ name: file.name, text: null });
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                name: file.name,
                text: typeof reader.result === 'string' ? reader.result : null,
              });
            };
            reader.onerror = () => resolve({ name: file.name, text: null });
            reader.readAsText(file);
          })
      )
    ).then((readFiles) => {
      window.setTimeout(() => {
        const imported: Conversation[] = [];
        const errors: string[] = [];

        for (const file of readFiles) {
          const result = parseUploadedConversationFile(file.name, file.text, personaId);
          if (result.ok) {
            imported.push(result.conversation);
          } else {
            errors.push(result.error);
          }
        }

        if (imported.length === 0) {
          setUploadError(
            errors[0] ?? 'Could not parse the selected file as a conversation.'
          );
          setUploadStage('error');
          return;
        }

        setIsThinking(false);
        onImportConversations(imported);
        setLastImportedTitle(
          imported.length === 1
            ? imported[0].title
            : `${imported.length} conversations`
        );
        setUploadWarning(errors.length > 0 ? errors[0] : null);
        setUploadStage('done');
      }, 800);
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
    setUploadError(null);
    setUploadWarning(null);
    window.setTimeout(() => {
      openFilePicker();
    }, 0);
  };

  const handleCloseUploadDialog = () => {
    setUploadStage('idle');
    setUploadingFileName(null);
    setUploadError(null);
    setUploadWarning(null);
  };

  const handleSendMessage = (content: string, attachmentName?: string) => {
    const now = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const resolution = resolveChatPrompt(
      content,
      personaId,
      conversations,
      activeConversation,
      attachmentName
    );

    // Case 1: Dedicated new conversation (e.g., Tony's Task 1a Taylor Series Convergence)
    if (resolution.newConversation) {
      const fullConv = resolution.newConversation;
      const [userMsg, assistantMsg] = fullConv.messages;
      // Show user message immediately, then append assistant message after realistic beat
      onCreateConversation({
        ...fullConv,
        messages: [userMsg],
      });
      setIsThinking(true);
      window.setTimeout(() => {
        onAppendMessage(fullConv.id, assistantMsg);
        setIsThinking(false);
      }, 420);
      return;
    }

    const assistantReply = resolution.assistantReply;
    const replyContent =
      assistantReply?.content ?? 'Let me help you work through that step by step.';
    const replyActions = assistantReply?.actions;

    // Case 2: Blank screen -> create new conversation in Old Chats
    if (activeConversation === null) {
      const created = createGenericNewConversation(
        content,
        personaId,
        replyContent,
        replyActions,
        attachmentName
      );
      const [userMsg, assistantMsg] = created.messages;
      onCreateConversation({
        ...created,
        messages: [userMsg],
      });
      setIsThinking(true);
      window.setTimeout(() => {
        onAppendMessage(created.id, assistantMsg);
        setIsThinking(false);
      }, 420);
      return;
    }

    // Case 3: Continuing an existing conversation
    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: now,
      attachmentName,
    };
    const targetConvId = activeConversation.id;
    onAppendMessage(targetConvId, userMessage);
    setIsThinking(true);

    window.setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: `msg-asst-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        actions: replyActions,
        timestamp: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
      onAppendMessage(targetConvId, assistantMessage);
      setIsThinking(false);
    }, 420);
  };

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden bg-white">
      <input
        ref={uploadFileInputRef}
        type="file"
        accept=".json,.txt,.md,application/json,text/plain"
        multiple
        onChange={handleUploadInputChange}
        className="hidden"
        aria-hidden="true"
      />

      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        uploadNotice={uploadNotice}
        onNewChat={() => {
          clearUploadNotice();
          onSelectConversation(null);
          setIsThinking(false);
        }}
        onSelectConversation={(id) => {
          clearUploadNotice();
          onSelectConversation(id);
          setIsThinking(false);
        }}
        onRequestFilePicker={openFilePicker}
        onDropFiles={processUploadedFiles}
      />

      <main className="flex-1 min-w-0 flex flex-col bg-white overflow-hidden">
        {activeConversation === null ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-neutral-900">
              What&apos;s on your mind?
            </h1>
          </div>
        ) : (
          <MessageList
            conversationId={activeConversation.id}
            messages={activeConversation.messages}
            isThinking={isThinking}
            onTriggerAction={onTriggerChatAction}
          />
        )}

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

        <ChatInput onSendMessage={handleSendMessage} disabled={isThinking} />
      </main>

      <UploadDialog
        stage={uploadStage}
        uploadingFileName={uploadingFileName}
        lastImportedTitle={lastImportedTitle}
        errorMessage={uploadError}
        warningMessage={uploadWarning}
        onUploadMore={handleUploadMore}
        onClose={handleCloseUploadDialog}
      />
    </div>
  );
};
