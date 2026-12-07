import { NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/env';

export function GET(request: NextRequest) {
  const destination = env.googleReviewLink() || new URL('/reviews', request.url);
  const response = NextResponse.redirect(destination, 307);
  response.headers.set('X-Robots-Tag', 'noindex');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
