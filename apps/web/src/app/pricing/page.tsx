import { Check } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Preços | Grana.AI',
  description: 'Planos e preços do Grana.AI — controle financeiro inteligente via WhatsApp.',
};

const PLANS = [
  {
    name: 'Essencial',
    price: 19,
    priceId: 'price_essencial',
    features: [
      'Transações ilimitadas',
      'Categorias customizadas',
      '5 metas simultâneas',
      'Bot WhatsApp',
      'Insights semanais',
    ],
    missing: ['Assistente IA', 'Google Calendar', 'Exportação PDF', 'Suporte prioritário'],
    popular: false,
  },
  {
    name: 'Completo',
    price: 29,
    priceId: 'price_completo',
    features: [
      'Tudo do Essencial',
      'Assistente IA ilimitado',
      'Metas ilimitadas',
      'Google Calendar sync',
      'Insights diários com IA',
      'Exportação CSV e PDF',
      'Projeções financeiras',
    ],
    missing: ['Multi-usuários', 'Suporte dedicado'],
    popular: true,
  },
  {
    name: 'Team',
    price: 99,
    priceId: 'price_team',
    features: [
      'Tudo do Completo',
      'Até 5 membros',
      'Dashboard compartilhado',
      'Relatórios consolidados',
      'Suporte prioritário',
      'API access',
    ],
    missing: [],
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen py-20 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h1 className="font-syne text-4xl font-bold text-white mb-4">
            Planos <span className="text-emerald-400">Grana.AI</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Escolha o plano ideal para controlar suas finanças com inteligência.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-6 ${
                plan.popular
                  ? 'border-emerald-500/50 bg-[#111810] ring-1 ring-emerald-500/20'
                  : 'border-[rgba(0,232,122,0.12)] bg-[#111810]'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                  MAIS POPULAR
                </span>
              )}

              <h3 className="font-syne text-xl font-bold text-white mb-1">{plan.name}</h3>

              <div className="flex items-baseline gap-1 mb-6">
                <span className="font-syne text-4xl font-bold text-white">R${plan.price}</span>
                <span className="text-gray-500 text-sm">/mês</span>
              </div>

              <form action="/api/stripe/checkout" method="POST">
                <input type="hidden" name="priceId" value={plan.priceId} />
                <button
                  type="submit"
                  className={`w-full rounded-lg py-3 font-semibold text-white transition mb-6 ${
                    plan.popular
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-white/10 hover:bg-white/15'
                  }`}
                >
                  Começar agora
                </button>
              </form>

              <ul className="space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                    <Check size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
                {plan.missing.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-600 line-through">
                    <Check size={16} className="text-gray-700 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/login" className="text-sm text-gray-500 hover:text-white transition">
            Já tem conta? Entrar
          </Link>
        </div>
      </div>
    </main>
  );
}
