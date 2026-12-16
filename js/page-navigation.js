(function () {
  var pages = [
    document.getElementById("welcome"),
    document.getElementById("page-two"),
    document.getElementById("page-three"),
    document.getElementById("page-four"),
    document.getElementById("page-five")
  ];

  if (pages.some(function (page) { return !page; })) {
    return;
  }

  var wheelCooldown = 250;
  var ready = false;
  var wheelLocked = false;
  var lastWheelDirection = 0;
  var currentIndex = 0;
  var unlockTimer;
  var touchStart = null;

  document.documentElement.classList.add("storybook-mode");
  pages.forEach(function (page, index) {
    page.dataset.storyState = index === 0 ? "current" : "inactive";
  });

  function resetWheelCooldown() {
    window.clearTimeout(unlockTimer);
    unlockTimer = window.setTimeout(function () {
      wheelLocked = false;
      lastWheelDirection = 0;
    }, wheelCooldown);
  }

  function navigate(direction) {
    if (!ready) {
      return;
    }

    var nextIndex = currentIndex + direction;
    if (nextIndex < 0 || nextIndex >= pages.length) {
      return;
    }

    pages[currentIndex].dataset.storyState = "inactive";
    var incomingPage = pages[nextIndex];
    incomingPage.dataset.storyState = "current";
    incomingPage.classList.remove(
      "is-transitioning",
      "is-story-forward",
      "is-story-backward"
    );
    void incomingPage.offsetWidth;
    incomingPage.classList.add(
      "is-transitioning",
      direction > 0 ? "is-story-forward" : "is-story-backward"
    );
    currentIndex = nextIndex;

    if (nextIndex === 0) {
      pages[nextIndex].classList.remove("is-handoff");
    }
  }

  function navigateFromWheel(direction) {
    if (wheelLocked && direction === lastWheelDirection) {
      resetWheelCooldown();
      return;
    }

    wheelLocked = true;
    lastWheelDirection = direction;
    resetWheelCooldown();
    navigate(direction);
  }

  document.addEventListener("luinne:page-two-ready", function () {
    if (ready) {
      return;
    }

    pages.forEach(function (page, index) {
      page.hidden = false;
      page.dataset.storyState = index === 0 ? "current" : "inactive";
    });
    ready = true;
  });

  document.addEventListener("luinne:navigate-next", function () {
    navigate(1);
  });

  window.addEventListener("wheel", function (event) {
    if (!ready) {
      return;
    }

    event.preventDefault();

    if (Math.abs(event.deltaY) < 30) {
      if (wheelLocked) {
        resetWheelCooldown();
      }

      return;
    }

    navigateFromWheel(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  window.addEventListener("keydown", function (event) {
    if (!ready) {
      return;
    }

    if (event.target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) {
      return;
    }

    var direction;
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      direction = 1;
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      direction = -1;
    } else {
      return;
    }

    event.preventDefault();
    if (!event.repeat) {
      navigate(direction);
    }
  });

  window.addEventListener("touchstart", function (event) {
    if (!ready || event.touches.length !== 1) {
      touchStart = null;
      return;
    }

    touchStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }, { passive: true });

  window.addEventListener("touchend", function (event) {
    if (!ready || !touchStart || event.changedTouches.length !== 1) {
      touchStart = null;
      return;
    }

    var start = touchStart;
    var deltaX = event.changedTouches[0].clientX - start.x;
    var deltaY = event.changedTouches[0].clientY - start.y;
    touchStart = null;

    if (Math.abs(deltaY) < 70 || Math.abs(deltaY) <= Math.abs(deltaX) * 1.25) {
      return;
    }

    navigate(deltaY < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener("touchcancel", function () {
    touchStart = null;
  }, { passive: true });
})();
