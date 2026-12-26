import React from 'react';

export function SantaHatLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Gamepad base */}
      <path
        d="M15 34C11.5 34 8 38.5 7 45C6.2 50 8.8 53 12.2 52.2L19.5 47H44.5L51.8 52.2C55.2 53 57.8 50 57 45C56 38.5 52.5 34 49 34H15Z"
        fill="#1E293B"
        stroke="#E2E8F0"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* D-pad */}
      <rect x="16" y="39" width="3" height="7" rx="1" fill="#FFFFFF" />
      <rect x="14" y="41" width="7" height="3" rx="1" fill="#FFFFFF" />
      {/* Buttons */}
      <circle cx="44" cy="40.5" r="1.7" fill="#60BB46" />
      <circle cx="47.5" cy="43.5" r="1.7" fill="#D32F2F" />
      <circle cx="40.5" cy="43.5" r="1.7" fill="#E0A92E" />
      {/* Santa hat tilted on top */}
      <path
        d="M14 31C17 19 29 10 46 15L49 21C41 21 37 25 36 31H14Z"
        fill="#D32F2F"
        stroke="#991B1B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Hat white trim */}
      <rect x="11" y="29" width="28" height="7" rx="3.5" fill="#F8FAFC" />
      {/* Hat pom-pom */}
      <circle cx="49.5" cy="21.5" r="4.5" fill="#F8FAFC" />
    </svg>
  );
}

/** Smooth frosted snow-cap border resting gracefully across the top edge of cards */
export function SnowCap({
  variant = 'default',
  className = '',
}: {
  variant?: 'default' | 'green' | 'wide';
  className?: string;
}) {
  const viewBox = variant === 'wide' ? '0 0 800 28' : '0 0 400 24';

  if (variant === 'wide') {
    return (
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`pointer-events-none select-none block w-full h-[18px] sm:h-[22px] ${className}`}
      >
        <path
          d="M0,12 C32,2 62,1 96,10 C128,18 158,3 196,6 C234,9 266,22 308,13 C352,4 390,1 434,11 C478,20 518,5 562,9 C606,13 644,23 688,12 C726,3 764,3 800,12 L800,0 L0,0 Z"
          fill="#EBF5FF"
          opacity="0.96"
        />
        <path
          d="M0,16 C38,7 72,11 108,16 C146,21 180,8 216,12 C258,17 294,25 336,16 C378,7 412,9 452,16 C496,23 534,10 578,15 C622,20 662,25 704,15 C740,7 772,9 800,15 L800,0 L0,0 Z"
          fill="#FFFFFF"
          opacity="0.55"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none select-none block w-full h-[18px] ${className}`}
    >
      <path
        d="M0,10 C22,2 48,1 74,9 C98,16 124,4 156,7 C188,10 212,20 244,12 C276,4 306,2 336,10 C360,16 382,7 400,11 L400,0 L0,0 Z"
        fill={variant === 'green' ? '#E8F7EE' : '#EAF4FF'}
        opacity="0.95"
      />
      <path
        d="M0,14 C28,7 54,12 86,15 C116,18 142,8 176,11 C208,14 236,22 268,14 C300,6 328,11 358,14 C378,16 390,11 400,13 L400,0 L0,0 Z"
        fill="#FFFFFF"
        opacity="0.5"
      />
    </svg>
  );
}

/** Lush evergreen pine garland with glowing red, gold, and green lights directly below the navbar */
export function PineGarland() {
  const swags = Array.from({ length: 6 });

  return (
    <div
      className="relative w-full overflow-hidden select-none pointer-events-none bg-[#0B0D12]"
      aria-hidden="true"
    >
      {/* Subtle ambient glow under the garland */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#163622]/45 via-[#D32F2F]/5 to-transparent" />

      <div className="relative flex w-full min-w-[960px] left-1/2 -translate-x-1/2 md:min-w-0 md:left-0 md:translate-x-0">
        {swags.map((_, idx) => (
          <svg
            key={idx}
            viewBox="0 0 240 62"
            preserveAspectRatio="none"
            className="w-1/6 h-[44px] sm:h-[52px] md:h-[58px] shrink-0 block"
          >
            <defs>
              <radialGradient id={`glowRed-${idx}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF6B6B" stopOpacity="1" />
                <stop offset="55%" stopColor="#D32F2F" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#D32F2F" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`glowGold-${idx}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF0A8" stopOpacity="1" />
                <stop offset="55%" stopColor="#E0A92E" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#E0A92E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`glowGreen-${idx}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#A9F592" stopOpacity="1" />
                <stop offset="55%" stopColor="#60BB46" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#60BB46" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Dark pine bough base curve */}
            <path
              d="M-6,4 Q120,46 246,4"
              stroke="#0F2D1B"
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            {/* Mid evergreen layer */}
            <path
              d="M-6,5 Q120,44 246,5"
              stroke="#1B4D2E"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="6 4"
              fill="none"
            />
            {/* Pine needle tufts */}
            <path
              d="M-4,8 Q120,48 244,8"
              stroke="#2C6E3F"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="2 7"
              fill="none"
            />

            {/* Gold tinsel cord */}
            <path
              d="M-4,6 Q120,42 244,6"
              stroke="#E0A92E"
              strokeWidth="1.6"
              strokeOpacity="0.7"
              fill="none"
            />

            {/* Light bulbs with soft halos */}
            <g className="garland-bulb-a">
              <circle cx="32" cy="18" r="10" fill={`url(#glowRed-${idx})`} />
              <circle cx="32" cy="18" r="3.4" fill="#FF5C5C" />
            </g>
            <g className="garland-bulb-b">
              <circle cx="76" cy="27" r="10" fill={`url(#glowGold-${idx})`} />
              <circle cx="76" cy="27" r="3.4" fill="#FFE16B" />
            </g>
            <g className="garland-bulb-c">
              <circle cx="120" cy="30" r="11" fill={`url(#glowGreen-${idx})`} />
              <circle cx="120" cy="30" r="3.6" fill="#8BF06E" />
            </g>
            <g className="garland-bulb-a">
              <circle cx="164" cy="27" r="10" fill={`url(#glowRed-${idx})`} />
              <circle cx="164" cy="27" r="3.4" fill="#FF5C5C" />
            </g>
            <g className="garland-bulb-b">
              <circle cx="208" cy="18" r="10" fill={`url(#glowGold-${idx})`} />
              <circle cx="208" cy="18" r="3.4" fill="#FFE16B" />
            </g>

            {/* Hanging ornaments alternating */}
            <line x1="56" y1="22" x2="56" y2="38" stroke="#E0A92E" strokeWidth="1" strokeOpacity="0.7" />
            <circle cx="56" cy="43" r="6" fill={idx % 2 === 0 ? '#D32F2F' : '#E0A92E'} />
            <circle cx="54" cy="41" r="1.6" fill="#FFFFFF" opacity="0.55" />

            <line x1="184" y1="22" x2="184" y2="36" stroke="#E0A92E" strokeWidth="1" strokeOpacity="0.7" />
            <circle cx="184" cy="41" r="5.5" fill={idx % 2 === 0 ? '#E0A92E' : '#D32F2F'} />
            <circle cx="182" cy="39" r="1.4" fill="#FFFFFF" opacity="0.55" />

            {/* Golden corner bells at far ends */}
            {idx === 0 && (
              <g transform="translate(8, 12)">
                <path d="M12,4 L24,30 L4,30 Z" fill="#E0A92E" stroke="#92630E" strokeWidth="1.2" />
                <ellipse cx="14" cy="30" rx="10" ry="3" fill="#B58017" />
                <circle cx="14" cy="33" r="2.6" fill="#FFF3B8" />
                <path d="M6,6 Q14,0 22,6" stroke="#D32F2F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </g>
            )}
            {idx === 5 && (
              <g transform="translate(204, 12)">
                <path d="M14,4 L24,30 L4,30 Z" fill="#E0A92E" stroke="#92630E" strokeWidth="1.2" />
                <ellipse cx="14" cy="30" rx="10" ry="3" fill="#B58017" />
                <circle cx="14" cy="33" r="2.6" fill="#FFF3B8" />
                <path d="M6,6 Q14,0 22,6" stroke="#D32F2F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </g>
            )}
          </svg>
        ))}
      </div>
    </div>
  );
}
