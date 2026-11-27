// DealScout — a Black Friday deal finder entry for make.fun (Node 22,
// standard library only). The site is plain static files under app/:
// index.html opens in a browser, ES modules and CSS load from app/,
// and the 40 deals live in app/data.js, so nothing is fetched over the
// network. This program hands the entry in: it copies app/ and
// screenshots/ from beside this file into the output directory and
// writes output/dossier.json with the vendored make.fun library, which
// summarises the site (screenshots, first-load bytes, source) for the
// judge. Leave vendor/makefun-frontend.ts untouched: the scorer rebuilds
// the dossier with its own copy and requires the two to match byte for
// byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry is the site: refuse to hand in a repository with no index.html
// rather than writing an empty dossier for it.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps from the scorer's gate: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 files and directories and 16 MiB; the
// dossier text at most 160 KiB. An entry past any of them is refused
// here with the library's own words, the same way the scorer refuses it.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// A short summary on stdout, so a local run shows what was handed in.
const countFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? countFiles(join(dir, e.name)) : 1),
    0,
  );
const appFiles = countFiles(join(out, 'app'));
const shotFiles = readdirSync(join(out, 'screenshots'));
const dossierBytes = statSync(join(out, 'dossier.json')).size;
console.log(
  `DealScout handed in: ${appFiles} app files, ${shotFiles.length} screenshots (${shotFiles.join(', ')}), dossier.json ${dossierBytes} bytes`,
);
