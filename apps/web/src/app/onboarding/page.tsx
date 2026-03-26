'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Stepper } from '@/components/onboarding/stepper';
import { StepWelcome } from '@/components/onboarding/step-welcome';
import { StepWhatsApp } from '@/components/onboarding/step-whatsapp';
import { StepCategories } from '@/components/onboarding/step-categories';
import { StepGoal } from '@/components/onboarding/step-goal';
import { StepComplete } from '@/components/onboarding/step-complete';
import { getOnboardingCategories, type CategoryBudget } from '@/actions/onboarding';

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<CategoryBudget[]>([]);

  // Preload categories for step 3
  useEffect(() => {
    getOnboardingCategories().then(setCategories);
  }, []);

  const next = useCallback(() => setStep((s) => s + 1), []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <Stepper currentStep={step} />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && <StepWelcome onNext={next} />}
            {step === 1 && <StepWhatsApp onNext={next} onSkip={next} />}
            {step === 2 && <StepCategories categories={categories} onNext={next} />}
            {step === 3 && <StepGoal onNext={next} onSkip={next} />}
            {step === 4 && <StepComplete />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
