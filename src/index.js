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

    var controls = document.getElementById("controls");
    var unmuteBtn = document.getElementById("unmute");

    // --- Apply visual settings -------------------------------------------
    stage.style.backgroundColor = settings.backgroundColor || "#000000";
    video.style.objectFit = settings.fit === "cover" ? "cover" : "contain";

    // --- Build the playlist ----------------------------------------------
    // Prefer the new videoFiles array; fall back to the deprecated single
    // videoFile. Keep the given order, trimming blanks.
    var rawNames = Array.isArray(settings.videoFiles)
      ? settings.videoFiles
      : settings.videoFile
      ? [settings.videoFile]
      : [];

    var playlist = /** @type {string[]} */ ([]);
    for (var i = 0; i < rawNames.length; i++) {
      var name = typeof rawNames[i] === "string" ? rawNames[i].trim() : "";
      if (name) playlist.push(name);
    }

    if (playlist.length === 0) {
      showError(
        "No video chosen yet",
        "Open <b>_settings.js</b> and add at least one file name to " +
          '<b>videoFiles</b> — a video inside the "reels" folder.<br>' +
          "Or run <code>npm run reels</code> to fill it in automatically."
      );
      return;
    }

    // A bare filename lives in /reels; a path or URL is used as-is.
    /** @param {string} reelName */
    function resolveSrc(reelName) {
      return /[\/\\]|^https?:/i.test(reelName) ? reelName : REELS_DIR + reelName;
    }

    // --- Wire up playback -------------------------------------------------
    var wantSound = settings.muted !== true; // user asked for audio?
    var vol = typeof settings.volume === "number" ? settings.volume : 0.5;
    vol = Math.min(1, Math.max(0, vol));

    var single = playlist.length === 1;
    var current = 0; // index of the clip now playing
    var switching = false; // guard so we advance only once per clip end
    var hasPlayed = false; // has any clip started playing?
    var recovered = false; // already auto-recovered the current clip once?

    video.muted = !wantSound;
    video.volume = vol;
    video.setAttribute("playsinline", "");
    // One clip → lean on native loop as a backup. Several → we advance
    // manually, so native looping must be OFF or `ended` would never fire.
    video.loop = single;

    // --- Bulletproof looping / advancing ---------------------------------
    // OBS's embedded browser (CEF) does not reliably honor the `loop` attribute,
    // and a play() from the `ended` event is often ignored — a clip can freeze
    // on its last frame and later be flagged as a stall error.
    var LOOP_SAFETY = 0.12; // seconds before the true end to act
    video.addEventListener("timeupdate", function () {
      var dur = video.duration;
      if (!dur || !isFinite(dur)) return;
      if (video.currentTime < dur - LOOP_SAFETY) {
        switching = false; // re-arm once we're safely away from the end
        return;
      }
      if (single) {
        video.currentTime = 0;
      } else if (!switching) {
        switching = true;
        advance();
      }
    });
    // Last-resort fallback if a frame slips through to the real end.
    video.addEventListener("ended", function () {
      if (single) {
        video.currentTime = 0;
        attemptPlay();
      } else if (!switching) {
        switching = true;
        advance();
      }
    });

    // --- Resilient error handling ----------------------------------------
    // Only show the scary "couldn't load" message for a genuine load failure.
    // If the current clip already played and THEN errors (an OBS stall), try
    // one silent reload-and-resume before giving up.
    video.addEventListener("playing", function () {
      hasPlayed = true;
    });
    video.addEventListener("error", function () {
      if (hasPlayed && !recovered) {
        recovered = true; // only auto-recover each clip once
        video.load();
        attemptPlay();
        return;
      }
      showError(
        "Couldn't load the video",
        'Looked for <code>' +
          escapeHtml(resolveSrc(playlist[current])) +
          "</code>.<br>Check that the file is in the <b>reels</b> folder and that " +
          "its name in <b>videoFiles</b> (in _settings.js) matches exactly, " +
          "including <b>.mp4</b>."
      );
    });

    // Autoplay: works WITH sound inside OBS. A normal browser tab blocks
    // unmuted autoplay, so fall back to muted there so it still plays — and
    // reveal the "Enable sound" button so a viewer can turn audio on by hand.
    function attemptPlay() {
      var p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          video.muted = true;
          if (wantSound) showSoundButton();
          video.play().catch(function () {
            /* nothing more we can do without a user gesture */
          });
        });
      }
    }

    // Point the player at clip `current` and start it once it has data.
    function playCurrent() {
      recovered = false;
      switching = false;
      video.src = encodeURI(resolveSrc(playlist[current]));
      if (video.readyState >= 2) attemptPlay();
      else video.addEventListener("loadeddata", attemptPlay, { once: true });
    }

    // Move to the next clip, wrapping back to the first after the last.
    function advance() {
      current = (current + 1) % playlist.length;
      playCurrent();
    }

    playCurrent();

    // --- "Enable sound" button (browser only; OBS plays audio on its own) ---
    function showSoundButton() {
      if (controls) controls.hidden = false;
    }
    function hideSoundButton() {
      if (controls) controls.hidden = true;
    }
    if (unmuteBtn) {
      unmuteBtn.addEventListener("click", function () {
        video.muted = false;
        video.volume = vol;
        hideSoundButton();
        var p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {
            // If the browser still refuses, show the button again to retry.
            video.muted = true;
            showSoundButton();
          });
        }
      });
    }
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
