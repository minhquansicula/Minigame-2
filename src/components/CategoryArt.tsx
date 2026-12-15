import { memo, useId } from 'react';
import type { ArtMotif, Category } from '../types';

const W = 'rgb(255 255 255 / 0.92)';
const S = 'rgb(255 255 255 / 0.35)';

function Motif({ art, g }: { art: ArtMotif; g: string }) {
  switch (art) {
    case 'robot':
      return (
        <g>
          <rect x="88" y="92" width="74" height="62" rx="24" fill={W} />
          <rect x="98" y="104" width="54" height="36" rx="16" fill="#0B0B1A" />
          <circle cx="114" cy="122" r="5" fill="#00E5FF" />
          <circle cx="136" cy="122" r="5" fill="#00E5FF" />
          <rect x="96" y="160" width="58" height="54" rx="20" fill={W} />
          <circle cx="204" cy="132" r="20" fill={S} />
          <rect x="182" y="158" width="44" height="58" rx="18" fill={S} />
        </g>
      );
    case 'stopwatch':
      return (
        <g>
          <path d="M40 150h50M30 170h60M50 190h40" stroke={S} strokeWidth="6" strokeLinecap="round" />
          <rect x="140" y="62" width="26" height="16" rx="6" fill={W} />
          <circle cx="153" cy="150" r="66" fill={`url(#${g}-chrome)`} />
          <circle cx="153" cy="150" r="52" fill="#0B0B1A" opacity="0.85" />
          <path d="M153 150V112M153 150l26 16" stroke="#B7FF58" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'vault':
      return (
        <g>
          <rect x="70" y="80" width="160" height="140" rx="26" fill={S} stroke={W} strokeWidth="3" />
          <circle cx="150" cy="150" r="42" fill="none" stroke={W} strokeWidth="6" />
          <path d="M150 108v84M108 150h84" stroke={W} strokeWidth="4" opacity="0.6" />
          <circle cx="150" cy="150" r="14" fill={W} />
          <path d="M210 64a14 14 0 1 1 0 28 14 14 0 0 1 0-28Zm0 28v34m0-12h12m-12-10h9" stroke="#FFD580" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'scale':
      return (
        <g>
          <path d="M150 70v140M100 214h100M80 104h140" stroke={W} strokeWidth="7" strokeLinecap="round" />
          <path d="M80 104 56 160h48L80 104Zm140 0-24 56h48l-24-56Z" fill={S} stroke={W} strokeWidth="3" strokeLinejoin="round" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx="80" cy={152 - i * 9} rx="18" ry="6" fill="#FFD580" stroke="#7A4A00" strokeWidth="2" />
          ))}
          <ellipse cx="220" cy="152" rx="18" ry="6" fill="#FFD580" stroke="#7A4A00" strokeWidth="2" />
        </g>
      );
    case 'alarm':
      return (
        <g>
          <path d="M92 86l-20-18M208 86l20-18" stroke={W} strokeWidth="10" strokeLinecap="round" />
          <circle cx="150" cy="150" r="70" fill={W} />
          <circle cx="150" cy="150" r="56" fill="#1B0B14" />
          <path d="M150 150v-34M150 150l22 22" stroke="#FF5268" strokeWidth="7" strokeLinecap="round" />
          <path d="M60 132q-12 18 0 36M240 132q12 18 0 36" stroke={S} strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'gear':
      return (
        <g>
          <g transform="translate(118 152)">
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="-9" y="-62" width="18" height="24" rx="4" fill={W} transform={`rotate(${i * 45})`} />
            ))}
            <circle r="46" fill={W} />
            <circle r="18" fill="#2B3245" />
          </g>
          <path d="M176 210v-50l34-36 28 20" stroke={S} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="238" cy="144" r="12" fill={W} />
        </g>
      );
    case 'brain':
      return (
        <g>
          <circle cx="150" cy="148" r="78" fill={S} stroke={W} strokeWidth="2" />
          {[
            [118, 118, 150, 100], [150, 100, 186, 122], [118, 118, 126, 160], [186, 122, 178, 168],
            [126, 160, 150, 186], [178, 168, 150, 186], [150, 100, 150, 146], [126, 160, 150, 146], [178, 168, 150, 146],
          ].map(([a, b, c, d], i) => (
            <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={W} strokeWidth="3" opacity="0.8" />
          ))}
          {[[118, 118], [150, 100], [186, 122], [126, 160], [178, 168], [150, 186], [150, 146]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 6 ? 10 : 7} fill={i === 6 ? '#00E5FF' : W} />
          ))}
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M150 84 246 126l-96 42-96-42 96-42Z" fill={W} />
          <path d="M98 148v40q52 30 104 0v-40l-52 22-52-22Z" fill={S} stroke={W} strokeWidth="3" />
          <path d="M232 132v52" stroke="#FFD580" strokeWidth="5" strokeLinecap="round" />
          <circle cx="232" cy="190" r="8" fill="#FFD580" />
        </g>
      );
    case 'studio':
      return (
        <g>
          <rect x="66" y="78" width="110" height="140" rx="14" fill={W} transform="rotate(-8 121 148)" />
          <rect x="128" y="88" width="110" height="140" rx="14" fill={S} stroke={W} strokeWidth="3" transform="rotate(7 183 158)" />
          <circle cx="112" cy="128" r="22" fill="#FF4D85" transform="rotate(-8 121 148)" />
          <path d="M84 196l32-34 24 22 22-14 10 26Z" fill="#6A0F5C" opacity="0.7" transform="rotate(-8 121 148)" />
        </g>
      );
    case 'people':
      return (
        <g>
          <circle cx="112" cy="112" r="26" fill={W} />
          <path d="M66 214a46 46 0 0 1 92 0Z" fill={W} />
          <circle cx="196" cy="122" r="22" fill={S} />
          <path d="M156 214a40 40 0 0 1 80 0Z" fill={S} />
        </g>
      );
  }
}

/** Procedural artwork per category; new categories fall back to their configured motif and gradient. */
export const CategoryArt = memo(function CategoryArt({ category }: { category: Category }) {
  const g = useId().replace(/:/g, '');
  const [a, b] = category.gradient;
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${g}-glow`} cx="0.7" cy="0.2" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${g}-chrome`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#BFC8E5" />
          <stop offset="1" stopColor="#6B7390" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${g}-bg)`} />
      <rect width="300" height="400" fill={`url(#${g}-glow)`} />
      <circle cx="40" cy="330" r="90" fill="#fff" opacity="0.06" />
      <circle cx="270" cy="40" r="60" fill="#fff" opacity="0.08" />
      <g transform="translate(0 -6)">
        <Motif art={category.art} g={g} />
      </g>
    </svg>
  );
});
