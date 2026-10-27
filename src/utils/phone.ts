/** Strips everything but digits, so "+91 98765-43210" becomes "919876543210". */
export function phoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** Accepts an optional leading + and country code; requires 7-15 digits total,
 * the range the international E.164 standard allows. Not every country uses
 * the same length, so this intentionally doesn't pin to a fixed digit count. */
export function isValidPhoneNumber(raw: string): boolean {
  const digits = phoneDigits(raw);
  return digits.length >= 7 && digits.length <= 15;
}

/** Treats two numbers as the same if their digits match exactly, or if one is
 * the other with a 1-4 digit country code prefixed (e.g. "9876543210" and
 * "919876543210"), so a number saved with and without its country code still
 * gets caught as a duplicate. */
export function phoneNumbersMatch(a: string, b: string): boolean {
  const da = phoneDigits(a);
  const db = phoneDigits(b);
  if (!da || !db) return false;
  if (da === db) return true;
  const [shorter, longer] = da.length <= db.length ? [da, db] : [db, da];
  const diff = longer.length - shorter.length;
  return diff >= 1 && diff <= 4 && longer.endsWith(shorter);
}
