'use client';

import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { TransactionCard } from './transaction-card';

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

export function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === 'user';

  // Extract transaction action if present
  const actionMatch = content.match(/\[ACTION:TRANSACTION:(.*?)\]/);
  const cleanContent = content.replace(/\[ACTION:TRANSACTION:.*?\]\s*/g, '').trim();
  let txData: { type: string; amount: number; description?: string; categoryName?: string } | null = null;

  if (actionMatch) {
    try {
      txData = JSON.parse(actionMatch[1]);
    } catch {
      // Invalid JSON, ignore
    }
  }

  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[80%] space-y-2', isUser && 'items-end')}>
        {txData && <TransactionCard data={txData} />}
        <div
          className={cn(
            'rounded-2xl px-4 py-3 text-sm leading-relaxed',
            isUser
              ? 'bg-emerald-600 text-white rounded-br-md'
              : 'bg-[#111810] border border-[rgba(0,232,122,0.12)] text-gray-200 rounded-bl-md',
          )}
        >
          {isUser ? (
            <p>{cleanContent}</p>
          ) : (
            <div className="prose prose-sm prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5">
              <ReactMarkdown>{cleanContent}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
