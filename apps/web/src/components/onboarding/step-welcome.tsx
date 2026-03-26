'use client';

import { motion } from 'framer-motion';

export function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="mb-8"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[rgba(0,232,122,0.12)]">
          <span className="text-5xl">💰</span>
        </div>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="font-syne text-3xl font-bold text-white mb-3"
      >
        Bem-vindo ao <span className="text-emerald-400">Grana.AI</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-gray-400 max-w-md mb-8 leading-relaxed"
      >
        Vamos configurar seu controle financeiro inteligente em poucos passos.
        Conecte seu WhatsApp, ajuste suas categorias e defina sua primeira meta.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onNext}
        className="rounded-lg bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-500"
      >
        Começar
      </motion.button>
    </div>
  );
}
