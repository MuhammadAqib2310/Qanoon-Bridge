import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000';

/**
 * Generic proxy helper — forwards Next.js API requests to Express backend.
 * Usage: export const GET = proxy('/api/v1/cases');
 *        export const POST = proxy('/api/v1/cases');
 */
export function proxyRequest(backendPath: string) {
  return async (req: NextRequest, ctx?: { params?: Record<string, string> }) => {
    try {
      let path = backendPath;

      // Replace [param] placeholders with actual values
      if (ctx?.params) {
        for (const [key, val] of Object.entries(ctx.params)) {
          path = path.replace(`[${key}]`, val);
        }
      }

      const url = new URL(req.url);
      const fullUrl = `${BACKEND}${path}${url.search}`;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const auth = req.headers.get('authorization');
      if (auth) headers['Authorization'] = auth;

      const isGet = req.method === 'GET' || req.method === 'HEAD';
      const body = isGet ? undefined : await req.text();

      const res = await fetch(fullUrl, {
        method: req.method,
        headers,
        body,
      });

      const data = await res.json().catch(() => ({}));
      return NextResponse.json(data, { status: res.status });
    } catch (err: any) {
      console.error('Proxy error:', err.message);
      return NextResponse.json({ error: 'Backend unavailable' }, { status: 503 });
    }
  };
}
