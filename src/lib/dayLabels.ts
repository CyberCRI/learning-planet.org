/**
 * Day labels for the homepage week and the Programme page, formatted with the
 * page locale: "Monday 25 Jan" / "lundi 25 janv.", and the long form for
 * screen readers: "Monday 25 January" / "lundi 25 janvier".
 */
import type { Locale } from '~/i18n/utils';

const bcp47: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR' };
const at = (date: string) => new Date(`${date}T12:00:00Z`);

export const dayLabel = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(bcp47[locale], { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(at(date));

export const dayLabelLong = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(bcp47[locale], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(at(date));

export const weekdayShort = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(bcp47[locale], { weekday: 'short', timeZone: 'UTC' }).format(at(date));
