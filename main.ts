import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its two beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// one excuse for being late:
// - alarm: the alarm went off, and it was turned off;
// - talk: then the two of them had a long talk about priorities.
// The joke is the negotiation: nobody oversleeps by accident here —
// the alarm did its job, the human overruled it, and then the two of
// them sat down and calmly agreed that staying in bed mattered more.
// Dry, specific, and honest: the excuse is not traffic, not the bus,
// not a freak accident. It is a person, awake, choosing the bed.
// The punchline lands on the final words, the setup never hints at
// it, and nothing is padded or explained.
const ALARM_BEAT = "My alarm went off, I turned it off,";
const TALK_BEAT = "and then we had a long talk about my priorities.";

function buildLine(): string {
  return `${ALARM_BEAT} ${TALK_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 120
// characters, not only white space. This line is 84 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 120;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The two beats must compose exactly: the line is nothing more
  // and nothing less than the beats joined with a single space, in
  // order, each appearing exactly once. A startsWith check would let
  // trailing junk or a duplicated beat slip through the length gate.
  if (line !== buildLine()) {
    fail("entry is not exactly the composed beats");
  }
  const alarmAt = line.indexOf(ALARM_BEAT);
  const talkAt = line.indexOf(TALK_BEAT);
  if (alarmAt !== 0 || talkAt <= alarmAt + ALARM_BEAT.length) {
    fail("entry beats are out of order");
  }
  if (line.indexOf(ALARM_BEAT, alarmAt + 1) !== -1) {
    fail("entry repeats the alarm beat");
  }
  if (line.indexOf(TALK_BEAT, talkAt + 1) !== -1) {
    fail("entry repeats the talk beat");
  }
  if (!line.endsWith(".")) {
    fail("entry must end with a period");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  if (!line.includes("alarm")) {
    fail("entry must hold the concrete anchor: the alarm");
  }
  if (!line.includes("priorities")) {
    fail("entry must hold the concrete anchor: the priorities talk");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
