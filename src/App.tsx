import { useState } from 'react';
import { TopNavBar } from './components/TopNavBar';
import { ChatPage } from './components/chat/ChatPage';
import { PracticePage } from './components/practice/PracticePage';
import { StudyPage } from './components/study/StudyPage';
import { INITIAL_CONVERSATIONS } from './data/mockConversations';
import { ChatMessage, Conversation, NavigationTab } from './types/chat';

export function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('chat');
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [studyConversationId, setStudyConversationId] = useState<string | null>(null);

  const handleCreateConversation = (newConversation: Conversation) => {
    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  };

  const handleAppendMessage = (conversationId: string, message: ChatMessage) => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              updatedAt: 'Just now',
              messages: [...conv.messages, message],
            }
          : conv
      )
    );
  };

  const handleImportConversations = (imported: Conversation[]) => {
    if (imported.length === 0) return;
    setConversations((prev) => [...imported, ...prev]);
  };

  const handleStudyChat = (conversation: Conversation) => {
    setStudyConversationId(conversation.id);
    setActiveTab('study');
  };

  const selectedStudyConversation =
    conversations.find((c) => c.id === studyConversationId) ?? null;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-white text-neutral-900">
      <TopNavBar activeTab={activeTab} onSelectTab={setActiveTab} />

      {activeTab === 'chat' && (
        <ChatPage
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onCreateConversation={handleCreateConversation}
          onAppendMessage={handleAppendMessage}
          onImportConversations={handleImportConversations}
          onStudyChat={handleStudyChat}
        />
      )}

      {activeTab === 'study' && (
        <StudyPage
          conversations={conversations}
          selectedConversation={selectedStudyConversation}
          onSelectConversationForChat={(conversationId) => {
            setActiveConversationId(conversationId);
            setActiveTab('chat');
          }}
          onClearSelectedStudyConversation={() => setStudyConversationId(null)}
        />
      )}

      {activeTab === 'practice' && (
        <PracticePage
          conversations={conversations}
          onNavigateToChat={() => setActiveTab('chat')}
        />
      )}
    </div>
  );
}

export default App;
