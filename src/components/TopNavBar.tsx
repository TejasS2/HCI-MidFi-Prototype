import React, { useEffect, useRef, useState } from 'react';
import { UserCircle2 } from 'lucide-react';
import { NavigationTab } from '../types/chat';

interface TopNavBarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
}

const NAV_TABS: { id: NavigationTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'study', label: 'Study' },
  { id: 'practice', label: 'Practice' },
];

export const TopNavBar: React.FC<TopNavBarProps> = ({ activeTab, onSelectTab }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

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
          aria-label="Profile"
          aria-expanded={profileOpen}
          className="w-10 h-10 rounded-full flex items-center justify-center text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <UserCircle2 className="w-7 h-7 stroke-[1.6]" />
        </button>

        {profileOpen && (
          <div className="absolute right-0 mt-2 w-60 bg-white border border-neutral-200 rounded-xl shadow-md p-4 z-30">
            <div className="text-sm font-semibold text-neutral-900">Student Profile</div>
            <div className="text-xs text-neutral-500 mt-0.5">
              CS-UY 4543 · Group 7 Prototype
            </div>
            <div className="mt-3 pt-3 border-t border-neutral-100 text-xs text-neutral-600">
              Local session active. Conversations stay saved in this browser session for testing.
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
