import { catSrc } from '../data/cats';
import type { Team } from '../types';

/** Round cat-photo sticker with the team number badge; falls back to a coloured monogram. */
export function TeamAvatar({ team, size = 40, ring, badge = true }: { team: Team; size?: number; ring?: string; badge?: boolean }) {
  const src = catSrc(team.avatar);
  const border = Math.max(2, Math.round(size / 18));
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{
          border: `${border}px solid var(--ink)`,
          background: team.color,
          boxShadow: ring ? `0 0 0 ${border + 1}px ${ring}` : `${border}px ${border}px 0 var(--ink)`,
        }}
      >
        {src ? (
          <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" className="size-full object-cover" draggable={false} />
        ) : (
          <span className="num grid size-full place-items-center font-extrabold text-white" style={{ fontSize: size * 0.42 }}>
            {team.short}
          </span>
        )}
      </span>
      {badge && src && size >= 28 ? (
        <span
          className="num absolute -right-1 -bottom-1 grid place-items-center rounded-full font-extrabold text-ink"
          style={{
            minWidth: Math.max(16, size * 0.4),
            height: Math.max(16, size * 0.4),
            fontSize: Math.max(10, size * 0.22),
            background: team.color,
            border: `2px solid var(--ink)`,
          }}
        >
          {team.short}
        </span>
      ) : null}
    </span>
  );
}

export function CatAvatar({ cat, size = 36, color = 'var(--accent)', label }: { cat: string; size?: number; color?: string; label?: string }) {
  const src = catSrc(cat);
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, border: '2px solid var(--ink)', background: color }}
    >
      {src ? (
        <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" className="size-full object-cover" draggable={false} />
      ) : (
        <span className="grid size-full place-items-center text-sm font-bold text-ink">{label?.charAt(0)}</span>
      )}
    </span>
  );
}
