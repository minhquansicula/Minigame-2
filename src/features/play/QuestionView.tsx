import { motion, useReducedMotion } from 'motion/react';
import { optionLabel, resolveOptions } from '../../engine/deck';
import { basePoints } from '../../engine/scoring';
import type { Feedback } from '../../stores/game';
import type { GameConfig, Id, Question } from '../../types';
import { Icon } from '../../components/Icon';

interface QuestionViewProps {
  question: Question;
  optionOrder: Id[];
  config: GameConfig;
  priority: boolean;
  feedback: Feedback | null;
  locked: boolean;
  onAnswer: (optionId: Id) => void;
}

export function QuestionView({ question, optionOrder, config, priority, feedback, locked, onAnswer }: QuestionViewProps) {
  const reduce = useReducedMotion();
  const category = config.categories.find((c) => c.id === question.categoryId);
  const options = resolveOptions(question, optionOrder.length ? optionOrder : question.options.map((o) => o.id));
  const reward = basePoints(question, config) * (priority ? config.priority.multiplier : 1);
  const isTf = question.type === 'true-false';

  return (
    <motion.section
      aria-labelledby="question-title"
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -14, scale: 0.96 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className="sticker relative mx-auto flex max-h-full w-full max-w-[680px] flex-col overflow-hidden rounded-card bg-surface lg:max-w-[1040px]"
      style={{ transformPerspective: 1200 }}
    >
      <div
        className="h-1.5 w-full shrink-0"
        style={{ background: `linear-gradient(90deg, ${category?.gradient[0]}, ${category?.gradient[1]})` }}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-5 sm:p-7 lg:gap-6 lg:p-10">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted">{category.label}</span>
          ) : null}
          <span
            className={`num rounded-full px-3 py-1 text-xs font-bold ${priority ? 'bg-prio text-[#1d1433]' : 'bg-like/15 text-like'}`}
          >
            +{reward}
            {priority ? ` · ${config.labels.priority} ×${config.priority.multiplier}` : ''}
          </span>
        </div>
        <div>
          <h2 id="question-title" className="text-sm font-bold tracking-wide text-muted uppercase lg:text-lg">
            {question.title}
          </h2>
          <p className="mt-2 font-display text-2xl leading-snug font-extrabold text-pretty sm:text-3xl lg:text-[44px] lg:leading-[1.15]">{question.question}</p>
        </div>

        <div className={`grid gap-2.5 lg:gap-4 ${isTf ? 'grid-cols-2' : 'grid-cols-1 lg:grid-cols-2'}`} role="group" data-sfx="off" aria-label="Các phương án trả lời">
          {options.map((o, i) => {
            const chosen = feedback?.selectedIds.includes(o.id) ?? false;
            const isCorrect = feedback?.correctIds.includes(o.id) ?? false;
            const state = !feedback ? 'idle' : isCorrect ? 'correct' : chosen ? 'wrong' : 'dim';
            const tone =
              state === 'correct'
                ? 'border-like bg-like/20 text-fg'
                : state === 'wrong'
                  ? 'border-nope bg-nope/20 text-fg'
                  : state === 'dim'
                    ? 'border-line opacity-50'
                    : 'border-line bg-surface hover:bg-surface-2 hover:border-accent/50';
            const key = isTf ? (i === 0 ? 'Đ' : 'S') : optionLabel(i);
            return (
              <motion.button
                key={o.id}
                type="button"
                disabled={locked || Boolean(feedback)}
                onClick={() => onAnswer(o.id)}
                aria-keyshortcuts={isTf ? String(i + 1) : `${optionLabel(i)} ${i + 1}`}
                whileTap={locked || feedback ? undefined : { scale: 0.97 }}
                animate={state === 'wrong' && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.36 }}
                className={`flex min-h-16 items-center gap-3 rounded-2xl border-[2.5px] px-4 py-3 text-left text-lg font-semibold lg:min-h-24 lg:gap-4 lg:px-6 lg:text-2xl transition-[background-color,border-color,opacity] duration-150 disabled:cursor-default ${tone} ${
                  isTf ? 'justify-center text-2xl font-extrabold lg:text-4xl' : ''
                }`}
              >
                {!isTf ? (
                  <span
                    className={`num grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-base font-extrabold lg:size-12 lg:text-xl ${
                      state === 'correct' ? 'bg-like text-[#1d1433]' : state === 'wrong' ? 'bg-nope text-[#1d1433]' : 'bg-surface-2'
                    }`}
                  >
                    {key}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 break-words">{o.text}</span>
                {state === 'correct' ? <Icon name="check" className="shrink-0 text-like" /> : null}
                {state === 'wrong' ? <Icon name="x" className="shrink-0 text-nope" /> : null}
              </motion.button>
            );
          })}
        </div>

        {feedback && question.explanation ? (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted lg:text-lg"
          >
            {question.explanation}
          </motion.p>
        ) : null}
      </div>
    </motion.section>
  );
}
