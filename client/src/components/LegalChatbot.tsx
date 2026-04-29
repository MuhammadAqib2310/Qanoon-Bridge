"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Scale, X, Minus, Maximize2, Trash2, Copy, Mic, MicOff, Send, ChevronRight, Globe, Code2, Zap, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const STORAGE_KEY = "qanoonbridge_chat_history";

const QUICK_ACTIONS = [
  "Property Law",
  "Family Law",
  "FIR",
  "Labor Rights",
  "Cyber Crime",
  "File a Case",
  "Fix Web Issue",
  "Debug Error",
];

function getResponse(input: string): { text: string; suggestions: string[] } {
  const lower = input.toLowerCase();

  // ── Web / Code Issue Fixing ──────────────────────────────────────────────
  if (/fix web|web issue|website problem|site not working|page not loading|blank page|white screen/.test(lower)) {
    return {
      text: "**Web Issue Diagnostics** 🌐\n\nI can help fix common web problems. Tell me more about your issue:\n\n**Common fixes:**\n- **Blank/White page** → Check browser console (F12) for JS errors\n- **Page not loading** → Clear cache: `Ctrl+Shift+R` or `Cmd+Shift+R`\n- **Styles broken** → Hard refresh or check CSS file path\n- **API not working** → Check Network tab in DevTools for failed requests\n- **CORS error** → Add proper headers on your server\n\nPaste your error message and I'll give you a specific fix!",
      suggestions: ["CORS error fix", "404 page not found", "CSS not loading", "JavaScript error fix"],
    };
  }

  if (/cors|access.control|cross.origin/.test(lower)) {
    return {
      text: "**CORS Error Fix** 🔧\n\nCORS (Cross-Origin Resource Sharing) errors happen when your frontend and backend are on different domains.\n\n**Express.js fix:**\n```\nconst cors = require('cors');\napp.use(cors({\n  origin: 'http://localhost:3000',\n  credentials: true\n}));\n```\n\n**Next.js API route fix:**\n```\nreturn new Response(data, {\n  headers: {\n    'Access-Control-Allow-Origin': '*',\n    'Access-Control-Allow-Methods': 'GET,POST'\n  }\n});\n```\n\n**Quick test:** Open browser DevTools → Network tab → look for the failing request and check the response headers.",
      suggestions: ["Express CORS setup", "Next.js API headers", "Preflight request fix"],
    };
  }

  if (/404|not found|page missing|route not found/.test(lower)) {
    return {
      text: "**404 Not Found Fix** 🔍\n\n**Common causes & fixes:**\n\n1. **Wrong URL path** → Double-check the route spelling\n2. **Next.js** → Make sure file is in `app/` or `pages/` folder with correct name\n3. **Express.js** → Check route is registered before `app.listen()`\n4. **Vercel/Netlify** → Add `_redirects` file:\n   ```\n   /* /index.html 200\n   ```\n5. **API route 404** → Check the base URL in your `.env` file\n\n**Debug tip:** Add `console.log` at the top of your route handler to confirm it's being hit.",
      suggestions: ["Next.js routing fix", "Express route not found", "Vercel deployment 404"],
    };
  }

  if (/build error|compile error|syntax error|typescript error|ts error|eslint/.test(lower)) {
    return {
      text: "**Build / Compile Error Fix** ⚙️\n\nPaste your exact error message for a specific fix. Here are the most common ones:\n\n**TypeScript errors:**\n- `Type 'X' is not assignable to type 'Y'` → Add proper type annotation\n- `Cannot find module` → Run `npm install` or check import path\n- `Property does not exist` → Check interface definition\n\n**Next.js build errors:**\n- `useClient` missing → Add `'use client'` at top of file\n- `Hydration mismatch` → Avoid `window`/`document` in server components\n- `Module not found` → Check file path casing (Windows vs Linux)\n\n**Quick fix commands:**\n```bash\nnpm install          # reinstall deps\nnpm run build        # see full error\nnpx tsc --noEmit     # TypeScript check only\n```",
      suggestions: ["TypeScript type error", "Module not found fix", "Hydration error Next.js"],
    };
  }

  if (/hydration|server.*client|ssr error|window is not defined/.test(lower)) {
    return {
      text: "**Hydration / SSR Error Fix** ⚡\n\nThis happens when server-rendered HTML doesn't match client-rendered HTML.\n\n**Fix 1 — Add 'use client':**\n```tsx\n'use client';\nimport { useState } from 'react';\n```\n\n**Fix 2 — Guard browser APIs:**\n```tsx\nconst [mounted, setMounted] = useState(false);\nuseEffect(() => setMounted(true), []);\nif (!mounted) return null;\n```\n\n**Fix 3 — Dynamic import (no SSR):**\n```tsx\nimport dynamic from 'next/dynamic';\nconst MyComp = dynamic(() => import('./MyComp'), { ssr: false });\n```\n\n**Fix 4 — suppressHydrationWarning** (last resort):\n```tsx\n<div suppressHydrationWarning>{content}</div>\n```",
      suggestions: ["useEffect fix", "Dynamic import Next.js", "Client component setup"],
    };
  }

  if (/env|environment variable|process\.env|not defined|undefined variable/.test(lower)) {
    return {
      text: "**Environment Variable Fix** 🔑\n\n**Next.js rules:**\n- `NEXT_PUBLIC_` prefix → accessible in browser\n- Without prefix → server-side only\n- Must restart dev server after changing `.env`\n\n**Common fixes:**\n```bash\n# .env.local\nNEXT_PUBLIC_API_URL=http://localhost:5000\nSECRET_KEY=your_secret   # server only\n```\n\n**Vercel deployment:**\n1. Go to Project Settings → Environment Variables\n2. Add each variable manually\n3. Redeploy after adding\n\n**Debug:**\n```tsx\nconsole.log(process.env.NEXT_PUBLIC_API_URL)\n// undefined? → missing NEXT_PUBLIC_ prefix or not restarted\n```",
      suggestions: ["Vercel env variables", "Next.js env setup", ".env not loading fix"],
    };
  }

  if (/database|db error|supabase|postgres|connection refused|prisma/.test(lower)) {
    return {
      text: "**Database Connection Fix** 🗄️\n\n**Supabase issues:**\n- Check `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env`\n- Verify RLS (Row Level Security) policies aren't blocking queries\n- Check Supabase dashboard → Logs for errors\n\n**PostgreSQL connection refused:**\n```bash\n# Check if DB is running\npg_isready -h localhost -p 5432\n\n# Common fix — check DB_HOST in .env\nDB_HOST=localhost  # local\nDB_HOST=db.xxx.supabase.co  # Supabase\n```\n\n**Knex/Prisma migration:**\n```bash\nnpx knex migrate:latest\nnpx prisma migrate dev\n```\n\n**SSL error on Supabase:**\n```js\nDB_SSL=true  // add to .env\n```",
      suggestions: ["Supabase RLS fix", "Knex migration error", "PostgreSQL SSL fix"],
    };
  }

  if (/deploy|vercel|netlify|railway|hosting|production/.test(lower)) {
    return {
      text: "**Deployment Fix** 🚀\n\n**Vercel (Next.js):**\n1. Push to GitHub → Vercel auto-deploys\n2. Add env variables in Vercel dashboard\n3. Check build logs: `vercel logs`\n4. Common error: missing `NEXT_PUBLIC_` prefix on env vars\n\n**Railway (Node.js backend):**\n1. Add `railway.toml` with start command\n2. Set env variables in Railway dashboard\n3. Check logs: Railway dashboard → Deployments\n\n**Build failing?**\n```bash\nnpm run build  # test locally first\n```\n\n**Common Vercel fixes:**\n- Add `vercel.json` for rewrites\n- Set `outputDirectory` if needed\n- Check Node.js version matches local",
      suggestions: ["Vercel build error", "Railway deployment", "Environment variables production"],
    };
  }

  if (/debug error|fix error|error fix|how to fix|not working|broken/.test(lower)) {
    return {
      text: "**General Error Debugging** 🐛\n\nTell me your exact error message and I'll help fix it!\n\n**Step-by-step debugging:**\n1. Open **DevTools** (F12) → Console tab\n2. Look for **red error messages**\n3. Click the file link to see exact line\n4. Check **Network tab** for failed API calls\n\n**Common quick fixes:**\n- `npm install` → fixes missing module errors\n- Restart dev server → fixes stale cache\n- Hard refresh `Ctrl+Shift+R` → fixes CSS/JS issues\n- Check `.env` file → fixes undefined variable errors\n\n**Paste your error below** and I'll give you a specific solution!",
      suggestions: ["Console error fix", "Network request failing", "npm install issues"],
    };
  }

  // ── Legal Responses ──────────────────────────────────────────────────────
  if (/hello|hi|salam|assalam|greet/.test(lower)) {
    return {
      text: "**Assalam-o-Alaikum!** Welcome to QanoonBridge AI Assistant 🤖\n\nI can help you with:\n\n⚖️ **Legal matters** — Property, Family, Criminal, Labor, Cyber law\n🌐 **Web issues** — Fix errors, debug code, deployment problems\n💻 **Tech help** — Next.js, React, Node.js, database issues\n\nWhat do you need help with today?",
      suggestions: ["Property law help", "Fix web error", "How to file FIR?", "Debug my code"],
    };
  }

  if (/property|zameen|land|plot|deed|registry|mutation|fard/.test(lower)) {
    return {
      text: "**Property Law in Pakistan** is governed by the **Transfer of Property Act 1882** and provincial land laws.\n\n**Key points:**\n- **Registry** (Bai-Nama) must be done at the Sub-Registrar office\n- **Mutation (Intiqal)** transfers ownership in revenue records\n- **Fard** is the official land record document\n- Disputes go to **Civil Court** or **Revenue Court** depending on the issue\n\n**Important:** Always verify property documents through the **Punjab Land Records Authority (PLRA)** or equivalent provincial authority before purchase.",
      suggestions: ["How to do property registry?", "What is mutation process?", "Property dispute in court"],
    };
  }

  if (/divorce|talaq|khula|family|marriage|nikah|custody|child|maintenance|mehr/.test(lower)) {
    return {
      text: "**Family Law in Pakistan** is governed by the **Muslim Family Laws Ordinance 1961** and **Family Courts Act 1964**.\n\n**Divorce types:**\n- **Talaq** – husband pronounces divorce; must be registered with Union Council\n- **Khula** – wife seeks divorce through Family Court\n- **Mutual Divorce** – both parties agree\n\n**Child Custody:** Mother gets custody of young children (boys up to 7, girls up to puberty) unless court decides otherwise.\n\n**Maintenance:** Husband is legally obligated to provide maintenance during marriage and iddat period.",
      suggestions: ["How to file for Khula?", "Child custody rights", "Maintenance claim process"],
    };
  }

  if (/fir|criminal|police|arrest|bail|crime|murder|theft|robbery|complaint/.test(lower)) {
    return {
      text: "**Filing an FIR (First Information Report)** in Pakistan:\n\n1. Go to the **nearest police station** in whose jurisdiction the crime occurred\n2. The SHO **cannot refuse** to register an FIR for a cognizable offence\n3. If refused, complain to **DSP/SP** or file a **private complaint** in court\n4. You will receive a **copy of the FIR** free of charge\n\n**Bail:**\n- **Bailable offences** – bail is a right\n- **Non-bailable offences** – bail is at court's discretion\n\n**Important:** Under **Section 154 CrPC**, police must register FIR for cognizable offences.",
      suggestions: ["What if police refuse FIR?", "How to get bail?", "Difference between bailable and non-bailable"],
    };
  }

  if (/labor|labour|worker|employee|salary|wages|termination|fired|job|employment|eobi|gratuity/.test(lower)) {
    return {
      text: "**Labor Rights in Pakistan** are protected under the **Industrial Relations Act 2012** and **Employment Ordinance**.\n\n**Key rights:**\n- **Minimum wage** is set by provincial governments (currently PKR 32,000/month in Punjab)\n- **EOBI** pension after 15 years\n- **Gratuity** – 30 days wages per year of service\n- **Notice period** – 1 month for termination (or pay in lieu)\n- **Wrongful termination** can be challenged at **Labour Court**\n\n**Working hours:** Max 8 hours/day, 48 hours/week. Overtime must be paid at double rate.",
      suggestions: ["How to file labor court case?", "What is EOBI?", "Wrongful termination claim"],
    };
  }

  if (/cyber|internet|online|hacking|fraud|social media|peca|fia|digital/.test(lower)) {
    return {
      text: "**Cyber Crime in Pakistan** is governed by **PECA 2016** (Prevention of Electronic Crimes Act).\n\n**Common cyber crimes:**\n- Online harassment/stalking – **Section 24 PECA** (up to 3 years)\n- Hacking – **Section 3 PECA** (up to 3 years)\n- Online fraud – **Section 9 PECA** (up to 3 years)\n- Defamation online – **Section 20 PECA**\n\n**How to report:**\n1. File complaint at **FIA Cyber Crime Wing** (www.fia.gov.pk)\n2. Call **FIA helpline: 1991**\n3. File FIR at local police station",
      suggestions: ["How to report online harassment?", "FIA cyber crime complaint", "Social media defamation"],
    };
  }

  if (/rent|tenant|landlord|eviction|lease|house rent/.test(lower)) {
    return {
      text: "**Rent & Tenancy Law in Pakistan** is governed by provincial **Rent Restriction Ordinances**.\n\n**Tenant rights:**\n- Landlord **cannot evict** without proper legal notice\n- **Rent Controller Court** handles disputes\n- Rent increase must follow legal procedure\n- Tenant entitled to **receipt** for every payment\n\n**Eviction process:**\n1. Landlord must give **30-day written notice**\n2. If tenant refuses, landlord files case in **Rent Controller Court**\n3. Court issues eviction order after hearing\n\n**Tip:** Always have a **written rent agreement** registered with local authority.",
      suggestions: ["Illegal eviction by landlord", "How to register rent agreement?", "Rent dispute court"],
    };
  }

  if (/lawyer|advocate|attorney|find|hire|legal help|counsel/.test(lower)) {
    return {
      text: "**Finding a Lawyer in Pakistan:**\n\nQanoonBridge helps you find verified lawyers! Here's how:\n\n1. **Use our Find Lawyer feature** – search by city, specialization, and budget\n2. **Pakistan Bar Council** – verify lawyer's license at www.pakistanbarcouncil.org\n3. **Provincial Bar Councils** – Punjab, Sindh, KPK, Balochistan\n4. **Legal Aid** – Free legal aid available through **PILDAT** and **AGHS Legal Aid Cell**\n\n**Tip:** Always check a lawyer's **enrollment number** and **bar council registration** before hiring.",
      suggestions: ["Find property lawyer", "Free legal aid in Pakistan", "How to verify lawyer license?"],
    };
  }

  return {
    text: "I can help you with **Pakistani legal matters** and **web/code issues**!\n\n**Legal topics:** Property law, Family law, FIR filing, Labor rights, Cyber crime, Consumer rights, Rent disputes\n\n**Tech topics:** Web errors, Build failures, Database issues, Deployment problems, React/Next.js bugs\n\nCould you provide more details about your issue? The more specific you are, the better I can help!\n\n*For legal matters: This is general information. Consult a qualified lawyer for specific advice.*",
    suggestions: ["Property dispute help", "Fix web error", "How to file FIR?", "Debug build error"],
  };
}

const PRIMARY = "#0F766E";
const PRIMARY_LIGHT = "#0D9488";

export default function LegalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mode, setMode] = useState<'legal' | 'web'>('legal');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setMessages(
          parsed.map((m: Message) => ({ ...m, timestamp: new Date(m.timestamp) }))
        );
      }
    } catch {}
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      } catch {}
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text.trim(),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsTyping(true);

      setTimeout(() => {
        const { text: responseText, suggestions } = getResponse(text);
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: responseText,
          timestamp: new Date(),
          suggestions,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsTyping(false);
      }, 1200 + Math.random() * 800);
    },
    []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success("Copied to clipboard");
    });
  };

  const toggleVoice = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition =
      (window as Window & { SpeechRecognition?: typeof window.SpeechRecognition; webkitSpeechRecognition?: typeof window.SpeechRecognition }).SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: typeof window.SpeechRecognition }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice input not supported in this browser");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => prev + transcript);
    };
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const showQuickActions = messages.length === 0;
  const webQuickActions = ["Fix CORS error", "404 not found", "Build error fix", "Hydration error", "Env variables", "Deploy to Vercel"];
  const currentQuickActions = mode === 'web' ? webQuickActions : QUICK_ACTIONS.filter(a => !['Fix Web Issue','Debug Error'].includes(a));

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: "fixed", bottom: "24px", right: "24px",
            width: "58px", height: "58px", borderRadius: "16px",
            background: `linear-gradient(135deg, #0A1628 0%, ${PRIMARY} 100%)`,
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 8px 28px rgba(15,118,110,0.5), 0 2px 8px rgba(15,23,42,0.2)",
            zIndex: 9999, animation: "chatPulse 2.5s infinite",
          }}
          aria-label="Open AI assistant"
        >
          <Scale size={24} color="#fff" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div
          style={{
            position: "fixed", bottom: "24px", right: "24px",
            width: "400px", maxWidth: "calc(100vw - 32px)",
            height: isMinimized ? "auto" : "600px",
            borderRadius: "18px",
            background: "#fff",
            boxShadow: "0 24px 64px rgba(15,23,42,0.2), 0 4px 16px rgba(15,118,110,0.15)",
            display: "flex", flexDirection: "column", overflow: "hidden",
            zIndex: 9999, transition: "height 0.3s cubic-bezier(0.16,1,0.3,1)",
            border: "1px solid rgba(15,118,110,0.12)",
          }}
        >
          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)",
            padding: "14px 16px", flexShrink: 0, position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 80% 50%, rgba(15,118,110,0.3) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ position: "relative" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.2)" }}>
                  <Scale size={18} color="#fff" />
                </div>
                <span style={{ position: "absolute", bottom: "-1px", right: "-1px", width: "9px", height: "9px", borderRadius: "50%", background: "#4ade80", border: "2px solid #0A1628" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: "14px", lineHeight: 1.2 }}>QanoonBridge AI</div>
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px" }}>Legal & Web Assistant • Online</div>
              </div>
              <div style={{ display: "flex", gap: "4px" }}>
                <button onClick={clearHistory} style={iconBtnStyle} title="Clear chat"><Trash2 size={13} color="rgba(255,255,255,0.8)" /></button>
                <button onClick={() => setIsMinimized(v => !v)} style={iconBtnStyle} title={isMinimized ? "Expand" : "Minimize"}>
                  {isMinimized ? <Maximize2 size={13} color="rgba(255,255,255,0.8)" /> : <Minus size={13} color="rgba(255,255,255,0.8)" />}
                </button>
                <button onClick={() => setIsOpen(false)} style={iconBtnStyle} title="Close"><X size={13} color="rgba(255,255,255,0.8)" /></button>
              </div>
            </div>

            {/* Mode tabs */}
            {!isMinimized && (
              <div style={{ position: "relative", zIndex: 1, display: "flex", gap: "6px", marginTop: "12px" }}>
                {([['legal', '⚖️', 'Legal Help'], ['web', '🌐', 'Web Fix']] as const).map(([m, emoji, label]) => (
                  <button key={m} onClick={() => setMode(m)} style={{
                    flex: 1, padding: "6px 10px", borderRadius: "8px", border: "none", cursor: "pointer",
                    background: mode === m ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.06)",
                    color: mode === m ? "#fff" : "rgba(255,255,255,0.5)",
                    fontSize: "12px", fontWeight: mode === m ? 700 : 500,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "5px",
                    transition: "all 0.2s",
                    outline: mode === m ? "1px solid rgba(255,255,255,0.25)" : "none",
                  }}>
                    <span>{emoji}</span>{label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px", background: "#f8fafc" }}>
                {messages.length === 0 && (
                  <div style={{ textAlign: "center", padding: "16px 0" }}>
                    <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "linear-gradient(135deg, #0A1628, #0F766E)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>
                      {mode === 'web' ? <Globe size={22} color="#fff" /> : <Scale size={22} color="#fff" />}
                    </div>
                    <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "14px", marginBottom: "4px" }}>
                      {mode === 'web' ? 'Web Issue Fixer' : 'Legal AI Assistant'}
                    </div>
                    <div style={{ color: "#64748b", fontSize: "12px" }}>
                      {mode === 'web' ? 'Paste your error or describe your web problem' : 'Ask me anything about Pakistani law'}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                {showQuickActions && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center" }}>
                    {currentQuickActions.map(action => (
                      <button key={action} onClick={() => sendMessage(action)} style={chipStyle}>{action}</button>
                    ))}
                  </div>
                )}

                {messages.map(msg => (
                  <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", animation: "fadeSlideIn 0.25s ease" }}>
                    <div style={{
                      position: "relative", maxWidth: "88%",
                      padding: "10px 13px",
                      borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background: msg.role === "user"
                        ? "linear-gradient(135deg, #0A1628, #0F766E)"
                        : "#fff",
                      color: msg.role === "user" ? "#fff" : "#1e293b",
                      fontSize: "13px", lineHeight: "1.6",
                      boxShadow: msg.role === "user" ? "0 2px 10px rgba(15,118,110,0.3)" : "0 2px 8px rgba(15,23,42,0.08)",
                      whiteSpace: "pre-wrap", wordBreak: "break-word",
                    }} className="chat-bubble">
                      {renderContent(msg.content)}
                      {msg.role === "assistant" && (
                        <button onClick={() => copyMessage(msg.content)} style={{ position: "absolute", top: "6px", right: "6px", background: "rgba(15,118,110,0.08)", border: "none", borderRadius: "6px", padding: "3px 5px", cursor: "pointer", opacity: 0, transition: "opacity 0.2s" }} className="copy-btn">
                          <Copy size={11} color={PRIMARY} />
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: "10px", color: "#94a3b8", marginTop: "3px", paddingLeft: msg.role === "assistant" ? "4px" : "0", paddingRight: msg.role === "user" ? "4px" : "0" }}>
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    {msg.role === "assistant" && msg.suggestions && msg.suggestions.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginTop: "6px", maxWidth: "90%" }}>
                        {msg.suggestions.map(s => (
                          <button key={s} onClick={() => sendMessage(s)} style={{ ...chipStyle, fontSize: "11px", padding: "4px 9px" }}>
                            <ChevronRight size={10} style={{ marginRight: "2px" }} />{s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div style={{ display: "flex", alignItems: "flex-start" }}>
                    <div style={{ background: "#fff", borderRadius: "16px 16px 16px 4px", padding: "12px 16px", boxShadow: "0 2px 8px rgba(15,23,42,0.08)", display: "flex", gap: "4px", alignItems: "center" }}>
                      {[0, 1, 2].map(i => (
                        <span key={i} style={{ width: "7px", height: "7px", borderRadius: "50%", background: PRIMARY, display: "inline-block", animation: `typingBounce 1.2s ${i * 0.2}s infinite` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSubmit} style={{ padding: "12px 14px", borderTop: "1px solid #e2e8f0", background: "#fff", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", background: "#f1f5f9", borderRadius: "12px", padding: "8px 10px", border: "1.5px solid #e2e8f0", transition: "border-color 0.2s" }}>
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={mode === 'web' ? "Describe your web issue or paste error..." : "Ask a legal question..."}
                    rows={1}
                    maxLength={600}
                    style={{ flex: 1, border: "none", background: "transparent", resize: "none", outline: "none", fontSize: "13px", color: "#1e293b", lineHeight: "1.5", maxHeight: "80px", overflowY: "auto", fontFamily: "inherit" }}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                    <button type="button" onClick={toggleVoice} style={{ background: isRecording ? "#fee2e2" : "transparent", border: "none", cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {isRecording ? <MicOff size={15} color="#ef4444" /> : <Mic size={15} color="#64748b" />}
                    </button>
                    <button type="submit" disabled={!input.trim()} style={{ background: input.trim() ? `linear-gradient(135deg, #0A1628, ${PRIMARY})` : "#e2e8f0", border: "none", borderRadius: "9px", padding: "7px 9px", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
                      <Send size={14} color={input.trim() ? "#fff" : "#94a3b8"} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: "10px", color: "#94a3b8", margin: "6px 0 0", textAlign: "center" }}>
                  {mode === 'web' ? '🌐 Web & code issue fixer' : '⚖️ Pakistani law • General info only'}
                </p>
              </form>
            </>
          )}
        </div>
      )}
      <style>{`
        @keyframes chatPulse {
          0%, 100% { box-shadow: 0 8px 28px rgba(15,118,110,0.5); transform: scale(1); }
          50% { box-shadow: 0 8px 36px rgba(15,118,110,0.7), 0 0 0 10px rgba(15,118,110,0.1); transform: scale(1.03); }
        }
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .chat-bubble:hover .copy-btn { opacity: 1 !important; }
        .copy-btn:hover { background: rgba(15,118,110,0.15) !important; }
      `}</style>
    </>
  );
}

const iconBtnStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.12)",
  border: "none",
  borderRadius: "7px",
  padding: "6px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "background 0.2s",
};

const chipStyle: React.CSSProperties = {
  background: "#f0fdfa",
  border: "1px solid #99f6e4",
  borderRadius: "20px",
  padding: "5px 12px",
  fontSize: "12px",
  color: "#0f766e",
  cursor: "pointer",
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  transition: "background 0.2s, border-color 0.2s",
};

