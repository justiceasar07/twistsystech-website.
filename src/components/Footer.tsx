import React from 'react';
import type { ServiceItem, SiteConfig } from '../types/content';
import type { AppRoute } from '../utils/routing';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  config: SiteConfig;
  services: ServiceItem[];
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({
  config,
  services,
  onNavigate,
}) => {
  const handleNav = (e: React.MouseEvent, route: AppRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  const socialEntries = [
    { name: 'Facebook', url: config.socials.facebook },
    { name: 'Instagram', url: config.socials.instagram },
    { name: 'LinkedIn', url: config.socials.linkedin },
    { name: 'TikTok', url: config.socials.tiktok },
  ];

  const isSafeHttpUrl = (url: string): boolean => {
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  return (
    <footer className="border-t border-slate-800 bg-[#0B1120] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pb-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              aria-label="Twistsystech Home"
              className="inline-block"
            >
              <BrandLogo variant="light" size="md" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Twistsystech provides reliable IT support, computer services, networking,
              installations, and technology solutions for individuals and businesses.
            </p>
            <p className="mt-3 text-xs font-medium text-cyan-400">
              {config.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold text-white">Navigation</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', route: '/' as AppRoute },
                { label: 'Services', route: '/services' as AppRoute },
                { label: 'About Us', route: '/about' as AppRoute },
                { label: 'Projects / Our Work', route: '/projects' as AppRoute },
                { label: 'Contact', route: '/contact' as AppRoute },
              ].map((link) => (
                <li key={link.route}>
                  <a
                    href={link.route}
                    onClick={(e) => handleNav(e, link.route)}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold text-white">Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <a
                    href="/services"
                    onClick={(e) => handleNav(e, '/services')}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact, Operating Hours & Socials */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold text-white">Contact &amp; Hours</h2>
            <dl className="mt-4 space-y-2.5 text-sm text-slate-400">
              <div>
                <dt className="inline font-medium text-slate-200">Phone: </dt>
                <dd className="inline">
                  {config.phoneNumber.includes('[') ? (
                    config.phoneNumber
                  ) : (
                    <a
                      href={`tel:+${config.phoneNumber.replace(/\(0\)/g, '').replace(/\D/g, '')}`}
                      className="transition-colors hover:text-white"
                    >
                      {config.phoneNumber}
                    </a>
                  )}
                </dd>
              </div>
              <div>
                <dt className="inline font-medium text-slate-200">WhatsApp: </dt>
                <dd className="inline">
                  {config.whatsappNumber.includes('[') ? (
                    config.whatsappNumber
                  ) : (
                    <a
                      href={`https://wa.me/${config.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-white"
                    >
                      {config.whatsappNumber}
                    </a>
                  )}
                </dd>
              </div>
              <div>
                <dt className="inline font-medium text-slate-200">Email: </dt>
                <dd className="inline">
                  {config.businessEmail.includes('[') ? (
                    config.businessEmail
                  ) : (
                    <a
                      href={`mailto:${config.businessEmail.trim()}`}
                      className="transition-colors hover:text-white"
                    >
                      {config.businessEmail}
                    </a>
                  )}
                </dd>
              </div>
              <div>
                <dt className="inline font-medium text-slate-200">Location: </dt>
                <dd className="inline">{config.location}</dd>
              </div>
              <div className="pt-1">
                <dt className="font-medium text-slate-200">Operating Hours</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  Sunday – Friday (Regular Support)
                </dd>
                <dd className="mt-0.5 text-xs leading-relaxed text-cyan-400">
                  Emergency Saturday Support: 6:00 PM – 9:00 PM
                </dd>
              </div>
            </dl>

            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-200">Social Channels</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {socialEntries.map((item) =>
                  item.url && isSafeHttpUrl(item.url) ? (
                    <a
                      key={item.name}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300"
                    >
                      {item.name}
                    </a>
                  ) : (
                    <span
                      key={item.name}
                      title="Configure official URL in Owner Studio"
                      className="text-slate-500"
                    >
                      {item.name}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Owner Studio Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/90 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:pr-44">
          <p>
            &copy; {new Date().getFullYear()} {config.businessName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy"
              onClick={(e) => handleNav(e, '/privacy')}
              className="hover:text-white"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleNav(e, '/terms')}
              className="hover:text-white"
            >
              Terms of Service
            </a>
            <a
              href="/manage"
              onClick={(e) => handleNav(e, '/manage')}
              className="text-slate-500 hover:text-slate-200"
            >
              Owner Studio
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
