import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mic, Paperclip, Plus, X } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (content: string, attachmentName?: string) => void;
  disabled?: boolean;
}

const SAMPLE_VOICE_PROMPTS = [
  'Can you explain the intuition behind this with a quick example?',
  'What are the most common mistakes people make on this topic?',
  'Summarize the key steps I should remember for an exam.',
];

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled = false }) => {
  const [value, setValue] = useState('');
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const voiceIndexRef = useRef(0);

  useEffect(() => {
    return () => {
      if (voiceTimerRef.current !== null) {
        window.clearTimeout(voiceTimerRef.current);
      }
    };
  }, []);

  const canSend = !disabled && (value.trim().length > 0 || attachedFileName !== null);

  const handleSubmit = (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!canSend) return;
    const messageText =
      value.trim() || `Please review the attached file: ${attachedFileName}`;
    onSendMessage(messageText, attachedFileName ?? undefined);
    setValue('');
    setAttachedFileName(null);
    setIsListening(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const handleAttachmentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAttachedFileName(file.name);
    }
    event.target.value = '';
  };

  const handleMicrophoneClick = () => {
    if (isListening) {
      if (voiceTimerRef.current !== null) {
        window.clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
      setIsListening(false);
      return;
    }
    setIsListening(true);
    const nextPrompt =
      SAMPLE_VOICE_PROMPTS[voiceIndexRef.current % SAMPLE_VOICE_PROMPTS.length];
    voiceIndexRef.current += 1;
    voiceTimerRef.current = window.setTimeout(() => {
      setValue((prev) => (prev.trim() ? `${prev.trim()} ${nextPrompt}` : nextPrompt));
      setIsListening(false);
      voiceTimerRef.current = null;
    }, 600);
  };

  return (
    <div className="px-6 pb-6 pt-3 bg-white shrink-0">
      <div className="max-w-3xl mx-auto">
        {attachedFileName && (
          <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-xs text-neutral-700">
            <Paperclip className="w-3.5 h-3.5 text-neutral-500" />
            <span className="max-w-xs truncate">{attachedFileName}</span>
            <button
              type="button"
              onClick={() => setAttachedFileName(null)}
              aria-label="Remove attachment"
              className="text-neutral-400 hover:text-neutral-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-2 shadow-xs focus-within:border-neutral-500 transition-colors"
        >
          {/* Left: Plus icon for attachments */}
          <input
            ref={attachmentInputRef}
            type="file"
            onChange={handleAttachmentChange}
            className="hidden"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => attachmentInputRef.current?.click()}
            title="Attach a file"
            aria-label="Attach a file"
            className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            <Plus className="w-5 h-5" />
          </button>

          {/* Center: Text input */}
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? 'Listening…' : 'Ask a question'}
            disabled={disabled}
            aria-label="Ask a question"
            className="flex-1 min-w-0 bg-transparent text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none py-1.5"
          />

          {/* Right: Microphone icon */}
          <button
            type="button"
            onClick={handleMicrophoneClick}
            title={isListening ? 'Listening…' : 'Voice input'}
            aria-label="Voice input"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
              isListening
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100'
            }`}
          >
            <Mic className="w-4.5 h-4.5" />
          </button>

          {/* Far right: Circular Send button with upward arrow */}
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            <ArrowUp className="w-4.5 h-4.5 stroke-[2.25]" />
          </button>
        </form>
      </div>
    </div>
  );
};
