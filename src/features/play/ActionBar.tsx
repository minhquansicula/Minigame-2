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
  const size = big ? 'size-[68px] sm:size-[76px]' : 'size-[52px]';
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
        className={`glass relative grid ${size} place-items-center rounded-full shadow-soft transition-[background-color,color,opacity] duration-150 disabled:opacity-35`}
        style={{
          color: active ? '#fff' : color,
          backgroundColor: active ? color : undefined,
          boxShadow: big ? `0 10px 30px color-mix(in oklab, ${color} 30%, transparent)` : undefined,
        }}
      >
        <Icon name={icon} size={big ? 32 : 22} strokeWidth={big ? 2.4 : 2} />
        {badge != null ? (
          <span
            className="num absolute -right-1 -top-1 grid size-5 place-items-center rounded-full text-[11px] font-bold text-white"
            style={{ background: color }}
          >
            {badge}
          </span>
        ) : null}
      </motion.button>
      <span className="text-[11px] font-semibold text-muted short:hidden">{label}</span>
    </div>
  );
}

/**
 * Two groups so the landscape-phone layout can place them on either side of the card
 * (`short:contents` lets the parent grid position each group).
 */
export function ActionBar(p: ActionBarProps) {
  return (
    <div className="flex items-end justify-center gap-5 sm:gap-7 short:contents">
      <div className="flex items-end gap-5 sm:gap-7 short:col-start-1 short:row-start-1 short:flex-col-reverse short:items-center short:gap-4">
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
      <div className="flex items-end gap-5 sm:gap-7 short:col-start-3 short:row-start-1 short:flex-col short:items-center short:gap-4">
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
