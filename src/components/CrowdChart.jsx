import React from 'react';
import { CROWD_TIMELINE } from '../data/stadiumData';

export function OccupancyGauge({ percentage = 78 }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const strokeColor =
    percentage >= 75 ? '#ef4444' : percentage >= 55 ? '#22c55e' : '#38bdf8';

  return (
    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth="12"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-3xl font-extrabold text-white leading-none">
          {percentage}%
        </span>
        <span className="text-[11px] text-slate-300 mt-1 leading-tight">
          Overall
          <br />
          Occupancy
        </span>
      </div>
    </div>
  );
}

export function CrowdTimelineChart({ boost = 0 }) {
  const width = 340;
  const height = 148;
  const padL = 32;
  const padR = 14;
  const padT = 16;
  const padB = 24;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const points = CROWD_TIMELINE.map((pt, idx) => {
    const x = padL + (idx / (CROWD_TIMELINE.length - 1)) * plotW;
    const predVal = Math.min(99, pt.predicted + boost);
    const actVal = pt.actual !== null ? Math.min(99, pt.actual + boost) : null;
    const yPred = padT + plotH - (predVal / 100) * plotH;
    const yAct = actVal !== null ? padT + plotH - (actVal / 100) * plotH : null;
    return { ...pt, x, yPred, yAct, predVal, actVal };
  });

  const actualPts = points.filter((p) => p.yAct !== null);
  const actualPath = actualPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yAct.toFixed(1)}`)
    .join(' ');

  const areaPath =
    actualPath +
    ` L ${actualPts[actualPts.length - 1].x.toFixed(1)} ${padT + plotH} L ${actualPts[0].x.toFixed(1)} ${padT + plotH} Z`;

  const predPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yPred.toFixed(1)}`)
    .join(' ');

  const latestActual = actualPts[actualPts.length - 1];

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
        <defs>
          <linearGradient id="crowdAreaFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[0, 25, 50, 75, 100].map((val) => {
          const y = padT + plotH - (val / 100) * plotH;
          return (
            <g key={val}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="1"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="9"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* Area & Actual line */}
        <path d={areaPath} fill="url(#crowdAreaFill)" />
        <path
          d={predPath}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.8"
          strokeDasharray="4 4"
          opacity="0.75"
        />
        <path
          d={actualPath}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Points */}
        {actualPts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.yAct}
            r="3"
            fill="#fbbf24"
            stroke="#08122b"
            strokeWidth="1.5"
          />
        ))}

        {/* Current callout badge */}
        {latestActual && (
          <g transform={`translate(${latestActual.x - 16}, ${latestActual.yAct - 24})`}>
            <rect width="34" height="17" rx="5" fill="#fbbf24" />
            <text
              x="17"
              y="12"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="9.5"
              fontWeight="800"
            >
              {latestActual.actVal}%
            </text>
          </g>
        )}

        {/* X Axis labels */}
        {points
          .filter((_, idx) => idx % 2 === 0)
          .map((p, idx) => (
            <text
              key={idx}
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
            >
              {p.time}
            </text>
          ))}
      </svg>
      <div className="flex items-center justify-end gap-4 text-[11px] text-slate-400 mt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Live Occupancy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-b-2 border-dashed border-sky-400 inline-block" /> +10m Forecast
        </span>
      </div>
    </div>
  );
}
