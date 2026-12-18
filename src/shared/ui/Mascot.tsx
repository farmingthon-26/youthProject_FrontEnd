interface MascotProps {
  variant?: 'hero' | 'compact'
  className?: string
}

export function Mascot({ variant = 'hero', className }: MascotProps) {
  const showCoins = variant === 'hero'
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="26청춘 마스코트"
    >
      {/* Background soft halo */}
      {showCoins && (
        <>
          <circle cx="130" cy="116" r="88" fill="#E6EEFF" opacity="0.65" />
          <ellipse
            cx="130"
            cy="122"
            rx="102"
            ry="44"
            transform="rotate(-16 130 122)"
            stroke="#93B4FF"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        </>
      )}

      {/* Sparkles */}
      {showCoins && (
        <>
          <path d="M52 72L56 82L66 86L56 90L52 100L48 90L38 86L48 82L52 72Z" fill="#2B5FF6" />
          <path d="M196 36L199 44L207 47L199 50L196 58L193 50L185 47L193 44L196 36Z" fill="#FBBF24" />
          <path d="M206 168L209 175L216 178L209 181L206 188L203 181L196 178L203 175L206 168Z" fill="#2B5FF6" />
          <circle cx="46" cy="128" r="4" fill="#FBBF24" />
          <circle cx="222" cy="134" r="4" fill="#2B5FF6" />
        </>
      )}

      {/* Ears */}
      <ellipse cx="94" cy="64" rx="13" ry="30" transform="rotate(-18 94 64)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <ellipse cx="95" cy="65" rx="6" ry="18" transform="rotate(-18 95 65)" fill="#FBCFE8" />
      <ellipse cx="164" cy="58" rx="13" ry="30" transform="rotate(14 164 58)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <ellipse cx="163" cy="60" rx="6" ry="18" transform="rotate(14 163 60)" fill="#FBCFE8" />

      {/* Cape */}
      <path d="M76 146C62 152 54 166 58 176C72 180 88 176 98 166L76 146Z" fill="#1D4ED8" />

      {/* Legs */}
      <ellipse cx="102" cy="186" rx="18" ry="10" transform="rotate(-12 102 186)" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
      <ellipse cx="156" cy="186" rx="18" ry="10" transform="rotate(12 156 186)" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />

      {/* Body */}
      <ellipse cx="130" cy="154" rx="44" ry="34" fill="#2B5FF6" />
      {/* Arms */}
      <ellipse cx="86" cy="144" rx="15" ry="11" transform="rotate(-28 86 144)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <ellipse cx="176" cy="138" rx="16" ry="11" transform="rotate(32 176 138)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />

      {/* Yellow Crossbody Bag */}
      <path d="M98 134L162 158" stroke="#1E40AF" strokeWidth="5" strokeLinecap="round" />
      <rect x="114" y="138" width="38" height="28" rx="8" fill="#FBBF24" stroke="#F59E0B" strokeWidth="2" />
      <path d="M114 146C124 153 142 153 152 146" stroke="#F59E0B" strokeWidth="2" />
      <circle cx="133" cy="150" r="3" fill="#FFFFFF" />

      {/* Head */}
      <ellipse cx="130" cy="106" rx="52" ry="44" fill="#FFFFFF" stroke="#E5EAF2" strokeWidth="2" />

      {/* Blue Cap */}
      <path d="M84 94C90 70 116 62 144 68C158 71 168 78 172 88C144 82 112 84 84 94Z" fill="#2B5FF6" />
      <path d="M98 84L102 88L98 92L94 88L98 84Z" fill="#FDE047" />
      <ellipse cx="132" cy="84" rx="34" ry="8" transform="rotate(-6 132 84)" fill="#1D4ED8" />

      {/* Face */}
      <ellipse cx="110" cy="112" rx="6" ry="8" fill="#141B29" />
      <circle cx="108" cy="109" r="2" fill="#FFFFFF" />
      <ellipse cx="150" cy="110" rx="6" ry="8" fill="#141B29" />
      <circle cx="148" cy="107" r="2" fill="#FFFFFF" />
      <ellipse cx="96" cy="124" rx="9" ry="5" fill="#FDA4AF" opacity="0.7" />
      <ellipse cx="163" cy="121" rx="9" ry="5" fill="#FDA4AF" opacity="0.7" />
      <path d="M122 119C124 123 128 123 130 119C132 123 136 123 138 119" stroke="#141B29" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Golden Won Coins */}
      {showCoins && (
        <>
          <g transform="translate(26 96)">
            <circle cx="18" cy="18" r="17" fill="#FBBF24" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="18" cy="18" r="12" fill="#FDE047" />
            <text x="18" y="23" textAnchor="middle" fill="#D97706" fontSize="14" fontWeight="800">₩</text>
          </g>
          <g transform="translate(186 58)">
            <circle cx="24" cy="24" r="23" fill="#FBBF24" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="24" cy="24" r="17" fill="#FDE047" />
            <text x="24" y="30" textAnchor="middle" fill="#D97706" fontSize="18" fontWeight="800">₩</text>
          </g>
          <g transform="translate(34 152)">
            <circle cx="22" cy="22" r="21" fill="#FBBF24" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="22" cy="22" r="15" fill="#FDE047" />
            <text x="22" y="28" textAnchor="middle" fill="#D97706" fontSize="17" fontWeight="800">₩</text>
          </g>
        </>
      )}
    </svg>
  )
}
