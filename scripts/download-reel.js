import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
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

const tag = (createHash("sha1").update(url).digest().readUInt32BE(0) % 100000)
	.toString()
	.padStart(5, "0");
const baseName = `video-${tag}`;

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
		join(REELS, `${baseName}.%(ext)s`),
		url,
	],
	{ stdio: "inherit" }
);

if (result.status !== 0) {
	console.error(
		"\nDownload failed. If the reel is private or age-gated, pass your browser" +
			" cookies, e.g.:\n  yt-dlp --cookies-from-browser chrome -f \"bv*+ba/b\"" +
			' --merge-output-format mp4 -o "reels/' + baseName + '.%(ext)s" "' +
			url +
			'"\n'
	);
	process.exit(result.status ?? 1);
}

console.log(`\n✓ Saved reels/${baseName}.mp4`);

// Refresh the playlist in _settings.js so the new file is picked up
// automatically — no need to type its name anywhere.
const scan = spawnSync("node", [join(ROOT, "scripts", "scan-reels.js")], {
	stdio: "inherit",
});
if (scan.status !== 0) {
	console.log(
		`\n  Couldn't update the playlist automatically. Run it yourself with:` +
			`\n      npm run reels\n`
	);
}
