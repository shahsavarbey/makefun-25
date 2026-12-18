/**
 * This is JEWEL DUEL: Grand Bazaar Championship, an original bright jewel-market card battler
 * (you duel 12 bazaar champions with a 30-card deck from a 66-card collection across 6 jewel families
 * — Ruby, Sapphire, Emerald, Amber, Violet and Pearl; energy grows from 1 to 10, creatures with
 * attack, health and keywords such as Swift, Guard, Shield, Drain and Splash fight on five-slot boards,
 * spells deal damage, draw, heal, buff and shield, playing two cards of one family in a turn triggers
 * a combo that refunds energy, beating a champion unlocks the next and adds reward cards to your collection,
 * with a collection screen, win and loss screens, sound, keyboard and mouse, drawn in a 1280x720 frame);
 * the game itself is the static files under game/ (game/index.html and its ES modules, loaded offline
 * by a desktop browser); this program copies game/ and screenshots/ from beside itself into the output
 * directory and writes dossier.json there, the summary the judge reads, built with the vendored make.fun
 * library; locally you serve it with `node serve.ts` and open http://localhost:8080; outside the grader's
 * container, MAKEFUN_OUTPUT_DIR stands in for /output, with the example lines:
 * mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts.
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps
} from './vendor/makefun-game.ts';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyAssets(): void {
  mkdirSync(out, { recursive: true });

  const gameSrc = join(__dirname, 'game');
  const gameDest = join(out, 'game');
  if (existsSync(gameSrc)) {
    cpSync(gameSrc, gameDest, { recursive: true });
  }

  const screenshotsSrc = join(__dirname, 'screenshots');
  const screenshotsDest = join(out, 'screenshots');
  if (existsSync(screenshotsSrc)) {
    mkdirSync(screenshotsDest, { recursive: true });
    cpSync(screenshotsSrc, screenshotsDest, { recursive: true });
  }
}

// Only text_max_bytes shapes the bytes while the others refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game files
// in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

function checkRefusals(dir: string, currentCaps: DossierCaps): void {
  // Re-check the output tree against the caps so no refusal is hidden,
  // because buildDossier itself stops at the first one.
  const gameDir = join(dir, 'game');
  if (existsSync(gameDir)) {
    let fileCount = 0;
    let totalBytes = 0;

    const walk = (currentDir: string) => {
      const entries = readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(currentDir, entry.name);
        const relativePath = fullPath.substring(gameDir.length);
        if (Buffer.byteLength(relativePath, 'utf8') > currentCaps.game_path_max_bytes) {
          console.error(`Refusal: path ${relativePath} exceeds game_path_max_bytes (${currentCaps.game_path_max_bytes})`);
        }
        if (entry.isDirectory()) {
          walk(fullPath);
        } else {
          fileCount++;
          const stats = lstatSync(fullPath);
          totalBytes += stats.size;
        }
      }
    };

    walk(gameDir);

    if (fileCount > currentCaps.game_max_files) {
      console.error(`Refusal: game file count ${fileCount} exceeds game_max_files (${currentCaps.game_max_files})`);
    }
    if (totalBytes > currentCaps.game_max_bytes) {
      console.error(`Refusal: total game bytes ${totalBytes} exceeds game_max_bytes (${currentCaps.game_max_bytes})`);
    }
  }

  const screenshotsDir = join(dir, 'screenshots');
  if (existsSync(screenshotsDir)) {
    const entries = readdirSync(screenshotsDir, { withFileTypes: true });
    let ssCount = 0;
    for (const entry of entries) {
      if (entry.isFile()) {
        ssCount++;
        const fullPath = join(screenshotsDir, entry.name);
        const stats = lstatSync(fullPath);
        if (stats.size > currentCaps.screenshots.max_bytes) {
          console.error(`Refusal: screenshot ${entry.name} size ${stats.size} exceeds screenshots.max_bytes (${currentCaps.screenshots.max_bytes})`);
        }
      }
    }
    if (ssCount > currentCaps.screenshots.max) {
      console.error(`Refusal: screenshot count ${ssCount} exceeds screenshots.max (${currentCaps.screenshots.max})`);
    }
  }
}

function main(): void {
  copyAssets();

  try {
    const dossierContent = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossierContent, 'utf8');
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('DossierError encountered:', err.message);
      checkRefusals(out, caps);
      process.exit(1);
    }
    throw err;
  }
}

main();
