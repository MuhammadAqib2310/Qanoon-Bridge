import PptxGenJS from 'pptxgenjs';

// Color scheme
const COLORS = {
  teal: '0F766E',
  navy: '0F172A',
  gold: 'D4AF37',
  white: 'FFFFFF',
  lightGray: 'F8FAFC',
  textGray: '64748B',
};

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';

// Helper: add teal top bar to content slides
function addTopBar(slide) {
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.08,
    fill: { color: COLORS.teal },
    line: { color: COLORS.teal },
  });
}

// Helper: add slide title
function addTitle(slide, text) {
  slide.addText(text, {
    x: 0.4, y: 0.18, w: '90%', h: 0.6,
    fontSize: 28,
    bold: true,
    color: COLORS.teal,
    fontFace: 'Calibri',
  });
}

// ─── SLIDE 1: Title Slide ────────────────────────────────────────────────────
const s1 = pptx.addSlide();
s1.background = { color: COLORS.navy };

s1.addText('QanoonBridge', {
  x: 0.5, y: 1.2, w: '90%', h: 1.2,
  fontSize: 60,
  bold: true,
  color: COLORS.white,
  align: 'center',
  fontFace: 'Calibri',
});

s1.addShape(pptx.ShapeType.rect, {
  x: 3.5, y: 2.55, w: 6.5, h: 0.06,
  fill: { color: COLORS.gold },
  line: { color: COLORS.gold },
});

s1.addText("Pakistan's Premier Legal Tech Platform", {
  x: 0.5, y: 2.75, w: '90%', h: 0.7,
  fontSize: 26,
  bold: false,
  color: COLORS.gold,
  align: 'center',
  fontFace: 'Calibri',
});

s1.addText('Connecting Citizens with Verified Lawyers', {
  x: 0.5, y: 3.55, w: '90%', h: 0.55,
  fontSize: 18,
  color: 'A0AEC0',
  align: 'center',
  fontFace: 'Calibri',
});

s1.addText('2026  |  Final Year Project', {
  x: 0.5, y: 6.6, w: '90%', h: 0.4,
  fontSize: 13,
  color: '718096',
  align: 'center',
  fontFace: 'Calibri',
});

// ─── SLIDE 2: Problem Statement ──────────────────────────────────────────────
const s2 = pptx.addSlide();
s2.background = { color: COLORS.lightGray };
addTopBar(s2);
addTitle(s2, 'The Problem');

const problems = [
  { icon: '\u2696\uFE0F', text: '70% of Pakistanis have no access to affordable legal help' },
  { icon: '\uD83D\uDCCB', text: 'No centralized platform to find verified lawyers' },
  { icon: '\uD83D\uDD0D', text: 'Manual case tracking with zero transparency' },
  { icon: '\uD83C\uDF0D', text: 'Geographic & language barriers to justice' },
];

problems.forEach((p, i) => {
  const y = 1.1 + i * 1.3;
  slide2Box(s2, p.icon, p.text, y);
});

function slide2Box(slide, icon, text, y) {
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.4, y, w: 12.7, h: 1.05,
    fill: { color: COLORS.white },
    line: { color: 'E2E8F0', pt: 1 },
    shadow: { type: 'outer', blur: 4, offset: 2, angle: 45, color: 'CBD5E0', opacity: 0.3 },
  });
  slide.addText(icon, {
    x: 0.6, y: y + 0.18, w: 0.7, h: 0.65,
    fontSize: 24,
    align: 'center',
  });
  slide.addText(text, {
    x: 1.5, y: y + 0.2, w: 11.3, h: 0.65,
    fontSize: 17,
    color: COLORS.navy,
    fontFace: 'Calibri',
    bold: false,
  });
}

// ─── SLIDE 3: Our Solution ───────────────────────────────────────────────────
const s3 = pptx.addSlide();
s3.background = { color: COLORS.white };
addTopBar(s3);
addTitle(s3, 'QanoonBridge \u2014 The Solution');

s3.addShape(pptx.ShapeType.rect, {
  x: 0.8, y: 1.0, w: 11.9, h: 1.5,
  fill: { color: COLORS.teal },
  line: { color: COLORS.teal },
});
s3.addText(
  'A secure, multi-tenant digital platform that bridges the gap\nbetween citizens and legal professionals',
  {
    x: 0.8, y: 1.0, w: 11.9, h: 1.5,
    fontSize: 20,
    bold: true,
    color: COLORS.white,
    align: 'center',
    valign: 'middle',
    fontFace: 'Calibri',
  }
);

const solutionPoints = [
  { icon: '\uD83D\uDD12', title: 'Secure & Verified', desc: 'Every lawyer is manually verified by admins before listing' },
  { icon: '\u26A1', title: 'Real-time Updates', desc: 'Instant notifications on case status changes via Socket.io' },
  { icon: '\uD83C\uDF0F', title: 'Multi-Region Support', desc: 'Separate tenants for Punjab, Sindh, KPK, Balochistan & more' },
];

solutionPoints.forEach((pt, i) => {
  const x = 0.4 + i * 4.4;
  s3.addShape(pptx.ShapeType.rect, {
    x, y: 2.85, w: 4.1, h: 2.8,
    fill: { color: COLORS.lightGray },
    line: { color: 'E2E8F0', pt: 1 },
  });
  s3.addText(pt.icon, { x, y: 3.0, w: 4.1, h: 0.6, fontSize: 26, align: 'center' });
  s3.addText(pt.title, {
    x, y: 3.7, w: 4.1, h: 0.5,
    fontSize: 15, bold: true, color: COLORS.teal, align: 'center', fontFace: 'Calibri',
  });
  s3.addText(pt.desc, {
    x, y: 4.3, w: 4.1, h: 1.1,
    fontSize: 12, color: COLORS.textGray, align: 'center', fontFace: 'Calibri',
  });
});

// ─── SLIDE 4: Key Features ───────────────────────────────────────────────────
const s4 = pptx.addSlide();
s4.background = { color: COLORS.lightGray };
addTopBar(s4);
addTitle(s4, 'Core Features');

const features = [
  { icon: '\uD83D\uDCC1', label: 'Case Filing\n& Tracking' },
  { icon: '\u2696\uFE0F', label: 'Verified Lawyer\nDirectory' },
  { icon: '\uD83D\uDD14', label: 'Real-time\nNotifications' },
  { icon: '\uD83E\uDD16', label: 'AI Legal\nAssistant' },
  { icon: '\uD83D\uDCCA', label: 'Analytics\nDashboard' },
  { icon: '\uD83D\uDD10', label: 'Multi-Tenant\nSecurity' },
];

features.forEach((f, i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const x = 0.4 + col * 4.4;
  const y = 1.1 + row * 2.8;
  s4.addShape(pptx.ShapeType.rect, {
    x, y, w: 4.1, h: 2.5,
    fill: { color: COLORS.white },
    line: { color: COLORS.teal, pt: 2 },
  });
  s4.addText(f.icon, { x, y: y + 0.25, w: 4.1, h: 0.7, fontSize: 30, align: 'center' });
  s4.addText(f.label, {
    x, y: y + 1.05, w: 4.1, h: 1.2,
    fontSize: 15, bold: true, color: COLORS.navy, align: 'center', fontFace: 'Calibri',
  });
});

// ─── SLIDE 5: Tech Stack ─────────────────────────────────────────────────────
const s5 = pptx.addSlide();
s5.background = { color: COLORS.white };
addTopBar(s5);
addTitle(s5, 'Technology Stack');

// Frontend column
s5.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 1.0, w: 5.9, h: 5.5,
  fill: { color: COLORS.lightGray },
  line: { color: 'E2E8F0', pt: 1 },
});
s5.addText('\uD83D\uDCBB  Frontend', {
  x: 0.4, y: 1.0, w: 5.9, h: 0.65,
  fontSize: 18, bold: true, color: COLORS.white, align: 'center', fontFace: 'Calibri',
  fill: { color: COLORS.teal },
});
const feItems = ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS'];
feItems.forEach((item, i) => {
  s5.addText('\u2713  ' + item, {
    x: 0.7, y: 1.85 + i * 0.9, w: 5.3, h: 0.7,
    fontSize: 16, color: COLORS.navy, fontFace: 'Calibri',
  });
});

// Backend column
s5.addShape(pptx.ShapeType.rect, {
  x: 7.2, y: 1.0, w: 5.9, h: 5.5,
  fill: { color: COLORS.lightGray },
  line: { color: 'E2E8F0', pt: 1 },
});
s5.addText('\u2699\uFE0F  Backend', {
  x: 7.2, y: 1.0, w: 5.9, h: 0.65,
  fontSize: 18, bold: true, color: COLORS.white, align: 'center', fontFace: 'Calibri',
  fill: { color: COLORS.navy },
});
const beItems = ['Express.js + Node.js', 'Supabase (PostgreSQL)', 'JWT Authentication', 'Socket.io'];
beItems.forEach((item, i) => {
  s5.addText('\u2713  ' + item, {
    x: 7.5, y: 1.85 + i * 0.9, w: 5.3, h: 0.7,
    fontSize: 16, color: COLORS.navy, fontFace: 'Calibri',
  });
});

// Deployment row
s5.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 6.65, w: 12.7, h: 0.75,
  fill: { color: COLORS.gold },
  line: { color: COLORS.gold },
});
s5.addText('\uD83D\uDE80  Deployment: Vercel (Frontend)  +  Railway (Backend)', {
  x: 0.4, y: 6.65, w: 12.7, h: 0.75,
  fontSize: 15, bold: true, color: COLORS.navy, align: 'center', fontFace: 'Calibri',
});

// ─── SLIDE 6: System Architecture ───────────────────────────────────────────
const s6 = pptx.addSlide();
s6.background = { color: COLORS.lightGray };
addTopBar(s6);
addTitle(s6, 'System Architecture');

const archLayers = [
  { label: 'Users', items: 'Citizens  |  Lawyers  |  Admins  |  Super Admin', color: COLORS.gold, textColor: COLORS.navy },
  { label: 'Frontend', items: 'Next.js 16  \u2192  React 19  \u2192  Tailwind CSS  \u2192  TypeScript', color: COLORS.teal, textColor: COLORS.white },
  { label: 'API Layer', items: 'Next.js API Routes  +  Express.js REST API', color: '1E40AF', textColor: COLORS.white },
  { label: 'Real-time', items: 'Socket.io  \u2192  Live Notifications  \u2192  Case Updates', color: '7C3AED', textColor: COLORS.white },
  { label: 'Database', items: 'Supabase (PostgreSQL)  \u2192  Multi-Tenant Isolated Data', color: COLORS.navy, textColor: COLORS.white },
];

archLayers.forEach((layer, i) => {
  const y = 1.1 + i * 1.12;
  s6.addShape(pptx.ShapeType.rect, {
    x: 0.4, y, w: 12.7, h: 0.95,
    fill: { color: layer.color },
    line: { color: layer.color },
  });
  s6.addText(layer.label + ':  ' + layer.items, {
    x: 0.6, y: y + 0.12, w: 12.3, h: 0.7,
    fontSize: 15, bold: false, color: layer.textColor, fontFace: 'Calibri',
  });
  if (i < archLayers.length - 1) {
    s6.addText('\u2193', {
      x: 6.5, y: y + 0.95, w: 0.5, h: 0.18,
      fontSize: 12, color: COLORS.textGray, align: 'center',
    });
  }
});

// ─── SLIDE 7: User Roles ─────────────────────────────────────────────────────
const s7 = pptx.addSlide();
s7.background = { color: COLORS.white };
addTopBar(s7);
addTitle(s7, '4 User Roles');

const roles = [
  { icon: '\uD83D\uDC64', role: 'Citizen', color: '0EA5E9', desc: 'File cases, find lawyers,\ntrack progress, rate lawyers' },
  { icon: '\u2696\uFE0F', role: 'Lawyer', color: COLORS.teal, desc: 'Manage docket, update case\nstatus, set coverage areas' },
  { icon: '\uD83D\uDEE1\uFE0F', role: 'Admin', color: '7C3AED', desc: 'Verify lawyers, assign cases,\nview analytics & reports' },
  { icon: '\uD83D\uDC51', role: 'Super Admin', color: COLORS.navy, desc: 'Manage tenants, global config,\naudit logs & system health' },
];

roles.forEach((r, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = 0.4 + col * 6.7;
  const y = 1.1 + row * 3.0;
  s7.addShape(pptx.ShapeType.rect, {
    x, y, w: 6.3, h: 2.7,
    fill: { color: COLORS.lightGray },
    line: { color: r.color, pt: 2 },
  });
  s7.addShape(pptx.ShapeType.rect, {
    x, y, w: 6.3, h: 0.65,
    fill: { color: r.color },
    line: { color: r.color },
  });
  s7.addText(r.icon + '  ' + r.role, {
    x, y: y + 0.08, w: 6.3, h: 0.5,
    fontSize: 17, bold: true, color: COLORS.white, align: 'center', fontFace: 'Calibri',
  });
  s7.addText(r.desc, {
    x: x + 0.2, y: y + 0.85, w: 5.9, h: 1.65,
    fontSize: 15, color: COLORS.navy, fontFace: 'Calibri', align: 'center',
  });
});

// ─── SLIDE 8: Multi-Tenant Architecture ─────────────────────────────────────
const s8 = pptx.addSlide();
s8.background = { color: COLORS.lightGray };
addTopBar(s8);
addTitle(s8, 'Multi-Tenant Architecture');

s8.addText(
  'One codebase. Multiple regions. Fully isolated data.',
  {
    x: 0.4, y: 0.95, w: '90%', h: 0.55,
    fontSize: 18, bold: true, color: COLORS.teal, fontFace: 'Calibri',
  }
);

const tenants = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'AJK', 'Federal'];
tenants.forEach((t, i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const x = 0.4 + col * 4.4;
  const y = 1.7 + row * 1.8;
  s8.addShape(pptx.ShapeType.rect, {
    x, y, w: 4.1, h: 1.5,
    fill: { color: COLORS.white },
    line: { color: COLORS.teal, pt: 2 },
  });
  s8.addText('\uD83C\uDFDB\uFE0F  ' + t, {
    x, y: y + 0.35, w: 4.1, h: 0.7,
    fontSize: 16, bold: true, color: COLORS.navy, align: 'center', fontFace: 'Calibri',
  });
});

s8.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 5.35, w: 12.7, h: 1.0,
  fill: { color: COLORS.navy },
  line: { color: COLORS.navy },
});
s8.addText(
  '\uD83D\uDD12  Each tenant has isolated users, cases, lawyers & audit logs  |  Shared infrastructure, separate data',
  {
    x: 0.4, y: 5.35, w: 12.7, h: 1.0,
    fontSize: 14, color: COLORS.white, align: 'center', fontFace: 'Calibri',
  }
);
