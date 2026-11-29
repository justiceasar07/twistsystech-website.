import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  User,
  X,
} from 'lucide-react';
import { ALLOWED_CHAT_MODELS, type ChatModelId, type ChatTurn } from '../utils/chat';

interface SupportChatbotProps {
  onNavigateContact: () => void;
}

const STARTER_PROMPTS = [
  'What IT services do you offer in Ghana?',
  'My laptop is very slow — what upgrades help?',
  'What are your operating and Saturday emergency hours?',
  'Can you set up Wi-Fi and LAN for a small office?',
];

const INITIAL_GREETING: ChatTurn = {
  role: 'model',
  text: 'Hello! I am the Twistsystech IT Support Advisor. Ask me about computer repairs, Wi-Fi & networking, business IT setups, software installation, or our Sunday – Friday and Emergency Saturday Support (6:00 PM – 9:00 PM) hours.',
};

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    const isBullet = /^\*\s+/.test(trimmed) || /^-\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^(\*|-)\s+/, '') : line;
    return (
      <span
        key={lineIdx}
        className={`block ${lineIdx > 0 ? 'mt-1.5' : ''} ${isBullet ? 'pl-3 relative' : ''}`}
      >
        {isBullet && (
          <span aria-hidden="true" className="absolute left-0 top-0 text-blue-500">
            •
          </span>
        )}
        {renderInlineBold(content)}
      </span>
    );
  });
}

export const SupportChatbot: React.FC<SupportChatbotProps> = ({
  onNavigateContact,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState<ChatModelId>('gemini-4-hydrogen');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setErrorMsg('');
    const historyForApi = messages.slice(1); // omit static UI greeting from Gemini turn history
    const updatedMessages: ChatTurn[] = [
      ...messages,
      { role: 'user', text: trimmed },
    ];
    setMessages(updatedMessages);
    setInput('');
    setSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          model: selectedModel,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Could not reach the IT assistant.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: data.reply },
      ]);
    } catch {
      setErrorMsg('Network error while contacting the IT assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleResetChat = () => {
    setMessages([INITIAL_GREETING]);
    setErrorMsg('');
  };

  return (
    <>
      {/* Floating IT Assistant Launcher Button */}
      <div className="fixed right-20 bottom-5 z-40 sm:right-40">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close Twistsystech IT Assistant' : 'Open Twistsystech IT Assistant'}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-700 bg-[#0B1120] px-4 text-sm font-semibold text-white shadow-lg transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Bot className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">IT Assistant</span>
        </button>
      </div>

      {/* Multi-Turn Chat Drawer / Dialog */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Twistsystech IT Support Assistant"
          className="fixed right-4 bottom-20 z-50 flex h-[min(560px,calc(100vh-7rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#0B1120] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 text-cyan-400">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-bold text-white">
                  Twistsystech IT Advisor
                </h2>
                <p className="truncate text-[11px] text-slate-300">
                  Troubleshooting · Services · Quotes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close IT Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Model Mode Selector */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#F3F6FA] px-4 py-2">
            <span className="text-[11px] font-semibold text-slate-600">Response Mode</span>
            <div className="flex items-center gap-1 rounded-lg bg-white p-0.5 border border-slate-200">
              {(Object.keys(ALLOWED_CHAT_MODELS) as ChatModelId[]).map((modelId) => {
                const active = selectedModel === modelId;
                return (
                  <button
                    key={modelId}
                    type="button"
                    onClick={() => setSelectedModel(modelId)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {modelId === 'gemini-4-hydrogen' ? 'Standard' : 'Fast'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Message Thread */}
          <div
            className="flex-1 space-y-4 overflow-y-auto bg-white p-4"
            aria-live="polite"
          >
            {messages.map((turn, idx) => {
              const isUser = turn.role === 'user';
              return (
                <div
                  key={`${idx}-${turn.role}`}
                  className={`flex items-start gap-2.5 ${
                    isUser ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#F3F6FA] text-slate-700 border border-slate-200'
                    }`}
                    aria-hidden="true"
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-[#F3F6FA] text-slate-800'
                    }`}
                  >
                    {renderFormattedMessage(turn.text)}
                  </div>
                </div>
              );
            })}

            {messages.length === 1 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-slate-500">Suggested questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" aria-hidden="true" />
                <span>Thinking...</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input & Handoff Footer */}
          <div className="border-t border-slate-200 bg-[#F3F6FA] p-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="chatbot-input" className="sr-only">
                Ask Twistsystech IT Assistant
              </label>
              <input
                id="chatbot-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your IT question..."
                maxLength={1500}
                disabled={sending}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send chat message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Need hands-on service?</span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigateContact();
                }}
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Open Service Request Form
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
