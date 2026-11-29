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
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8"
          fill={isLightText ? '#111827' : '#0B1120'}
          stroke={isLightText ? '#2563EB' : '#1E293B'}
          strokeOpacity={isLightText ? '0.6' : '1'}
          strokeWidth="1.5"
        />
        {/* Clean geometric T + T connection motif */}
        <path
          d="M8.5 11.5H20.5M14.5 11.5V25.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15.5 16.5H27.5M21.5 16.5V25.5"
          stroke="#06B6D4"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="11.5" r="1.75" fill="#2563EB" />
        <circle cx="27.5" cy="16.5" r="1.75" fill="#06B6D4" />
        <circle cx="21.5" cy="25.5" r="1.75" fill="#2563EB" />
      </svg>
      <span
        className={`font-display ${textSize} font-bold tracking-tight ${
          isLightText ? 'text-white' : 'text-slate-900'
        }`}
      >
        Twistsys<span className="text-blue-500">tech</span>
      </span>
    </span>
  );
};
