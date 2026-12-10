import React, { useState } from 'react';
import { Accessibility, Minus, Plus, RotateCcw } from 'lucide-react';
import { STADIUM_EDGES } from '../data/stadiumData';
import { getCrowdLevel } from '../engine/stadiumEngine';

const TYPE_STYLE = {
  gate: { label: 'Gates', badge: 'G', bg: '#2563eb' },
  food: { label: 'Food Stalls', badge: 'F', bg: '#16a34a' },
  washroom: { label: 'Washrooms', badge: 'W', bg: '#eab308' },
  medical: { label: 'Medical', badge: '+', bg: '#dc2626' },
  parking: { label: 'Parking', badge: 'P', bg: '#4f46e5' },
  transport: { label: 'Metro', badge: 'M', bg: '#0891b2' },
  stand: { label: 'Stands', badge: 'S', bg: '#64748b' },
};

export default function StadiumDigitalTwin({
  stadiumState,
  activeRoute,
  selectedNodeId,
  onSelectNode,
  compact = false,
  filter = 'all',
}) {
  const [zoom, setZoom] = useState(1);

  const routeEdgeKeys = new Set();
  if (activeRoute && !activeRoute.unreachable && activeRoute.path?.length > 1) {
    for (let i = 0; i < activeRoute.path.length - 1; i++) {
      const a = activeRoute.path[i];
      const b = activeRoute.path[i + 1];
      routeEdgeKeys.add(`${a}-${b}`);
      routeEdgeKeys.add(`${b}-${a}`);
    }
  }

  const routeNodeSet = new Set(activeRoute?.path || []);
  const nodeMap = new Map(stadiumState.nodes.map((n) => [n.id, n]));

  const visibleNodes = stadiumState.nodes.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'parking') return n.type === 'parking' || n.type === 'transport';
    if (filter === 'accessible') return n.accessible;
    return n.type === filter;
  });

  const standDensity = (id) => nodeMap.get(id)?.predictedDensity10m ?? 45;

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl bg-gradient-to-br from-[#07142e] via-[#0a1d42] to-[#061026] border border-sky-400/20">
      {/* Subtle Blueprint Grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(rgba(56,189,248,0.35) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* SVG Stadium Digital Twin */}
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 1000 620"
          className="w-full h-full transition-transform duration-200 select-none"
          style={{ transform: `scale(${zoom})` }}
        >
          <defs>
            <radialGradient id="pitchGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#15803d" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#14532d" stopOpacity="0.95" />
            </radialGradient>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>

          {/* Outer Stadium Apron */}
          <ellipse
            cx="500"
            cy="310"
            rx="410"
            ry="245"
            fill="rgba(15, 32, 72, 0.72)"
            stroke="rgba(56, 189, 248, 0.35)"
            strokeWidth="2.5"
          />

          {/* Concourse Ring */}
          <ellipse
            cx="500"
            cy="310"
            rx="340"
            ry="200"
            fill="rgba(22, 46, 98, 0.55)"
            stroke="rgba(148, 163, 184, 0.25)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Stand Density Arcs */}
          <path
            d="M 270 175 Q 500 95 730 175"
            fill="none"
            stroke={getCrowdLevel(standDensity('SEC_101')).color}
            strokeWidth="16"
            strokeOpacity="0.35"
            strokeLinecap="round"
          />
          <path
            d="M 755 200 Q 825 310 755 420"
            fill="none"
            stroke={getCrowdLevel(standDensity('SEC_104')).color}
            strokeWidth="16"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />
          <path
            d="M 270 445 Q 500 525 730 445"
            fill="none"
            stroke={getCrowdLevel(standDensity('SEC_108')).color}
            strokeWidth="16"
            strokeOpacity="0.35"
            strokeLinecap="round"
          />
          <path
            d="M 245 200 Q 175 310 245 420"
            fill="none"
            stroke={getCrowdLevel(standDensity('SEC_112')).color}
            strokeWidth="16"
            strokeOpacity="0.35"
            strokeLinecap="round"
          />

          {/* Cricket Ground / Outfield */}
          <ellipse
            cx="500"
            cy="310"
            rx="200"
            ry="120"
            fill="url(#pitchGlow)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="2"
          />
          {/* 30-yard circle */}
          <ellipse
            cx="500"
            cy="310"
            rx="115"
            ry="70"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {/* Central Cricket Pitch */}
          <rect
            x="488"
            y="272"
            width="24"
            height="76"
            rx="3"
            fill="#d6b47c"
            stroke="#fef3c7"
            strokeWidth="1"
          />
          <text
            x="500"
            y="314"
            textAnchor="middle"
            fill="#1e293b"
            fontSize="9"
            fontWeight="700"
          >
            PITCH
          </text>

          {/* Walkable Concourse Edges */}
          {STADIUM_EDGES.map((edge, idx) => {
            const u = nodeMap.get(edge.from);
            const v = nodeMap.get(edge.to);
            if (!u || !v) return null;
            const isActive = routeEdgeKeys.has(`${edge.from}-${edge.to}`);
            return (
              <g key={idx}>
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke={
                    isActive
                      ? '#38bdf8'
                      : !edge.accessible
                        ? 'rgba(244, 63, 94, 0.25)'
                        : 'rgba(148, 163, 184, 0.22)'
                  }
                  strokeWidth={isActive ? 6 : 2}
                  strokeDasharray={isActive ? '10 5' : !edge.accessible ? '4 4' : undefined}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Nodes / Pins */}
          {visibleNodes.map((node) => {
            const style = TYPE_STYLE[node.type] || TYPE_STYLE.stand;
            const crowd = getCrowdLevel(node.predictedDensity10m);
            const isSelected = selectedNodeId === node.id;
            const isInRoute = routeNodeSet.has(node.id);
            const pinRadius = compact ? 15 : 17;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode && onSelectNode(node.id)}
                className="cursor-pointer group"
              >
                {/* Halo for selected or route endpoint */}
                {(isSelected || isInRoute) && (
                  <circle
                    r={pinRadius + 8}
                    fill="none"
                    stroke={isSelected ? '#38bdf8' : '#22d3ee'}
                    strokeWidth="2.5"
                    strokeOpacity="0.85"
                  />
                )}

                {/* Crowd Status Ring */}
                <circle
                  r={pinRadius + 3}
                  fill="#08122b"
                  stroke={node.isClosed ? '#ef4444' : crowd.color}
                  strokeWidth="3"
                />

                {/* Pin Body */}
                <circle
                  r={pinRadius}
                  fill={node.isClosed ? '#991b1b' : style.bg}
                />

                <text
                  y="4"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="800"
                >
                  {node.isClosed ? 'X' : style.badge}
                </text>

                {/* Label pill */}
                <g transform={`translate(0, ${pinRadius + 15})`}>
                  <rect
                    x="-44"
                    y="-10"
                    width="88"
                    height="18"
                    rx="6"
                    fill="rgba(6, 12, 29, 0.9)"
                    stroke={isSelected ? '#38bdf8' : 'rgba(255,255,255,0.14)'}
                    strokeWidth="1"
                  />
                  <text
                    y="2.5"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {node.shortName}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Zoom Controls (Bottom-Left) */}
      <div className="absolute bottom-3 left-3 flex flex-col gap-1 bg-slate-950/85 border border-white/15 rounded-xl p-1 backdrop-blur-md">
        <button
          onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
          title="Zoom in"
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}
          title="Zoom out"
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom(1)}
          title="Reset zoom"
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Legend (Bottom-Right) */}
      <div className="absolute bottom-3 right-3 bg-slate-950/85 border border-white/15 rounded-xl px-3 py-2 backdrop-blur-md text-[11px] space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
          <span className="text-slate-200">Gates</span>
          <span className="w-2.5 h-2.5 rounded-full bg-green-600 inline-block ml-2" />
          <span className="text-slate-200">Food</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" />
          <span className="text-slate-200">Washrooms</span>
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block ml-1" />
          <span className="text-slate-200">Medical</span>
        </div>
        <div className="flex items-center gap-2 pt-0.5 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          <span className="text-slate-400">Low</span>
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="text-slate-400">Med</span>
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
          <span className="text-slate-400">High</span>
        </div>
      </div>

      {/* Accessibility tag top-left */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-sky-400/25 text-[11px] text-sky-200">
        <Accessibility className="w-3.5 h-3.5 text-sky-400" />
        <span>2D Digital Twin • Click any pin</span>
      </div>
    </div>
  );
}
