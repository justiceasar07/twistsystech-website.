import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  Cpu,
  HardDrive,
  Headphones,
  Laptop,
  Network,
  ServerCog,
  Shield,
  MessageCircle,
  X,
} from 'lucide-react';
import type { ServiceItem, ServiceSlug } from '../types/content';
import { buildWhatsAppLink, mapServiceLabelToKey } from '../utils/whatsapp';

interface ServicesSectionProps {
  services: ServiceItem[];
  whatsappNumber: string;
  compactHomeView?: boolean;
  onRequestService: (serviceTitle: string) => void;
  onViewAllServices?: () => void;
}

const SERVICE_ICONS: Record<ServiceSlug, React.FC<{ className?: string }>> = {
  'it-support': Headphones,
  'computer-repair': Laptop,
  networking: Network,
  'software-installation': HardDrive,
  'hardware-upgrades': Cpu,
  'business-it': ServerCog,
  cybersecurity: Shield,
  'cctv-smart': Camera,
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  whatsappNumber,
  compactHomeView = false,
  onRequestService,
  onViewAllServices,
}) => {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  return (
    <section id="services" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600">Our Services</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Technology Solutions Built Around Your Needs
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              We provide practical, reliable, and affordable IT solutions designed to keep
              your devices, systems, and business operations running smoothly.
            </p>
          </div>

          {compactHomeView && onViewAllServices && (
            <button
              type="button"
              onClick={onViewAllServices}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 whitespace-nowrap shrink-0 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 md:self-auto"
            >
              <span>Explore All Services</span>
              <ArrowRight className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Asymmetric Bento / Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.slug] || Headphones;
            const isLeadCard = idx === 0 && compactHomeView;

            return (
              <article
                key={service.id}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors duration-150 hover:border-blue-300 ${
                  isLeadCard ? 'lg:col-span-2 bg-[#F3F6FA]/60' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-[#F3F6FA] text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-slate-900">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {compactHomeView ? service.shortSummary : service.description}
                  </p>

                  <ul
                    className={`mt-5 grid gap-2 text-sm text-slate-700 ${
                      isLeadCard ? 'sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {(compactHomeView ? service.features.slice(0, 4) : service.features).map(
                      (feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500"
                          />
                          <span>{feat}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestService(service.title)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    Request Quote
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-xs font-semibold text-blue-600">
              Service {selectedService.number} · {selectedService.pricingNote}
            </p>
            <h3
              id="service-modal-title"
              className="mt-2 pr-8 font-display text-2xl font-bold text-slate-900"
            >
              {selectedService.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selectedService.description}
            </p>

            <div className="mt-6">
              <h4 className="text-sm font-semibold text-slate-900">
                What is included
              </h4>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {selectedService.features.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
              <button
                type="button"
                onClick={() => {
                  const title = selectedService.title;
                  setSelectedService(null);
                  onRequestService(title);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <span>Request This Service</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {(() => {
                const wa = buildWhatsAppLink(
                  whatsappNumber,
                  mapServiceLabelToKey(selectedService.title),
                );
                return (
                  <a
                    href={wa.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                    <span>Ask on WhatsApp</span>
                  </a>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
