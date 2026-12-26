"use client";
import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar, Clock, FileText } from "lucide-react";
import { caseService } from "@/services/api";

interface Hearing {
  id: string;
  caseId: string;
  title: string;
  date: string;
  type: "hearing" | "filing" | "judgment";
  status: string;
  category: string;
}

const typeColors = {
  hearing:  { bg: "#EFF6FF", color: "#1D4ED8", label: "Hearing" },
  filing:   { bg: "#FEF3C7", color: "#D97706", label: "Filing" },
  judgment: { bg: "#F0FDF4", color: "#16A34A", label: "Active" },
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS   = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export default function HearingCalendar({ userId }: { userId?: string }) {
  const today    = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [hearings, setHearings] = useState<Hearing[]>([]);
  const [loading, setLoading]   = useState(true);

  // Fetch real cases and convert to hearings
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await caseService.getMy();
        const cases = res.data.cases || [];
        const h: Hearing[] = cases.map((c: any) => ({
          id:       c.id,
          caseId:   c.id.slice(0,8).toUpperCase(),
          title:    c.title,
          date:     c.updated_at?.split('T')[0] || c.submitted_at?.split('T')[0],
          type:     c.status === 'resolved' ? 'judgment' : c.status === 'submitted' ? 'filing' : 'hearing',
          status:   c.status,
          category: c.category,
        }));
        setHearings(h);
      } catch { setHearings([]); }
      finally { setLoading(false); }
    };
    fetch();
  }, [userId]);

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const daysInMonth  = getDaysInMonth(year, month);
  const firstDay     = getFirstDayOfMonth(year, month);
  const hearingDates = new Set(hearings.map(h => h.date));

  const upcoming = hearings
    .filter(h => h.date >= today.toISOString().split('T')[0])
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Calendar */}
      <div style={{ background: 'var(--surface)', borderRadius: '14px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={15} color="#0F766E" />
            <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>Case Calendar</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>{MONTHS[month]} {year}</span>
            <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '2px', display: 'flex', alignItems: 'center' }}><ChevronLeft size={15} /></button>
            <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '2px', display: 'flex', alignItems: 'center' }}><ChevronRight size={15} /></button>
          </div>
        </div>

        {/* Grid */}
        <div style={{ padding: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '4px' }}>
            {DAYS.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '10px', fontWeight: '700', color: 'var(--text-secondary)', padding: '4px 0' }}>{d}</div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day  = i + 1;
              const date = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
              const isToday  = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const hasEvent = hearingDates.has(date);
              return (
                <div key={day} style={{
                  textAlign: 'center', padding: '4px 2px', borderRadius: '6px', fontSize: '11px', fontWeight: isToday ? '800' : '500',
                  background: isToday ? '#0F766E' : hasEvent ? 'rgba(15,118,110,0.1)' : 'transparent',
                  color: isToday ? 'white' : hasEvent ? '#0F766E' : 'var(--text-primary)',
                  position: 'relative', cursor: hasEvent ? 'pointer' : 'default',
                }}>
                  {day}
                  {hasEvent && !isToday && <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0F766E', margin: '1px auto 0' }} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming Cases */}
      <div style={{ background: 'var(--surface)', borderRadius: '14px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={15} color="#0F766E" />
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>Recent Cases</span>
        </div>
        <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {loading ? (
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', padding: '16px' }}>Loading...</p>
          ) : hearings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <FileText size={28} style={{ opacity: 0.2, marginBottom: '8px' }} />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>No cases yet</p>
            </div>
          ) : (upcoming.length > 0 ? upcoming : hearings.slice(0, 4)).map(h => {
            const tc = typeColors[h.type] || typeColors.hearing;
            return (
              <div key={h.id} style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.title}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{h.date}</span>
                      <span style={{ fontSize: '10px', fontWeight: '600', padding: '1px 6px', borderRadius: '99px', background: tc.bg, color: tc.color }}>{h.status?.replace('_',' ')}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
