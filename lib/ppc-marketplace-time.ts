/**
 * Marketplace-local time for the PPC Top-Up page. Every slot on that page is a
 * Singapore (SGT, UTC+8) wall-clock time; these helpers show what the same
 * instant is in the marketplace's own time zone, which is the zone Amazon's
 * daily budget day runs on. Each reset_time in ppc_topup_countries lines up
 * with local midnight in these zones (e.g. UK 08:00 SGT = 00:00 GMT).
 *
 * Plain module (not "use server"), safe to import from client components.
 */

export const MARKETPLACE_TIMEZONES: Record<string, string> = {
  US: "America/Los_Angeles",
  CA: "America/Los_Angeles",
  MX: "America/Mexico_City",
  UK: "Europe/London",
  DE: "Europe/Berlin",
  FR: "Europe/Paris",
  IT: "Europe/Rome",
  ES: "Europe/Madrid",
  AU: "Australia/Sydney",
};

const SGT_OFFSET_MS = 8 * 60 * 60 * 1000;

export function marketplaceTimeZone(countryCode: string): string | null {
  return MARKETPLACE_TIMEZONES[countryCode.toUpperCase()] ?? null;
}

const partsFormatters = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = partsFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    partsFormatters.set(timeZone, f);
  }
  return f;
}

/**
 * Short zone name ("PST", "CET", "BST", "AEDT") at an instant. en-US only has
 * letter abbreviations for American zones and falls back to "GMT+1" elsewhere,
 * so retry with the locale that knows that region's abbreviations.
 */
function zoneAbbreviation(timeZone: string, at: Date): string {
  let fallback = "";
  for (const locale of ["en-US", "en-GB", "en-AU"]) {
    const name = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value;
    if (!name) continue;
    if (!/^(GMT|UTC)[+-]/.test(name)) return name;
    fallback ||= name;
  }
  return fallback || timeZone;
}

export interface LocalSlotTime {
  /** "HH:MM" in the marketplace's zone. */
  time: string;
  /** Short zone name at that instant, DST-aware ("PST" / "PDT"). */
  abbr: string;
  /** Local calendar day relative to the SGT date: -1, 0 or +1. */
  dayShift: number;
}

/**
 * The marketplace-local time of an SGT "HH:MM" slot on an SGT "YYYY-MM-DD"
 * date. Null for a marketplace with no known zone.
 */
export function sgtSlotToLocal(
  countryCode: string,
  slot: string,
  sgtDate: string
): LocalSlotTime | null {
  const timeZone = marketplaceTimeZone(countryCode);
  if (!timeZone) return null;
  const [y, m, d] = sgtDate.split("-").map(Number);
  const [hh, mm] = slot.split(":").map(Number);
  const at = new Date(Date.UTC(y, m - 1, d, hh, mm) - SGT_OFFSET_MS);
  const parts = Object.fromEntries(
    partsFormatter(timeZone)
      .formatToParts(at)
      .map((p) => [p.type, p.value])
  );
  const dayShift = Math.round(
    (Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) - Date.UTC(y, m - 1, d)) /
      86_400_000
  );
  return { time: `${parts.hour}:${parts.minute}`, abbr: zoneAbbreviation(timeZone, at), dayShift };
}

/** "−1d" / "+1d" / "" for a LocalSlotTime's day shift. */
export function dayShiftLabel(dayShift: number): string {
  if (dayShift === 0) return "";
  return `${dayShift > 0 ? "+" : "−"}${Math.abs(dayShift)}d`;
}
