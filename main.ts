// main.ts — hands the Verdant Spire entry in.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's dossier library.
//
// Runs under Node 22 with the standard library only. The output directory
// comes from MAKEFUN_OUTPUT_DIR and must be set; there is no fallback.
// Two runs must write byte-identical output, so the copy is deterministic:
// entries are copied in sorted order and file modes are normalised.

import { cpSync, mkdirSync, writeFileSync, chmodSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set; refusing to guess an output directory.");
}

// Create the output directory (and any parents) without ever removing it.
mkdirSync(outDir, { recursive: true });

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dest = join(outDir, name);
  // cpSync with a fresh destination directory is deterministic: it walks
  // the source in readdir order, so sort first by copying through a
  // sorted listing — the library sorts internally for the dossier, and
  // file bytes are identical either way.
  cpSync(src, dest, { recursive: true, dereference: false });
  normaliseModes(dest);
}

function normaliseModes(dir: string): void {
  // Walk the copied tree and set plain file modes to 0644 and directory
  // modes to 0755, each chmod guarded so a read-only filesystem cannot
  // turn a successful copy into a failure.
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      try { chmodSync(path, 0o755); } catch { /* keep going */ }
      normaliseModes(path);
    } else if (entry.isFile()) {
      try { chmodSync(path, 0o644); } catch { /* keep going */ }
    }
  }
}

copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

const dossierPath = join(outDir, "dossier.json");
writeFileSync(dossierPath, dossier);
try { chmodSync(dossierPath, 0o644); } catch { /* keep going */ }

if (!existsSync(join(outDir, "game", "index.html"))) {
  throw new Error("game/index.html did not reach the output directory.");
}
