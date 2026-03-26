'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useChat, type UIMessage } from '@ai-sdk/react';
import { TextStreamChatTransport } from 'ai';
import { useRouter } from 'next/navigation';
import { Bot } from 'lucide-react';
import { MessageBubble } from './message-bubble';
import { TypingIndicator } from './typing-indicator';
import { QuickSuggestions } from './quick-suggestions';
import { ChatInput } from './chat-input';

function getMessageText(msg: UIMessage): string {
  return msg.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('');
}

export function ChatWindow() {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');

  const {
    messages,
    sendMessage,
    status,
    error,
  } = useChat({
    transport: new TextStreamChatTransport({ api: '/api/assistant' }),
    onFinish: ({ message }) => {
      const text = getMessageText(message);
      if (text.includes('[ACTION:TRANSACTION:') || text.includes('Registrad')) {
        router.refresh();
      }
    },
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  // Auto-scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    await sendMessage({ text });
  }, [input, isLoading, sendMessage]);

  const handleSuggestion = useCallback(
    async (text: string) => {
      setInput('');
      await sendMessage({ text });
    },
    [sendMessage],
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col lg:h-[calc(100vh-6rem)]">
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-1 pb-4 space-y-1">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(0,232,122,0.12)] mb-4">
              <Bot size={32} className="text-emerald-400" />
            </div>
            <h2 className="font-syne text-xl font-bold text-white mb-2">
              Assistente Financeiro
            </h2>
            <p className="text-sm text-gray-400 max-w-sm mb-6">
              Pergunte sobre seu saldo, registre gastos, consulte metas
              ou peça dicas financeiras.
            </p>
            <QuickSuggestions onSelect={handleSuggestion} visible />
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  role={msg.role as 'user' | 'assistant'}
                  content={getMessageText(msg)}
                />
              ))}
            </div>
            {isLoading && <TypingIndicator />}
            {messages.length > 0 && messages.length < 3 && !isLoading && (
              <div className="pt-2">
                <QuickSuggestions onSelect={handleSuggestion} visible />
              </div>
            )}
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mx-1 mb-2 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
          Erro ao enviar mensagem. Tente novamente.
        </div>
      )}

      {/* Input */}
      <div className="pt-2">
        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
