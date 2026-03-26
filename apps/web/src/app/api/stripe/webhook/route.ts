import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', { apiVersion: '2026-03-25.dahlia' });
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? '';

const PRICE_TO_PLAN: Record<string, string> = {
  price_essencial: 'ESSENCIAL',
  price_completo: 'COMPLETO',
  price_team: 'TEAM',
};

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId ?? session.client_reference_id;

    if (userId && session.subscription) {
      const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
      const priceId = subscription.items.data[0]?.price.id ?? '';
      const plan = PRICE_TO_PLAN[priceId] ?? 'ESSENCIAL';
      const periodEnd = (subscription as any).current_period_end as number;
      const expiresAt = new Date(periodEnd * 1000).toISOString();

      const supabase = createAdminClient();
      await (supabase as any)
        .from('profiles')
        .update({ plan, plan_expires_at: expiresAt, updated_at: new Date().toISOString() })
        .eq('id', userId);
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = subscription.metadata?.userId;

    if (userId) {
      const supabase = createAdminClient();
      await (supabase as any)
        .from('profiles')
        .update({ plan: 'FREE', plan_expires_at: null, updated_at: new Date().toISOString() })
        .eq('id', userId);
    }
  }

  return NextResponse.json({ received: true });
}
