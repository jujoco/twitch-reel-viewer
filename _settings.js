// ===========================================================================
//  Twitch Reel Viewer  —  Settings
// ===========================================================================
//
//  HOW TO USE (3 steps):
//
//   1. Download the Instagram Reel as an .mp4 file.
//      (Any free "Instagram Reel downloader" website works — one click.)
//
//   2. Put that .mp4 file inside the "reels" folder of this project.
//
//   3. Type the file's exact name below, between the quotes.
//
//  Then point your OBS "Browser Source" at index.html and you're done.
//
// ===========================================================================

/** @type {ReelSettings} */
const _settings = {
  // The name of your video file inside the "reels" folder.
  // Example: if your file is reels/my-cat.mp4 , write "my-cat.mp4"
  videoFile: "Dancing-birds.mp4",

  // Sound on or off.
  //   false = play WITH sound (OBS plays audio fine)
  //   true  = play silently
  muted: false,

  // How loud the video plays, from 0 (silent) to 1 (full volume).
  //   Social videos are often mastered LOUD, so this starts at 0.5 (50%).
  //   Raise it (e.g. 0.8) if you want it louder, or lower it if it's still hot.
  volume: 0.5,

  // How the video fills the OBS source box:
  //   "contain" = show the WHOLE video (black bars on the sides if needed)
  //   "cover"   = FILL the whole box (edges may get cropped)
  fit: "contain",

  // The color shown behind the video (Reels are tall, so the sides may show).
  //   Any color, e.g. "#000000" (black) or "#1e1e2e".
  //   Use "transparent" to let your stream show through behind the video.
  backgroundColor: "#000000",
};
