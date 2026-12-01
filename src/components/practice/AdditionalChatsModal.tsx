import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Conversation } from '../../types/chat';

interface AdditionalChatsModalProps {
  isOpen: boolean;
  conversations: Conversation[];
  initialSelectedIds: string[];
  onCancel: () => void;
  onAdd: (selectedIds: string[]) => void;
}

export const AdditionalChatsModal: React.FC<AdditionalChatsModalProps> = ({
  isOpen,
  conversations,
  initialSelectedIds,
  onCancel,
  onAdd,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [draftIds, setDraftIds] = useState<string[]>(initialSelectedIds);

  useEffect(() => {
    if (isOpen) {
      setDraftIds(initialSelectedIds);
      setSearchQuery('');
    }
  }, [isOpen, initialSelectedIds]);

  if (!isOpen) return null;

  const filtered = conversations.filter((conv) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.topic.toLowerCase().includes(q) ||
      conv.priority.toLowerCase().includes(q)
    );
  });

  const toggleId = (id: string) => {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="additional-chats-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950/25 backdrop-blur-[1px] p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-300 bg-white p-6 shadow-lg flex flex-col max-h-[80vh]">
        <h2
          id="additional-chats-title"
          className="text-xl font-semibold text-neutral-950 tracking-tight"
        >
          Select Additional Chats
        </h2>

        {/* Rounded Search field matching Page 11 */}
        <div className="mt-4 flex items-center gap-2.5 rounded-full border border-neutral-300 bg-white px-4 py-2 focus-within:border-neutral-600 transition-colors">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search chats"
            className="w-full bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
          />
        </div>

        {/* Scrollable checkbox list */}
        <div className="mt-4 flex-1 overflow-y-auto divide-y divide-neutral-100 border-y border-neutral-200 py-1 min-h-[160px]">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-neutral-500">
              No matching conversations found.
            </p>
          ) : (
            filtered.map((conv) => {
              const checked = draftIds.includes(conv.id);
              return (
                <label
                  key={conv.id}
                  className="flex items-center gap-3 py-3 px-2 rounded-lg hover:bg-neutral-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(conv.id)}
                    className="w-4 h-4 rounded border-neutral-400 text-neutral-900 focus:ring-neutral-900 accent-neutral-900"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-neutral-900 truncate">
                      {conv.title}
                    </div>
                    <div className="text-xs text-neutral-500 capitalize">
                      {conv.priority} priority
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>

        {/* Cancel (left) and Add (right) matching Page 11 */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onAdd(draftIds)}
            className="px-6 py-2 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
