(function () {
  "use strict";

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initMenu() {
    var button = qs("[data-menu-toggle]");
    var menu = qs("[data-mobile-menu]");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function () {
      menu.classList.toggle("is-open");
      button.setAttribute("aria-expanded", menu.classList.contains("is-open") ? "true" : "false");
    });
  }

  function initHero() {
    var hero = qs("[data-hero]");
    if (!hero) {
      return;
    }
    var slides = qsa("[data-hero-slide]", hero);
    var dots = qsa("[data-hero-dot]", hero);
    var next = qs("[data-hero-next]", hero);
    var prev = qs("[data-hero-prev]", hero);
    if (!slides.length) {
      return;
    }
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
        dot.setAttribute("aria-current", dotIndex === index ? "true" : "false");
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        start();
      });
    }
    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        start();
      });
    }
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        show(dotIndex);
        start();
      });
    });
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initPlayer() {
    var shell = qs("[data-player]");
    if (!shell) {
      return;
    }
    var video = qs("[data-player-video]", shell);
    var trigger = qs("[data-play-source]", shell);
    if (!video || !trigger) {
      return;
    }
    var source = video.getAttribute("data-source");
    var loaded = false;

    function playVideo() {
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    }

    function attachSource() {
      if (!source) {
        return;
      }
      if (loaded) {
        playVideo();
        return;
      }
      loaded = true;
      trigger.classList.add("is-hidden");
      if (/\.m3u8(\?|$)/i.test(source) && window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
          playVideo();
        });
      } else {
        video.src = source;
        playVideo();
      }
    }

    trigger.addEventListener("click", attachSource);
    video.addEventListener("play", function () {
      trigger.classList.add("is-hidden");
    });
  }

  function initSearch() {
    var root = qs("[data-search-page]");
    if (!root || !window.MOVIE_SEARCH_DATA) {
      return;
    }
    var input = qs("[data-search-input]", root);
    var category = qs("[data-search-category]", root);
    var type = qs("[data-search-type]", root);
    var results = qs("[data-search-results]", root);
    var form = qs("[data-search-form]", root);
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get("q") || "";
    if (input) {
      input.value = initialQuery;
    }

    function card(movie) {
      var tags = movie.tags.slice(0, 3).map(function (tag) {
        return '<span class="tag">' + escapeHtml(tag) + '</span>';
      }).join("");
      return [
        '<article class="movie-card">',
        '<a class="poster-link" href="' + escapeHtml(movie.url) + '">',
        '<img src="./' + escapeHtml(movie.cover) + '.jpg" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
        '<span class="play-badge"><span class="play-circle">▶</span></span>',
        '</a>',
        '<div class="card-body">',
        '<div class="card-meta"><span class="card-category">' + escapeHtml(movie.category) + '</span><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.type) + '</span></div>',
        '<h2 class="card-title"><a href="' + escapeHtml(movie.url) + '">' + escapeHtml(movie.title) + '</a></h2>',
        '<p class="card-desc">' + escapeHtml(movie.oneLine) + '</p>',
        '<div class="tag-list" style="margin-top:12px;margin-bottom:0">' + tags + '</div>',
        '</div>',
        '</article>'
      ].join("");
    }

    function render() {
      var query = normalize(input && input.value);
      var categoryValue = category ? category.value : "";
      var typeValue = type ? type.value : "";
      var filtered = window.MOVIE_SEARCH_DATA.filter(function (movie) {
        var haystack = normalize([movie.title, movie.oneLine, movie.genre, movie.region, movie.type, movie.category, movie.tags.join(" ")].join(" "));
        var matchQuery = !query || haystack.indexOf(query) !== -1;
        var matchCategory = !categoryValue || movie.categorySlug === categoryValue;
        var matchType = !typeValue || movie.type === typeValue;
        return matchQuery && matchCategory && matchType;
      }).slice(0, 120);
      if (!filtered.length) {
        results.innerHTML = '<div class="empty-state">没有找到匹配的影片，请更换关键词或筛选条件。</div>';
        return;
      }
      results.innerHTML = filtered.map(card).join("");
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        render();
      });
    }
    [input, category, type].forEach(function (element) {
      if (element) {
        element.addEventListener("input", render);
        element.addEventListener("change", render);
      }
    });
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initHero();
    initPlayer();
    initSearch();
  });
})();
