export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

// The owner's other GitHub Pages sites share this origin, so the key carries the app name.
const STORAGE_KEY = 'khadim-almuallim.theme';
const THEME_COLORS = { light: '#f4f8f4', dark: '#0e1512' };

function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.some((preference) => preference === value);
}

export function themePreferenceRead(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    // Storage is blocked in this browser, so the app follows the device.
    return 'system';
  }
}

/** Applies the choice to the page and to the colour of the phone's status bar. */
export function themePreferenceApply(preference: ThemePreference): void {
  if (preference === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = preference;

  for (const scheme of ['light', 'dark'] as const) {
    document
      .querySelector(`meta[name="theme-color"][media*="${scheme}"]`)
      ?.setAttribute('content', THEME_COLORS[preference === 'system' ? scheme : preference]);
  }
}

export function themePreferenceSave(preference: ThemePreference): void {
  themePreferenceApply(preference);
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Storage is blocked: the choice still applies until the app closes.
  }
}
