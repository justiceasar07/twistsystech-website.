import React from 'react';
import type { ProcessStep } from '../types/content';

interface ProcessSectionProps {
  steps: ProcessStep[];
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({ steps }) => {
  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-600">How We Work</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            From Technical Issue to Working Solution in Four Clear Steps
          </h2>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Subtle desktop connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-9 right-12 left-12 hidden h-px bg-slate-200 lg:block"
          />

          {steps.map((step) => (
            <div
              key={step.stepNumber}
              className="relative rounded-2xl border border-slate-200 bg-white p-7"
            >
              <div className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1120] font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                {step.stepNumber}
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
