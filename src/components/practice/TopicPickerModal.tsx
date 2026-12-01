import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Conversation } from '../../types/chat';

interface TopicPickerModalProps {
  isOpen: boolean;
  conversations: Conversation[];
  selectedIds: string[];
  onCancel: () => void;
  onAdd: (nextSelectedIds: string[]) => void;
}

export const TopicPickerModal: React.FC<TopicPickerModalProps> = ({
  isOpen,
  conversations,
  selectedIds,
  onCancel,
  onAdd,
}) => {
  const [query, setQuery] = useState('');
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);

  useEffect(() => {
    if (isOpen) {
      setDraftIds(selectedIds);
      setQuery('');
    }
  }, [isOpen, selectedIds]);

  if (!isOpen) return null;

  const filtered = conversations.filter((conv) =>
    conv.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggleId = (id: string) => {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-additional-chats-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950/25 backdrop-blur-[1px] p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white shadow-lg flex flex-col max-h-[80vh]">
        <div className="px-6 pt-6 pb-4 border-b border-neutral-200 space-y-4">
          <h2
            id="select-additional-chats-title"
            className="text-xl font-semibold text-neutral-950 tracking-tight"
          >
            Select Additional Chats
          </h2>

          <div className="flex items-center gap-2.5 rounded-full border border-neutral-300 bg-neutral-50 px-3.5 py-2 focus-within:border-neutral-500 focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-neutral-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search chats"
              className="w-full bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-3 divide-y divide-neutral-100">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              No chats match “{query}”.
            </p>
          ) : (
            filtered.map((conv) => {
              const checked = draftIds.includes(conv.id);
              return (
                <label
                  key={conv.id}
                  className="flex items-center gap-3 py-3 cursor-pointer hover:bg-neutral-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(conv.id)}
                    className="w-4 h-4 rounded border-neutral-300 text-neutral-900 accent-neutral-900 cursor-pointer shrink-0"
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

        <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onAdd(draftIds)}
            className="px-6 py-2 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
