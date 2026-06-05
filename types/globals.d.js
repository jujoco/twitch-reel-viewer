/**
 * @typedef {Object} ReelSettings
 * @property {string} videoFile - Name of the .mp4 file inside the "reels" folder (or a path/URL).
 * @property {boolean} muted - true plays silently; false plays with sound.
 * @property {number} volume - Playback loudness from 0 (silent) to 1 (full); defaults to 0.5 (50%).
 * @property {"contain" | "cover"} fit - "contain" shows the whole video; "cover" fills the frame.
 * @property {string} backgroundColor - CSS color shown behind the video (or "transparent").
 */
