// ===========================================================================
//  Twitch Reel Viewer  —  Settings
// ---------------------------------------------------------------------------
//  Choose which video(s) play and how. Put your video files in the "reels"
//  folder, then list their names below.
// ===========================================================================

/** @type {ReelSettings} */
const _settings = {
  // The video file(s) to play, by name, from the "reels" folder.
  //   • ONE file   → it plays on a loop forever.
  //   • SEVERAL    → they play in order, top to bottom, then start over.
  // Example:  videoFiles: ["intro.mp4", "my-cat.mp4", "rick-roll.mp4"],
  videoFiles: [
    "Dancing-birds.mp4",
    "Dont-try-Only-Do.mp4"
  ],

  // Sound on or off.
  //   false = play WITH sound
  //   true  = play silently
  muted: false,

  // How loud the video plays, from 0 (silent) to 1 (full volume).
  //   Social videos are often mastered LOUD, so this starts at 0.5 (50%).
  volume: 0.5,

  // How the video fills the frame:
  //   "contain" = show the WHOLE video (black bars on the sides if needed)
  //   "cover"   = FILL the frame (edges may get cropped)
  fit: "contain",

  // The color shown behind the video (Reels are tall, so the sides may show).
  backgroundColor: "#000000",
};
