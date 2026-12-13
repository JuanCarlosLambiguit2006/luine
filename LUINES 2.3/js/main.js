
(function () {
  var button = document.getElementById("music-toggle");
  var audio = document.getElementById("bg-music");

  if (!button || !audio) {
    return;
  }

  var label = button.querySelector(".music-label");

  // Update music button appearance and label
  function render() {
    var playing = !audio.paused && !audio.ended;

    button.setAttribute(
      "aria-pressed",
      playing ? "true" : "false"
    );

    if (label) {
      label.textContent = playing
        ? "Pause Music"
        : "Play Music";
    }
  }

  // Play music
  function playMusic() {
    audio.volume = 0.5;

    var pending = audio.play();

    if (pending && typeof pending.then === "function") {
      pending
        .then(function () {
          render();
        })
        .catch(function (error) {
          console.warn("Music playback failed:", error);
          render();
        });
    } else {
      render();
    }
  }

  // Pause music
  function pauseMusic() {
    audio.pause();
    render();
  }

  // Music toggle button
  button.addEventListener("click", function () {
    if (audio.paused) {
      playMusic();
    } else {
      pauseMusic();
    }
  });

  // Keep button synchronized with audio
  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("ended", render);

  render();

})();
