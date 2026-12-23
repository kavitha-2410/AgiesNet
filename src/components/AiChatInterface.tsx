import {useEffect, useMemo, useRef, useState} from 'react';
import {Bot, RotateCcw, Send, Sparkles} from 'lucide-react';
import {
  generateMockCopilotReply,
  getCopilotStarterForDomains,
  getCopilotSuggestionsForDomains,
} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {cyberApi} from '../services/api';
import type {ChatMessage} from '../types/cyber';
import {DomainBadge, RiskScoreBadge} from './AlertBadges';
import {AiCopilotAvatar} from './CyberIllustrations';
import ExplainableAiPanel from './ExplainableAiPanel';

interface AiChatInterfaceProps {
  compact?: boolean;
  initialPrompt?: string;
}

export default function AiChatInterface({compact = false, initialPrompt}: AiChatInterfaceProps) {
  const {allowedDomains, isSuperAdmin, primaryDomain} = useAuth();
  const starterMessages = useMemo(
    () => getCopilotStarterForDomains(allowedDomains),
    [allowedDomains],
  );
  const suggestedQuestions = useMemo(
    () => getCopilotSuggestionsForDomains(allowedDomains),
    [allowedDomains],
  );

  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(starterMessages);
  }, [starterMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const now = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await cyberApi.chatCopilot(trimmed);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
        ...reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const reply = generateMockCopilotReply(trimmed, allowedDomains);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
        ...reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (initialPrompt) {
      sendMessage(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="glass-card flex h-full flex-col overflow-hidden rounded-2xl border border-blue-400/25">
      <div className="flex items-center justify-between gap-3 border-b hairline-divider bg-gradient-to-r from-indigo-950/60 via-blue-950/40 to-transparent px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10">
            <AiCopilotAvatar className="h-9 w-9" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-white">AI Copilot</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                <Sparkles className="h-2.5 w-2.5" /> XAI Connected
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isSuperAdmin
                ? 'Multi-Domain Explainable Security Assistant'
                : `${primaryDomain} Explainable Security Assistant`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMessages(starterMessages)}
          title="Reset conversation"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {!compact && <span>Reset</span>}
        </button>
      </div>

      <div
        className={`flex-1 space-y-4 overflow-y-auto p-4 sm:p-5 ${
          compact ? 'max-h-[340px]' : 'min-h-[380px] max-h-[580px]'
        }`}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.sender === 'ai' && (
              <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 sm:flex">
                <Bot className="h-4 w-4 text-cyan-300" />
              </div>
            )}

            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-indigo-950/50'
                  : 'border border-blue-400/20 bg-[#0d1938]/90 text-slate-100'
              }`}
            >
              <p>{msg.text}</p>

              {msg.highlights && msg.highlights.length > 0 && (
                <div className="mt-3 space-y-3">
                  {msg.highlights.map((item) => (
                    <div
                      key={item.title}
                      className="space-y-2.5 rounded-xl border border-white/10 bg-[#071028]/85 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-white">{item.title}</span>
                        <div className="flex items-center gap-1.5">
                          <DomainBadge domain={item.domain} />
                          <RiskScoreBadge score={item.riskScore} />
                        </div>
                      </div>
                      <p className="text-xs text-slate-300">{item.detail}</p>
                      {item.xai && <ExplainableAiPanel xai={item.xai} compact />}
                    </div>
                  ))}
                </div>
              )}

              {msg.followUpActions && msg.followUpActions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.followUpActions.map((action, idx) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => sendMessage(action)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        idx === 0
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110'
                          : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-2 text-right text-[10px] text-slate-400/80">{msg.timestamp}</p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2.5 text-xs text-cyan-300">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10">
              <Bot className="h-3.5 w-3.5 animate-pulse" />
            </div>
            <span>
              Analyzing {isSuperAdmin ? 'multi-domain' : primaryDomain} telemetry &amp; XAI signals...
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t hairline-divider bg-[#070e22]/85 px-4 pt-3 pb-2">
        <div className="flex flex-wrap gap-1.5">
          {suggestedQuestions.slice(0, compact ? 3 : 5).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200 transition-colors hover:border-cyan-400/50 hover:bg-blue-500/20 hover:text-white"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 border-t hairline-divider bg-[#060c1f] p-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isSuperAdmin
              ? 'Ask anything about alerts, domains, or XAI explanations...'
              : `Ask anything about ${primaryDomain} alerts or XAI explanations...`
          }
          className="flex-1 rounded-xl border border-blue-400/25 bg-[#0c1633] px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
          className="btn-primary-cyber inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
