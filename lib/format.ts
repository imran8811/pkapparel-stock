/** Display helpers shared by server and client components. Rupee amounts: formatRupees in lib/stock.ts. */

/** "5 December 2026" (an API date or timestamp, read in UTC). */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}

/** "Men's" for Men, "Boys'" for Boys: a department's name in titles (the API makes the same). */
export function possessive(name: string): string {
  return /s$/i.test(name) ? `${name}'` : `${name}'s`;
}

/** A name inside a sentence: "cotton pants", but "T-shirts" keeps its capital. */
export function inSentence(name: string): string {
  return /^\p{Lu}\p{Ll}/u.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}
