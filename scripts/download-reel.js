// ===========================================================================
//  Twitch Reel Viewer  —  optional Reel downloader
// ---------------------------------------------------------------------------
//  Saves an Instagram Reel as a clean .mp4 into the reels/ folder, using
//  yt-dlp (which uses ffmpeg to merge the video + audio tracks).
//
//  Usage:
//    npm run download -- "https://www.instagram.com/reel/XXXXXXXXX/"
//    node scripts/download-reel.js "https://www.instagram.com/reel/XXXXXXXXX/"
//
//  Requires yt-dlp:  brew install yt-dlp   (or: pip install yt-dlp)
// ===========================================================================

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REELS = join(ROOT, "reels");

const url = process.argv[2];
if (!url) {
	console.error(
		'\nUsage:\n  npm run download -- "https://www.instagram.com/reel/XXXX/"\n  node scripts/download-reel.js "https://www.instagram.com/reel/XXXX/"\n'
	);
	process.exit(1);
}

// Make sure yt-dlp is available before we start.
if (spawnSync("yt-dlp", ["--version"], { encoding: "utf8" }).error) {
	console.error(
		"\nyt-dlp isn't installed.\n  Install it with:  brew install yt-dlp   (or: pip install yt-dlp)\n"
	);
	process.exit(1);
}

// The reel's shortcode becomes the file name, e.g. .../reel/ABC123/ -> ABC123.mp4
const match = url.match(/\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
const code = match ? match[1] : null;

console.log("\nDownloading reel into reels/ …\n");

const result = spawnSync(
	"yt-dlp",
	[
		"-f",
		"bv*+ba/b", // best video + best audio, else best combined
		// Prefer H.264 + AAC so the .mp4 plays everywhere (Safari, file://, OBS),
		// not VP9 which Instagram also offers but some players can't decode.
		"-S",
		"vcodec:h264,acodec:aac,res",
		"--merge-output-format",
		"mp4",
		"--no-playlist",
		"-o",
		join(REELS, "%(id)s.%(ext)s"),
		url,
	],
	{ stdio: "inherit" }
);

if (result.status !== 0) {
	console.error(
		"\nDownload failed. If the reel is private or age-gated, pass your browser" +
			" cookies, e.g.:\n  yt-dlp --cookies-from-browser chrome -f \"bv*+ba/b\"" +
			' --merge-output-format mp4 -o "reels/%(id)s.%(ext)s" "' +
			url +
			'"\n'
	);
	process.exit(result.status ?? 1);
}

const fileName = code ? `${code}.mp4` : "<the file shown above>.mp4";
console.log(
	`\n✓ Saved reels/${fileName}\n  Now set this in _settings.js:\n      videoFile: "${fileName}"\n`
);
