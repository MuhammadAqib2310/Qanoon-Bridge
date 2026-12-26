"use client";
import React, { useEffect, useRef, useState } from "react";
import { Star, Briefcase, MapPin, Award } from "lucide-react";

interface Lawyer {
  name: string;
  specialization: string;
  service_city: string;
  rating: number;
  experience_years: number;
  cases_handled: number;
}

interface LawyerMatchScoreProps {
  lawyer: Lawyer;
  caseCategory: string;
}

function computeScore(lawyer: Lawyer, caseCategory: string): {
  total: number;
  specializationScore: number;
  locationScore: number;
  ratingScore: number;
  experienceScore: number;
} {
  // Specialization match (40 pts)
  const specLower = lawyer.specialization.toLowerCase();
  const catLower = caseCategory.toLowerCase();
  let specializationScore = 0;
  if (specLower === catLower) {
    specializationScore = 40;
  } else if (specLower.includes(catLower) || catLower.includes(specLower)) {
    specializationScore = 28;
  } else {
    // Partial keyword match
    const specWords = specLower.split(/[\s,/]+/);
    const catWords = catLower.split(/[\s,/]+/);
    const hasMatch = specWords.some((w) => catWords.includes(w));
    specializationScore = hasMatch ? 16 : 5;
  }

  // Location proximity (30 pts) – simplified: same city = full, else partial
  const cityLower = lawyer.service_city.toLowerCase();
  const locationScore = cityLower.includes("all") || cityLower.includes("pakistan") ? 30 : 20;

  // Rating (20 pts) – rating is 0-5
  const ratingScore = Math.round((Math.min(lawyer.rating, 5) / 5) * 20);

  // Experience (10 pts) – capped at 20 years
  const experienceScore = Math.round((Math.min(lawyer.experience_years, 20) / 20) * 10);

  const total = Math.min(100, specializationScore + locationScore + ratingScore + experienceScore);

  return { total, specializationScore, locationScore, ratingScore, experienceScore };
}

function scoreColor(score: number): string {
  if (score >= 80) return "#16a34a";
  if (score >= 60) return "#d97706";
  return "#dc2626";
}

function scoreLabel(score: number): string {
  if (score >= 80) return "Excellent Match";
  if (score >= 60) return "Good Match";
  return "Partial Match";
}

interface AnimatedRingProps {
  score: number;
  color: string;
}

function AnimatedRing({ score, color }: AnimatedRingProps) {
  const [displayed, setDisplayed] = useState(0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;

  useEffect(() => {
    let start: number | null = null;
    const duration = 900;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setDisplayed(Math.round(progress * score));
      if (progress < 1) requestAnimationFrame(animate);
    };
    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <svg width="110" height="110" viewBox="0 0 110 110" aria-label={`Match score: ${score}%`}>
      {/* Background ring */}
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="9"
      />
      {/* Score ring */}
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 55 55)"
        style={{ transition: "stroke-dashoffset 0.05s linear" }}
      />
      {/* Score text */}
      <text
        x="55"
        y="51"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize="20"
        fontWeight="700"
        fontFamily="inherit"
      >
        {displayed}
      </text>
      <text
        x="55"
        y="67"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#94a3b8"
        fontSize="10"
        fontFamily="inherit"
      >
        / 100
      </text>
    </svg>
  );
}

interface ScoreBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
  icon: React.ReactNode;
}

function ScoreBar({ label, value, max, color, icon }: ScoreBarProps) {
  const [width, setWidth] = useState(0);
  const pct = Math.round((value / max) * 100);

  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 100);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          {icon}
          <span style={{ fontSize: "12px", color: "#475569", fontWeight: 500 }}>{label}</span>
        </div>
        <span style={{ fontSize: "12px", fontWeight: 700, color }}>
          {value}/{max}
        </span>
      </div>
      <div
        style={{
          height: "6px",
          borderRadius: "3px",
          background: "#f1f5f9",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${width}%`,
            background: color,
            borderRadius: "3px",
            transition: "width 0.7s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </div>
    </div>
  );
}

export default function LawyerMatchScore({ lawyer, caseCategory }: LawyerMatchScoreProps) {
  const { total, specializationScore, locationScore, ratingScore, experienceScore } =
    computeScore(lawyer, caseCategory);
  const color = scoreColor(total);
  const label = scoreLabel(total);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: "0 4px 20px rgba(15,23,42,0.09)",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        maxWidth: "340px",
        width: "100%",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #0F766E 0%, #0D9488 100%)",
          padding: "14px 18px",
        }}
      >
        <div style={{ color: "#fff", fontWeight: 700, fontSize: "15px" }}>{lawyer.name}</div>
        <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px", marginTop: "2px" }}>
          {lawyer.specialization}
        </div>
        <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <MapPin size={11} color="rgba(255,255,255,0.75)" />
            <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "11px" }}>
              {lawyer.service_city}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Star size={11} color="#fbbf24" fill="#fbbf24" />
            <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "11px" }}>
              {parseFloat(lawyer.rating as any).toFixed(1)}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Briefcase size={11} color="rgba(255,255,255,0.75)" />
            <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "11px" }}>
              {lawyer.experience_years}y exp
            </span>
          </div>
        </div>
      </div>

      {/* Score Section */}
      <div style={{ padding: "18px 20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            marginBottom: "18px",
          }}
        >
          <AnimatedRing score={total} color={color} />
          <div>
            <div
              style={{
                fontSize: "11px",
                color: "#94a3b8",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "4px",
              }}
            >
              Match for {caseCategory}
            </div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: 800,
                color,
                lineHeight: 1.1,
              }}
            >
              {label}
            </div>
            <div
              style={{
                marginTop: "8px",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                background: color + "18",
                border: `1px solid ${color}40`,
                borderRadius: "20px",
                padding: "3px 10px",
              }}
            >
              <Award size={11} color={color} />
              <span style={{ fontSize: "11px", color, fontWeight: 600 }}>
                {lawyer.cases_handled} cases handled
              </span>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div
          style={{
            borderTop: "1px solid #f1f5f9",
            paddingTop: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "2px" }}>
            Score Breakdown
          </div>
          <ScoreBar
            label="Specialization"
            value={specializationScore}
            max={40}
            color={scoreColor(specializationScore / 40 * 100)}
            icon={<Briefcase size={12} color="#64748b" />}
          />
          <ScoreBar
            label="Location"
            value={locationScore}
            max={30}
            color={scoreColor(locationScore / 30 * 100)}
            icon={<MapPin size={12} color="#64748b" />}
          />
          <ScoreBar
            label="Rating"
            value={ratingScore}
            max={20}
            color={scoreColor(ratingScore / 20 * 100)}
            icon={<Star size={12} color="#64748b" />}
          />
          <ScoreBar
            label="Experience"
            value={experienceScore}
            max={10}
            color={scoreColor(experienceScore / 10 * 100)}
            icon={<Award size={12} color="#64748b" />}
          />
        </div>
      </div>
    </div>
  );
}
