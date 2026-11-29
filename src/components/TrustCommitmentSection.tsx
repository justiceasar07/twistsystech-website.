import React from 'react';
import { CheckCircle2, Quote, ShieldCheck } from 'lucide-react';
import type { TestimonialItem } from '../types/content';

interface TrustCommitmentSectionProps {
  showTestimonials: boolean;
  testimonials: TestimonialItem[];
  onRequestSupport: () => void;
}

const SERVICE_STANDARDS = [
  {
    title: 'Honest Diagnostics First',
    body: 'We diagnose the actual root cause before recommending repairs, component replacements, or software changes.',
  },
  {
    title: 'Clear Quotations Upfront',
    body: 'No hidden fees or unexpected surprises. You approve the scope and cost estimate before work proceeds.',
  },
  {
    title: 'Clean, Maintainable Work',
    body: 'Whether cabling an office network or upgrading a laptop, we leave systems tidy, documented, and dependable.',
  },
];

export const TrustCommitmentSection: React.FC<TrustCommitmentSectionProps> = ({
  showTestimonials,
  testimonials,
  onRequestSupport,
}) => {
  const verifiedPublicTestimonials = showTestimonials
    ? testimonials.filter((item) => item.published && !item.isSample)
    : [];

  if (verifiedPublicTestimonials.length > 0) {
    return (
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600">Client Feedback</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              What Our Clients Say
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {verifiedPublicTestimonials.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7"
              >
                <div>
                  <Quote className="h-6 w-6 text-blue-600" aria-hidden="true" />
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 border-t border-slate-100 pt-4">
                  <p className="font-display text-sm font-semibold text-slate-900">
                    {item.authorName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.roleOrContext}
                    {item.organization ? ` · ${item.organization}` : ''}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Service Commitment</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Committed to Reliable Service
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              We earn trust through real technical work, transparent pricing, and
              dependable follow-through rather than exaggerated claims. Verified client
              reviews are published here only after real engagements are completed.
            </p>
            <button
              type="button"
              onClick={onRequestSupport}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0B1120] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Start a Service Request
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-7">
            {SERVICE_STANDARDS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-[#F3F6FA]/70 p-6"
              >
                <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
