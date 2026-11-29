import React, { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppLink,
  mapServiceLabelToKey,
  type WhatsAppServiceKey,
} from '../utils/whatsapp';

interface WhatsAppWidgetProps {
  whatsappNumber: string;
  isModalOpen: boolean;
  initialTopic?: string;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onNavigateContact: () => void;
}

const QUICK_TOPICS: { key: WhatsAppServiceKey; label: string }[] = [
  { key: 'general', label: 'General IT Enquiry' },
  { key: 'it-support', label: 'IT Support' },
  { key: 'computer-repair', label: 'Computer & Laptop Repair' },
  { key: 'networking', label: 'Networking & Wi-Fi' },
  { key: 'business-it', label: 'Business IT Solutions' },
];

export const WhatsAppWidget: React.FC<WhatsAppWidgetProps> = ({
  whatsappNumber,
  isModalOpen,
  initialTopic,
  onOpenModal,
  onCloseModal,
  onNavigateContact,
}) => {
  const [selectedKey, setSelectedKey] = useState<WhatsAppServiceKey>(
    initialTopic ? mapServiceLabelToKey(initialTopic) : 'general',
  );
  const [copied, setCopied] = useState(false);

  const activeKey = initialTopic ? mapServiceLabelToKey(initialTopic) : selectedKey;
  const wa = buildWhatsAppLink(whatsappNumber, activeKey);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(wa.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {/* Non-intrusive Floating WhatsApp Button */}
      <div className="fixed right-5 bottom-5 z-40">
        {wa.configured ? (
          <a
            href={wa.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Twistsystech on WhatsApp"
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-slate-950 shadow-lg transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenModal}
            aria-label="Open Twistsystech WhatsApp assistant"
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-slate-950 shadow-lg transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
          </button>
        )}
      </div>

      {/* WhatsApp Service Selector & Launch Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-modal-title"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close WhatsApp dialog"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#128C7E]">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="whatsapp-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Chat on WhatsApp
                </h2>
                <p className="text-xs text-slate-500">
                  Select a topic to prepare your message
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() => setSelectedKey(topic.key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeKey === topic.key
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {topic.label}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-[#F3F6FA] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Pre-filled message
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-800">{wa.message}</p>
            </div>

            {!wa.configured && (
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                WhatsApp business number is currently set to{' '}
                <span className="font-mono">{wa.displayNumber}</span>. Add your live
                country-coded number in Owner Studio or{' '}
                <span className="font-mono">src/data/defaultContent.ts</span> to enable
                one-tap direct chat.
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {wa.configured ? (
                <a
                  href={wa.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-95"
                >
                  <span>Open WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCloseModal();
                    onNavigateContact();
                  }}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Use Contact Form Instead
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
