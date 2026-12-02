import { useEffect, useState } from 'react';
import { TopNavBar } from './components/TopNavBar';
import { ChatPage } from './components/chat/ChatPage';
import { PracticePage } from './components/practice/PracticePage';
import { StudyPage } from './components/study/StudyPage';
import {
  createInitialWorkspaceForPersona,
  DEFAULT_PRACTICE_CONFIG,
} from './data/personaData';
import {
  ActivePracticeSession,
  AppPersistedState,
  ChatActionLink,
  ChatMessage,
  Conversation,
  NavigationTab,
  PersonaId,
  PersonaWorkspaceState,
  PracticeConfig,
} from './types/chat';

const STORAGE_KEY = 'nyu_hci_group7_v3_state';

function createFreshState(): AppPersistedState {
  return {
    activePersona: 'tony',
    activeTab: 'chat',
    workspaces: {
      tony: createInitialWorkspaceForPersona('tony'),
      darsh: createInitialWorkspaceForPersona('darsh'),
    },
  };
}

function loadInitialState(): AppPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    const parsed = JSON.parse(raw) as AppPersistedState;
    if (
      parsed &&
      (parsed.activePersona === 'tony' || parsed.activePersona === 'darsh') &&
      parsed.workspaces?.tony &&
      parsed.workspaces?.darsh
    ) {
      return parsed;
    }
    return createFreshState();
  } catch {
    return createFreshState();
  }
}

export function App() {
  const [appState, setAppState] = useState<AppPersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore storage quota issues
    }
  }, [appState]);

  const { activePersona, activeTab } = appState;
  const workspace = appState.workspaces[activePersona];

  const updateCurrentWorkspace = (
    updater: (prev: PersonaWorkspaceState) => PersonaWorkspaceState
  ) => {
    setAppState((prev) => ({
      ...prev,
      workspaces: {
        ...prev.workspaces,
        [prev.activePersona]: updater(prev.workspaces[prev.activePersona]),
      },
    }));
  };

  const handleSelectTab = (tab: NavigationTab) => {
    setAppState((prev) => ({
      ...prev,
      activeTab: tab,
    }));
  };

  const handleSwitchPersona = (personaId: PersonaId) => {
    setAppState((prev) => ({
      ...prev,
      activePersona: personaId,
      activeTab: 'chat',
    }));
  };

  const handleResetAll = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAppState(createFreshState());
  };

  const handleCreateConversation = (newConversation: Conversation) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      conversations: [newConversation, ...prev.conversations],
      activeConversationId: newConversation.id,
    }));
  };

  const handleAppendMessage = (conversationId: string, message: ChatMessage) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      conversations: prev.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              updatedAt: 'Just now',
              messages: [...conv.messages, message],
            }
          : conv
      ),
    }));
  };

  const handleImportConversations = (imported: Conversation[]) => {
    if (imported.length === 0) return;
    updateCurrentWorkspace((prev) => {
      // Avoid duplicating if the exact same uploaded title is imported twice
      const existingByTitle = new Map(
        prev.conversations.map((c) => [c.title.toLowerCase(), c])
      );
      const deduplicated = imported.filter(
        (c) => !existingByTitle.has(c.title.toLowerCase())
      );

      if (deduplicated.length > 0) {
        return {
          ...prev,
          conversations: [...deduplicated, ...prev.conversations],
          activeConversationId: deduplicated[0].id,
        };
      }

      // If re-importing an already-present conversation, open the existing entry cleanly
      const existingMatch = existingByTitle.get(imported[0].title.toLowerCase());
      return {
        ...prev,
        activeConversationId: existingMatch?.id ?? prev.activeConversationId,
      };
    });
  };

  const handleStudyChat = (conversation: Conversation) => {
    setAppState((prev) => ({
      ...prev,
      activeTab: 'study',
      workspaces: {
        ...prev.workspaces,
        [prev.activePersona]: {
          ...prev.workspaces[prev.activePersona],
          studyConversationId: conversation.id,
        },
      },
    }));
  };

  const handleTriggerChatAction = (action: ChatActionLink['action']) => {
    if (action.type === 'open-conversation') {
      setAppState((prev) => ({
        ...prev,
        activeTab: 'chat',
        workspaces: {
          ...prev.workspaces,
          [prev.activePersona]: {
            ...prev.workspaces[prev.activePersona],
            activeConversationId: action.conversationId,
          },
        },
      }));
      return;
    }

    if (action.type === 'open-study') {
      setAppState((prev) => ({
        ...prev,
        activeTab: 'study',
        workspaces: {
          ...prev.workspaces,
          [prev.activePersona]: {
            ...prev.workspaces[prev.activePersona],
            studyConversationId: action.conversationId ?? null,
          },
        },
      }));
      return;
    }

    if (action.type === 'open-practice') {
      setAppState((prev) => {
        const current = prev.workspaces[prev.activePersona];
        return {
          ...prev,
          activeTab: 'practice',
          workspaces: {
            ...prev.workspaces,
            [prev.activePersona]: {
              ...current,
              activePracticeSession: null,
              practiceConfig: {
                ...DEFAULT_PRACTICE_CONFIG,
                ...(action.preset ?? {}),
              },
            },
          },
        };
      });
    }
  };

  const handleAppendStudyFollowUp = (conversationId: string, message: ChatMessage) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      studyFollowUpMessages: {
        ...prev.studyFollowUpMessages,
        [conversationId]: [...(prev.studyFollowUpMessages[conversationId] ?? []), message],
      },
    }));
  };

  const handlePracticeConversation = (conversation: Conversation) => {
    setAppState((prev) => ({
      ...prev,
      activeTab: 'practice',
      workspaces: {
        ...prev.workspaces,
        [prev.activePersona]: {
          ...prev.workspaces[prev.activePersona],
          activePracticeSession: null,
          practiceConfig: {
            ...DEFAULT_PRACTICE_CONFIG,
            selectedConversationIds: [conversation.id],
          },
        },
      },
    }));
  };

  const handleUpdatePracticeConfig = (
    updater: (prev: PracticeConfig) => PracticeConfig
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      practiceConfig: updater(prev.practiceConfig),
    }));
  };

  const handleStartPracticeSession = (session: ActivePracticeSession) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      activePracticeSession: session,
    }));
  };

  const handleUpdatePracticeSession = (
    updater: (prev: ActivePracticeSession | null) => ActivePracticeSession | null
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      activePracticeSession: updater(prev.activePracticeSession),
    }));
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-white text-neutral-900">
      <TopNavBar
        activeTab={activeTab}
        activePersona={activePersona}
        onSelectTab={handleSelectTab}
        onSwitchPersona={handleSwitchPersona}
        onResetAll={handleResetAll}
      />

      {activeTab === 'chat' && (
        <ChatPage
          personaId={activePersona}
          conversations={workspace.conversations}
          activeConversationId={workspace.activeConversationId}
          onSelectConversation={(id) =>
            updateCurrentWorkspace((prev) => ({
              ...prev,
              activeConversationId: id,
            }))
          }
          onCreateConversation={handleCreateConversation}
          onAppendMessage={handleAppendMessage}
          onImportConversations={handleImportConversations}
          onStudyChat={handleStudyChat}
          onTriggerChatAction={handleTriggerChatAction}
        />
      )}

      {activeTab === 'study' && (
        <StudyPage
          conversations={workspace.conversations}
          selectedConversationId={workspace.studyConversationId}
          followUpMessagesByConversation={workspace.studyFollowUpMessages}
          onSelectStudyConversation={(id) =>
            updateCurrentWorkspace((prev) => ({
              ...prev,
              studyConversationId: id,
            }))
          }
          onViewOriginalChat={(conversationId) => {
            setAppState((prev) => ({
              ...prev,
              activeTab: 'chat',
              workspaces: {
                ...prev.workspaces,
                [prev.activePersona]: {
                  ...prev.workspaces[prev.activePersona],
                  activeConversationId: conversationId,
                },
              },
            }));
          }}
          onAppendStudyFollowUp={handleAppendStudyFollowUp}
          onPracticeConversation={handlePracticeConversation}
        />
      )}

      {activeTab === 'practice' && (
        <PracticePage
          conversations={workspace.conversations}
          config={workspace.practiceConfig}
          activeSession={workspace.activePracticeSession}
          onUpdateConfig={handleUpdatePracticeConfig}
          onStartSession={handleStartPracticeSession}
          onUpdateSession={handleUpdatePracticeSession}
          onEndSession={() =>
            updateCurrentWorkspace((prev) => ({
              ...prev,
              activePracticeSession: null,
            }))
          }
        />
      )}
    </div>
  );
}

export default App;
