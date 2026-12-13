
(function () {
  var envelope = document.getElementById("envelope");
  var openButton = document.getElementById("open-invitation");
  var welcome = document.getElementById("welcome");
  var card = document.getElementById("invite-card");
  var pageTwo = document.getElementById("page-two");
  var music = document.getElementById("bg-music");

  if (!envelope || !openButton || !welcome || !card || !pageTwo) {
    return;
  }

  var reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  var locked = false;

  function startMusic() {
    if (!music || !music.paused) return;

    music.volume = 0.5;

    var playPromise = music.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function (error) {
        console.warn("Music playback was prevented:", error);
      });
    }
  }

  function finishOpen() {
    envelope.classList.add("is-open");
    envelope.dataset.state = "open";
    welcome.classList.add("is-handoff");

    card.setAttribute("aria-hidden", "false");

    openButton.disabled = false;
    openButton.setAttribute(
      "aria-label",
      "Continue to the birthday invitation"
    );

    document.dispatchEvent(
      new CustomEvent("luinne:page-two-ready")
    );
  }

  function showPageTwo() {
    document.documentElement.classList.add("is-page-leaving");

    window.setTimeout(function () {
      welcome.hidden = true;
      pageTwo.hidden = false;

      document.documentElement.classList.remove("is-page-leaving");
      document.documentElement.classList.add("is-page-two-active");

      window.scrollTo(0, 0);

      // Do not call play() again.
      // The existing audio player continues playing.
    }, reduced ? 0 : 220);
  }

  function openInvitation() {
    // Start music on the first user interaction.
    startMusic();

    if (locked) {
      if (envelope.dataset.state === "open") {
        showPageTwo();
      }

      return;
    }

    locked = true;
    envelope.dataset.state = "opening";
    openButton.disabled = true;

    if (reduced) {
      envelope.classList.add("is-opening");
      finishOpen();
      return;
    }

    envelope.classList.add("is-tapped");

    window.setTimeout(function () {
      envelope.classList.remove("is-tapped");
      envelope.classList.add("is-opening");

      window.setTimeout(finishOpen, 2450);
    }, 160);
  }

  openButton.addEventListener("click", openInvitation);

})();
