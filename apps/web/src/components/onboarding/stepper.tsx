'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const STEPS = ['Início', 'WhatsApp', 'Categorias', 'Meta', 'Pronto'];

export function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((label, i) => {
        const isCompleted = i < currentStep;
        const isCurrent = i === currentStep;

        return (
          <div key={label} className="flex items-center gap-2">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all',
                  isCompleted && 'bg-emerald-500 text-white',
                  isCurrent && 'bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/50',
                  !isCompleted && !isCurrent && 'bg-white/5 text-gray-600',
                )}
              >
                {isCompleted ? <Check size={14} /> : i + 1}
              </div>
              <span
                className={cn(
                  'mt-1 text-[10px]',
                  isCurrent ? 'text-emerald-400' : 'text-gray-600',
                )}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'h-px w-8 mb-4',
                  isCompleted ? 'bg-emerald-500' : 'bg-white/10',
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
