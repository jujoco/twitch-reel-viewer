// ===========================================================================
//  Twitch Reel Viewer  —  Player
// ---------------------------------------------------------------------------
//  Reads ./_settings.js (global `_settings`) and plays the chosen video file
//  full-frame, on autoplay + loop, with no Instagram chrome.
//
//  Written as a CLASSIC script on purpose (no import/export) so that simply
//  double-clicking index.html (file://) works — ES modules are blocked there.
// ===========================================================================

(function () {
  "use strict";

  /** @type {ReelSettings} */
  var settings =
    typeof _settings !== "undefined" ? _settings : /** @type {any} */ ({});

  var REELS_DIR = "reels/";

  window.addEventListener("load", function () {
    var stage = document.getElementById("stage");
    var video = /** @type {HTMLVideoElement} */ (
      document.getElementById("reel")
    );
    if (!stage || !video) return;

    // --- Apply visual settings -------------------------------------------
    stage.style.backgroundColor = settings.backgroundColor || "#000000";
    video.style.objectFit = settings.fit === "cover" ? "cover" : "contain";

    // --- Resolve the source ----------------------------------------------
    var file = (settings.videoFile || "").trim();
    if (!file) {
      showError(
        "No video chosen yet",
        'Open _settings.js and set <b>videoFile</b> to the name of an .mp4 file inside the "reels" folder.'
      );
      return;
    }

    // A bare filename lives in /reels; a path or URL is used as-is.
    var src = /[\/\\]|^https?:/i.test(file) ? file : REELS_DIR + file;

    // --- Wire up playback -------------------------------------------------
    video.loop = true;
    video.muted = settings.muted === true;
    var vol = typeof settings.volume === "number" ? settings.volume : 0.5;
    video.volume = Math.min(1, Math.max(0, vol));
    video.setAttribute("playsinline", "");
    video.src = encodeURI(src);

    video.addEventListener("error", function () {
      showError(
        "Couldn't load the video",
        'Looked for <code>' +
          escapeHtml(src) +
          "</code>.<br>Check that the file is in the <b>reels</b> folder and that " +
          "<b>videoFile</b> in _settings.js matches its name exactly (including <b>.mp4</b>)."
      );
    });

    // Autoplay: works with sound inside OBS. A normal browser tab blocks
    // unmuted autoplay, so fall back to muted there so it still plays.
    function attemptPlay() {
      var p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          video.muted = true;
          video.play().catch(function () {
            /* nothing more we can do without a user gesture */
          });
        });
      }
    }
    if (video.readyState >= 2) attemptPlay();
    else video.addEventListener("loadeddata", attemptPlay, { once: true });
  });

  /**
   * Show a friendly, full-screen message instead of a silent black box.
   * @param {string} title
   * @param {string} html
   */
  function showError(title, html) {
    var box = document.getElementById("message");
    if (!box) return;
    box.innerHTML =
      '<div class="message-title">' +
      escapeHtml(title) +
      "</div><div class=\"message-body\">" +
      html +
      "</div>";
    box.classList.add("visible");
  }

  /** @param {string} s */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }
})();
