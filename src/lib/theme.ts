import type { ThemeChoice } from '../types';

export function systemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(choice: ThemeChoice): 'light' | 'dark' {
  return choice === 'system' ? systemTheme() : choice;
}

export function applyTheme(choice: ThemeChoice): void {
  const resolved = resolveTheme(choice);
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.style.colorScheme = resolved;
}

export function applyMotionPreferences(reduceMotion: boolean, animations: boolean): void {
  document.documentElement.dataset.motion = reduceMotion ? 'reduce' : 'full';
  document.documentElement.dataset.animations = animations ? 'on' : 'off';
}
