import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Download,
  MessageSquare,
  RotateCcw,
  UserCircle2,
} from 'lucide-react';
import { PERSONA_PROFILES } from '../data/personaData';
import { NavigationTab, PersonaId } from '../types/chat';

interface TopNavBarProps {
  activeTab: NavigationTab;
  activePersona: PersonaId;
  onSelectTab: (tab: NavigationTab) => void;
  onSwitchPersona: (personaId: PersonaId) => void;
  onResetAll: () => void;
}

const FEATURE_TABS: {
  id: Exclude<NavigationTab, 'chat'>;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'study', label: 'Study', Icon: BookOpen },
  { id: 'practice', label: 'Practice', Icon: ClipboardCheck },
];

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeTab,
  activePersona,
  onSelectTab,
  onSwitchPersona,
  onResetAll,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) {
      setConfirmReset(false);
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  const currentProfile = PERSONA_PROFILES[activePersona];
  const isChatSelected = activeTab === 'chat';

  return (
    <header className="h-16 px-6 border-b border-neutral-200 bg-white flex items-center justify-between gap-8 shrink-0 z-20">
      <nav aria-label="Primary navigation" className="h-full flex items-center gap-3">
        {/* Conventional Chat tab */}
        <div className="relative h-full flex items-center">
          <button
            type="button"
            onClick={() => onSelectTab('chat')}
            aria-current={isChatSelected ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 ${
              isChatSelected
                ? 'bg-neutral-100 border-neutral-300 text-neutral-950 font-semibold'
                : 'bg-transparent border-transparent text-neutral-600 font-medium hover:bg-neutral-100/80 hover:text-neutral-950'
            }`}
          >
            <MessageSquare
              className={`w-4 h-4 shrink-0 ${
                isChatSelected ? 'text-neutral-900 stroke-[2.2]' : 'text-neutral-500 stroke-[1.75]'
              }`}
              aria-hidden="true"
            />
            <span>Chat</span>
          </button>
          {isChatSelected && (
            <span
              aria-hidden="true"
              className="absolute left-2 right-2 bottom-0 h-[3px] bg-neutral-900 rounded-t-full"
            />
          )}
        </div>

        <span aria-hidden="true" className="h-6 w-px bg-neutral-200 mx-1 shrink-0" />

        {/* Distinct Study & Practice learning tabs */}
        <div className="h-full flex items-center gap-2.5">
          {FEATURE_TABS.map(({ id, label, Icon }) => {
            const isSelected = activeTab === id;
            return (
              <div key={id} className="relative h-full flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectTab(id)}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'bg-indigo-700 border-indigo-700 text-white font-semibold shadow-xs'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-800 font-medium hover:bg-indigo-100 hover:border-indigo-300 hover:text-indigo-950'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-white stroke-[2.2]' : 'text-indigo-700 stroke-[1.85]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute left-2 right-2 bottom-0 h-[3px] bg-indigo-700 rounded-t-full"
                  />
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div className="relative shrink-0" ref={popoverRef}>
        <button
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-label="Profile and account menu"
          aria-expanded={profileOpen}
          className="w-10 h-10 rounded-full flex items-center justify-center text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <UserCircle2 className="w-7 h-7 stroke-[1.6]" />
        </button>

        {profileOpen && (
          <div className="absolute right-0 mt-2 w-72 bg-white border border-neutral-200 rounded-xl shadow-lg p-4 z-30 space-y-4">
            {/* Active Account Info */}
            <div>
              <div className="text-sm font-semibold text-neutral-900">
                {currentProfile.name}
              </div>
              <div className="text-xs text-neutral-500 mt-0.5">{currentProfile.role}</div>
            </div>

            {/* Discreet Moderator Controls (Persona Switch, Sample JSON, Reset) */}
            <div className="pt-3 border-t border-neutral-200 space-y-3">
              <div className="text-[11px] font-medium text-neutral-400">
                Moderator Controls
              </div>

              <div className="space-y-1.5">
                <div className="text-xs text-neutral-600">Switch Testing Persona</div>
                <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg">
                  {(['tony', 'darsh'] as PersonaId[]).map((personaId) => {
                    const isCurrent = activePersona === personaId;
                    return (
                      <button
                        key={personaId}
                        type="button"
                        onClick={() => {
                          onSwitchPersona(personaId);
                          setProfileOpen(false);
                        }}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          isCurrent
                            ? 'bg-white text-neutral-950 shadow-xs'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {PERSONA_PROFILES[personaId].name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <a
                  href="/Stripe_Webhook.json"
                  download="Stripe_Webhook.json"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Stripe_Webhook.json</span>
                </a>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All Sessions</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        setProfileOpen(false);
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 text-xs font-medium text-white hover:bg-neutral-800 cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
