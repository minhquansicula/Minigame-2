import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { routeHref, type RouteName } from '../hooks/useHashRoute';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import { Icon, type IconName } from './Icon';

const NAV: Array<{ name: RouteName; label: string; icon: IconName }> = [
  { name: 'play', label: 'Chơi', icon: 'cards' },
  { name: 'leaderboard', label: 'Xếp hạng', icon: 'trophy' },
  { name: 'team', label: 'Nhóm tôi', icon: 'users' },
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
      className={`glass grid size-11 place-items-center rounded-full text-muted transition-[color,transform] duration-150 hover:text-fg active:scale-92 ${className}`}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
    </button>
  );
}

function Logo({ compact }: { compact?: boolean }) {
  const title = useGame((s) => s.config.title);
  const [word, num] = title.split(' ');
  return (
    <span translate="no" className="font-extrabold tracking-tight">
      {compact ? (
        <span className="text-lg">
          Q<span className="bg-gradient-to-br from-gold to-[#FF8A3D] bg-clip-text text-transparent">60</span>
        </span>
      ) : (
        <span className="text-2xl">
          {word}{' '}
          <span className="bg-gradient-to-br from-gold via-[#FFE8A3] to-[#FF8A3D] bg-clip-text text-transparent">{num}</span>
        </span>
      )}
    </span>
  );
}

export function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="blob left-[-12vw] top-[-10vh] size-[60vw] max-w-[620px] max-h-[620px]" style={{ background: 'var(--blob-a)' }} />
      <div
        className="blob right-[-14vw] top-[30vh] size-[50vw] max-w-[520px] max-h-[520px]"
        style={{ background: 'var(--blob-b)', animationDelay: '-9s' }}
      />
      <div
        className="blob bottom-[-16vh] left-[20vw] size-[46vw] max-w-[480px] max-h-[480px]"
        style={{ background: 'var(--blob-c)', animationDelay: '-17s' }}
      />
    </div>
  );
}

function Nav({ current }: { current: RouteName }) {
  const course = useGame((s) => `${s.config.course} · ${s.config.chapter}`);
  return (
    <nav
      aria-label="Điều hướng chính"
      className={[
        // Mobile: bottom tab bar inside thumb reach.
        'glass fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 rounded-[26px] p-1.5 shadow-lift',
        // Laptop: vertical sidebar.
        'lg:sticky lg:inset-auto lg:top-0 lg:h-dvh lg:rounded-none lg:border-y-0 lg:border-l-0 lg:p-5 lg:shadow-none',
        // Landscape phone: vertical rail.
        'short:fixed short:inset-y-2 short:left-[max(8px,env(safe-area-inset-left))] short:right-auto short:bottom-2 short:w-[68px] short:rounded-[22px]',
      ].join(' ')}
    >
      <div className="hidden lg:mb-8 lg:flex lg:flex-col lg:gap-1">
        <Logo />
        <span className="text-xs text-muted">{course}</span>
      </div>
      <ul className="flex justify-around gap-1 lg:flex-col lg:justify-start short:h-full short:flex-col short:justify-center">
        {NAV.map((item) => {
          const active = item.name === current;
          return (
            <li key={item.name} className="flex-1 lg:flex-none">
              <a
                href={routeHref(item.name)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[20px] px-2 text-[11px] font-semibold transition-colors duration-200 lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm short:min-h-14 short:px-0 short:text-[10px] ${
                  active ? 'text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-[20px] bg-accent/20 ring-1 ring-accent/40"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                ) : null}
                <Icon name={item.icon} className={`relative ${active ? 'text-accent' : ''}`} />
                <span className="relative">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="hidden lg:absolute lg:bottom-6 lg:left-5 lg:flex lg:items-center lg:gap-3">
        <ThemeToggle />
        <span className="text-xs text-muted">Giao diện</span>
      </div>
    </nav>
  );
}

export function AppShell({ route, children }: { route: RouteName; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
      >
        Bỏ qua tới nội dung chính
      </a>
      <Background />
      <Nav current={route} />
      <main
        id="main"
        className="min-w-0 pb-[calc(92px+env(safe-area-inset-bottom))] lg:pb-0 short:pb-2 short:pl-[calc(84px+env(safe-area-inset-left))]"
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
        <h1 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {right}
        <ThemeToggle className="lg:hidden" />
      </div>
    </header>
  );
}
