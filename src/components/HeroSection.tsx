import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Server,
} from 'lucide-react';
import type { AppRoute } from '../utils/routing';

interface HeroSectionProps {
  onNavigate: (route: AppRoute) => void;
  locationLabel: string;
}

const TRUST_ITEMS = [
  {
    title: 'Reliable Technical Support',
    detail: 'Structured diagnostics and dependable repairs',
    Icon: ShieldCheck,
  },
  {
    title: 'Professional Service',
    detail: 'Clear communication and transparent guidance',
    Icon: CheckCircle2,
  },
  {
    title: 'Business-Focused Solutions',
    detail: 'Built for Ghanaian SMEs, offices, and institutions',
    Icon: Building2,
  },
  {
    title: 'Responsive Assistance',
    detail: 'Remote troubleshooting and on-site dispatch',
    Icon: Clock,
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  locationLabel,
}) => {
  return (
    <section className="relative overflow-hidden bg-[#0B1120] text-white">
      {/* Subtle architectural grid texture */}
      <div aria-hidden="true" className="tech-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[520px] rounded-full bg-blue-600/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium tracking-wide text-cyan-400">
              Your Trusted Technology Partner · {locationLabel}
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold leading-[1.1] tracking-tight text-white">
              Technology That Works. Solutions That Move You Forward.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Twistsystech delivers reliable IT support, computer solutions, networking,
              installations, and technology services that help individuals and businesses
              stay connected, secure, and productive.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span>Get IT Support</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-500 hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Explore Our Services
              </button>
            </div>
          </div>

          {/* Right Media Carrier */}
          <div className="lg:col-span-6">
            <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] sm:h-96 lg:h-full lg:min-h-[410px]">
              <img
                src="/src/assets/images/hero_it_infrastructure_1795944768040.jpg"
                alt="Twistsystech IT infrastructure workstation and structured enterprise server cabinet"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              {/* Measured contrast scrim + structural fallback backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/85 via-[#0B1120]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-5 text-sm text-slate-200">
                <div className="flex items-center gap-3">
                  <Server className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span className="font-medium">
                    IT Support · Networking · Hardware · Business Infrastructure
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Trust / Value Strip below Hero split */}
        <div className="mt-14 border-t border-slate-800/90 pt-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.Icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-cyan-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-semibold text-white">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
