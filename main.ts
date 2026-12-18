// Lantern Ledger — make.fun hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory and
// writes dossier.json with the vendored make.fun library, exactly as the kit asks.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(repoRoot, 'out');

// The gate's caps: only text_max_bytes shapes the dossier bytes; the rest make
// this program refuse exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The grader mounts a writable /output beside a read-only repo and runs this
// program twice: clear only the output's CONTENTS (never remove or chmod the
// output directory itself) so both runs write identical bytes.
function clearContents(dir: string): void {
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Copied files can arrive read-only from the repo snapshot; make every output
// file readable/writable-by-owner (0644) so the second run can overwrite them.
function makeWritable(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) makeWritable(path);
    else chmodSync(path, 0o644);
  }
}

mkdirSync(outDir, { recursive: true });
clearContents(outDir);
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
makeWritable(outDir);
console.log(`Lantern Ledger handed in: game/, screenshots/ and dossier.json written to ${outDir}`);
