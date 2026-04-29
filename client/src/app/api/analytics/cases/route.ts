import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';

function getUserFromToken(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(auth.substring(7), JWT_SECRET) as {
      userId: string; tenantId: string; role: string;
    };
  } catch { return null; }
}

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tenantId = user.tenantId;

  // Get all cases for this tenant
  const { data: cases, error } = await supabase
    .from('cases')
    .select('status, category, priority, submitted_at')
    .eq('tenant_id', tenantId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const allCases = cases || [];

  // Group by status
  const byStatusMap: Record<string, number> = {};
  const byCategoryMap: Record<string, number> = {};
  const byPriorityMap: Record<string, number> = {};

  // Monthly data for last 6 months
  const monthlyMap: Record<string, { filings: number; resolved: number }> = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleString('en-US', { month: 'short' });
    monthlyMap[key] = { filings: 0, resolved: 0 };
  }

  for (const c of allCases) {
    byStatusMap[c.status] = (byStatusMap[c.status] || 0) + 1;
    if (c.category) byCategoryMap[c.category] = (byCategoryMap[c.category] || 0) + 1;
    if (c.priority) byPriorityMap[c.priority] = (byPriorityMap[c.priority] || 0) + 1;

    if (c.submitted_at) {
      const d = new Date(c.submitted_at);
      const monthKey = d.toLocaleString('en-US', { month: 'short' });
      if (monthlyMap[monthKey]) {
        monthlyMap[monthKey].filings++;
        if (c.status === 'resolved') monthlyMap[monthKey].resolved++;
      }
    }
  }

  const byStatus = Object.entries(byStatusMap).map(([status, count]) => ({ status, count }));
  const byCategory = Object.entries(byCategoryMap)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  const byPriority = Object.entries(byPriorityMap).map(([priority, count]) => ({ priority, count }));
  const monthly = Object.entries(monthlyMap).map(([month, data]) => ({ month, ...data }));

  return NextResponse.json({ by_status: byStatus, by_category: byCategory, by_priority: byPriority, monthly });
}
