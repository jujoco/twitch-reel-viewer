/**
 * @typedef {Object} ReelSettings
 * @property {string[]} [videoFiles] - Names of the video files inside the "reels" folder to play in order (one loops, several cycle). Paths/URLs are allowed too.
 * @property {string} [videoFile] - Deprecated single-file form; still honored as a one-item playlist when videoFiles is absent.
 * @property {boolean} muted - true plays silently; false plays with sound.
 * @property {number} volume - Playback loudness from 0 (silent) to 1 (full); defaults to 0.5 (50%).
 * @property {"contain" | "cover"} fit - "contain" shows the whole video; "cover" fills the frame.
 * @property {string} backgroundColor - CSS color shown behind the video (or "transparent").
 */
