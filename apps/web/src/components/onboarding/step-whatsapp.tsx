'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Loader2, Smartphone, RefreshCw } from 'lucide-react';
import { generateWhatsAppCode } from '@/actions/onboarding';

interface StepWhatsAppProps {
  onNext: () => void;
  onSkip: () => void;
}

export function StepWhatsApp({ onNext, onSkip }: StepWhatsAppProps) {
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await generateWhatsAppCode();
    if (result.error) {
      setError(result.error);
    } else if (result.code) {
      setCode(result.code);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    generate();
  }, [generate]);

  // Poll for verification
  useEffect(() => {
    if (verified || !code) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/onboarding/whatsapp-status');
        const data = await res.json();
        if (data.verified) {
          setVerified(true);
          clearInterval(interval);
          // Auto-advance after animation
          setTimeout(() => onNext(), 1500);
        }
      } catch {
        // Retry
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [code, verified, onNext]);

  async function handleCopy() {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col items-center text-center py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/15 mb-4 mx-auto">
          <Smartphone size={32} className="text-green-400" />
        </div>
        <h2 className="font-syne text-2xl font-bold text-white mb-2">
          Conectar WhatsApp
        </h2>
        <p className="text-gray-400 max-w-md">
          Envie o código abaixo para o nosso número no WhatsApp para vincular sua conta.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {verified ? (
          <motion.div
            key="verified"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 mx-auto mb-4">
              <Check size={32} className="text-white" />
            </div>
            <p className="font-syne text-xl font-bold text-emerald-400">
              WhatsApp conectado!
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-sm space-y-4"
          >
            {/* Bot number */}
            <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4">
              <p className="text-xs text-gray-500 mb-1">Número do bot</p>
              <p className="font-syne text-lg font-bold text-white">
                +55 (11) 99999-0000
              </p>
            </div>

            {/* Code display */}
            <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4">
              <p className="text-xs text-gray-500 mb-2">Seu código de verificação</p>
              {loading ? (
                <div className="flex items-center justify-center py-3">
                  <Loader2 size={20} className="animate-spin text-emerald-400" />
                </div>
              ) : error ? (
                <div className="text-sm text-red-400">{error}</div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <span className="font-mono text-3xl font-bold tracking-[0.3em] text-emerald-400">
                    {code}
                  </span>
                  <button
                    onClick={handleCopy}
                    className="rounded-lg border border-[rgba(0,232,122,0.12)] p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                    title="Copiar código"
                  >
                    {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                  </button>
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4 text-left">
              <p className="text-xs text-gray-500 mb-2">Como conectar</p>
              <ol className="space-y-2 text-sm text-gray-400">
                <li className="flex gap-2">
                  <span className="text-emerald-400 font-bold">1.</span>
                  Abra o WhatsApp e envie uma mensagem para o número acima
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400 font-bold">2.</span>
                  Envie o código <span className="text-white font-mono">{code}</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400 font-bold">3.</span>
                  Aguarde a confirmação automática aqui
                </li>
              </ol>
            </div>

            {/* Polling indicator */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
              <Loader2 size={12} className="animate-spin" />
              Aguardando verificação...
            </div>

            {/* Regenerate */}
            <button
              onClick={generate}
              className="flex items-center justify-center gap-1.5 text-xs text-gray-500 hover:text-white transition mx-auto"
            >
              <RefreshCw size={12} />
              Gerar novo código
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {!verified && (
        <button
          onClick={onSkip}
          className="mt-6 text-sm text-gray-500 hover:text-white transition"
        >
          Pular por agora
        </button>
      )}
    </div>
  );
}
