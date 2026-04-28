'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'assistant';
  time: string;
}

const responses = [
  "Based on Pakistani law, property disputes typically fall under the Transfer of Property Act 1882. I recommend consulting a verified advocate.",
  "Under the Consumer Protection Act, you have the right to file a complaint within 30 days of the incident.",
  "For labor disputes in Pakistan, the Industrial Relations Act 2012 provides the framework. Would you like me to explain your rights?",
  "Criminal matters should be reported to the nearest police station first. A lawyer can help you file an FIR if needed.",
  "Family law matters in Pakistan are governed by the Muslim Family Laws Ordinance 1961. A family law specialist can guide you.",
];

const initialMessages: Message[] = [
  { id: 1, text: "Hello! I'm your AI Legal Assistant. I can help you understand Pakistani law and guide you through legal processes.", sender: 'assistant', time: 'Just now' },
  { id: 2, text: "I can answer questions about property law, family law, criminal matters, labor rights, and more.", sender: 'assistant', time: 'Just now' },
  { id: 3, text: "Please note: I provide general legal information only. For specific legal advice, always consult a qualified advocate.", sender: 'assistant', time: 'Just now' },
];

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function LegalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [responseIndex, setResponseIndex] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = {
      id: Date.now(),
      text,
      sender: 'user',
      time: getTime(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply: Message = {
        id: Date.now() + 1,
        text: responses[responseIndex % responses.length],
        sender: 'assistant',
        time: getTime(),
      };
      setMessages(prev => [...prev, reply]);
      setResponseIndex(prev => prev + 1);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          title="AI Legal Assistant"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: '#0F766E',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(15,118,110,0.45)',
            zIndex: 9999,
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(15,118,110,0.55)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(15,118,110,0.45)';
          }}
        >
          <MessageCircle size={24} color="white" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '320px',
            height: '480px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 16px 60px rgba(0,0,0,0.18)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 9999,
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
          }}
        >
          {/* Header */}
          <div style={{
            background: '#0F766E',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <MessageCircle size={16} color="white" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: 'white' }}>AI Legal Assistant</p>
                <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.75)' }}>Powered by QanoonBridge</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', padding: '4px', borderRadius: '6px' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: '#f9fafb',
          }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{
                  maxWidth: '85%',
                  padding: '9px 12px',
                  borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  background: msg.sender === 'user' ? '#0F766E' : 'white',
                  color: msg.sender === 'user' ? 'white' : '#111827',
                  fontSize: '12.5px',
                  lineHeight: '1.55',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: msg.sender === 'assistant' ? '1px solid #e5e7eb' : 'none',
                }}>
                  {msg.text}
                </div>
                <span style={{ fontSize: '10px', color: '#9ca3af', marginTop: '3px' }}>{msg.time}</span>
              </div>
            ))}
            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                <div style={{
                  padding: '9px 14px', borderRadius: '12px 12px 12px 2px',
                  background: 'white', border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  display: 'flex', gap: '4px', alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: '#0F766E', display: 'inline-block',
                      animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 12px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            gap: '8px',
            background: 'white',
            flexShrink: 0,
          }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a legal question..."
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                fontSize: '12.5px',
                outline: 'none',
                fontFamily: 'inherit',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = '#0F766E')}
              onBlur={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              style={{
                width: '36px', height: '36px', borderRadius: '8px',
                background: input.trim() ? '#0F766E' : '#e5e7eb',
                border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background 0.15s',
              }}
            >
              <Send size={15} color={input.trim() ? 'white' : '#9ca3af'} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
}
