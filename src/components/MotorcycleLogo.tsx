/** Large animated motorcycle used on the login and empty-garage screens. */
export default function MotorcycleLogo() {
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <style>{`
        @keyframes moto-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
        @keyframes wheel-spin {
          from { transform-box: fill-box; transform-origin: center; transform: rotate(0deg); }
          to   { transform-box: fill-box; transform-origin: center; transform: rotate(360deg); }
        }
        @keyframes moto-glow {
          0%, 100% { filter: drop-shadow(0 0 6px rgba(80,80,80,0.5)) drop-shadow(0 4px 12px rgba(0,0,0,0.4)); }
          50%       { filter: drop-shadow(0 0 14px rgba(120,120,120,0.7)) drop-shadow(0 6px 18px rgba(0,0,0,0.5)); }
        }
        .moto-body { animation: moto-float 3s ease-in-out infinite, moto-glow 3s ease-in-out infinite; }
        .moto-wheel-r { animation: wheel-spin 1.2s linear infinite; }
        .moto-wheel-f { animation: wheel-spin 1.2s linear infinite; }
      `}</style>
      <svg className="moto-body" width="110" height="72" viewBox="0 0 110 72" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Shadow */}
        <ellipse cx="55" cy="68" rx="36" ry="4" fill="rgba(0,0,0,0.18)" />

        {/* Rear wheel */}
        <g className="moto-wheel-r">
          <circle cx="21" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
          <circle cx="21" cy="50" r="10" stroke="#2a2a2a" strokeWidth="1.5" fill="none" />
          <circle cx="21" cy="50" r="3.5" fill="#333" />
          <line x1="21" y1="34" x2="21" y2="40" stroke="#333" strokeWidth="1.5" />
          <line x1="21" y1="60" x2="21" y2="66" stroke="#333" strokeWidth="1.5" />
          <line x1="5"  y1="50" x2="11" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="31" y1="50" x2="37" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="9"  y1="38" x2="13" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="29" y1="57" x2="33" y2="62" stroke="#333" strokeWidth="1.5" />
          <line x1="33" y1="38" x2="29" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="9"  y1="57" x2="13" y2="62" stroke="#333" strokeWidth="1.5" />
        </g>

        {/* Front wheel */}
        <g className="moto-wheel-f">
          <circle cx="88" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
          <circle cx="88" cy="50" r="10" stroke="#2a2a2a" strokeWidth="1.5" fill="none" />
          <circle cx="88" cy="50" r="3.5" fill="#333" />
          <line x1="88" y1="34" x2="88" y2="40" stroke="#333" strokeWidth="1.5" />
          <line x1="88" y1="60" x2="88" y2="66" stroke="#333" strokeWidth="1.5" />
          <line x1="72" y1="50" x2="78" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="98" y1="50" x2="104" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="76" y1="38" x2="80" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="96" y1="57" x2="100" y2="62" stroke="#333" strokeWidth="1.5" />
          <line x1="100" y1="38" x2="96" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="76" y1="57" x2="80" y2="62" stroke="#333" strokeWidth="1.5" />
        </g>

        {/* Main frame */}
        <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#222" strokeWidth="4" strokeLinejoin="round" fill="none" />

        {/* Engine block */}
        <rect x="42" y="36" width="26" height="16" rx="3" fill="#1c1c1c" stroke="#333" strokeWidth="1" />
        <rect x="46" y="39" width="8"  height="6"  rx="1" fill="#2a2a2a" />
        <rect x="56" y="39" width="8"  height="6"  rx="1" fill="#2a2a2a" />

        {/* Fuel tank */}
        <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#111" stroke="#2d2d2d" strokeWidth="1.2" />
        <path d="M48 24 Q56 19 66 23" stroke="#444" strokeWidth="1" strokeLinecap="round" fill="none" />

        {/* Fairing / body panel */}
        <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#181818" stroke="#2a2a2a" strokeWidth="1" />
        <path d="M62 28 L75 36 L78 44" stroke="#444" strokeWidth="1" strokeLinecap="round" fill="none" />

        {/* Seat */}
        <path d="M42 30 Q50 24 60 26" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M42 30 Q50 26 60 27" stroke="#3a3a3a" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Front fork */}
        <line x1="76" y1="34" x2="84" y2="50" stroke="#222" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="79" y1="38" x2="86" y2="50" stroke="#333" strokeWidth="2" strokeLinecap="round" />

        {/* Handlebars */}
        <path d="M73 28 L78 22 L84 22" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="84" cy="22" r="2.5" fill="#333" />

        {/* Exhaust pipe */}
        <path d="M42 44 Q30 46 25 50" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M42 44 Q30 47 25 51" stroke="#444" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Headlight */}
        <ellipse cx="90" cy="34" rx="5" ry="4" fill="#222" stroke="#444" strokeWidth="1" />
        <ellipse cx="90" cy="34" rx="3" ry="2.5" fill="#e8e8e8" opacity="0.9" />

        {/* Tail light */}
        <rect x="34" y="29" width="6" height="4" rx="1" fill="#1a1a1a" stroke="#333" strokeWidth="0.8" />
        <rect x="35" y="30" width="4" height="2" rx="0.5" fill="#cc2222" opacity="0.8" />
      </svg>
    </div>
  );
}

/** Small static motorcycle mark used in the header. */
export function MotorcycleMark() {
  return (
    <svg width="36" height="24" viewBox="0 0 110 72" fill="none" xmlns="http://www.w3.org/2000/svg"
         className="moto-mark" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
      <circle cx="21" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
      <circle cx="21" cy="50" r="3.5" fill="#333" />
      <circle cx="88" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
      <circle cx="88" cy="50" r="3.5" fill="#333" />
      <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#222" strokeWidth="4" strokeLinejoin="round" fill="none" />
      <rect x="42" y="36" width="26" height="16" rx="3" fill="#1c1c1c" stroke="#333" strokeWidth="1" />
      <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#111" stroke="#2d2d2d" strokeWidth="1.2" />
      <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#181818" stroke="#2a2a2a" strokeWidth="1" />
      <path d="M42 30 Q50 24 60 26" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" fill="none" />
      <line x1="76" y1="34" x2="84" y2="50" stroke="#222" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M73 28 L78 22 L84 22" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="90" cy="34" rx="5" ry="4" fill="#222" stroke="#444" strokeWidth="1" />
      <ellipse cx="90" cy="34" rx="3" ry="2.5" fill="#e8e8e8" opacity="0.9" />
      <rect x="35" y="30" width="4" height="2" rx="0.5" fill="#cc2222" opacity="0.8" />
    </svg>
  );
}

/** Faded silhouette shown when a motorcycle has no photo. */
export function MotorcyclePlaceholder() {
  return (
    <svg width="48" height="32" viewBox="0 0 110 72" fill="none" opacity="0.35">
      <circle cx="21" cy="50" r="16" stroke="#555" strokeWidth="5" fill="#222" />
      <circle cx="88" cy="50" r="16" stroke="#555" strokeWidth="5" fill="#222" />
      <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#444" strokeWidth="4" fill="none" />
      <rect x="42" y="36" width="26" height="16" rx="3" fill="#333" />
      <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#2a2a2a" />
      <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#2e2e2e" />
    </svg>
  );
}
