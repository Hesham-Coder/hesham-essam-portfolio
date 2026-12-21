// Next.js 16 static export writes segment-prefetch files using
// `path.join(outDir, convertSegmentPathToStaticExportFilename(segmentPath))`.
// That helper only rewrites "/" to ".", but on Windows `segmentPath` is built
// from `path.join` results, so it still contains "\" separators. path.join then
// interprets them as directory separators and emits nested folders like
//   out/case/satt/__next.!KGVuKQ/case/$d$slug/__PAGE__.txt
// while the client router requests the flat dotted file
//   out/case/satt/__next.!KGVuKQ.case.$d$slug.__PAGE__.txt  → 404 on prefetch.
//
// This runs after `next build` and flattens any `__next*` directories back
// into the single dotted filename the client asks for. It is a no-op on
// Linux/macOS CI (where Next writes the flat files directly).

import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

const outDir = join(process.cwd(), "out");
let fixed = 0;

function flatten(parentDir, nextDir) {
  const base = relative(parentDir, nextDir); // e.g. "__next.!KGVuKQ"
  const stack = [nextDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else {
        const rel = relative(nextDir, full).split(sep).join(".");
        const target = join(parentDir, `${base}.${rel}`);
        if (existsSync(target)) rmSync(target);
        renameSync(full, target);
        fixed += 1;
      }
    }
  }
  rmSync(nextDir, { recursive: true, force: true });
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith("__next")) flatten(dir, full);
    else walk(full);
  }
}

if (existsSync(outDir)) walk(outDir);

console.log(
  fixed > 0
    ? `postbuild-fix: flattened ${fixed} segment-prefetch file(s).`
    : "postbuild-fix: nothing to fix.",
);
