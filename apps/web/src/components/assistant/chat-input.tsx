'use client';

import { useRef, type KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const MAX_CHARS = 500;

export function ChatInput({ value, onChange, onSubmit, isLoading }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit();
      }
    }
  }

  function handleChange(val: string) {
    if (val.length <= MAX_CHARS) {
      onChange(val);
    }
  }

  const charsLeft = MAX_CHARS - value.length;

  return (
    <div className="flex items-end gap-2 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-2">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Digite sua mensagem..."
        rows={1}
        className="flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white placeholder-gray-500 outline-none"
        style={{ maxHeight: 120 }}
        onInput={(e) => {
          const target = e.target as HTMLTextAreaElement;
          target.style.height = 'auto';
          target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
        }}
      />
      <div className="flex items-center gap-2 pb-1">
        {charsLeft < 50 && (
          <span
            className={cn(
              'text-[10px]',
              charsLeft < 10 ? 'text-red-400' : 'text-gray-600',
            )}
          >
            {charsLeft}
          </span>
        )}
        <button
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
