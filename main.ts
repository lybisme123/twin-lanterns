// Twin Lanterns entry point.
// Copies the offline game and its screenshots to the grader output folder,
// then asks the vendored make.fun library to build the judging dossier.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');

function requirePath(path: string, label: string): void {
  if (!existsSync(path)) {
    throw new Error(`Twin Lanterns is missing ${label}: ${path}`);
  }
}

function copyEntry(): void {
  requirePath(join(gameDir, 'index.html'), 'game/index.html');
  requirePath(shotsDir, 'screenshots/');
  mkdirSync(output, { recursive: true });
  cpSync(gameDir, join(output, 'game'), { recursive: true });
  cpSync(shotsDir, join(output, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  copyEntry();
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('Twin Lanterns ready: dossier.json (' + dossier.length + ' bytes) in ' + output);
} catch (error) {
  if (error instanceof DossierError) {
    console.error('Twin Lanterns dossier refused: ' + error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
