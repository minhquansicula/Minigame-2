export type MascotMood = 'happy' | 'excited' | 'confused' | 'sleepy' | 'panic';

/** QUẸT BOT: original ceramic-white robot drawn in SVG. Mood changes the face and arms. */
export function Mascot({ mood = 'happy', size = 120 }: { mood?: MascotMood; size?: number }) {
  const eye = (cx: number) => {
    switch (mood) {
      case 'sleepy':
        return <path d={`M${cx - 6} 58q6 4 12 0`} stroke="#00E5FF" strokeWidth="3" strokeLinecap="round" fill="none" />;
      case 'confused':
        return cx < 60 ? (
          <circle cx={cx} cy="57" r="5" fill="#00E5FF" />
        ) : (
          <path d={`M${cx - 6} 57h12`} stroke="#00E5FF" strokeWidth="3" strokeLinecap="round" />
        );
      case 'panic':
        return <circle cx={cx} cy="57" r="7" fill="none" stroke="#FF5268" strokeWidth="3" />;
      case 'excited':
        return <path d={`M${cx - 6} 60l6-7 6 7`} stroke="#B7FF58" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      default:
        return <ellipse cx={cx} cy="57" rx="5" ry="6.5" fill="#00E5FF" />;
    }
  };
  const mouth =
    mood === 'confused' ? 'M52 70q8-4 16 0' : mood === 'panic' ? 'M54 72a6 4 0 0 0 12 0a6 4 0 0 0-12 0' : mood === 'sleepy' ? 'M56 71h8' : 'M50 68q10 9 20 0';
  const armUp = mood === 'excited' || mood === 'panic';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="QUẸT BOT">
      <defs>
        <linearGradient id="mb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#C9D1E0" />
        </linearGradient>
        <linearGradient id="mb-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1B2F" />
          <stop offset="1" stopColor="#05060C" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="112" rx="26" ry="4" fill="rgb(0 0 0 / 0.25)" />
      <line x1="60" y1="22" x2="60" y2="12" stroke="#BFC8E5" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="10" r="5" fill={mood === 'panic' ? '#FF5268' : '#00E5FF'} />
      <g stroke="#BFC8E5" strokeWidth="7" strokeLinecap="round">
        <path d={armUp ? 'M28 88 16 66' : 'M28 90 18 100'} />
        <path d={armUp ? 'M92 88l12-22' : mood === 'happy' ? 'M92 88l12-14' : 'M92 90l10 10'} />
      </g>
      <rect x="34" y="80" width="52" height="28" rx="14" fill="url(#mb-body)" />
      <rect x="22" y="22" width="76" height="64" rx="28" fill="url(#mb-body)" />
      <rect x="31" y="34" width="58" height="44" rx="20" fill="url(#mb-face)" />
      {eye(48)}
      {eye(72)}
      <path d={mouth} stroke={mood === 'panic' ? '#FF5268' : '#00E5FF'} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M30 30q10-6 22-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" fill="none" />
      {mood === 'sleepy' ? (
        <text x="92" y="30" fontSize="14" fontWeight="800" fill="#8257FF">
          z
        </text>
      ) : null}
    </svg>
  );
}
