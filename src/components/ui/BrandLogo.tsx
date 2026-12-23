import React from 'react';
import { usePrefs } from '../../context/PreferencesContext';

interface BrandLogoProps {
  /** Size preset for the emblem mark */
  size?: 'sm' | 'md' | 'lg';
  /** Show text wordmark next to emblem */
  showWordmark?: boolean;
  /** Force light foreground (e.g. on dark photo hero overlay) */
  inverted?: boolean;
  /** Extra wrapper class */
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-8 h-8', text: 'text-[17px]' },
  md: { box: 'w-9 h-9', text: 'text-[20px]' },
  lg: { box: 'w-12 h-12', text: 'text-2xl' },
};

/** Geometric architectural roofline + location pin mark for Diyar (ديار) */
export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect width="40" height="40" rx="11" fill="#0F6A52" />
    <path
      d="M20 7.5C13.65 7.5 8.5 12.65 8.5 19C8.5 26.6 20 33.5 20 33.5C20 33.5 31.5 26.6 31.5 19C31.5 12.65 26.35 7.5 20 7.5Z"
      fill="#10B981"
      fillOpacity="0.22"
    />
    <path
      d="M11.5 19.5L20 12L28.5 19.5"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.5 17.5V26.2C14.5 26.92 15.08 27.5 15.8 27.5H24.2C24.92 27.5 25.5 26.92 25.5 26.2V17.5"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.8 27.5V22.8C17.8 21.58 18.78 20.6 20 20.6C21.22 20.6 22.2 21.58 22.2 22.8V27.5"
      stroke="#F5D08A"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
  inverted = false,
  className = '',
}) => {
  const { t } = usePrefs();
  const s = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <BrandMark className={s.box} />
      {showWordmark && (
        <span
          className={`${s.text} font-extrabold tracking-tight leading-none ${
            inverted ? 'text-white' : 'text-[var(--text-primary)]'
          }`}
        >
          {t.brand}
        </span>
      )}
    </span>
  );
};
