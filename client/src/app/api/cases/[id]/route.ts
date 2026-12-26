import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000';

async function handler(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const fullUrl = `${BACKEND}/api/v1/cases/${id}${url.search}`;
  const auth = req.headers.get('authorization') || '';
  const isGet = req.method === 'GET';
  const body = isGet ? undefined : await req.text();
  const res = await fetch(fullUrl, {
    method: req.method,
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body,
  });
  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}

export const GET   = handler;
export const PATCH = handler;
export const DELETE = handler;
