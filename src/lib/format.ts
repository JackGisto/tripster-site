/**
 * Number formatting that does not depend on Intl.
 *
 * `toLocaleString("it-IT")` disagrees between the Node that builds the page
 * and the browser that hydrates it: for four-digit numbers Node's ICU groups
 * with `min2` and returns "1200" where Chrome returns "1.200". That is a
 * hydration mismatch on every counter and every distance on the site, so the
 * grouping is done here, the same way, everywhere.
 */
export function formatNumber(value: number): string {
  const negative = value < 0;
  const digits = Math.abs(Math.round(value)).toString();

  let out = "";
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ".";
    out += digits[i];
  }

  return negative ? `-${out}` : out;
}
