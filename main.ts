// Senja Kembar hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, so the judge reads the same summary
// the gate rebuilds. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const GAME_TITLE = "Senja Kembar — Cari Beda di Dua Lukisan";

// The scorer's caps for this bounty: dossier text, screenshot count/size and
// the game tree limits the gate enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireDir(name: string): string {
  const path = join(here, name);
  if (!existsSync(path)) throw new Error(GAME_TITLE + ": missing " + name + "/ beside main.ts");
  return path;
}

// Fail locally, with a readable reason, on the two mistakes the gate would
// otherwise refuse silently: no playable page, or the wrong screenshot count.
if (!existsSync(join(requireDir("game"), "index.html"))) {
  throw new Error(GAME_TITLE + ": game/index.html is missing");
}
const shotCount = readdirSync(requireDir("screenshots")).filter((f) => !f.startsWith(".")).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(GAME_TITLE + ": screenshots/ holds " + shotCount + " images, the bounty wants 3 or 4");
}

mkdirSync(out, { recursive: true });
for (const name of ["game", "screenshots"]) {
  rmSync(join(out, name), { recursive: true, force: true });
  cpSync(requireDir(name), join(out, name), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  if (Buffer.byteLength(dossier) > 1572864) {
    throw new Error(GAME_TITLE + ": dossier.json is over the 1.5 MiB cap");
  }
  writeFileSync(join(out, "dossier.json"), dossier);
  const shots = readdirSync(join(out, "screenshots")).filter((f) => !f.startsWith("."));
  console.log(GAME_TITLE + ": handed in game/ + " + shots.length + " screenshots, dossier " + dossier.length + " bytes");
} catch (err) {
  if (err instanceof DossierError) {
    console.error(GAME_TITLE + ": dossier refused — " + err.message);
    process.exitCode = 1;
  } else throw err;
}
