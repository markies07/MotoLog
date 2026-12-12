import { useEffect, useState } from 'react';
import { THEME_STORAGE_KEY, ThemePreference } from '@/lib/theme';

function apply(preference: ThemePreference) {
  const dark = preference === 'dark'
    || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>('system');

  useEffect(() => {
    const stored = (localStorage.getItem(THEME_STORAGE_KEY) as ThemePreference | null) ?? 'system';
    // Sync React state with the value the init script already applied
    Promise.resolve().then(() => setPreference(stored));
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if ((localStorage.getItem(THEME_STORAGE_KEY) ?? 'system') === 'system') apply('system');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const choose = (next: ThemePreference) => {
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setPreference(next);
    apply(next);
  };

  return { preference, choose };
}
