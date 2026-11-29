// OneRoof — the hand-in program (Node 22+, standard library only).
//
// What it does: copies this repository's app/ (the static budget site) and
// screenshots/ (four real renders of it) into the output directory, then asks
// the vendored make.fun library to write /output/dossier.json — the summary
// the judge reads: the screenshots, the first load's files and bytes, and the
// source outline. Nothing here fetches anything over the network.
//
// Run it locally before submitting, from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs the same file with /output as the destination.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own limits, restated here so a local run refuses exactly what
// the gate would refuse: at most 4 screenshots of 256 KiB each, app/ at most
// 993 entries and 16 MiB, index.html at most 1 MiB, dossier text capped.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function listDir(path: string): string[] {
  try {
    return readdirSync(path);
  } catch {
    return [];
  }
}

// Image dimensions, read from the file headers (no decoder needed):
// PNG stores them in IHDR; JPEG in the first Start-Of-Frame marker.
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      }
      i += 2 + len;
    }
  }
  return null;
}

// My own pre-flight: every problem buildDossier would refuse, in plain words,
// so the failure is readable locally instead of only in the grader's log.
function preflight(dir: string): string[] {
  const problems: string[] = [];
  const appDir = join(dir, 'app');
  if (!isDir(appDir)) {
    problems.push('app/ is missing — the site is a directory of static files with index.html at its root');
  } else {
    let entries = 0;
    let bytes = 0;
    const walk = (rel: string) => {
      for (const name of listDir(rel === '' ? appDir : join(appDir, rel))) {
        const p = rel === '' ? name : `${rel}/${name}`;
        const st = lstatSync(join(appDir, p));
        entries += 1;
        if (st.isDirectory()) walk(p);
        else if (st.isFile()) bytes += st.size;
        else problems.push(`app/${p} is not a plain file (no links or special files)`);
      }
    };
    walk('');
    if (entries > 993) problems.push(`app/ holds ${entries} entries (max 993)`);
    if (bytes > 16777216) problems.push(`app/ totals ${bytes} bytes (max 16 MiB)`);
    const indexPath = join(appDir, 'index.html');
    if (!existsSync(indexPath)) problems.push('app/index.html is missing');
    else if (lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) problems.push('app/index.html is over 1 MiB');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!isDir(shotsDir)) {
    problems.push('screenshots/ is missing — it holds the four renders, the first by name the cover');
  } else {
    const shots = listDir(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length === 0) problems.push('screenshots/ is empty');
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`screenshots/${name}: bad name (letters, digits, . _ -)`);
      const buf = readFileSync(join(shotsDir, name));
      const size = buf.length;
      if (size > 262144) problems.push(`screenshots/${name} is ${size} bytes (max 256 KiB)`);
      const head = buf.subarray(0, 8);
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpg) problems.push(`screenshots/${name} is neither PNG nor JPEG`);
      const dims = imageSize(buf);
      if (!dims) problems.push(`screenshots/${name}: could not read image dimensions`);
      else if (Math.max(dims.w, dims.h) > 1280) problems.push(`screenshots/${name} is ${dims.w}x${dims.h} (long side max 1280)`);
      else if (Math.min(dims.w, dims.h) < 360) problems.push(`screenshots/${name} is ${dims.w}x${dims.h} (short side min 360)`);
    }
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

let built = false;
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  built = true;
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const found = preflight(outDir);
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  for (const line of found) console.error(`  - ${line}`);
  console.error(`(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}

if (built) {
  const dossierBytes = lstatSync(join(outDir, 'dossier.json')).size;
  const shots = listDir(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(`main.ts: dossier.json written (${dossierBytes} bytes) — app/ + ${shots.length} screenshots: ${shots.join(', ')}`);
}
