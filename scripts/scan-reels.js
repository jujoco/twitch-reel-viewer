import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REELS = join(ROOT, "reels");
const SETTINGS = join(ROOT, "_settings.js");

// Video types a browser/OBS can actually play.
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv|ogg)$/i;

// 1. Collect video file names, sorted so the order is stable and predictable.
let files;
try {
  files = readdirSync(REELS);
} catch {
  console.error(`\nCouldn't read the reels folder at:\n  ${REELS}\n`);
  process.exit(1);
}

const videos = files
  .filter((name) => VIDEO_EXT.test(name) && !name.startsWith("."))
  .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

if (videos.length === 0) {
  console.error(
    `\nNo videos found in reels/.\n  Drop at least one .mp4 (or .webm/.mov) in:\n  ${REELS}\n`
  );
  process.exit(1);
}

// 2. Build the replacement `videoFiles: [ ... ]` block, matching the file's
//    2-space indent style.
const list =
  "  videoFiles: [\n" +
  videos.map((name) => `    ${JSON.stringify(name)},`).join("\n") +
  "\n  ]";

// 3. Swap it into _settings.js in place of the existing videoFiles array.
//    Anchor to the real property line (start-of-line + indent), NOT a
//    `//   videoFiles: [...]` example inside a comment.
let source = readFileSync(SETTINGS, "utf8");
const arrayRe = /^[ \t]*videoFiles[ \t]*:[ \t]*\[[\s\S]*?\]/m;

if (!arrayRe.test(source)) {
  console.error(
    "\nCouldn't find a `videoFiles: [ ... ]` list in _settings.js to update.\n" +
      "Make sure _settings.js still has a videoFiles array, then try again.\n"
  );
  process.exit(1);
}

source = source.replace(arrayRe, list);
writeFileSync(SETTINGS, source);

console.log(
  `\n✓ Updated _settings.js with ${videos.length} video${
    videos.length === 1 ? "" : "s"
  }:\n` +
    videos.map((name) => `    • ${name}`).join("\n") +
    "\n\nRefresh your OBS Browser Source to pick up the change.\n"
);
