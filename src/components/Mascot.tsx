import { catSrc } from '../data/cats';
import { useGame } from '../stores/game';

export type MascotMood = 'happy' | 'excited' | 'confused' | 'sleepy' | 'panic';

const CAPTION: Record<MascotMood, string> = {
  happy: 'meow~',
  excited: 'ĐỈNH!',
  confused: 'hửm?',
  sleepy: 'zzz…',
  panic: 'GẤP!',
};

/** Cat mascot: a tilted photo sticker whose picture and speech bubble follow the mood (configurable). */
export function Mascot({ mood = 'happy', size = 120 }: { mood?: MascotMood; size?: number }) {
  const photo = useGame((s) => s.config.mascot[mood]);
  const src = catSrc(photo);
  return (
    <span className="relative inline-block" style={{ width: size, height: size }} role="img" aria-label={`Mèo linh vật: ${CAPTION[mood]}`}>
      <span
        className="wiggle absolute inset-0 overflow-hidden rounded-[30%] bg-accent"
        style={{ border: '3px solid var(--ink)', boxShadow: '5px 5px 0 var(--ink)' }}
      >
        {src ? <img src={src} alt="" width={size} height={size} className="size-full object-cover" draggable={false} /> : null}
      </span>
      <span
        aria-hidden="true"
        className="absolute -top-3 -right-6 rotate-6 rounded-full border-2 border-ink bg-cta px-2 py-0.5 font-display text-sm font-extrabold whitespace-nowrap text-[#1d1433]"
      >
        {CAPTION[mood]}
      </span>
    </span>
  );
}
