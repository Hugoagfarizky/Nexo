interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
}

/** The Nexo N: three teal sheets, the front one with a folded corner. */
export function BrandLogo({ size = 28, showWordmark = true }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true" className="shrink-0">
        <defs>
          <linearGradient id="nx-left" x1="16" y1="20" x2="56" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id="nx-diagonal" x1="28" y1="20" x2="100" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id="nx-front" x1="70" y1="28" x2="111" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
          <linearGradient id="nx-fold" x1="72" y1="52" x2="68" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#134E4A" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#134E4A" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <polygon points="16,108 44,108 56,20 28,20" fill="url(#nx-left)" />
        <polygon points="28,20 58,20 100,108 70,108" fill="url(#nx-diagonal)" />
        <polygon points="70,108 78,50 66,96" fill="url(#nx-fold)" />
        <polygon points="70,108 100,108 109,42 95,28 81,28" fill="url(#nx-front)" />
        <polygon points="95,28 109,42 93,44" fill="#CCFBF1" />
      </svg>
      {showWordmark && <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-ink">Nexo</span>}
    </div>
  );
}
