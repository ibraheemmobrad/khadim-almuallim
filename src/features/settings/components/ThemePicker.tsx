import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import { themePreferenceRead, themePreferenceSave, type ThemePreference } from '@/shared/lib/theme';
import { DeviceIcon, MoonIcon, SunIcon } from '@/shared/ui';

const THEME_OPTIONS = [
  { preference: 'system', labelKey: 'settings.themeSystem', OptionIcon: DeviceIcon },
  { preference: 'light', labelKey: 'settings.themeLight', OptionIcon: SunIcon },
  { preference: 'dark', labelKey: 'settings.themeDark', OptionIcon: MoonIcon },
] as const;

export function ThemePicker() {
  const [selected, setSelected] = useState<ThemePreference>(themePreferenceRead);

  return (
    <fieldset className="card @container min-w-0 bg-surface">
      <legend className="float-start mb-4 w-full text-xl font-semibold">
        {t('settings.appearance')}
      </legend>
      <div className="clear-both grid gap-2 @min-[19.5rem]:grid-cols-3">
        {THEME_OPTIONS.map(({ preference, labelKey, OptionIcon }) => (
          <label
            key={preference}
            className="pressable flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl bg-background p-4 has-checked:bg-primary has-checked:font-semibold has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary-strong @min-[19.5rem]:flex-col @min-[19.5rem]:text-center"
          >
            <input
              type="radio"
              name="theme"
              value={preference}
              checked={selected === preference}
              onChange={() => {
                themePreferenceSave(preference);
                setSelected(preference);
              }}
              className="sr-only"
            />
            <OptionIcon />
            {t(labelKey)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
