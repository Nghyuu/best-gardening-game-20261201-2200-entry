// Wild Meadow — hand-in program (Node 22, standard library only).
//
// The game is plain static files under game/ (game/index.html and its ES modules,
// no library, no network request). This program copies game/ and screenshots/ from
// beside this file into the output directory and writes /output/dossier.json with
// the vendored make.fun library, so the judge can read the game.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set to a fresh directory:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// The directory must be named in the environment: without it the program refuses
// to run, because guessing an output location would risk writing somewhere wrong.

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) {
  throw new Error('MAKEFUN_OUTPUT_DIR is not set — refusing to guess where to write the entry');
}

// Create the output tree, never delete anything in it.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: the text budget shapes the dossier's bytes; the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files in all).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossierPath = join(out, 'dossier.json');
try {
  writeFileSync(dossierPath, buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written — buildDossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// The grader collects /output as another user and the VM's umask leaves fresh
// files unreadable to it, so make the dossier world-readable. Only this file is
// ever chmodded, and a failure to do so is not fatal to the entry itself.
try {
  chmodSync(dossierPath, 0o644);
} catch {
  // The dossier is written; the grader may still read it through its own access.
}
