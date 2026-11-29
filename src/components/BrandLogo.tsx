import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'full';
}

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/image_9029668a.png';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  if (size === 'full') {
    return (
      <span className="inline-block rounded-xl bg-white p-3 shadow-sm">
        <img
          src={OFFICIAL_LOGO_PATH}
          alt="Twistsystech — Innovative Tech Solutions. Smarter Tomorrow."
          className="h-auto w-52 object-contain"
        />
      </span>
    );
  }

  const isLightText = variant === 'light';
  const badgeSize = size === 'sm' ? 'h-9 w-11' : 'h-10 w-12';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`relative ${badgeSize} shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/80`}
      >
        <img
          src={OFFICIAL_LOGO_PATH}
          alt=""
          aria-hidden="true"
          className="h-[235%] w-full max-w-none object-cover object-top"
        />
      </span>
      <span
        className={`font-display ${textSize} font-bold tracking-tight ${
          isLightText ? 'text-white' : 'text-[#0B1F4B]'
        }`}
      >
        Twistsys<span className="text-[#FF6B00]">tech</span>
      </span>
    </span>
  );
};
