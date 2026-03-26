'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { sendWelcomeWhatsApp } from '@/actions/onboarding';

export function StepComplete() {
  // Send welcome message on mount
  useEffect(() => {
    sendWelcomeWhatsApp();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center py-12">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
        className="mb-6"
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/20">
          <Sparkles size={40} className="text-emerald-400" />
        </div>
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="font-syne text-3xl font-bold text-white mb-3"
      >
        Tudo pronto!
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-gray-400 max-w-md mb-4 leading-relaxed"
      >
        Sua conta está configurada. Agora você pode controlar suas finanças
        pelo painel ou diretamente pelo WhatsApp.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4 max-w-sm w-full mb-8"
      >
        <p className="text-sm text-gray-400">Resumo</p>
        <div className="mt-2 space-y-1.5 text-sm">
          <div className="flex items-center gap-2 text-gray-300">
            <span className="text-emerald-400">✓</span> Conta criada
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <span className="text-emerald-400">✓</span> Categorias configuradas
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <span className="text-emerald-400">✓</span> Pronto para usar
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-500"
        >
          Ir para o painel
        </Link>
      </motion.div>
    </div>
  );
}
