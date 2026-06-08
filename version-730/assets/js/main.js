(function () {
  var menuButton = document.querySelector('[data-menu-button]');
  var mobilePanel = document.querySelector('[data-mobile-panel]');

  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function () {
      mobilePanel.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('[data-search-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = form.querySelector('input[name="q"]');
      var value = input ? input.value.trim() : '';
      var url = value ? 'library.html?q=' + encodeURIComponent(value) : 'library.html';
      window.location.href = url;
    });
  });

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function applyFilter(input) {
    var root = input.closest('.toolbar-section') || document;
    var value = normalize(input.value);
    root.querySelectorAll('.movie-card').forEach(function (card) {
      var haystack = normalize((card.dataset.title || '') + ' ' + (card.dataset.keywords || '') + ' ' + card.textContent);
      card.classList.toggle('is-hidden', value !== '' && haystack.indexOf(value) === -1);
    });
  }

  var query = new URLSearchParams(window.location.search).get('q') || '';
  document.querySelectorAll('[data-list-search]').forEach(function (input) {
    if (query) {
      input.value = query;
    }
    applyFilter(input);
    input.addEventListener('input', function () {
      applyFilter(input);
    });
  });

  document.querySelectorAll('[data-hero]').forEach(function (hero) {
    var track = hero.querySelector('[data-hero-track]');
    var slides = hero.querySelectorAll('.hero-slide');
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var dots = hero.querySelectorAll('[data-hero-dot]');
    var index = 0;

    function go(nextIndex) {
      if (!track || slides.length === 0) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    if (prev) {
      prev.addEventListener('click', function () {
        go(index - 1);
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        go(index + 1);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        go(Number(dot.getAttribute('data-hero-dot')) || 0);
      });
    });

    go(0);

    if (slides.length > 1) {
      window.setInterval(function () {
        go(index + 1);
      }, 6200);
    }
  });

  function playVideo(player) {
    var video = player.querySelector('video');
    var starter = player.querySelector('[data-player-start]');
    var source = (starter && starter.getAttribute('data-src')) || (video && video.getAttribute('data-src'));

    if (!video || !source) {
      return;
    }

    if (player.dataset.ready === 'true') {
      video.play().catch(function () {});
      return;
    }

    player.dataset.ready = 'true';
    player.classList.add('is-playing');
    video.controls = true;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      video.play().catch(function () {});
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({ enableWorker: true });
      hls.loadSource(source);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        video.play().catch(function () {});
      });
      video._hls = hls;
      return;
    }

    video.src = source;
    video.play().catch(function () {});
  }

  document.querySelectorAll('[data-player]').forEach(function (player) {
    var starter = player.querySelector('[data-player-start]');
    if (starter) {
      starter.addEventListener('click', function () {
        playVideo(player);
      });
    }
  });
})();
