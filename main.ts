// main.ts — Sprout & Season's hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Run it as:
//
//   MAKEFUN_OUTPUT_DIR=/output node main.ts
//
// The output directory comes from $MAKEFUN_OUTPUT_DIR only: there is no
// ./output fallback and no absolute /output fallback. The program never
// deletes the output directory (the grader owns it) and never chmods it.

import { chmodSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The dossier caps this bounty gates on (see the kit's RULES.txt): the text
// cap, the screenshot count and byte caps, and the game tree caps.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// Resolve every path from this file's own location, never from the working
// directory, so the program works from any cwd.
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

function outputDir(): string {
  const out = process.env.MAKEFUN_OUTPUT_DIR;
  if (!out) {
    throw new Error('MAKEFUN_OUTPUT_DIR is not set (no ./output fallback)');
  }
  return resolve(out);
}

function copyEntry(): void {
  const out = outputDir();
  // Create the output directory if needed; never remove or replace it.
  mkdirSync(out, { recursive: true });
  cpSync(join(REPO_ROOT, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  const dossier = buildDossier(out, CAPS);
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // The dossier file itself is the only thing chmodded, and only to 0644,
  // wrapped so a read-only filesystem never fails the run.
  try {
    chmodSync(dossierPath, 0o644);
  } catch {
    // The dossier is already written; a chmod failure is not fatal.
  }
  console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
}

// Print a DossierError the way the gate would read it: which cap refused,
// and what to fix, then fail the run.
function reportRefusal(error: DossierError): void {
  console.error('dossier refused:');
  console.error(`  ${error.message}`);
  if (error.limit) {
    console.error(`  limit: ${error.limit}`);
  }
  if (error.limit === 'text_max_bytes') {
    console.error('  fix: shrink the game source under 160 KiB of text');
  } else if (error.limit === 'screenshots.max' || error.limit === 'screenshots.max_bytes') {
    console.error('  fix: keep 3-4 screenshots, each at most 256 KiB');
  } else if (error.limit === 'game_max_files' || error.limit === 'game_max_bytes') {
    console.error('  fix: shrink game/ under 993 entries / 48 MiB');
  } else if (error.limit === 'game_path_max_bytes') {
    console.error('  fix: shorten a path under game/ to at most 1000 bytes');
  }
}

function main(): void {
  try {
    copyEntry();
  } catch (error) {
    if (error instanceof DossierError) {
      reportRefusal(error);
      process.exit(1);
    }
    throw error;
  }
}

main();
