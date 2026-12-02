import React, { useEffect, useRef } from 'react';
import { Paperclip } from 'lucide-react';
import { ChatActionLink, ChatMessage } from '../../types/chat';

interface MessageListProps {
  conversationId: string;
  messages: ChatMessage[];
  isThinking: boolean;
  onTriggerAction?: (action: ChatActionLink['action']) => void;
}

export function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-neutral-950">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono text-[13px] bg-neutral-100 border border-neutral-200 rounded px-1.5 py-0.5 text-neutral-900"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function renderMessageBody(content: string) {
  const segments = content.split(/(```[\s\S]*?```)/g);
  return segments.map((segment, segIdx) => {
    if (segment.startsWith('```') && segment.endsWith('```')) {
      const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
      return (
        <pre
          key={segIdx}
          className="my-3 overflow-x-auto rounded-lg bg-neutral-900 text-neutral-100 p-3.5 text-xs font-mono leading-relaxed"
        >
          <code>{inner.trimEnd()}</code>
        </pre>
      );
    }

    const paragraphs = segment.split(/\n\n+/).filter((p) => p.trim().length > 0);
    return (
      <div key={segIdx} className="space-y-2.5">
        {paragraphs.map((paragraph, pIdx) => {
          const trimmed = paragraph.trim();
          if (trimmed.startsWith('### ')) {
            return (
              <h3 key={pIdx} className="text-sm font-semibold text-neutral-950 pt-1">
                {renderInlineFormatting(trimmed.slice(4))}
              </h3>
            );
          }

          const lines = paragraph.split('\n');
          return (
            <p key={pIdx} className="leading-relaxed">
              {lines.map((line, lIdx) => (
                <React.Fragment key={lIdx}>
                  {lIdx > 0 && <br />}
                  {renderInlineFormatting(line)}
                </React.Fragment>
              ))}
            </p>
          );
        })}
      </div>
    );
  });
}

export const MessageList: React.FC<MessageListProps> = ({
  conversationId,
  messages,
  isThinking,
  onTriggerAction,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevConversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevConversationIdRef.current !== conversationId) {
      prevConversationIdRef.current = conversationId;
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationId, messages.length, isThinking]);

  return (
    <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-6 pt-8 pb-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`text-[15px] ${
                  isUser
                    ? 'max-w-[72%] rounded-2xl bg-neutral-100 border border-neutral-200/80 px-4 py-3 text-neutral-900'
                    : 'max-w-[82%] rounded-2xl bg-white border border-neutral-200 px-5 py-4 text-neutral-800'
                }`}
              >
                {message.attachmentName && (
                  <div className="mb-2 flex items-center gap-1.5 text-xs text-neutral-500">
                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{message.attachmentName}</span>
                  </div>
                )}

                {renderMessageBody(message.content)}

                {!isUser && message.actions && message.actions.length > 0 && onTriggerAction && (
                  <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
                    {message.actions.map((item, idx) => (
                      <button
                        key={`${message.id}-act-${idx}`}
                        type="button"
                        onClick={() => onTriggerAction(item.action)}
                        className="px-3.5 py-1.5 rounded-full border border-neutral-300 bg-white text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isThinking && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-white border border-neutral-200 px-5 py-3.5 text-sm text-neutral-500">
              Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
