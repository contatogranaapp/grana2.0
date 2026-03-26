import Anthropic from '@anthropic-ai/sdk';

export function createAIClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

export { Anthropic };
export { generateInsightText } from './llm-client';
export {
  detectSpendingTrend,
  detectGoalProgress,
  detectSpendingPattern,
  generateProjection,
  runAll,
} from './insights-engine';
