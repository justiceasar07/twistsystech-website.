import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../utils/whatsapp';

interface CtaBannerProps {
  whatsappNumber: string;
  onRequestSupport: () => void;
  onOpenWhatsAppFallback: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  whatsappNumber,
  onRequestSupport,
  onOpenWhatsAppFallback,
}) => {
  const wa = buildWhatsAppLink(whatsappNumber, 'general');

  return (
    <section className="relative overflow-hidden bg-[#0B1120] py-20 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Need Reliable IT Support? Let&rsquo;s Get Your Technology Working.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
          Whether you&rsquo;re dealing with a technical issue, setting up a new computer,
          upgrading your network, or looking for IT support for your business, Twistsystech
          is ready to help.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onRequestSupport}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>Request IT Support</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {wa.configured ? (
            <a
              href={wa.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-slate-500 hover:bg-slate-800"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenWhatsAppFallback}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-slate-500 hover:bg-slate-800"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
