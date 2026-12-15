import { motion } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { CATS, catSrc } from '../data/cats';
import { routeHref, type RouteName } from '../hooks/useHashRoute';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import { Icon, type IconName } from './Icon';

const NAV: Array<{ name: RouteName; label: string; icon: IconName }> = [
  { name: 'play', label: 'Chơi', icon: 'cards' },
  { name: 'leaderboard', label: 'Xếp hạng', icon: 'trophy' },
  { name: 'team', label: 'Điểm nhóm', icon: 'users' },
  { name: 'admin', label: 'Câu hỏi', icon: 'edit' },
];

export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useUi((s) => s.theme);
  const setTheme = useUi((s) => s.setTheme);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === 'light' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      className={`glass grid size-11 place-items-center rounded-full text-fg transition-transform duration-150 active:scale-92 ${className}`}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
    </button>
  );
}

export function SoundToggle({ className = '' }: { className?: string }) {
  const muted = useUi((s) => s.muted);
  const toggle = useUi((s) => s.toggleMuted);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      aria-keyshortcuts="M"
      aria-label={muted ? 'Bật âm thanh (phím M)' : 'Tắt âm thanh (phím M)'}
      title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
      className={`glass grid size-11 place-items-center rounded-full text-fg transition-transform duration-150 active:scale-92 ${muted ? 'opacity-60' : ''} ${className}`}
    >
      <Icon name={muted ? 'volumeOff' : 'volume'} size={20} />
    </button>
  );
}

export function Logo() {
  const title = useGame((s) => s.config.title);
  const [word, num] = title.split(' ');
  return (
    <span translate="no" className="inline-flex items-center gap-2">
      <span className="grid size-10 place-items-center overflow-hidden rounded-[14px] border-[2.5px] border-ink bg-accent shadow-soft">
        <img src={catSrc('blep') ?? ''} alt="" width={40} height={40} className="size-full object-cover" />
      </span>
      <span className="font-display text-2xl leading-none font-extrabold tracking-tight">
        {word}{' '}
        <span className="rounded-lg border-2 border-ink bg-cta px-1.5 text-[#1d1433]">{num}</span>
      </span>
    </span>
  );
}

/** Credits for the CC-licensed cat photos (required for attribution). */
export function CreditsButton({ className = '' }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label="Nguồn ảnh mèo"
        className={`glass grid size-11 place-items-center rounded-full text-fg transition-transform duration-150 active:scale-92 ${className}`}
      >
        <Icon name="info" size={20} />
      </button>
      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto max-h-[80dvh] w-[min(92vw,520px)] overflow-hidden rounded-panel border-[2.5px] border-ink bg-surface p-0 text-fg shadow-lift backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
          <h2 className="text-xl font-extrabold">Nguồn ảnh mèo</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Đóng"
            className="grid size-11 place-items-center rounded-full hover:bg-surface-2"
          >
            <Icon name="x" />
          </button>
        </div>
        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain px-5 py-3">
          <p className="mb-3 text-sm text-muted">
            Ảnh từ Wikimedia Commons, dùng theo giấy phép ghi bên dưới. Ảnh đã được thu nhỏ và cắt khung.
          </p>
          <ul className="flex flex-col gap-2.5">
            {Object.entries(CATS).map(([id, c]) => (
              <li key={id} className="flex items-center gap-3 text-sm">
                <img src={catSrc(id) ?? ''} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-xl border-2 border-ink object-cover" />
                <span className="min-w-0 flex-1">
                  <a href={c.source} target="_blank" rel="noreferrer" className="block truncate font-semibold underline-offset-2 hover:underline">
                    {c.title}
                  </a>
                  <span className="block truncate text-xs text-muted">
                    {c.author} · {c.license}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

const FLOATERS = [
  { cat: 'grumpy', cls: 'left-[-28px] top-[18%] w-28 md:w-36', r: '-10deg', delay: '0s' },
  { cat: 'lilbub', cls: 'right-[-24px] top-[8%] w-24 md:w-32', r: '8deg', delay: '-3s' },
  { cat: 'folder', cls: 'right-[-30px] bottom-[22%] w-28 md:w-40', r: '-6deg', delay: '-5s' },
  { cat: 'crying', cls: 'left-[4%] bottom-[8%] hidden w-32 md:block', r: '7deg', delay: '-7s' },
  { cat: 'keyboard', cls: 'left-[46%] top-[-34px] hidden w-28 lg:block', r: '-4deg', delay: '-2s' },
];

export function Background({ hidden = false }: { hidden?: boolean }) {
  if (hidden) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {FLOATERS.map((f) => {
        const src = catSrc(f.cat);
        return src ? (
          <div
            key={f.cat}
            className={`cat-float ${f.cls} rounded-2xl border-[2.5px] border-ink bg-white p-1.5 pb-5 opacity-40 shadow-soft dark:opacity-25`}
            style={{ ['--r' as string]: f.r, animationDelay: f.delay }}
          >
            <img src={src} alt="" width={160} height={160} className="aspect-square w-full rounded-xl object-cover" />
          </div>
        ) : null;
      })}
    </div>
  );
}

function NavLinks({ current, variant }: { current: RouteName; variant: 'tabs' | 'top' | 'rail' }) {
  const top = variant === 'top';
  return (
    <ul className={`flex gap-1 ${variant === 'rail' ? 'h-full flex-col justify-center' : 'justify-around'} ${top ? 'justify-center gap-2' : ''}`}>
      {NAV.map((item) => {
        const active = item.name === current;
        return (
          <li key={item.name} className={variant === 'tabs' ? 'flex-1' : ''}>
            <a
              href={routeHref(item.name)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex items-center justify-center rounded-[18px] font-display font-bold transition-colors duration-200 ${
                top ? 'min-h-11 gap-2 px-5 text-base' : 'min-h-14 flex-col gap-0.5 px-2 text-xs'
              } ${active ? 'text-[#1d1433]' : 'text-muted hover:text-fg'}`}
            >
              {active ? (
                <motion.span
                  layoutId={`nav-pill-${variant}`}
                  className="absolute inset-0 rounded-[18px] border-[2.5px] border-ink bg-accent shadow-soft"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              ) : null}
              <Icon name={item.icon} className="relative" strokeWidth={2.2} />
              <span className="relative">{item.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function Nav({ current }: { current: RouteName }) {
  const course = useGame((s) => `${s.config.course} · ${s.config.chapter}`);
  return (
    <>
      {/* Laptop: horizontal top bar (no sidebar). */}
      <header className="sticky top-0 z-40 hidden px-6 pt-4 lg:block">
        <nav
          aria-label="Điều hướng chính"
          className="glass mx-auto grid h-[68px] max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center rounded-[24px] px-4"
        >
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-xs font-bold text-[#1d1433] xl:inline">{course}</span>
          </div>
          <NavLinks current={current} variant="top" />
          <div className="flex items-center justify-end gap-2">
            <SoundToggle />
            <CreditsButton />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      {/* Mobile / tablet: bottom tab bar within thumb reach. */}
      <nav
        aria-label="Điều hướng chính"
        className="glass fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 rounded-[26px] p-1.5 lg:hidden short:hidden"
      >
        <NavLinks current={current} variant="tabs" />
      </nav>

      {/* Landscape phone: compact rail, keeps the card area tall. */}
      <nav
        aria-label="Điều hướng chính"
        className="glass fixed inset-y-2 left-[max(8px,env(safe-area-inset-left))] z-40 hidden w-[76px] rounded-[22px] p-1.5 short:block lg:short:hidden"
      >
        <NavLinks current={current} variant="rail" />
      </nav>
    </>
  );
}

export function AppShell({ route, children }: { route: RouteName; children: ReactNode }) {
  // Focus mode: while a turn runs on the play screen, hide navigation so the card gets the whole screen.
  const focus = useGame((s) => route === 'play' && s.turn.teamId !== null && s.turn.phase !== 'intro' && s.turn.phase !== 'summary');
  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-xl focus:bg-cta focus:px-4 focus:py-2 focus:text-[#1d1433]"
      >
        Bỏ qua tới nội dung chính
      </a>
      <Background hidden={focus} />
      {focus ? null : <Nav current={route} />}
      <main
        id="main"
        className={focus ? 'min-w-0' : 'min-w-0 pb-[calc(92px+env(safe-area-inset-bottom))] lg:pb-0 short:pb-2 short:pl-[calc(92px+env(safe-area-inset-left))] lg:short:pl-0'}
      >
        {children}
      </main>
    </div>
  );
}

export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: ReactNode; right?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 px-4 pt-[max(16px,env(safe-area-inset-top))] md:px-8 lg:pt-8">
      <div className="min-w-0">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight md:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2 lg:hidden">
        {right}
        <SoundToggle />
        <CreditsButton />
        <ThemeToggle />
      </div>
    </header>
  );
}
