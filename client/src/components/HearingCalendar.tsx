"use client";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, FileText } from "lucide-react";

interface Hearing {
  id: string;
  caseId: string;
  courtName: string;
  time: string;
  type: "hearing" | "filing" | "judgment";
  title: string;
  judge?: string;
  room?: string;
  date: string; // YYYY-MM-DD
}

const SAMPLE_HEARINGS: Hearing[] = [
  {
    id: "h1",
    caseId: "CIV-2024-0341",
    courtName: "District Court Lahore",
    time: "10:00 AM",
    type: "hearing",
    title: "Property Dispute – Khan vs. Malik",
    judge: "Justice Tariq Mehmood",
    room: "Court Room 4",
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 8).toISOString().split("T")[0],
  },
  {
    id: "h2",
    caseId: "FAM-2024-0112",
    courtName: "Family Court Lahore",
    time: "02:30 PM",
    type: "filing",
    title: "Khula Petition – Fatima Bibi",
    judge: "Justice Amna Siddiqui",
    room: "Court Room 2",
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 15).toISOString().split("T")[0],
  },
  {
    id: "h3",
    caseId: "CRM-2024-0789",
    courtName: "Sessions Court Karachi",
    time: "11:00 AM",
    type: "judgment",
    title: "Criminal Case – State vs. Ahmed",
    judge: "Justice Bilal Akhtar",
    room: "Court Room 7",
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 22).toISOString().split("T")[0],
  },
  {
    id: "h4",
    caseId: "LAB-2024-0055",
    courtName: "Labour Court Islamabad",
    time: "09:30 AM",
    type: "hearing",
    title: "Wrongful Termination – Raza vs. Corp",
    judge: "Justice Nadia Hussain",
    room: "Court Room 1",
    date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 3).toISOString().split("T")[0],
  },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const PRIMARY = "#0F766E";
const GOLD = "#D4AF37";

function typeColor(type: Hearing["type"]) {
  if (type === "hearing") return { bg: "#f0fdfa", text: "#0f766e", border: "#99f6e4" };
  if (type === "filing") return { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" };
  return { bg: "#fefce8", text: "#a16207", border: "#fde68a" };
}

export default function HearingCalendar() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const hearingDates = new Set(SAMPLE_HEARINGS.map((h) => h.date));

  const todayStr = today.toISOString().split("T")[0];

  const selectedHearings = selectedDate
    ? SAMPLE_HEARINGS.filter((h) => h.date === selectedDate)
    : [];

  const upcomingHearings = SAMPLE_HEARINGS.filter((h) => h.date >= todayStr).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const prevMonth = () =>
    setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () =>
    setViewDate(new Date(year, month + 1, 1));

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-PK", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Calendar Card */}
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(15,23,42,0.08)",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: `linear-gradient(135deg, ${PRIMARY} 0%, #0D9488 100%)`,
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <button
            onClick={prevMonth}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "8px",
              padding: "6px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} color="#fff" />
          </button>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: "16px" }}>
              {MONTHS[month]} {year}
            </div>
            <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "12px" }}>
              {upcomingHearings.length} upcoming hearing{upcomingHearings.length !== 1 ? "s" : ""}
            </div>
          </div>
          <button
            onClick={nextMonth}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "8px",
              padding: "6px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
            aria-label="Next month"
          >
            <ChevronRight size={18} color="#fff" />
          </button>
        </div>

        {/* Day Labels */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            padding: "12px 16px 4px",
            gap: "2px",
          }}
        >
          {DAYS.map((d) => (
            <div
              key={d}
              style={{
                textAlign: "center",
                fontSize: "11px",
                fontWeight: 600,
                color: "#94a3b8",
                padding: "4px 0",
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            padding: "4px 16px 16px",
            gap: "4px",
          }}
        >
          {cells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = dateStr === todayStr;
            const hasHearing = hearingDates.has(dateStr);
            const isSelected = selectedDate === dateStr;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                style={{
                  position: "relative",
                  aspectRatio: "1",
                  border: isToday
                    ? `2px solid ${GOLD}`
                    : isSelected
                    ? `2px solid ${PRIMARY}`
                    : "2px solid transparent",
                  borderRadius: "10px",
                  background: isSelected
                    ? "#f0fdfa"
                    : isToday
                    ? "#fefce8"
                    : "transparent",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2px",
                  transition: "all 0.15s",
                  padding: "4px",
                }}
                aria-label={`${day} ${MONTHS[month]} ${year}${hasHearing ? " - has hearing" : ""}`}
              >
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: isToday || isSelected ? 700 : 400,
                    color: isSelected ? PRIMARY : isToday ? "#a16207" : "#1e293b",
                  }}
                >
                  {day}
                </span>
                {hasHearing && (
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      background: PRIMARY,
                      flexShrink: 0,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div
          style={{
            padding: "8px 20px 14px",
            display: "flex",
            gap: "16px",
            borderTop: "1px solid #f1f5f9",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: PRIMARY, display: "inline-block" }} />
            <span style={{ fontSize: "11px", color: "#64748b" }}>Hearing</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "14px", height: "14px", borderRadius: "4px", border: `2px solid ${GOLD}`, display: "inline-block" }} />
            <span style={{ fontSize: "11px", color: "#64748b" }}>Today</span>
          </div>
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && selectedHearings.length > 0 && (
        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 18px",
              borderBottom: "1px solid #f1f5f9",
              background: "#f8fafc",
            }}
          >
            <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "14px" }}>
              {formatDate(selectedDate)}
            </div>
            <div style={{ color: "#64748b", fontSize: "12px", marginTop: "2px" }}>
              {selectedHearings.length} hearing{selectedHearings.length !== 1 ? "s" : ""} scheduled
            </div>
          </div>
          <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {selectedHearings.map((h) => {
              const colors = typeColor(h.type);
              return (
                <div
                  key={h.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: "10px",
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                    <div style={{ fontWeight: 600, color: "#0f172a", fontSize: "13px", flex: 1 }}>
                      {h.title}
                    </div>
                    <span
                      style={{
                        background: colors.bg,
                        color: colors.text,
                        border: `1px solid ${colors.border}`,
                        borderRadius: "20px",
                        padding: "2px 8px",
                        fontSize: "10px",
                        fontWeight: 600,
                        textTransform: "capitalize",
                        marginLeft: "8px",
                        flexShrink: 0,
                      }}
                    >
                      {h.type}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", color: "#475569", fontSize: "12px" }}>
                      <FileText size={11} color="#64748b" />
                      Case: {h.caseId}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", color: "#475569", fontSize: "12px" }}>
                      <MapPin size={11} color="#64748b" />
                      {h.courtName}{h.room ? ` • ${h.room}` : ""}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", color: "#475569", fontSize: "12px" }}>
                      <Clock size={11} color="#64748b" />
                      {h.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Hearings */}
      <div
        style={{
          background: "#fff",
          borderRadius: "14px",
          boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 18px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Calendar size={16} color={PRIMARY} />
          <span style={{ fontWeight: 700, color: "#0f172a", fontSize: "14px" }}>
            Upcoming Hearings
          </span>
        </div>
        <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
          {upcomingHearings.length === 0 ? (
            <div style={{ color: "#94a3b8", fontSize: "13px", textAlign: "center", padding: "16px 0" }}>
              No upcoming hearings
            </div>
          ) : (
            upcomingHearings.map((h) => {
              const colors = typeColor(h.type);
              const d = new Date(h.date + "T00:00:00");
              const isHearingToday = h.date === todayStr;
              return (
                <div
                  key={h.id}
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "flex-start",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: isHearingToday ? "#fefce8" : "#f8fafc",
                    border: `1px solid ${isHearingToday ? "#fde68a" : "#f1f5f9"}`,
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                  onClick={() => setSelectedDate(h.date)}
                >
                  <div
                    style={{
                      minWidth: "40px",
                      textAlign: "center",
                      background: isHearingToday ? GOLD : PRIMARY,
                      borderRadius: "8px",
                      padding: "4px 6px",
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ color: "#fff", fontSize: "16px", fontWeight: 700, lineHeight: 1 }}>
                      {d.getDate()}
                    </div>
                    <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "9px", fontWeight: 600 }}>
                      {MONTHS[d.getMonth()].slice(0, 3).toUpperCase()}
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: "#0f172a", fontSize: "13px", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {h.title}
                    </div>
                    <div style={{ color: "#64748b", fontSize: "11px" }}>
                      {h.courtName} • {h.time}
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: "11px" }}>{h.caseId}</div>
                  </div>
                  <span
                    style={{
                      background: colors.bg,
                      color: colors.text,
                      border: `1px solid ${colors.border}`,
                      borderRadius: "20px",
                      padding: "2px 8px",
                      fontSize: "10px",
                      fontWeight: 600,
                      textTransform: "capitalize",
                      flexShrink: 0,
                    }}
                  >
                    {h.type}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
