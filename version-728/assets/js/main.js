(function () {
    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
            return;
        }
        document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        var toggle = document.querySelector('[data-menu-toggle]');
        var panel = document.querySelector('[data-mobile-panel]');
        if (toggle && panel) {
            toggle.addEventListener('click', function () {
                panel.classList.toggle('open');
            });
        }

        initHero();
        initFilters();
        initQuery();
        initPlayers();
    });

    function initHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var current = 0;
        var timer = null;

        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === current);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-hero-dot')) || 0);
                start();
            });
        });
        if (prev) {
            prev.addEventListener('click', function () {
                show(current - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(current + 1);
                start();
            });
        }
        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
        start();
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function initFilters() {
        var toolbars = Array.prototype.slice.call(document.querySelectorAll('[data-filter-scope]'));
        toolbars.forEach(function (toolbar) {
            var scope = toolbar.closest('.list-section') || document;
            var input = toolbar.querySelector('[data-filter-input]');
            var type = toolbar.querySelector('[data-filter-type]');
            var year = toolbar.querySelector('[data-filter-year]');
            var cards = Array.prototype.slice.call(scope.querySelectorAll('[data-card]'));

            function apply() {
                var q = normalize(input && input.value);
                var t = normalize(type && type.value);
                var y = normalize(year && year.value);
                cards.forEach(function (card) {
                    var text = normalize([
                        card.getAttribute('data-title'),
                        card.getAttribute('data-region'),
                        card.getAttribute('data-type'),
                        card.getAttribute('data-year'),
                        card.getAttribute('data-genre'),
                        card.getAttribute('data-tags')
                    ].join(' '));
                    var typeMatch = !t || normalize(card.getAttribute('data-type')).indexOf(t) !== -1;
                    var cardYear = normalize(card.getAttribute('data-year'));
                    var yearMatch = !y || (y === '2020' ? Number(cardYear) <= 2020 : cardYear === y);
                    var queryMatch = !q || text.indexOf(q) !== -1;
                    card.classList.toggle('hidden', !(typeMatch && yearMatch && queryMatch));
                });
            }

            [input, type, year].forEach(function (field) {
                if (field) {
                    field.addEventListener('input', apply);
                    field.addEventListener('change', apply);
                }
            });
        });
    }

    function initQuery() {
        var params = new URLSearchParams(window.location.search);
        var q = params.get('q');
        if (!q) {
            return;
        }
        var input = document.querySelector('[data-filter-input]');
        if (input) {
            input.value = q;
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    function initPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));
        players.forEach(function (box) {
            var video = box.querySelector('video');
            var button = box.querySelector('[data-play-button]');
            if (!video || !button) {
                return;
            }
            var started = false;

            function play() {
                if (!started) {
                    started = true;
                    attachStream(video);
                }
                button.classList.add('is-hidden');
                var action = video.play();
                if (action && typeof action.catch === 'function') {
                    action.catch(function () {
                        button.classList.remove('is-hidden');
                    });
                }
            }

            button.addEventListener('click', play);
            video.addEventListener('click', function () {
                if (!started) {
                    play();
                }
            });
        });
    }

    function attachStream(video) {
        var stream = video.getAttribute('data-stream-url');
        if (!stream) {
            return;
        }
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = stream;
            return;
        }
        if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({ enableWorker: true });
            hls.loadSource(stream);
            hls.attachMedia(video);
            return;
        }
        video.src = stream;
    }
}());
