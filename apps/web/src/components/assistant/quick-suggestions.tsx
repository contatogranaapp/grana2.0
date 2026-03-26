'use client';

import { motion } from 'framer-motion';

const SUGGESTIONS = [
  'Qual meu saldo?',
  'Resumo do mês',
  'Meus gastos hoje',
  'Como estão minhas metas?',
  'Registra 50 no mercado',
];

interface QuickSuggestionsProps {
  onSelect: (text: string) => void;
  visible: boolean;
}

export function QuickSuggestions({ onSelect, visible }: QuickSuggestionsProps) {
  if (!visible) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTIONS.map((text, i) => (
        <motion.button
          key={text}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: i * 0.05 }}
          onClick={() => onSelect(text)}
          className="rounded-full border border-[rgba(0,232,122,0.12)] px-3 py-1.5 text-xs text-gray-400 transition hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-400"
        >
          {text}
        </motion.button>
      ))}
    </div>
  );
}
