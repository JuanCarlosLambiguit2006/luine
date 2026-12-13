
(function () {
  var envelope = document.getElementById("envelope");
  var openButton = document.getElementById("open-invitation");
  var openInstruction = document.getElementById("open-instruction");
  var openInstructionText = document.getElementById("open-instruction-text");
  var welcome = document.getElementById("welcome");
  var card = document.getElementById("invite-card");
  var pageTwo = document.getElementById("page-two");
  var pageThree = document.getElementById("page-three");
  var music = document.getElementById("bg-music");

  if (!envelope || !openButton || !openInstruction || !openInstructionText ||
      !welcome || !card || !pageTwo || !pageThree) {
    return;
  }

  var reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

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

  function continueToPageTwo() {
    document.dispatchEvent(
      new CustomEvent("luinne:navigate-next")
    );
  }

  function showConfirmationInstruction() {
    openInstruction.classList.add("is-fading-out");
    window.setTimeout(function () {
      window.setTimeout(function () {
        openInstructionText.textContent = "Click again to continue.";
        openInstruction.classList.remove("is-fading-out");
        openButton.setAttribute(
          "aria-label",
          "Click again to continue to the birthday invitation"
        );
      }, reduced ? 0 : 125);
    }, reduced ? 0 : 500);
  }

  function openInvitation() {
    startMusic();

    if (envelope.dataset.state === "open") {
      continueToPageTwo();
      return;
    }

    if (envelope.dataset.state === "opening") {
      return;
    }

    showConfirmationInstruction();
    envelope.dataset.state = "opening";
    openButton.disabled = true;
    openButton.setAttribute("aria-label", "Opening the invitation");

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
