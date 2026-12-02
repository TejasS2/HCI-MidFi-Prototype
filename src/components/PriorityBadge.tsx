import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';
import { Conversation, StudyPriority } from '../types/chat';
import {
  getConversationPriorityExplanation,
  PRIORITY_META,
} from '../utils/priorityHelpers';

interface PriorityBadgeProps {
  priority: StudyPriority;
  variant?: 'compact' | 'full';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  variant = 'compact',
}) => {
  const meta = PRIORITY_META[priority];
  return (
    <span
      aria-label={meta.fullLabel}
      className={`inline-flex items-center gap-1 rounded-md border font-medium leading-none whitespace-nowrap shrink-0 ${
        variant === 'compact' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-xs'
      } ${meta.badgeClasses}`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClasses}`}
      />
      <span>{variant === 'compact' ? meta.shortLabel : meta.fullLabel}</span>
    </span>
  );
};

interface PriorityInfoButtonProps {
  conversation: Conversation;
  align?: 'right' | 'below';
}

export const PriorityInfoButton: React.FC<PriorityInfoButtonProps> = ({
  conversation,
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const popoverWidth = 288;
    const estimatedHeight = 136;
    const margin = 12;

    let left =
      align === 'right'
        ? rect.right + 10
        : rect.left + rect.width / 2 - popoverWidth / 2;
    let top = align === 'right' ? rect.top - 10 : rect.bottom + 8;

    // Clamp horizontally within viewport
    if (left + popoverWidth > window.innerWidth - margin) {
      left = Math.max(margin, rect.left - popoverWidth - 10);
    }
    if (left < margin) {
      left = margin;
    }

    // Clamp vertically within viewport
    if (top + estimatedHeight > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - estimatedHeight - margin);
    }
    if (top < margin) {
      top = margin;
    }

    setCoords({ top, left });
  }, [align]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  const meta = PRIORITY_META[conversation.priority];
  const explanation = getConversationPriorityExplanation(conversation);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`Why "${conversation.title}" is ${meta.fullLabel}`}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        title={`Priority details: ${meta.fullLabel}`}
        className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
          open
            ? 'bg-neutral-200 text-neutral-900'
            : 'text-neutral-400 hover:text-neutral-800 hover:bg-neutral-200/70'
        }`}
      >
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label={`Priority details for ${conversation.title}`}
          onClick={(event) => event.stopPropagation()}
          style={{ top: coords.top, left: coords.left }}
          className="fixed z-50 w-72 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-lg text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <PriorityBadge priority={conversation.priority} variant="full" />
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
              }}
              aria-label="Close priority explanation"
              className="p-0.5 rounded text-neutral-400 hover:text-neutral-800 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs text-neutral-700 leading-relaxed">
            {explanation}
          </p>
        </div>
      )}
    </>
  );
};
