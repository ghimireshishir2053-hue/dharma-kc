import crypto from "crypto";

// No 0/O, 1/I/L or U, so an ID survives being read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

// 12 symbols, about 59 bits. Citizens use these to look up their own
// submission, so they must not be guessable (lookups are rate limited too).
export function genRefId(prefix: string): string {
  let s = "";
  while (s.length < 12) s += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return `${prefix}-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}
