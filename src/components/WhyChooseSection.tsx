import React from 'react';
import {
  ClipboardCheck,
  Handshake,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { WhyChooseItem } from '../types/content';

interface WhyChooseSectionProps {
  items: WhyChooseItem[];
}

const ICONS: Record<string, React.FC<{ className?: string }>> = {
  ShieldCheck,
  Users,
  Wrench,
  ClipboardCheck,
  Wallet,
  Handshake,
};

export const WhyChooseSection: React.FC<WhyChooseSectionProps> = ({ items }) => {
  return (
    <section className="border-y border-slate-200/80 bg-[#F3F6FA] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-600">Why Choose Twistsystech</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Dependable Technical Care Without Guesswork
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            We combine technical competence with straightforward communication so individuals
            and businesses in Ghana can rely on their systems every day.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = ICONS[item.iconName] || ShieldCheck;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
