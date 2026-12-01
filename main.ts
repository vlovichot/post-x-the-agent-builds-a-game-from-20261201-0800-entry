// Entry for make.fun's "The agent builds a game from one prompt" bounty (Node 22,
// standard library only). The entry is the X post itself: an AI agent built a tiny
// browser game (Neon Snake, game.html) from one prompt, filmed the prompt, the
// build and the game running, and posted the clip natively on X with make.fun /
// @makefunai and the entrant's play code in its text. This program's only job is
// to hand the gate the post's address: it copies POST.json from the repository
// root to /output/POST.json, where the gate reads it.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the post address before copying: it must be an x.com / twitter.com
// status URL naming this competition's entry post, or the gate would refuse
// the entry as invalid (valid 0). Fail loudly instead of copying a bad address.
const postUrl = (JSON.parse(readFileSync(join(BOT_DIR, 'POST.json'), 'utf8')) as { url: string }).url;
const postMatch = /^https:\/\/(x\.com|twitter\.com)\/sjwlowic\/status\/(\d+)$/.exec(postUrl);
if (!postMatch) {
  console.error(`POST.json does not name a valid X post URL: ${postUrl}`);
  process.exit(1);
}
const postId = postMatch[2];
console.log(`Entry post: ${postUrl} (post id ${postId})`);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Verify the copy: read the output file back and compare it byte for byte
// with the source. A mismatch means the gate would read different bytes than
// the ones validated above, so fail loudly instead of exiting 0.
const sourceBytes = readFileSync(join(BOT_DIR, 'POST.json'));
const copiedBytes = readFileSync(join(OUTPUT_DIR, 'POST.json'));
if (!sourceBytes.equals(copiedBytes)) {
  console.error(
    `POST.json verification failed: copied file (${copiedBytes.length} bytes) does not match source (${sourceBytes.length} bytes)`,
  );
  process.exit(1);
}
console.log(`POST.json verified: copied byte for byte (${copiedBytes.length} bytes) for post ${postUrl}`);

// Semantic re-check: re-parse the copied POST.json in the output directory and
// assert its url still matches the validated postUrl exactly.
const outputParsed = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POST.json'), 'utf8')) as { url: string };
if (outputParsed.url !== postUrl) {
  console.error(
    `POST.json semantic verification failed: output url ${outputParsed.url} does not match validated url ${postUrl}`,
  );
  process.exit(1);
}
console.log(`POST.json semantic verification passed: output url matches validated post ${postUrl}`);
