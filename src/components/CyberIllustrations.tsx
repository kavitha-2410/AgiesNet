export function CyberShieldLogo({className = 'h-10 w-10'}: {className?: string}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="csShieldOuter" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="0.5" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="csShieldFill" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="rgba(56,189,248,0.28)" />
          <stop offset="1" stopColor="rgba(99,102,241,0.16)" />
        </linearGradient>
      </defs>
      <path
        d="M32 5L53 14.2V29.5C53 43.2 44.1 54.4 32 59C19.9 54.4 11 43.2 11 29.5V14.2L32 5Z"
        fill="url(#csShieldFill)"
        stroke="url(#csShieldOuter)"
        strokeWidth="3"
      />
      <path
        d="M32 11L47.5 17.8V29.3C47.5 39.8 40.9 48.5 32 52.2C23.1 48.5 16.5 39.8 16.5 29.3V17.8L32 11Z"
        stroke="rgba(186,230,253,0.4)"
        strokeWidth="1.2"
      />
      {/* Padlock inside shield matching reference image */}
      <rect
        x="23.5"
        y="28"
        width="17"
        height="13.5"
        rx="3"
        fill="#E0F2FE"
        stroke="#38BDF8"
        strokeWidth="1.5"
      />
      <path
        d="M27 28V24.2C27 21.3 29.2 19 32 19C34.8 19 37 21.3 37 24.2V28"
        stroke="#BAE6FD"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="34" r="2" fill="#0284C7" />
      <path d="M32 35.5V38.2" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function AiCopilotAvatar({className = 'h-16 w-16'}: {className?: string}) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="botHeadGrad" x1="18" y1="16" x2="78" y2="76" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E0F2FE" />
          <stop offset="1" stopColor="#93C5FD" />
        </linearGradient>
        <linearGradient id="botVisorGrad" x1="26" y1="30" x2="70" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0F172A" />
          <stop offset="1" stopColor="#1E1B4B" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="50" r="38" fill="rgba(56,189,248,0.14)" />
      {/* Antenna */}
      <path d="M48 11V20" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="9.5" r="4" fill="#38BDF8" />
      {/* Ear pods */}
      <rect x="14" y="36" width="8" height="18" rx="4" fill="#38BDF8" />
      <rect x="74" y="36" width="8" height="18" rx="4" fill="#818CF8" />
      {/* Head */}
      <rect x="20" y="20" width="56" height="44" rx="18" fill="url(#botHeadGrad)" stroke="#38BDF8" strokeWidth="2" />
      {/* Visor */}
      <rect x="26" y="29" width="44" height="24" rx="11" fill="url(#botVisorGrad)" stroke="#60A5FA" strokeWidth="1.5" />
      {/* Glowing eyes */}
      <circle cx="38" cy="41" r="4.5" fill="#22D3EE" />
      <circle cx="58" cy="41" r="4.5" fill="#22D3EE" />
      <circle cx="39.5" cy="39.5" r="1.4" fill="#FFFFFF" />
      <circle cx="59.5" cy="39.5" r="1.4" fill="#FFFFFF" />
      {/* Smile */}
      <path d="M42 48.5C44.5 51 51.5 51 54 48.5" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      {/* Torso */}
      <path
        d="M31 68C31 64 35 62 48 62C61 62 65 64 65 68L68 82H28L31 68Z"
        fill="url(#botHeadGrad)"
        stroke="#60A5FA"
        strokeWidth="1.5"
      />
      <circle cx="48" cy="73" r="5" fill="#2563EB" stroke="#38BDF8" strokeWidth="1.5" />
    </svg>
  );
}

export function NotFoundRobotIllustration() {
  return (
    <svg viewBox="0 0 260 220" fill="none" className="h-56 w-64 drop-shadow-[0_0_28px_rgba(56,189,248,0.28)]" aria-hidden="true">
      <defs>
        <linearGradient id="nfBody" x1="60" y1="30" x2="180" y2="190" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E0F2FE" />
          <stop offset="1" stopColor="#93C5FD" />
        </linearGradient>
      </defs>
      {/* Floor glow */}
      <ellipse cx="130" cy="198" rx="92" ry="12" fill="rgba(56,189,248,0.18)" />
      {/* Robot */}
      <path d="M115 24V38" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="115" cy="20" r="6" fill="#22D3EE" />
      <rect x="74" y="38" width="82" height="58" rx="22" fill="url(#nfBody)" stroke="#38BDF8" strokeWidth="2.5" />
      <rect x="84" y="50" width="62" height="32" rx="13" fill="#0B132B" stroke="#60A5FA" strokeWidth="1.8" />
      <circle cx="102" cy="66" r="5.5" fill="#38BDF8" />
      <circle cx="128" cy="66" r="5.5" fill="#38BDF8" />
      <path d="M107 75H123" stroke="#67E8F9" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="82" y="102" width="66" height="62" rx="18" fill="url(#nfBody)" stroke="#60A5FA" strokeWidth="2" />
      {/* Legs */}
      <rect x="94" y="164" width="14" height="24" rx="7" fill="#93C5FD" />
      <rect x="122" y="164" width="14" height="24" rx="7" fill="#93C5FD" />
      {/* 404 Sign held by robot */}
      <path d="M148 118L178 124" stroke="#93C5FD" strokeWidth="8" strokeLinecap="round" />
      <rect x="156" y="96" width="86" height="50" rx="10" fill="#0F1D3E" stroke="#38BDF8" strokeWidth="2.5" />
      <text
        x="199"
        y="129"
        textAnchor="middle"
        fill="#E0F2FE"
        fontSize="24"
        fontWeight="700"
        fontFamily="Outfit, sans-serif"
      >
        404
      </text>
      {/* Traffic cone */}
      <path d="M44 190L55 154H65L76 190H44Z" fill="#F97316" />
      <path d="M49 175H71" stroke="#FFF7ED" strokeWidth="4" />
      <rect x="38" y="188" width="44" height="7" rx="3.5" fill="#EA580C" />
    </svg>
  );
}

export function AccessDeniedIllustration() {
  return (
    <svg viewBox="0 0 180 180" fill="none" className="h-36 w-36 drop-shadow-[0_0_28px_rgba(244,63,94,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="adShield" x1="30" y1="16" x2="150" y2="164" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB7185" />
          <stop offset="1" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="76" fill="rgba(244,63,94,0.12)" stroke="rgba(244,63,94,0.35)" strokeDasharray="6 6" />
      <path
        d="M90 22L144 46V88C144 123 121 151 90 162C59 151 36 123 36 88V46L90 22Z"
        fill="rgba(225, 29, 72, 0.22)"
        stroke="url(#adShield)"
        strokeWidth="4"
      />
      <circle cx="90" cy="88" r="26" fill="#E11D48" />
      <path d="M78 76L102 100M102 76L78 100" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}
