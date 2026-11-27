// FridayScope hand-in program (Node 22, standard library only).
//
// What it does: copies this repository's app/ (the static deal-finder site)
// and screenshots/ (renders of that site in a browser) into the output
// directory, then writes output/dossier.json with buildDossier from the
// vendored make.fun library. The dossier is the summary the judge reads:
// the screenshots, the first load's files and bytes, and the site's source.
//
// It runs twice in the grader and both runs must write the same bytes, so
// it writes nothing time-dependent: the files it copies are fixed, and
// buildDossier derives its text from those files alone.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (!existsSync(shotsDir)) {
  // A deal finder with no screenshots cannot be judged: fail loudly instead
  // of handing in an entry the judge cannot see.
  throw new Error("screenshots/ is missing: take the site's screenshots first (see shots.json)");
}
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// The gate's caps, as the kit's RULES.txt states them: at most 4 screenshots
// of at most 256 KiB each, app/ at most 993 files and 16 MiB, dossier text
// at most 160 KiB. buildDossier enforces them and refuses otherwise.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
