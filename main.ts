// DealBoard hand-in program (Node 22, standard library only).
//
// The entry is the app/ folder beside this file: a static deal finder that runs from
// its own files with no network requests, plus screenshots/ of it running. This program
// copies both into /output and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, so the scorer can rebuild the same dossier byte for byte.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(root, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

// The scorer's caps, mirrored so an over-limit entry fails here first: dossier text
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, app/ at most 993 entries
// and 16 MiB.
const SCORER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, SCORER_CAPS));
