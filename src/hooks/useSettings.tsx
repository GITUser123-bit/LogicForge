import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Settings } from '../types';
import { loadState, updateSettings as persistSettings } from '../lib/storage';
import { applyMotionPreferences, applyTheme, resolveTheme } from '../lib/theme';

interface SettingsContextValue {
  settings: Settings;
  resolvedTheme: 'light' | 'dark';
  update: (patch: Partial<Settings>) => void;
  toggleTheme: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadState().settings);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveTheme(loadState().settings.theme),
  );

  useEffect(() => {
    applyTheme(settings.theme);
    applyMotionPreferences(settings.reduceMotion, settings.animations);
    setResolvedTheme(resolveTheme(settings.theme));

    if (settings.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      applyTheme('system');
      setResolvedTheme(resolveTheme('system'));
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [settings.theme, settings.reduceMotion, settings.animations]);

  const update = useCallback((patch: Partial<Settings>) => {
    const next = persistSettings(patch);
    setSettings(next.settings);
  }, []);

  const toggleTheme = useCallback(() => {
    update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });
  }, [resolvedTheme, update]);

  const value = useMemo(
    () => ({ settings, resolvedTheme, update, toggleTheme }),
    [settings, resolvedTheme, update, toggleTheme],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside SettingsProvider');
  return value;
}
