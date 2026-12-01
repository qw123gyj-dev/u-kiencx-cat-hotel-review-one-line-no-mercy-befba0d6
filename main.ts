// Cat Hotel Review: One Line, No Mercy
// make.fun bounty u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6
//
// A cat reviews its human the way a guest reviews a hotel: the food, the
// bed, the staff and the service, with the joke carried inside one line.
// The program holds one hand-written review, checks it against the sealed
// gate (UTF-8 text, 1 to 159 characters, a single line, not only white
// space), writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback:
// /output/entry.txt) with no trailing newline, then reads it back and
// refuses to exit cleanly unless the bytes on disk are exactly the review.
//
// The line, and why it is built this way: the hotel frame is complete
// (bed, food, staff), the complaint is one every cat owner recognises —
// the human who follows the cat everywhere, here reversed so the staff
// audits the guest's bathroom breaks like a health inspector — and the
// punch is the contradiction at the end: zero privacy, and the guest
// rebooks anyway.
// No knocked glass, no 3 a.m. feeding, no cardboard box: the brief
// explicitly demotes those, so the angle is the bathroom stakeout instead.
//
// Node 22+, standard library only, no network, fully deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The sealed gate: 1 to 159 characters, a single line, not only whitespace.
// Character counts are Unicode code points, as the gate counts them, so
// the em dash is one character, never two UTF-16 units.
const MAX_CHARS = 159;

// The review, written by hand for this bounty. One line, no mercy.
const REVIEW =
  "Five stars: the bed is pre-warmed, room service is punctual, and the staff audits my bathroom breaks — zero privacy, rebooking anyway.";

function fail(message: string): never {
  throw new Error(message);
}

function charCount(text: string): number {
  return [...text].length;
}

function checkReview(text: string): void {
  if (/[\r\n]/.test(text)) {
    fail("entry must be a single line");
  }
  const length = charCount(text);
  if (length < 1 || length > MAX_CHARS) {
    fail(`entry must be 1 to ${MAX_CHARS} characters, got ${length}`);
  }
  if (text.trim().length === 0) {
    fail("entry must not be only white space");
  }
  if (text !== text.trim()) {
    fail("entry must not have leading or trailing whitespace");
  }
}

function main(): void {
  checkReview(REVIEW);
  console.log(`review: ${REVIEW}`);
  console.log(`length: ${charCount(REVIEW)} characters`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, REVIEW, "utf8");

  // Read it back and verify byte-for-byte: the file on disk must be
  // exactly the review, and it must pass the gate on its own. A mismatch
  // here is a failure of this program, and it exits loudly rather than
  // handing the grader a file it did not intend.
  const written = readFileSync(outPath, "utf8");
  if (written !== REVIEW) {
    fail("verification failed: entry.txt does not match the review");
  }
  checkReview(written);
  console.log(`wrote ${outPath} (${charCount(written)} chars, gate passed)`);
}

main();
