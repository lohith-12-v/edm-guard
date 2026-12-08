import React, { useState } from 'react';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { processCopilotQuery, CopilotResponse } from '../../services/copilotEngine';
import { Bot, Send, Database, X, Maximize2, Minimize2 } from 'lucide-react';

interface AICopilotPanelProps {
  habitations: Habitation[];
  sites: RelocationSite[];
  isOpen: boolean;
  onClose: () => void;
  onGISAction?: (action: any) => void;
}

export const AICopilotPanel: React.FC<AICopilotPanelProps> = ({
  habitations,
  sites,
  isOpen,
  onClose,
  onGISAction,
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; text: string; responseObj?: CopilotResponse }[]>([
    {
      role: 'assistant',
      text: 'Hello! I am GeoGuard AI Assistant, grounded on live vulnerability indices, carrying capacity limits, and infrastructure networks. Ask me any natural-language GIS query or select a sample prompt below.',
      responseObj: processCopilotQuery('show urgent red zone habitations', habitations, sites)
    }
  ]);

  if (!isOpen) return null;

  const handleSend = (queryText?: string) => {
    const q = queryText || inputQuery;
    if (!q.trim()) return;

    const userMessage = { role: 'user' as const, text: q };
    const copilotRes = processCopilotQuery(q, habitations, sites);
    const botMessage = { role: 'assistant' as const, text: copilotRes.message, responseObj: copilotRes };

    setChatHistory((prev) => [...prev, userMessage, botMessage]);
    if (!queryText) setInputQuery('');

    if (copilotRes.gis_action && onGISAction) {
      onGISAction(copilotRes.gis_action);
    }
  };

  const samplePrompts = [
    'Show habitations with >80 flood risk near major rivers',
    'Explain why Chooralmala is classified P1 urgent relocation',
    'Find candidate sites with >30% spare carrying capacity',
    'Summarize current decision system state',
  ];

  return (
    <div className={`fixed z-50 bg-slate-900 border-l border-slate-800 shadow-2xl backdrop-blur-xl flex flex-col transition-all duration-300 ${
      isFullScreen ? 'inset-0' : 'top-0 right-0 bottom-0 w-full sm:w-[480px]'
    }`}>
      {/* Panel Header */}
      <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between bg-slate-900 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Bot className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-sm text-white">GeoGuard Copilot</h2>
            <p className="text-[10px] text-slate-400 flex items-center space-x-1">
              <span>Grounded Decision Intelligence</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">Active</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-slate-400">
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:text-white flex items-center justify-center transition"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Conversation Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] rounded-2xl p-4 space-y-3 ${
              msg.role === 'user'
                ? 'bg-brand-600 text-white rounded-br-none shadow-md'
                : 'bg-slate-850 border border-slate-800 text-slate-200 rounded-bl-none shadow-lg'
            }`}>
              <p className="leading-relaxed font-sans">{msg.text}</p>

              {/* Structured Data Table / Card Renderer */}
              {msg.responseObj?.structured_data && (
                <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-750 space-y-2 text-[11px]">
                  <span className="font-bold text-brand-300 block">{msg.responseObj.structured_data.title}</span>

                  {msg.responseObj.structured_data.type === 'habitation_table' && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-slate-300">
                        <thead className="border-b border-slate-800 text-[10px] text-slate-500 uppercase">
                          <tr>
                            <th className="py-1">Village</th>
                            <th className="py-1">District</th>
                            <th className="py-1">Priority</th>
                          </tr>
                        </thead>
                        <tbody>
                          {msg.responseObj.structured_data.items.slice(0, 5).map((item, idx) => (
                            <tr key={idx} className="border-b border-slate-800/50">
                              <td className="py-1 font-bold text-white">{item.name}</td>
                              <td className="py-1">{item.district}</td>
                              <td className="py-1 text-rose-400 font-bold">{item.priority}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {msg.responseObj.structured_data.type === 'rationale_card' && (
                    <div className="space-y-1.5">
                      {msg.responseObj.structured_data.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between border-b border-slate-800/50 pb-1">
                          <span className="text-slate-400">{item.label}:</span>
                          <span className="font-bold text-slate-200">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Data Citation Footer */}
                  <div className="text-[9px] text-slate-500 pt-1 flex items-center space-x-1 border-t border-slate-800">
                    <Database className="w-3 h-3 text-slate-600" />
                    <span>Citation: {msg.responseObj.data_citation}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Sample Prompts & Input Bar */}
      <div className="p-4 border-t border-slate-800 bg-slate-900 space-y-3 shrink-0">
        <div className="flex flex-wrap gap-1.5">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="text-[10px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-brand-600/30 text-slate-300 hover:text-brand-200 border border-slate-700 transition"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Ask GeoGuard AI Assistant..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <button
            onClick={() => handleSend()}
            className="absolute right-2 w-7 h-7 rounded-lg bg-brand-600 hover:bg-brand-500 text-white flex items-center justify-center transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
