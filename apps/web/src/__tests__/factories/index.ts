import { faker } from '@faker-js/faker/locale/pt_BR';

export function userFactory(overrides?: Partial<ReturnType<typeof userFactory>>) {
  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    phone: faker.phone.number({ style: 'international' }),
    whatsapp_verified: false,
    plan: 'FREE' as const,
    plan_expires_at: null,
    notification_preferences: {},
    created_at: faker.date.past().toISOString(),
    updated_at: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function transactionFactory(
  overrides?: Partial<ReturnType<typeof transactionFactory>>,
) {
  const type = overrides?.type ?? faker.helpers.arrayElement(['INCOME', 'EXPENSE'] as const);
  return {
    id: faker.string.uuid(),
    user_id: 'user-1',
    type,
    amount: parseFloat(faker.finance.amount({ min: 10, max: 5000 })),
    description: faker.commerce.productName(),
    category_id: faker.string.uuid(),
    date: faker.date.recent({ days: 30 }).toISOString().split('T')[0],
    source: 'WEB' as const,
    raw_message: null,
    deleted_at: null,
    created_at: faker.date.recent().toISOString(),
    updated_at: faker.date.recent().toISOString(),
    categories: {
      id: overrides?.category_id ?? faker.string.uuid(),
      name: faker.helpers.arrayElement(['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Lazer']),
      icon: faker.helpers.arrayElement(['🛒', '🚗', '🏠', '💊', '🎭']),
      color: faker.color.rgb(),
    },
    ...overrides,
  };
}

export function goalFactory(
  overrides?: Partial<ReturnType<typeof goalFactory>>,
) {
  const targetAmount = overrides?.target_amount ?? parseFloat(faker.finance.amount({ min: 1000, max: 50000 }));
  const currentAmount = overrides?.current_amount ?? parseFloat(faker.finance.amount({ min: 0, max: targetAmount }));
  return {
    id: faker.string.uuid(),
    user_id: 'user-1',
    name: faker.helpers.arrayElement(['Viagem', 'Reserva de emergência', 'Carro novo', 'Faculdade']),
    icon: faker.helpers.arrayElement(['✈️', '🏦', '🚗', '🎓']),
    type: overrides?.type ?? faker.helpers.arrayElement(['SAVINGS', 'SPENDING_LIMIT'] as const),
    target_amount: targetAmount,
    current_amount: currentAmount,
    deadline: faker.date.future().toISOString().split('T')[0],
    status: 'ACTIVE' as const,
    created_at: faker.date.past().toISOString(),
    updated_at: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function appointmentFactory(
  overrides?: Partial<ReturnType<typeof appointmentFactory>>,
) {
  const startAt = faker.date.future();
  const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);
  return {
    id: faker.string.uuid(),
    user_id: 'user-1',
    title: faker.helpers.arrayElement(['Reunião', 'Dentista', 'Academia', 'Contador']),
    description: faker.lorem.sentence(),
    start_at: startAt.toISOString(),
    end_at: endAt.toISOString(),
    all_day: false,
    google_event_id: null,
    reminder_minutes: 30,
    source: 'WEB' as const,
    created_at: faker.date.recent().toISOString(),
    updated_at: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function snapshotFactory(
  overrides?: Partial<ReturnType<typeof snapshotFactory>>,
) {
  const income = parseFloat(faker.finance.amount({ min: 3000, max: 10000 }));
  const expense = parseFloat(faker.finance.amount({ min: 1000, max: 8000 }));
  return {
    id: faker.string.uuid(),
    user_id: 'user-1',
    year: overrides?.year ?? new Date().getFullYear(),
    month: overrides?.month ?? new Date().getMonth() + 1,
    total_income: income,
    total_expense: expense,
    balance: income - expense,
    category_breakdown: { Alimentação: 800, Transporte: 400 },
    created_at: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function insightFactory(
  overrides?: Partial<ReturnType<typeof insightFactory>>,
) {
  return {
    id: faker.string.uuid(),
    user_id: 'user-1',
    type: faker.helpers.arrayElement(['TREND_ALERT', 'GOAL_PROGRESS', 'SPENDING_PATTERN', 'PROJECTION']),
    title: faker.lorem.sentence({ min: 3, max: 8 }),
    body: faker.lorem.sentence(),
    severity: faker.helpers.arrayElement(['INFO', 'WARNING', 'DANGER']),
    read_at: null,
    data: null,
    created_at: faker.date.recent().toISOString(),
    ...overrides,
  };
}
