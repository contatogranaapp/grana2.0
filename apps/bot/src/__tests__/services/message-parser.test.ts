import { describe, it, expect, vi, beforeEach } from 'vitest';
import { parseMessage } from '../../services/message-parser';

// Access mocked Anthropic
const mockCreate = vi.fn();

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { create: mockCreate };
  },
}));

vi.mock('../../lib/redis', () => ({
  redis: {
    get: vi.fn().mockResolvedValue(null),
    setex: vi.fn().mockResolvedValue('OK'),
  },
}));

describe('MessageParser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ANTHROPIC_API_KEY = 'test-key';
  });

  it('classifies "gastei 50 no mercado" as REGISTER_EXPENSE', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            intent: 'REGISTER_EXPENSE',
            data: { amount: 50, description: 'mercado', category: 'Alimentação', date: null, title: null, time: null },
            confidence: 0.95,
          }),
        },
      ],
    });

    const result = await parseMessage('gastei 50 no mercado');

    expect(result.intent).toBe('REGISTER_EXPENSE');
    expect(result.data.amount).toBe(50);
    expect(result.data.description).toBe('mercado');
    expect(result.confidence).toBeGreaterThan(0.9);
  });

  it('classifies "recebi 3000 de salário" as REGISTER_INCOME', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            intent: 'REGISTER_INCOME',
            data: { amount: 3000, description: 'salário', category: 'Salário', date: null, title: null, time: null },
            confidence: 0.97,
          }),
        },
      ],
    });

    const result = await parseMessage('recebi 3000 de salário');

    expect(result.intent).toBe('REGISTER_INCOME');
    expect(result.data.amount).toBe(3000);
  });

  it('classifies "reunião amanhã às 14h" as ADD_APPOINTMENT', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            intent: 'ADD_APPOINTMENT',
            data: { amount: null, description: null, category: null, date: '2026-03-27', title: 'reunião', time: '14h' },
            confidence: 0.92,
          }),
        },
      ],
    });

    const result = await parseMessage('reunião amanhã às 14h');

    expect(result.intent).toBe('ADD_APPOINTMENT');
    expect(result.data.title).toBe('reunião');
    expect(result.data.time).toBe('14h');
  });

  it('classifies "qual meu saldo?" as QUERY_BALANCE', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            intent: 'QUERY_BALANCE',
            data: { amount: null, description: null, category: null, date: null, title: null, time: null },
            confidence: 0.98,
          }),
        },
      ],
    });

    const result = await parseMessage('qual meu saldo?');
    expect(result.intent).toBe('QUERY_BALANCE');
  });

  it('classifies greetings as HELP', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            intent: 'HELP',
            data: {},
            confidence: 0.85,
          }),
        },
      ],
    });

    const result = await parseMessage('oi');
    expect(result.intent).toBe('HELP');
  });

  it('calls Claude with correct system prompt', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [{ type: 'text', text: '{"intent":"UNKNOWN","data":{},"confidence":0.5}' }],
    });

    await parseMessage('teste');

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'claude-haiku-4-5-20251001',
        system: expect.stringContaining('parser de mensagens financeiras'),
        messages: expect.arrayContaining([
          expect.objectContaining({ role: 'user' }),
        ]),
      }),
    );
  });

  it('returns UNKNOWN when API key is missing', async () => {
    delete process.env.ANTHROPIC_API_KEY;

    const result = await parseMessage('qualquer coisa');
    expect(result.intent).toBe('UNKNOWN');
    expect(result.confidence).toBe(0);
  });
});
