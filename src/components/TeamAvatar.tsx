import type { Team } from '../types';

export function TeamAvatar({ team, size = 40, ring }: { team: Team; size?: number; ring?: string }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-grid shrink-0 place-items-center rounded-full font-extrabold text-white num"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `radial-gradient(120% 120% at 30% 20%, ${team.color}, color-mix(in oklab, ${team.color} 45%, #120a2a))`,
        boxShadow: ring
          ? `0 0 0 2px var(--bg-1), 0 0 0 4px ${ring}, 0 6px 18px color-mix(in oklab, ${team.color} 40%, transparent)`
          : `inset 0 1px 0 rgb(255 255 255 / 0.35), 0 6px 18px color-mix(in oklab, ${team.color} 35%, transparent)`,
      }}
    >
      {team.short}
    </span>
  );
}
