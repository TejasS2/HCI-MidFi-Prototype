import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, UserCircle2 } from 'lucide-react';
import { PERSONA_PROFILES } from '../data/personaData';
import { NavigationTab, PersonaId } from '../types/chat';

interface TopNavBarProps {
  activeTab: NavigationTab;
  activePersona: PersonaId;
  onSelectTab: (tab: NavigationTab) => void;
  onSwitchPersona: (personaId: PersonaId) => void;
  onResetAll: () => void;
}

const NAV_TABS: { id: NavigationTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'study', label: 'Study' },
  { id: 'practice', label: 'Practice' },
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

  return (
    <header className="h-16 px-6 border-b border-neutral-200 bg-white flex items-center justify-between gap-8 shrink-0 z-20">
      <nav aria-label="Primary navigation" className="flex items-center gap-10">
        {NAV_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isSelected ? 'page' : undefined}
              className={`relative py-2 text-base font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-4 rounded-xs ${
                isSelected
                  ? 'text-neutral-950 font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {tab.label}
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-neutral-900 rounded-full"
                />
              )}
            </button>
          );
        })}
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
