import { motion } from 'motion/react';
import { Icon, type IconName } from '../../components/Icon';
import type { SwipeDir } from './SwipeDeck';

interface ActionBarProps {
  disabled: boolean;
  activeDir: SwipeDir | null;
  labels: { skip: string; accept: string; priority: string; undo: string };
  undoLeft: number | null;
  priorityLeft: number | null;
  canUndo: boolean;
  canPriority: boolean;
  onSkip: () => void;
  onAccept: () => void;
  onPriority: () => void;
  onUndo: () => void;
}

function RoundButton({
  icon,
  label,
  color,
  big,
  active,
  disabled,
  badge,
  onClick,
  shortcut,
}: {
  icon: IconName;
  label: string;
  color: string;
  big?: boolean;
  active?: boolean;
  disabled?: boolean;
  badge?: number | null;
  onClick: () => void;
  shortcut?: string;
}) {
  const size = big ? 'size-[68px] sm:size-[76px] lg:size-[96px]' : 'size-[52px] lg:size-[60px]';
  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type="button"
        aria-label={shortcut ? `${label} (phím ${shortcut})` : label}
        aria-keyshortcuts={shortcut}
        disabled={disabled}
        onClick={onClick}
        whileTap={disabled ? undefined : { scale: 0.92 }}
        whileHover={disabled ? undefined : { scale: 1.08 }}
        animate={{ scale: active ? 1.12 : 1 }}
        transition={{ type: 'spring', stiffness: 600, damping: 28 }}
        className={`relative grid ${size} place-items-center rounded-full border-[2.5px] border-ink transition-[background-color,color,opacity] duration-150 disabled:opacity-40`}
        style={{
          // Big actions are solid colour blocks; small ones are white chips with a coloured icon.
          color: big || active ? '#1d1433' : color,
          backgroundColor: big || active ? color : 'var(--surface)',
          boxShadow: big ? '5px 5px 0 var(--ink)' : '3px 3px 0 var(--ink)',
        }}
      >
        <Icon name={icon} size={big ? 34 : 22} strokeWidth={big ? 3 : 2.4} />
        {badge != null ? (
          <span
            className="num absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border-2 border-ink text-[11px] font-extrabold text-[#1d1433]"
            style={{ background: color }}
          >
            {badge}
          </span>
        ) : null}
      </motion.button>
      <span className="font-display text-xs font-bold text-fg short:hidden">{label}</span>
    </div>
  );
}

/**
 * Two groups so the landscape-phone layout can place them on either side of the card
 * (`short:contents` lets the parent grid position each group).
 */
export function ActionBar(p: ActionBarProps) {
  return (
    <div data-sfx="off" className="flex items-end justify-center gap-5 sm:gap-7 short:contents lg:contents">
      <div className="flex items-end gap-5 sm:gap-7 short:col-start-1 short:row-start-1 short:flex-col-reverse short:items-center short:gap-4 lg:col-start-1 lg:row-start-1 lg:flex-col-reverse lg:items-center lg:gap-6 lg:justify-self-end">
        <RoundButton
          icon="undo"
          label={p.labels.undo}
          color="var(--undo)"
          disabled={p.disabled || !p.canUndo}
          badge={p.undoLeft}
          onClick={p.onUndo}
          shortcut="Z"
        />
        <RoundButton
          icon="x"
          label={p.labels.skip}
          color="var(--nope)"
          big
          active={p.activeDir === 'left'}
          disabled={p.disabled}
          onClick={p.onSkip}
          shortcut="ArrowLeft"
        />
      </div>
      <div className="flex items-end gap-5 sm:gap-7 short:col-start-3 short:row-start-1 short:flex-col short:items-center short:gap-4 lg:col-start-3 lg:row-start-1 lg:flex-col lg:items-center lg:gap-6 lg:justify-self-start">
        <RoundButton
          icon="star"
          label={p.labels.priority}
          color="var(--prio)"
          active={p.activeDir === 'up'}
          disabled={p.disabled || !p.canPriority}
          badge={p.priorityLeft}
          onClick={p.onPriority}
          shortcut="ArrowUp"
        />
        <RoundButton
          icon="check"
          label={p.labels.accept}
          color="var(--like)"
          big
          active={p.activeDir === 'right'}
          disabled={p.disabled}
          onClick={p.onAccept}
          shortcut="ArrowRight"
        />
      </div>
    </div>
  );
}
