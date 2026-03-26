import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware-client';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Rate limiters — lazy initialized
let apiLimiter: Ratelimit | null = null;
let authLimiter: Ratelimit | null = null;

function getApiLimiter() {
  if (!apiLimiter) {
    apiLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(100, '1 m'),
      prefix: 'rl:api',
      analytics: true,
    });
  }
  return apiLimiter;
}

function getAuthLimiter() {
  if (!authLimiter) {
    authLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(10, '1 h'),
      prefix: 'rl:auth:register',
      analytics: true,
    });
  }
  return authLimiter;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate limit: auth register
  if (pathname === '/register' && request.method === 'POST') {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
    try {
      const { success } = await getAuthLimiter().limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: 'Muitas tentativas. Tente novamente em 1 hora.' },
          { status: 429 },
        );
      }
    } catch {
      // Redis down — allow request
    }
  }

  // Rate limit: API routes
  if (pathname.startsWith('/api/')) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
    try {
      const { success } = await getApiLimiter().limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { status: 429 },
        );
      }
    } catch {
      // Redis down — allow request
    }
  }

  // Auth session update + redirects
  return await updateSession(request);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
