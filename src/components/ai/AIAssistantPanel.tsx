import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useAIStore } from '@/stores/useAIStore';
import { SUGGESTED_AI_PROMPTS } from '@/services/mockAiService';
import { AIResponseCard } from './AIResponseCard';

interface AIAssistantPanelProps {
  embeddedFullWidth?: boolean;
}

export function AIAssistantPanel({ embeddedFullWidth = false }: AIAssistantPanelProps) {
  const messages = useAIStore((s) => s.messages);
  const isGenerating = useAIStore((s) => s.isGenerating);
  const sendPrompt = useAIStore((s) => s.sendPrompt);
  const clearHistory = useAIStore((s) => s.clearHistory);

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;
    const prompt = input;
    setInput('');
    await sendPrompt(prompt);
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#101318] ${
        embeddedFullWidth ? 'w-full' : 'w-80 shrink-0 border-l border-white/[0.08] xl:w-96'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-100">CircuitMind AI</h3>
            <p className="text-[10px] text-slate-400">Natural-language hardware architect</p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearHistory}
          title="Reset conversation"
          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Chat Stream */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl border p-3 ${
              msg.role === 'user'
                ? 'ml-6 border-cyan-500/30 bg-cyan-500/10 text-slate-100'
                : 'border-white/[0.08] bg-[#151921] text-slate-200'
            }`}
          >
            <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-slate-400">
              <span>{msg.role === 'user' ? 'Engineer' : 'CircuitMind AI'}</span>
              <span>
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">{msg.content}</p>
            {msg.payload && <AIResponseCard payload={msg.payload} />}
          </div>
        ))}

        {isGenerating && (
          <div className="flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-[#151921] px-3 py-2.5 text-xs text-cyan-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Synthesizing hardware topology & power budget...</span>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="border-t border-white/[0.06] px-3 py-2">
        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
          Suggested Prompts
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_AI_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isGenerating}
              onClick={() => sendPrompt(prompt)}
              className="rounded-md border border-white/[0.08] bg-[#151921] px-2 py-1 text-left text-[10px] text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="border-t border-white/[0.08] p-3">
        <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-[#0b0d10] p-2 focus-within:border-cyan-500/50">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder='Describe hardware, e.g. "Build a smart robotic arm with four servo motors."'
            className="w-full resize-none bg-transparent text-xs text-slate-100 placeholder-slate-500 outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500 text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-40"
            title="Send hardware prompt"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
