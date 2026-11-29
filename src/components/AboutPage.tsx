import React from 'react';
import { ArrowRight, CalendarClock, ClockAlert, Compass, Target } from 'lucide-react';
import type { ProcessStep } from '../types/content';
import { ProcessSection } from './ProcessSection';

interface AboutPageProps {
  processSteps: ProcessStep[];
  onNavigateContact: () => void;
}

const CORE_VALUES = [
  {
    title: 'Reliability',
    description: 'Consistent follow-through and solutions engineered to work when you need them.',
  },
  {
    title: 'Integrity',
    description: 'Honest diagnostics, fair recommendations, and respectful handling of your devices and data.',
  },
  {
    title: 'Innovation',
    description: 'Applying modern, practical tools and infrastructure practices tailored to Ghana.',
  },
  {
    title: 'Professionalism',
    description: 'Clear communication, punctual coordination, and clean technical execution.',
  },
  {
    title: 'Customer Satisfaction',
    description: 'Every service ends only when the user understands and trusts the result.',
  },
  {
    title: 'Continuous Learning',
    description: 'Staying current with evolving operating systems, hardware, and network standards.',
  },
  {
    title: 'Excellence',
    description: 'Attention to detail across wiring, hardware care, configuration, and support.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({
  processSteps,
  onNavigateContact,
}) => {
  return (
    <div>
      {/* Dark Page Header */}
      <section className="bg-[#0B1120] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-cyan-400">About Twistsystech · Ghana</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
            Technology Made Simple. Reliable. Accessible.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Your Trusted Technology Partner for individuals, startups, SMEs, offices,
            schools, churches, and NGOs across Ghana.
          </p>
        </div>
      </section>

      {/* Story + Documentary Visual */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 text-base leading-relaxed text-slate-600 lg:col-span-6">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Practical IT Support Built Around Real People and Businesses
              </h2>
              <p>
                Twistsystech is an emerging technology services company dedicated to helping
                individuals, businesses, and organizations solve technology challenges through
                reliable IT support, computer services, networking, installations, and
                practical technology solutions.
              </p>
              <p>
                Our goal is to make technology easier to use, more reliable, and more
                accessible by delivering dependable technical support and services that help
                our customers work smarter and stay connected.
              </p>
              <p>
                Whether you need assistance setting up a computer, troubleshooting technical
                problems, upgrading your systems, establishing a network, or improving your
                IT infrastructure, Twistsystech is committed to providing professional,
                customer-focused service.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <span>Discuss Your IT Needs</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                <img
                  src="/src/assets/images/about_it_consultation_1795944767084.jpg"
                  alt="Twistsystech IT specialist reviewing network infrastructure plans with a client in Ghana"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#F3F6FA] p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900">Our Mission</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">
                To provide reliable, accessible, and innovative technology solutions that
                empower individuals and businesses to operate efficiently, securely, and
                confidently.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#0B1120] p-8 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-white">Our Vision</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                To become a trusted technology solutions provider recognized for delivering
                dependable IT services, innovation, and exceptional customer experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Hours & Support Availability */}
      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600">Support Availability</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
              Operating Hours &amp; Emergency Coverage
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Scheduled support runs six days a week across remote and on-site engagements,
              with dedicated Saturday evening emergency availability.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#F3F6FA] p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-slate-900">
                Regular Business Hours
              </h3>
              <p className="mt-2 font-display text-lg font-semibold text-blue-700">
                Sunday – Friday
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Standard diagnostics, computer &amp; laptop repairs, office networking setups,
                software installations, and business IT consultations across Ghana.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#0B1120] p-8 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                <ClockAlert className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-white">
                Emergency Saturday Support
              </h3>
              <p className="mt-2 font-mono text-lg font-semibold text-cyan-400 tabular-nums">
                6:00 PM – 9:00 PM
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Special weekend assistance reserved for urgent system outages, critical
                network faults, and time-sensitive technical issues.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-y border-slate-200/80 bg-[#F3F6FA] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600">Our Core Values</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
              Principles That Guide Every Engagement
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="font-mono text-xs font-medium text-blue-600 tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProcessSection steps={processSteps} />
    </div>
  );
};
