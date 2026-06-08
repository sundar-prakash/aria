import 'server-only'

import { NextResponse } from 'next/server'

// Generate 250KB of dummy data once at startup
const DUMMY_DATA = 'x'.repeat(250 * 1024)

/**
 * GET /api/network-check
 * Used to measure network latency and download speed.
 * Query parameter ?ping=true returns a minimal response for latency.
 * Otherwise returns 250KB of dummy data to measure download speed.
 */
export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const isPing = searchParams.get('ping') === 'true'

  const headers = new Headers({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
  })

  if (isPing) {
    return NextResponse.json({ ping: 'pong' }, { headers, status: 200 })
  }

  return new Response(DUMMY_DATA, {
    status: 200,
    headers: {
      ...Object.fromEntries(headers.entries()),
      'Content-Type': 'application/octet-stream',
    },
  })
}
