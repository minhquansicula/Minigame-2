import { create } from 'zustand';

export type Theme = 'dark' | 'light';
const THEME_KEY = 'quet60:theme:v1';
const MUTE_KEY = 'quet60:audio:v1';

export interface Toast {
  id: number;
  message: string;
  tone: 'up' | 'down' | 'info';
  confetti?: boolean;
}

interface UiState {
  theme: Theme;
  /** Sound on/off, remembered across reloads. */
  muted: boolean;
  toasts: Toast[];
  setTheme: (t: Theme) => void;
  toggleMuted: () => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
}

function readTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    // Storage can be unavailable in private mode.
  }
  return 'light';
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'muted';
  } catch {
    return false;
  }
}

let toastId = 0;

export const useUi = create<UiState>()((set) => ({
  theme: typeof document === 'undefined' ? 'light' : readTheme(),
  muted: typeof document === 'undefined' ? false : readMuted(),
  toasts: [],
  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1B1233' : '#FFF6E5');
    set({ theme });
  },
  toggleMuted: () =>
    set((s) => {
      const muted = !s.muted;
      try {
        localStorage.setItem(MUTE_KEY, muted ? 'muted' : 'on');
      } catch {
        // Storage may be unavailable; mute still applies for this session.
      }
      return { muted };
    }),
  pushToast: (t) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3_000);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));
