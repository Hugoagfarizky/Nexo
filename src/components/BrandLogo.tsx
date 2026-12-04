interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
}

/** The Nexo mark (same as public/nexo-logo.svg): teal tile, white stem, two tinted sheets. */
export function BrandLogo({ size = 28, showWordmark = true }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true" className="shrink-0">
        <defs>
          <linearGradient id="nx-tile" x1="20" y1="4" x2="108" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F8A80" />
            <stop offset="100%" stopColor="#0B4A45" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#nx-tile)" />
        <g transform="translate(14 12.8) scale(0.8)">
          <polygon points="16,108 44,108 56,20 28,20" fill="#FFFFFF" />
          <polygon points="28,20 58,20 100,108 70,108" fill="#99F6E4" />
          <polygon points="70,108 100,108 109,42 95,28 81,28" fill="#5EEAD4" />
          <polygon points="95,28 109,42 93,44" fill="#FFFFFF" />
        </g>
      </svg>
      {showWordmark && <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-ink">Nexo</span>}
    </div>
  );
}
