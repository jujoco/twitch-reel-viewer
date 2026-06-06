# Twitch Reel Viewer

Show a short video on your Twitch stream — **just the video**, playing on a
loop, with **none** of the source platform's buttons, icons, captions, or login
pop‑ups.

Drop in any `.mp4` and it loops automatically. Point an OBS **Browser Source**
at this project and you get a clean, full‑frame looping video. That's it.

---

## Quick start (about 2 minutes)

### 1. Get the project

Download this repo (green **Code** button → **Download ZIP**) and unzip it
somewhere you'll remember.

### 2. Get your video as a file

The viewer plays a normal `.mp4`, so save the clip you want to loop as a video
file first. This works with videos from just about anywhere:

- **Instagram** Reels, e.g. `https://www.instagram.com/reels/DYWx9YeRvTd/`
- **TikTok** videos, e.g. `https://www.tiktok.com/@user/video/123456789`
- **YouTube** Shorts or clips, e.g. `https://youtube.com/shorts/XXXXXXXX`
- …or any other platform you can grab a video from

Then:

1. Copy the video's link.
2. Paste it into any free **video downloader** tool and save the `.mp4`. (Search
   for, e.g., "Instagram video downloader" or "TikTok video downloader" — there
   are many; any will do.)
3. Move the downloaded `.mp4` into the **`reels`** folder of this project.

   _Comfortable with a terminal? You can skip the website — see
   [Advanced: download with a script](#advanced-download-with-a-script-optional)._

> Why a file and not just the link? Sites like Instagram, TikTok, and YouTube
> block pages from embedding or reading their videos directly, and their
> official embeds add their own chrome (thumbnails, "Watch on …" buttons,
> controls). A saved video is the only way to get a clean, reliable, no‑chrome
> loop — and it never breaks when those sites change. See
> [How it works](#how-it-works) below.

### 3. Tell the viewer which file(s) to play

Open **`_settings.js`** in any text editor and list your file name(s):

```js
const _settings = {
  videoFiles: [                   // the file(s) you put in the "reels" folder
    "Dancing-birds.mp4",
    // "second-clip.mp4",         // add more lines to play several in a row
  ],
  muted: false,                   // false = with sound, true = silent
  volume: 0.5,                    // loudness from 0 (silent) to 1 (full); 0.5 = 50%
  fit: "contain",                 // "contain" = whole video, "cover" = fill & crop
  backgroundColor: "#000000",     // or "transparent" to show your stream behind
};
```

- **One file** → it plays on a loop forever.
- **Several files** → they play in order, top to bottom, then start over from
  the first — a continuous reel.

The project ships with a default video, **`Dancing-birds.mp4`**, already listed
here — so it plays the moment you open `index.html`.

**Don't want to type file names?** Drop your videos in the `reels/` folder and
run this once — it fills the list in for you from whatever's in the folder:

```bash
npm run reels
```

(A page opened from a file can't read a folder on its own, so this bakes the
list into `_settings.js` ahead of time. Run it again whenever you add or remove
videos, then refresh your OBS source.)

### 4. Add it to OBS

In OBS: **Sources → ➕ → Browser**, then:

1. **Leave _"Local file"_ unchecked.**
2. In the **URL** box, paste the full path to `index.html` **prefixed with
   `file://`**, for example:

   ```
   file:///Users/you/Downloads/twitch-reel-viewer/index.html
   ```

   _How to get the path:_
   - **macOS:** right‑click `index.html` in Finder, hold **⌥ Option**, choose
     **Copy as Pathname**, then put `file://` in front of it.
   - **Windows:** Shift‑right‑click `index.html` → **Copy as path**, then
     replace the backslashes and prefix it, e.g.
     `file:///C:/Users/you/Downloads/twitch-reel-viewer/index.html`.
   - **Any OS:** drag `index.html` into a web browser, then copy the
     `file://…` address from the address bar.

3. Set the Width/Height to match your scene. Done — the video loops cleanly.

> ⚠️ **Don't use OBS's "Local file" checkbox.** In that mode OBS loads the
> video as a non‑seekable stream: it plays through once, then **freezes on the
> last frame instead of looping** (and may show a load error after a minute).
> The `file://` URL above gives the player the seekable access it needs to loop.

To change videos later, swap the files / edit `videoFiles` (or re-run
`npm run reels`), then right‑click the source → **Refresh**.

---

## Advanced: download with a script (optional)

If you're comfortable with a terminal, skip the downloader website — there's a
script that saves a video straight into `reels/` for you. It uses
[yt-dlp](https://github.com/yt-dlp/yt-dlp), which supports Instagram, TikTok,
YouTube, and [hundreds of other sites](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md):

example:
```bash
npm run download -- "https://www.instagram.com/reel/XXXXXXXXX/"
```

It saves the `.mp4` and **automatically adds it to your `videoFiles` list** — no
editing needed. Just refresh your OBS source.

**Requirements** (both are cross‑platform — macOS, Linux, and Windows):

| Tool                                         | What it's for                  | Install                                                                                                   |
| -------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| [**yt-dlp**](https://github.com/yt-dlp/yt-dlp) | Downloads the Reel             | **macOS / Linux:** `brew install yt-dlp` · **Windows:** `winget install yt-dlp` · **any OS:** `pip install yt-dlp` |
| [**ffmpeg**](https://ffmpeg.org)             | Merges the video + audio tracks | **macOS / Linux:** `brew install ffmpeg` · **Windows:** `winget install ffmpeg`                            |
| [**Node.js**](https://nodejs.org)            | Runs the script                |  Nodejs.org version 24+                                                                  |

> `brew` itself is macOS/Linux only — on Windows use `winget` (built in) or
> download the tools directly from the links above.

If a video is private or age‑restricted, add your browser cookies:
`yt-dlp --cookies-from-browser chrome ...` (the script prints the full command
if a download fails).

---

## Settings reference

| Setting           | What it does                                                             |
| ----------------- | ----------------------------------------------------------------------- |
| `videoFiles`      | List of file names in the `reels` folder. One loops; several play in order, then repeat. Fill it automatically with `npm run reels`. |
| `muted`           | `false` plays with sound; `true` plays silently.                        |
| `volume`          | Loudness from `0` (silent) to `1` (full). Defaults to `0.5` (50%).      |
| `fit`             | `"contain"` shows the whole video; `"cover"` fills the frame (may crop). |
| `backgroundColor` | Color behind the video — any CSS color, or `"transparent"`.             |

If something's misconfigured (e.g. a typo in the file name), the page shows a
friendly message telling you what to fix, instead of a blank black screen.

---

## How it works

This started as an experiment to embed a video live from its URL. Every
browser‑only path turned out to be a dead end — take Instagram as an example:

- **The official embed** (`/embed/`) never autoplays — it only shows a thumbnail
  and a "Watch on Instagram" button.
- **Putting the page in an `<iframe>`** is blocked outright
  (`X-Frame-Options: DENY`).
- **Reading the video URL from the page with JavaScript** is blocked by CORS,
  and the page no longer includes the video URL for logged‑out visitors anyway.

Other platforms (TikTok, YouTube, …) lock things down in similar ways. So the
viewer plays a **local `.mp4`** in a plain HTML `<video>` element instead.
That's why it's rock‑solid: it autoplays, loops, keeps audio, has zero chrome,
doesn't depend on anyone else's servers, and won't break when those sites change.

---

## License

[MIT](./LICENSE)
