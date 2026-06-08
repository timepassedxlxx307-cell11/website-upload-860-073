(function () {
    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    function setupMenu() {
        var button = document.querySelector(".menu-toggle");
        var menu = document.querySelector(".mobile-nav");
        if (!button || !menu) {
            return;
        }
        button.addEventListener("click", function () {
            var opened = menu.hasAttribute("hidden");
            if (opened) {
                menu.removeAttribute("hidden");
                button.setAttribute("aria-expanded", "true");
                button.textContent = "×";
            } else {
                menu.setAttribute("hidden", "");
                button.setAttribute("aria-expanded", "false");
                button.textContent = "☰";
            }
        });
    }

    function setupHero() {
        var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;
        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                var active = i === index;
                slide.classList.toggle("is-active", active);
                if (active) {
                    slide.removeAttribute("aria-hidden");
                } else {
                    slide.setAttribute("aria-hidden", "true");
                }
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("is-active", i === index);
            });
        }
        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5600);
        }
        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }
        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                show(Number(dot.getAttribute("data-go")) || 0);
                start();
            });
        });
        var hero = document.querySelector(".hero-carousel");
        if (hero) {
            hero.addEventListener("mouseenter", stop);
            hero.addEventListener("mouseleave", start);
        }
        start();
    }

    function normalize(value) {
        return (value || "").toString().toLowerCase().trim();
    }

    function setupLocalFilter() {
        var input = document.querySelector(".local-filter-input");
        var scope = document.querySelector(".filter-scope");
        if (!input || !scope) {
            return;
        }
        var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card, .ranking-item"));
        var chips = Array.prototype.slice.call(document.querySelectorAll(".filter-chips button"));
        var activeChip = "";
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get("q") || "";
        if (initialQuery) {
            input.value = initialQuery;
        }
        function apply() {
            var query = normalize(input.value);
            cards.forEach(function (card) {
                var text = normalize(card.getAttribute("data-filter"));
                var category = normalize(card.getAttribute("data-category"));
                var matchQuery = !query || text.indexOf(query) !== -1;
                var matchChip = !activeChip || text.indexOf(activeChip) !== -1 || category === activeChip;
                card.classList.toggle("is-hidden-card", !(matchQuery && matchChip));
            });
        }
        input.addEventListener("input", apply);
        chips.forEach(function (chip) {
            chip.addEventListener("click", function () {
                chips.forEach(function (item) {
                    item.classList.remove("is-active");
                });
                chip.classList.add("is-active");
                activeChip = normalize(chip.getAttribute("data-chip"));
                apply();
            });
        });
        apply();
    }

    ready(function () {
        setupMenu();
        setupHero();
        setupLocalFilter();
    });
})();
