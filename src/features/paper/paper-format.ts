import { t } from '@/shared/lib/i18n';
import type { ProfileRecord } from '@/shared/lib/schema';

export type PaperPreferences = Pick<ProfileRecord, 'numeralSystem' | 'calendarSystem'>;

export interface PaperFormat {
  number: (value: number) => string;
  /** Takes a day such as 2026-03-05, without a time. */
  date: (isoDay: string) => string;
  minutes: (count: number) => string;
  numeralSystem: ProfileRecord['numeralSystem'];
}

/** Formats numbers and dates for paper, as the teacher chose in the profile. */
export function paperFormatCreate({
  numeralSystem,
  calendarSystem,
}: PaperPreferences): PaperFormat {
  const numberFormat = new Intl.NumberFormat(`ar-u-nu-${numeralSystem}`);
  const minuteFormat = new Intl.NumberFormat(`ar-u-nu-${numeralSystem}`, {
    style: 'unit',
    unit: 'minute',
    unitDisplay: 'long',
  });
  // A day has no time zone, so it is read and written in UTC.
  const dateOptions = { dateStyle: 'long', timeZone: 'UTC' } as const;
  const hijriFormat = new Intl.DateTimeFormat(
    `ar-u-ca-islamic-umalqura-nu-${numeralSystem}`,
    dateOptions,
  );
  const gregorianFormat = new Intl.DateTimeFormat(
    `ar-u-ca-gregory-nu-${numeralSystem}`,
    dateOptions,
  );

  function dateText(isoDay: string): string {
    const day = new Date(isoDay);
    const hijri = hijriFormat.format(day);
    const gregorian = t('paper.gregorianDate', { date: gregorianFormat.format(day) });
    if (calendarSystem === 'hijri') return hijri;
    if (calendarSystem === 'gregorian') return gregorian;
    return t('paper.bothDates', { hijri, gregorian });
  }

  return {
    number: (value) => numberFormat.format(value),
    date: dateText,
    minutes: (count) => minuteFormat.format(count),
    numeralSystem,
  };
}
