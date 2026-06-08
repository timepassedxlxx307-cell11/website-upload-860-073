(function () {
  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.querySelector(".main-nav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      mainNav.classList.toggle("is-open");
    });
  }

  var carousel = document.querySelector("[data-carousel]");

  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll(".hero-dot"));
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        showSlide(index);
      });
    });

    if (slides.length > 1) {
      window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase();
  }

  document.querySelectorAll("[data-filter-area]").forEach(function (area) {
    var input = area.querySelector(".filter-input");
    var chips = Array.prototype.slice.call(area.querySelectorAll(".filter-chip"));
    var cards = Array.prototype.slice.call(area.querySelectorAll(".searchable-card"));
    var empty = area.querySelector(".empty-state");
    var activeFilter = "";

    if (input && area.getAttribute("data-query-sync") === "true") {
      var params = new URLSearchParams(window.location.search);
      var query = params.get("q") || "";
      input.value = query;
    }

    function applyFilter() {
      var term = input ? normalize(input.value.trim()) : "";
      var filter = normalize(activeFilter);
      var visibleCount = 0;

      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute("data-search"));
        var matchesTerm = !term || haystack.indexOf(term) !== -1;
        var matchesFilter = !filter || haystack.indexOf(filter) !== -1;
        var visible = matchesTerm && matchesFilter;
        card.hidden = !visible;
        if (visible) {
          visibleCount += 1;
        }
      });

      if (empty) {
        empty.hidden = visibleCount !== 0;
      }
    }

    if (input) {
      input.addEventListener("input", applyFilter);
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeFilter = chip.getAttribute("data-filter") || "";
        chips.forEach(function (item) {
          item.classList.toggle("is-active", item === chip);
        });
        applyFilter();
      });
    });

    applyFilter();
  });

  document.querySelectorAll(".watch-player").forEach(function (holder) {
    var video = holder.querySelector("video");
    var overlay = holder.querySelector(".play-overlay");
    var stream = holder.getAttribute("data-stream");
    var ready = false;
    var hlsInstance = null;

    if (!video || !overlay || !stream) {
      return;
    }

    function attachStream() {
      if (ready) {
        return Promise.resolve();
      }

      ready = true;

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = stream;
        return Promise.resolve();
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new Hls();
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);

        return new Promise(function (resolve) {
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
            resolve();
          });
          hlsInstance.on(Hls.Events.ERROR, function () {
            resolve();
          });
          window.setTimeout(resolve, 1600);
        });
      }

      video.src = stream;
      return Promise.resolve();
    }

    function startPlayback() {
      overlay.classList.add("is-hidden");
      attachStream().then(function () {
        var attempt = video.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(function () {
            overlay.classList.remove("is-hidden");
          });
        }
      });
    }

    overlay.addEventListener("click", startPlayback);

    video.addEventListener("click", function () {
      if (!ready) {
        startPlayback();
        return;
      }
      if (video.paused) {
        video.play();
      }
    });

    window.addEventListener("pagehide", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  });
})();
