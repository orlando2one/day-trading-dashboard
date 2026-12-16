import type { MappingProfile, Trade } from '../types';

const TRADES_KEY = 'dtd_trades_v1';
const MAPPING_PROFILES_KEY = 'dtd_mapping_profiles_v1';
const THEME_KEY = 'dtd_theme_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadTrades(): Trade[] {
  return safeParse<Trade[]>(localStorage.getItem(TRADES_KEY), []);
}

export function saveTrades(trades: Trade[]): void {
  localStorage.setItem(TRADES_KEY, JSON.stringify(trades));
}

export function loadMappingProfiles(): Record<string, MappingProfile> {
  return safeParse<Record<string, MappingProfile>>(localStorage.getItem(MAPPING_PROFILES_KEY), {});
}

export function saveMappingProfile(profile: MappingProfile): void {
  const profiles = loadMappingProfiles();
  profiles[profile.headerSignature] = profile;
  localStorage.setItem(MAPPING_PROFILES_KEY, JSON.stringify(profiles));
}

export function loadTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(THEME_KEY, theme);
}
