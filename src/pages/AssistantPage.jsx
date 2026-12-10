import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, MapPin, Send, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { useStadium } from '../context/useStadium';

const SUGGESTIONS = [
  'Which gate is less crowded right now?',
  'Where can I get vegetarian food?',
  'How do I reach the metro station?',
  'Where is the wheelchair accessible entrance?',
  'I need medical help',
  'Where is Gate 2?',
];

export default function AssistantPage() {
  const navigate = useNavigate();
  const { chatMessages, sendAssistantMessage, focusNodeOnMap, language } = useStadium();
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAssistantMessage(input);
    setInput('');
  };

  const handleShowOnMap = (nodeId) => {
    focusNodeOnMap(nodeId, true);
    navigate('/map');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-145px)] min-h-[540px] gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-sky-400" />
            Local-First AI Stadium Assistant
          </h2>
          <p className="text-xs text-slate-400">
            Intent Classification → Grounded Local Data & Decision Engine → Natural Response (
            {language})
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 self-start">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Online • Anti-Hallucination Guardrail Active
        </span>
      </div>

      {/* Chat Container */}
      <div className="flex-1 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[75%] rounded-2xl p-3.5 sm:p-4 space-y-2.5 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-lg shadow-blue-600/20'
                    : 'bg-slate-950/75 border border-sky-400/20 text-slate-100'
                }`}
              >
                {/* Assistant Metadata Badges */}
                {msg.role === 'assistant' && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                    {msg.intent && (
                      <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 text-sky-300">
                        Intent: {msg.intent}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                        msg.confidence === 'GUARDRAIL'
                          ? 'bg-amber-500/20 border-amber-400/30 text-amber-300'
                          : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      }`}
                    >
                      {msg.confidence === 'GUARDRAIL' ? (
                        <AlertCircle className="w-3 h-3" />
                      ) : (
                        <ShieldCheck className="w-3 h-3" />
                      )}
                      {msg.confidenceLabel}
                    </span>
                  </div>
                )}

                <p className="text-sm leading-relaxed">{msg.text}</p>

                {/* Explainable AI Bullets */}
                {msg.role === 'assistant' && msg.explanations?.length > 0 && (
                  <div className="pt-1.5 border-t border-white/10 space-y-1">
                    {msg.explanations.map((exp, i) => (
                      <p key={i} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-sky-400 shrink-0" />
                        <span>{exp}</span>
                      </p>
                    ))}
                  </div>
                )}

                {/* Inline Mini-Map Action Card matching mockup bottom-right panel */}
                {msg.role === 'assistant' && msg.mapTargetNodeId && (
                  <div className="mt-2 p-2.5 rounded-xl bg-gradient-to-r from-[#0d224f] to-[#0a1738] border border-sky-400/25 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-sky-200">
                      <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>Target Zone: {msg.mapTargetNodeId.replace('_', ' ')}</span>
                    </div>
                    <button
                      onClick={() => handleShowOnMap(msg.mapTargetNodeId)}
                      className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold transition cursor-pointer shrink-0"
                    >
                      Show on Map →
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Suggestion Chips */}
        <div className="pt-3 mt-3 border-t border-white/10 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => sendAssistantMessage(s)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-sky-500/20 border border-white/10 hover:border-sky-400/35 text-slate-300 hover:text-sky-200 transition cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Box */}
        <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about gates, crowd predictions, vegetarian food, metro, or accessibility..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-sky-400/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-lg shadow-sky-600/25 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
