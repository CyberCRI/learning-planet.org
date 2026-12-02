/**
 * Programme helpers: time maths, overlap grouping and gap detection.
 * All programme pages read sessions through these, so every layout labels
 * the same gaps the same way.
 */
import {
  PROGRAMME_DISPLAY,
  days,
  sessions,
  type ProgrammeDay,
  type ProgrammeFormat,
  type ProgrammeSession,
} from '~/data/programme';
import { organisations, type Organisation } from '~/data/organisations';
import type { Locale } from '~/i18n/utils';

/** The whole festival falls in winter time: Paris is CET, UTC+1, on every date. */
const PARIS_OFFSET = '+01:00';

const bcp47: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR' };

/** 'HH:MM' → minutes after midnight. */
export function toMinutes(hm: string): number {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
}

/** ISO 8601 instant with the Paris offset, e.g. 2027-01-27T12:00:00+01:00. */
export function toIso(date: string, hm: string): string {
  return `${date}T${hm}:00${PARIS_OFFSET}`;
}

export function dayOf(session: ProgrammeSession): ProgrammeDay {
  const day = days.find((d) => d.id === session.day);
  if (!day) throw new Error(`Programme session "${session.id}" points at unknown day "${session.day}"`);
  return day;
}

export function startIso(session: ProgrammeSession): string {
  return toIso(dayOf(session).date, session.start);
}
export function endIso(session: ProgrammeSession): string {
  return toIso(dayOf(session).date, session.end);
}

/** "12:00–13:00" (Paris). */
export function timeRange(start: string, end: string): string {
  return `${start}–${end}`;
}

export function daysFor(format: ProgrammeFormat): ProgrammeDay[] {
  return days.filter((d) => d.format === format);
}

/** A day's sessions in start order (ties keep data order). */
export function sessionsFor(dayId: string): ProgrammeSession[] {
  return sessions
    .filter((s) => s.day === dayId)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

/** "Wednesday 27 January" */
export function longDate(date: string, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(bcp47[locale], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

/** "Wed 27" */
export function shortDate(date: string, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(bcp47[locale], {
    weekday: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

/** "30 November 2026" */
export function fullDate(date: string, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(bcp47[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

/* ---------------- overlaps ---------------- */

function overlaps(a: ProgrammeSession, b: ProgrammeSession): boolean {
  return toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}

export type SessionCluster = {
  /** Earliest start and latest end across the cluster, 'HH:MM'. */
  start: string;
  end: string;
  sessions: ProgrammeSession[];
  /** True when the cluster holds two or more sessions that overlap in time. */
  parallel: boolean;
  /** Set when every session in the cluster shares one slot heading. */
  slot?: string;
};

/**
 * Group a day's sessions into clusters of sessions that overlap in time.
 * A chain counts as one cluster: 14:30–17:00, 16:00–17:30 and 17:00–18:00
 * form one, although the first and the last do not touch.
 */
export function clustersFor(dayId: string): SessionCluster[] {
  const clusters: SessionCluster[] = [];
  for (const session of sessionsFor(dayId)) {
    const last = clusters[clusters.length - 1];
    if (last && toMinutes(session.start) < toMinutes(last.end)) {
      last.sessions.push(session);
      if (toMinutes(session.end) > toMinutes(last.end)) last.end = session.end;
    } else {
      clusters.push({ start: session.start, end: session.end, sessions: [session], parallel: false });
    }
  }
  for (const c of clusters) {
    c.parallel = c.sessions.length > 1;
    const slot = c.sessions[0].slot;
    if (slot && c.sessions.every((s) => s.slot === slot)) c.slot = slot;
  }
  return clusters;
}

/** The other sessions of the same day that run during this one. */
export function concurrentWith(session: ProgrammeSession): ProgrammeSession[] {
  return sessionsFor(session.day).filter((s) => s.id !== session.id && overlaps(s, session));
}

/* ---------------- gaps ---------------- */

/** i18n keys under `programme.status.*`. */
export type GapKind =
  | 'registrationSoon'
  | 'detailsTba'
  | 'speakersTba'
  | 'moreSpeakersTba'
  | 'lineupTba';

/**
 * Every piece of information a session is still missing, in display order.
 * Co-hosts to be confirmed are not listed here: they are marked inline, next
 * to each name (see hostLine).
 */
export function gapsOf(session: ProgrammeSession): GapKind[] {
  const gaps: GapKind[] = [];
  if (session.registration === 'soon') gaps.push('registrationSoon');
  if (session.description === 'tba') gaps.push('detailsTba');
  if (PROGRAMME_DISPLAY.speakers) {
    if (session.speakers === 'tba') gaps.push('speakersTba');
    else if (session.speakersMore === 'tba') gaps.push('moreSpeakersTba');
  }
  if (session.lineup === 'tba') gaps.push('lineupTba');
  return gaps;
}

/** Gaps other than registration, which RegisterAction shows in the button's place. */
export function contentGapsOf(session: ProgrammeSession): GapKind[] {
  return gapsOf(session).filter((g) => g !== 'registrationSoon');
}

export function isComplete(session: ProgrammeSession): boolean {
  return gapsOf(session).length === 0 && !session.hostedByTbc?.length;
}

/**
 * The "Hosted by" text as HTML. Unconfirmed co-hosts follow the confirmed
 * ones, each marked with the given label: "A and B, with C (to be confirmed)
 * & D (to be confirmed)".
 */
export function hostLine(session: ProgrammeSession, tbcLabel: string): string | undefined {
  if (!session.hostedBy && !session.hostedByTbc?.length) return undefined;
  const tbc = (session.hostedByTbc ?? [])
    .map((name) => `${name} <span class="host-tbc">(${tbcLabel})</span>`)
    .join(' &amp; ');
  if (!tbc) return session.hostedBy;
  return session.hostedBy ? `${session.hostedBy}, with ${tbc}` : tbc;
}

export function paragraphs(session: ProgrammeSession): string[] {
  return Array.isArray(session.description) ? session.description : [];
}

/** One line per speaker: "Name, Role, Organisation", missing parts left out. */
export function speakerLines(session: ProgrammeSession): string[] {
  if (!PROGRAMME_DISPLAY.speakers) return [];
  if (!Array.isArray(session.speakers)) return [];
  return session.speakers.map((s) => [s.name, s.role, s.organisation].filter(Boolean).join(', '));
}

/**
 * All speakers on one line. Names alone read "A, B, C"; once a role or an
 * organisation is filled in, speakers are separated by "; " so the commas
 * inside "Name, Role, Organisation" stay unambiguous.
 */
export function speakerText(session: ProgrammeSession): string {
  const lines = speakerLines(session);
  return lines.join(lines.some((l) => l.includes(', ')) ? '; ' : ', ');
}

/** True when the "More speakers to be announced" label applies and speakers are shown. */
export function showMoreSpeakers(session: ProgrammeSession): boolean {
  return PROGRAMME_DISPLAY.speakers && session.speakers !== 'tba' && session.speakersMore === 'tba';
}

/** Kept as an alias so layouts read the same list. */
export const speakerNames = speakerLines;

/* ---------------- host logos ---------------- */

export type HostLogo = { id: string; name: string; src: string; width: number; height: number };

/**
 * The logos to show for a session: confirmed hosts that have a usable logo,
 * in host-line order. Hosts without a logo are skipped (their name is already
 * in the host line), and unconfirmed co-hosts never appear here.
 */
export function hostLogosOf(session: ProgrammeSession): HostLogo[] {
  if (!PROGRAMME_DISPLAY.sessionLogos) return [];
  return confirmedHostLogos(session);
}

function confirmedHostLogos(session: ProgrammeSession): HostLogo[] {
  const out: HostLogo[] = [];
  for (const id of session.hosts ?? []) {
    const org: Organisation | undefined = organisations.find((o) => o.id === id);
    if (!org) throw new Error(`Programme session "${session.id}" lists unknown host "${id}"`);
    if (org.logo) out.push({ id: org.id, name: org.name, ...org.logo });
  }
  return out;
}

/**
 * The wall under the online programme: every confirmed host of an online
 * session that has a logo, once each, in name order (a leading "The" is
 * ignored). Unconfirmed co-hosts and hosts without a logo are not in it.
 */
export function onlineHostLogos(): HostLogo[] {
  const onlineDays = new Set(daysFor('online').map((d) => d.id));
  const seen = new Map<string, HostLogo>();
  for (const session of sessions) {
    if (!onlineDays.has(session.day)) continue;
    for (const logo of confirmedHostLogos(session)) seen.set(logo.id, logo);
  }
  const key = (name: string) => name.replace(/^the\s+/i, '');
  return [...seen.values()].sort((a, b) => key(a.name).localeCompare(key(b.name), 'en'));
}

/**
 * The homepage wall "A first glimpse of LPF 2027 partners": every
 * organisation in src/data/organisations.ts that has a logo, in name order
 * (a leading "The" is ignored).
 */
export function partnerLogos(): HostLogo[] {
  const key = (name: string) => name.replace(/^the\s+/i, '');
  return organisations
    .flatMap((o) => (o.logo ? [{ id: o.id, name: o.name, ...o.logo }] : []))
    .sort((a, b) => key(a.name).localeCompare(key(b.name), 'en'));
}

export { days, sessions };
