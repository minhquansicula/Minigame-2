import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { memo, useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { CategoryArt } from '../../components/CategoryArt';
import { potentialReward } from '../../engine/scoring';
import type { Category, GameConfig, Question } from '../../types';

export type SwipeDir = 'left' | 'right' | 'up';

export interface DeckHandle {
  /** Animate the top card away in a direction (buttons/keyboard use the same path as gestures). */
  fling: (dir: SwipeDir) => void;
}

interface DeckProps {
  ref?: Ref<DeckHandle>;
  cards: Question[];
  config: GameConfig;
  interactive: boolean;
  allowUp: boolean;
  enterFrom: 'left' | null;
  priorityArmed?: boolean;
  onCommit: (dir: SwipeDir) => void;
  onDragDir: (dir: SwipeDir | null) => void;
}

const EASE_OUT: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

export function SwipeDeck({ ref, cards, config, interactive, allowUp, enterFrom, onCommit, onDragDir }: DeckProps) {
  const top = useRef<DeckHandle>(null);
  useImperativeHandle(ref, () => ({ fling: (dir) => top.current?.fling(dir) }), []);
  const categories = config.categories;

  return (
    <div className="deck-area relative grid h-full w-full place-items-center">
      <div className="card-frame relative">
        {cards
          .map((q, depth) => ({ q, depth }))
          .reverse()
          .map(({ q, depth }) => (
            <motion.div
              key={q.id}
              className="absolute inset-0"
              style={{ zIndex: 10 - depth }}
              initial={{ scale: 1 - 0.05 * (depth + 1), y: 14 * (depth + 1), opacity: depth === 0 ? 1 : 0 }}
              animate={{ scale: 1 - 0.05 * depth, y: 14 * depth, opacity: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              {depth === 0 ? (
                <SwipeCard
                  ref={top}
                  question={q}
                  category={categories.find((c) => c.id === q.categoryId) ?? categories[0]}
                  config={config}
                  interactive={interactive}
                  allowUp={allowUp}
                  enterFrom={enterFrom}
                  onCommit={onCommit}
                  onDragDir={onDragDir}
                />
              ) : (
                <CardBack title={config.title} />
              )}
            </motion.div>
          ))}
      </div>
    </div>
  );
}

/** Card backs never reveal upcoming question content. */
const CardBack = memo(function CardBack({ title }: { title: string }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center overflow-hidden rounded-card border border-white/10 shadow-soft"
      style={{
        background:
          'radial-gradient(120% 80% at 30% 10%, rgb(130 87 255 / 0.55), transparent 60%), radial-gradient(90% 70% at 80% 100%, rgb(0 229 255 / 0.3), transparent 60%), #15122b',
      }}
    >
      <div className="absolute inset-4 rounded-[20px] border border-white/10" />
      <span translate="no" className="text-3xl font-extrabold tracking-tight text-white/70">
        {title}
      </span>
    </div>
  );
});

interface CardProps {
  ref?: Ref<DeckHandle>;
  question: Question;
  category: Category;
  config: GameConfig;
  interactive: boolean;
  allowUp: boolean;
  enterFrom: 'left' | null;
  onCommit: (dir: SwipeDir) => void;
  onDragDir: (dir: SwipeDir | null) => void;
}

interface Sample {
  x: number;
  y: number;
  t: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function SwipeCard({ ref, question, category, config, interactive, allowUp, enterFrom, onCommit, onDragDir }: CardProps) {
  const reduce = useReducedMotion();
  const { swipe, labels } = config;
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(enterFrom === 'left' ? -480 : 0);
  const y = useMotionValue(0);
  const maxRot = reduce ? 4 : swipe.maxRotateDeg;
  const rotate = useTransform(x, (v) => Math.max(-maxRot, Math.min(maxRot, v * swipe.rotateFactor)));

  // Thresholds are normalised to the card size; measured on pointer down, not during render.
  const size = useRef({ w: 340, h: 450 });
  const drag = useRef<{ id: number; sx: number; sy: number; samples: Sample[]; dir: SwipeDir | null } | null>(null);
  const busy = useRef(false);

  const like = useTransform(x, (v) => clamp01(v / (size.current.w * swipe.distanceRatio)));
  const nope = useTransform(x, (v) => clamp01(-v / (size.current.w * swipe.distanceRatio)));
  const prio = useTransform([x, y] as MotionValue<number>[], ([vx, vy]: number[]) =>
    allowUp ? clamp01(-vy / (size.current.h * swipe.upDistanceRatio)) * (1 - clamp01(Math.abs(vx) / 120)) : 0,
  );
  const likeTint = useTransform(like, (v) => v * 0.45);
  const nopeTint = useTransform(nope, (v) => v * 0.45);
  const prioTint = useTransform(prio, (v) => v * 0.45);

  useEffect(() => {
    if (enterFrom === 'left') {
      animate(x, 0, { type: 'spring', stiffness: 380, damping: 30 });
    }
  }, [enterFrom, x]);

  const springBack = () => {
    animate(x, 0, { type: 'spring', stiffness: 520, damping: 26 });
    animate(y, 0, { type: 'spring', stiffness: 520, damping: 26 });
    onDragDir(null);
  };

  const fling = (dir: SwipeDir) => {
    if (busy.current || !interactive) return;
    if (dir === 'up' && !allowUp) return;
    busy.current = true;
    drag.current = null;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const duration = reduce ? 0.18 : swipe.flyOutMs / 1000;
    const opts = { duration, ease: EASE_OUT };
    onDragDir(dir);
    const done = () => {
      onDragDir(null);
      onCommit(dir);
    };
    if (dir === 'up') {
      animate(x, x.get() * 0.5, opts);
      animate(y, -h, opts).then(done);
    } else {
      const sign = dir === 'right' ? 1 : -1;
      animate(y, y.get() + 40, opts);
      animate(x, sign * (w * 0.6 + size.current.w), opts).then(done);
    }
  };

  useImperativeHandle(ref, () => ({ fling }));

  // Timer expiry while dragging: cancel the gesture and return the card.
  useEffect(() => {
    if (!interactive && drag.current) {
      const node = el.current;
      if (node?.hasPointerCapture(drag.current.id)) node.releasePointerCapture(drag.current.id);
      drag.current = null;
      springBack();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  const dirFor = (dx: number, dy: number): SwipeDir | null => {
    const { w, h } = size.current;
    if (allowUp && -dy > h * swipe.upDistanceRatio && Math.abs(dx) < w * swipe.distanceRatio) return 'up';
    if (dx > w * swipe.distanceRatio) return 'right';
    if (dx < -w * swipe.distanceRatio) return 'left';
    return null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || busy.current || drag.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    size.current = { w: rect.width, h: rect.height };
    e.currentTarget.setPointerCapture(e.pointerId);
    x.stop();
    y.stop();
    drag.current = {
      id: e.pointerId,
      sx: e.clientX - x.get(),
      sy: e.clientY - y.get(),
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
      dir: null,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    // 1:1 tracking; downward drag is damped since down has no action.
    x.set(dx);
    y.set(dy < 0 ? dy : dy * 0.35);
    d.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (d.samples.length > 6) d.samples.shift();
    const dir = dirFor(dx, dy);
    if (dir !== d.dir) {
      if (dir && 'vibrate' in navigator) navigator.vibrate?.(10);
      d.dir = dir;
      onDragDir(dir);
    }
  };

  const release = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (cancelled || !interactive) return springBack();
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const vx = (last.x - first.x) / dt;
    const vy = (last.y - first.y) / dt;
    const dx = x.get();
    const dy = y.get();
    let dir = dirFor(dx, dy);
    if (!dir) {
      const v = swipe.velocityPxPerMs;
      if (allowUp && vy < -v && -dy > 24 && Math.abs(vx) < Math.abs(vy)) dir = 'up';
      else if (vx > v && dx > 24) dir = 'right';
      else if (vx < -v && dx < -24) dir = 'left';
    }
    if (dir) fling(dir);
    else springBack();
  };

  const reward = potentialReward(question, config);
  const difficulty = config.difficulties.find((d) => d.id === question.difficultyId);

  return (
    <motion.div
      ref={el}
      role="group"
      aria-roledescription="thẻ câu hỏi"
      aria-label={`${category.label}: ${question.title}. ${question.teaser ?? ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => release(e, false)}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => release(e, false)}
      style={{ x, y, rotate, transformOrigin: '50% 90%', touchAction: 'none' }}
      className={`absolute inset-0 overflow-hidden rounded-card bg-[#15122b] shadow-lift select-none will-change-transform ${
        interactive ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="absolute inset-0">
        <CategoryArt category={category} />
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/90 via-black/55 to-transparent" />

        {/* Direction tints: opacity-only overlays instead of animating shadows. */}
        <motion.div className="absolute inset-0 bg-like mix-blend-screen" style={{ opacity: likeTint }} />
        <motion.div className="absolute inset-0 bg-nope mix-blend-screen" style={{ opacity: nopeTint }} />
        <motion.div className="absolute inset-0 bg-prio mix-blend-screen" style={{ opacity: prioTint }} />

        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <span className="pill-glass truncate rounded-full px-3 py-1 text-xs font-semibold">{category.label}</span>
            {difficulty ? (
              <span className="pill-glass rounded-full px-3 py-1 text-xs font-semibold">{difficulty.label}</span>
            ) : null}
          </div>
          <span className="pill-glass num shrink-0 rounded-full px-3 py-1 text-sm font-extrabold">+{reward}</span>
        </div>

        <Stamp label={config.labels.acceptStamp} color="var(--like)" side="left" opacity={like} />
        <Stamp label={labels.skip.toUpperCase()} color="var(--nope)" side="right" opacity={nope} />
        {allowUp ? <Stamp label={labels.priority.toUpperCase()} color="var(--prio)" side="bottom" opacity={prio} /> : null}

        <div className="absolute inset-x-5 bottom-5 text-white">
          <h2 className="text-[28px] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-[32px]">{question.title}</h2>
          {question.teaser ? <p className="mt-2 text-base text-white/80 text-pretty">{question.teaser}</p> : null}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Stamp({
  label,
  color,
  side,
  opacity,
}: {
  label: string;
  color: string;
  side: 'left' | 'right' | 'bottom';
  opacity: MotionValue<number>;
}) {
  const scale = useTransform(opacity, [0, 1], [1.15, 1]);
  const pos =
    side === 'left'
      ? 'left-5 top-16 -rotate-12'
      : side === 'right'
        ? 'right-5 top-16 rotate-12'
        : 'left-1/2 bottom-36 -translate-x-1/2 -rotate-6';
  return (
    <div aria-hidden="true" className={`absolute ${pos}`}>
      <motion.span
        style={{ opacity, scale, color, borderColor: color }}
        className="block rounded-2xl border-[3px] bg-black/20 px-3 py-1 text-2xl font-extrabold tracking-wider whitespace-nowrap"
      >
        {label}
      </motion.span>
    </div>
  );
}
