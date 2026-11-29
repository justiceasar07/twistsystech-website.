import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  const isLightText = variant === 'light';

  if (size === 'md') {
    return (
      <span className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-200/80">
        <img
          src="/assets/aistudio/image_9029668a.png"
          alt="Twistsystech — Innovative Tech Solutions. Smarter Tomorrow."
          className="h-24 w-auto object-contain"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallbackTried) {
              img.dataset.fallbackTried = '1';
              img.src = '/assets/aistudio/image_f07b36c8.png';
            }
          }}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span className="inline-flex items-center justify-center rounded-lg bg-white px-1.5 py-0.5 shadow-sm ring-1 ring-slate-200/80">
        <img
          src="/assets/aistudio/image_9029668a.png"
          alt="Twistsystech logo"
          className="h-9 w-auto object-contain"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallbackTried) {
              img.dataset.fallbackTried = '1';
              img.src = '/assets/aistudio/image_f07b36c8.png';
            }
          }}
        />
      </span>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          isLightText ? 'text-white' : 'text-slate-900'
        }`}
      >
        Twistsys<span className="text-[#F97316]">tech</span>
      </span>
    </span>
  );
};
