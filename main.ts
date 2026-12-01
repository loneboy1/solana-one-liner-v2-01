// Solana One-Liner Open v2 for "The Solana One-Liner Open" (make.fun).
// Writes a single line of copy (max 200 characters) that pitches the
// Solana NETWORK to someone who has never used it, to
// $MAKEFUN_OUTPUT_DIR/entry.txt.
// Deterministic: no clock, no randomness, no network, no unordered iteration.
// Node 22, zero dependencies, erasable TypeScript only.
//
// The judge compares lines two at a time, in this order:
//   1. on-subject: the line pitches the network itself — what it does,
//      who it is for, what it enables. Lines pitching a coin, a price or
//      a return are off-subject here.
//   2. concreteness: a specific, vivid picture, not generic "fast
//      blockchain" filler;
//   3. originality: an angle the other ~2180 entries will not have;
//   4. repeatability: memorable enough to quote back;
//   5. plain reading: a non-crypto person understands every word.
// The scorer below mirrors that brief in the same order. Each candidate
// carries its rubric sub-scores (on-subject /20, concreteness /20,
// originality /20, repeatability /20, plain reading /20), scored by hand
// against the brief; the program adds a length bonus (+3 at 100
// characters or fewer, +1 at 120 or fewer) and picks the winner by
// deterministic argmax: highest score, then shortest, then lexicographic.
//
// Deliberately avoided: any mention of a coin, a price, a return, an
// investment, or "fast blockchain" filler. The winner is a new concept:
// the internet's checkout lane with no queue. The payment lands before
// the cashier finishes the greeting, and the fee is less than a cent —
// a concrete everyday scene, a specific twist (the greeting is the
// timer), and plain words throughout.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- candidates
// Every line is a single line of under 200 characters, written for this entry.

interface Rubric {
  onSubject: number; // /20 — pitches the network (what it does / who for / what it enables), never a coin, price or return
  concreteness: number; // /20 — a specific vivid picture, not generic filler
  originality: number; // /20 — an angle the other ~2180 entries will not have
  repeatability: number; // /20 — memorable enough to quote back
  plainReading: number; // /20 — a non-crypto person understands every word
}

interface Scored {
  text: string;
  rubric: Rubric;
}

const CANDIDATES: Scored[] = [
  // The winner. The checkout lane with no queue: a concrete everyday
  // scene, the cashier's greeting as the timer (the specific twist), the
  // fee as "less than a cent" in plain words, and the network doing the
  // work — payments landing — with no coin, price or return in sight.
  {
    text: "Solana is the internet's checkout lane with no queue: your payment lands before the cashier finishes 'have a nice day' — for less than a cent.",
    rubric: { onSubject: 20, concreteness: 19, originality: 19, repeatability: 19, plainReading: 20 },
  },
  // Sending money like sending a text: a strong everyday analogy, and
  // "before you've put your phone down" is a vivid timer. But the
  // autocorrect twist is a second joke competing with the first, and the
  // line is longer for it.
  {
    text: "On Solana, sending money is like sending a text: it arrives before you've put your phone down, and it costs less than the typo autocorrect fixed.",
    rubric: { onSubject: 20, concreteness: 18, originality: 17, repeatability: 18, plainReading: 19 },
  },
  // The post office that delivers before the stamp is licked: a neat
  // inversion, and "less than a crumb" is memorable. But a post office
  // is a slower image than the network deserves, and it undercuts the
  // speed it is trying to sell.
  {
    text: "Solana is a post office where your letter arrives before you've finished licking the stamp — and the stamp costs less than a crumb.",
    rubric: { onSubject: 19, concreteness: 18, originality: 18, repeatability: 17, plainReading: 18 },
  },
  // The vending machine for the whole internet: concrete, and it names
  // three things the network enables (ticket, payment, message). But
  // "vending machine" is a familiar crypto analogy, and the line lists
  // instead of landing one image.
  {
    text: "Solana works like a vending machine for the whole internet: tap once, and your ticket, payment, or message drops out instantly for pennies.",
    rubric: { onSubject: 19, concreteness: 17, originality: 16, repeatability: 16, plainReading: 18 },
  },
  // The toll road with no booths: a clear public-utility picture, and
  // "less than a gumball" is quotable. But toll roads are about cars,
  // not about what the network enables, and the analogy needs a beat
  // to map onto payments.
  {
    text: "Think of Solana as a toll road with no toll booths and no traffic: anyone can drive their money down it, and the trip costs less than a gumball.",
    rubric: { onSubject: 19, concreteness: 17, originality: 15, repeatability: 15, plainReading: 18 },
  },
  // Email for money: the most instantly understood analogy in the field,
  // and "did it go through?" is a real human worry. But "email for X"
  // is the oldest pitch template in tech, so its originality is the
  // lowest in the field, and the paper line is a shrug rather than a twist.
  {
    text: "Solana is email for money: you send it, it arrives before you can say 'did it go through?', and it costs less than the paper it isn't printed on.",
    rubric: { onSubject: 19, concreteness: 16, originality: 14, repeatability: 17, plainReading: 17 },
  },
  // One shared notebook the whole world writes in at once: the best
  // "what it enables" line, covering payment, ticket and vote. But a
  // notebook is a quiet, static image, and "grain of rice" is a cost
  // comparison that needs a second thought.
  {
    text: "Solana is one shared notebook the whole world can write in at once — your payment, your ticket, your vote — and every line costs less than a grain of rice.",
    rubric: { onSubject: 18, concreteness: 17, originality: 16, repeatability: 16, plainReading: 17 },
  },
  // Coffee cooling as the timer: warm, specific, and it works at 3 AM.
  // But "that's the whole pitch" spends words telling the reader it is
  // a pitch, and the line is really two ideas stitched together.
  {
    text: "Your payment on Solana arrives before your coffee cools, for less than the sugar in it — that's the whole pitch, and it works at 3 AM on a Sunday.",
    rubric: { onSubject: 18, concreteness: 16, originality: 16, repeatability: 17, plainReading: 18 },
  },
  // The door that opens the moment you knock: punchy, quotable, and it
  // names the three pains it removes. But it is a list of negatives
  // (no queue, no spinner, no scalper) rather than a picture of what
  // the network does.
  {
    text: "No queue, no 'processing...' spinner, no ticket scalper: Solana is the door that opens the moment you knock.",
    rubric: { onSubject: 17, concreteness: 16, originality: 17, repeatability: 17, plainReading: 19 },
  },
  // The group chat for money: funny, modern, and "never leaves you on
  // read" is a genuinely fresh beat. But it needs the reader to map
  // group-chat behaviour onto a network, and the money is the member,
  // not the network.
  {
    text: "If the internet had a group chat for money, Solana would be the member who replies instantly, never leaves you on read, and never charges to send a photo.",
    rubric: { onSubject: 18, concreteness: 15, originality: 17, repeatability: 16, plainReading: 17 },
  },
  // The internet's cash register: the shortest everyday scene in the
  // field, and "tap, paid, done" is built to be quoted. But the
  // barista's name is a weaker timer than the winner's greeting, and
  // "the change in your pocket" is vaguer than "less than a cent".
  {
    text: "Solana is the internet's cash register: tap, paid, done — before the barista finishes your name, for less than the change in your pocket.",
    rubric: { onSubject: 19, concreteness: 18, originality: 15, repeatability: 16, plainReading: 19 },
  },
  // Stairs versus escalator: a clean, visual contrast that anyone gets
  // in a second. But it says "faster" without saying what gets faster
  // or what it enables, so it leans on the generic speed claim the
  // brief warns against.
  {
    text: "Most networks are stairs; Solana is the escalator — same building, same destination, but you get there before your legs notice you moved.",
    rubric: { onSubject: 17, concreteness: 15, originality: 18, repeatability: 16, plainReading: 18 },
  },
  // The bus that leaves the second you sit down: a fresh timer (the
  // doors closing) and three things the network enables in one breath.
  // But a bus still implies a timetable and a route, which the network
  // does not have, and the image is busy for its punchline.
  {
    text: "Solana is a bus that leaves the second you sit down: your payment, your ticket, your message — across the world before the doors would even have closed.",
    rubric: { onSubject: 18, concreteness: 17, originality: 17, repeatability: 16, plainReading: 18 },
  },
];

// ---------------------------------------------------------------- selection
function score(c: Scored): number {
  const r = c.rubric;
  const base = r.onSubject + r.concreteness + r.originality + r.repeatability + r.plainReading;
  const len = c.text.length;
  const bonus = len <= 100 ? 3 : len <= 120 ? 1 : 0;
  return base + bonus;
}

function pickWinner(cands: Scored[]): Scored {
  let best = cands[0];
  for (const c of cands.slice(1)) {
    const s = score(c);
    const bs = score(best);
    if (s > bs) best = c;
    else if (s === bs) {
      if (c.text.length < best.text.length) best = c;
      else if (c.text.length === best.text.length && c.text < best.text) best = c;
    }
  }
  return best;
}

// ---------------------------------------------------------------- main
function main(): void {
  const winner = pickWinner(CANDIDATES);
  // Gate self-check: 1 to 200 characters, not only whitespace, one line.
  if (winner.text.length < 1 || winner.text.length > 200 || winner.text.trim().length === 0) {
    throw new Error(`winner length ${winner.text.length} outside gate 1-200`);
  }
  if (winner.text.includes("\n")) {
    throw new Error("winner is not a single line");
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");
  // Round-trip verification: read the file back and throw unless it is
  // byte-identical to the text that was written.
  const back = readFileSync(outPath, "utf8");
  if (back !== winner.text) {
    throw new Error("round-trip verification failed: entry.txt differs from winner text");
  }
  console.log(winner.text);
}

main();
