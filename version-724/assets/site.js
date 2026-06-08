(function() {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    function setupNavigation() {
        var button = document.querySelector("[data-menu-button]");
        var panel = document.querySelector("[data-mobile-panel]");
        if (!button || !panel) {
            return;
        }
        button.addEventListener("click", function() {
            panel.classList.toggle("is-open");
        });
    }

    function setupSearchForms() {
        var forms = document.querySelectorAll("[data-site-search]");
        forms.forEach(function(form) {
            form.addEventListener("submit", function(event) {
                event.preventDefault();
                var input = form.querySelector("input[name='q']");
                var q = input ? input.value.trim() : "";
                var url = "./search.html";
                if (q) {
                    url += "?q=" + encodeURIComponent(q);
                }
                window.location.href = url;
            });
        });
    }

    function setupCarousel() {
        var carousel = document.querySelector("[data-carousel]");
        if (!carousel) {
            return;
        }
        var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll(".hero-dot"));
        var prev = carousel.querySelector("[data-carousel-prev]");
        var next = carousel.querySelector("[data-carousel-next]");
        var current = 0;
        var timer = null;

        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function(slide, i) {
                slide.classList.toggle("is-active", i === current);
            });
            dots.forEach(function(dot, i) {
                dot.classList.toggle("is-active", i === current);
            });
        }

        function restart() {
            if (timer) {
                window.clearInterval(timer);
            }
            timer = window.setInterval(function() {
                show(current + 1);
            }, 5200);
        }

        dots.forEach(function(dot) {
            dot.addEventListener("click", function() {
                show(Number(dot.getAttribute("data-slide")) || 0);
                restart();
            });
        });

        if (prev) {
            prev.addEventListener("click", function() {
                show(current - 1);
                restart();
            });
        }

        if (next) {
            next.addEventListener("click", function() {
                show(current + 1);
                restart();
            });
        }

        restart();
    }

    function setupFilters() {
        var roots = document.querySelectorAll("[data-filter-root]");
        roots.forEach(function(root) {
            var input = root.querySelector("[data-filter-input]");
            var year = root.querySelector("[data-filter-year]");
            var type = root.querySelector("[data-filter-type]");
            var clear = root.querySelector("[data-clear-search]");
            var list = document.querySelector("[data-card-list]");
            var empty = document.querySelector("[data-empty-state]");
            if (!list) {
                return;
            }
            var cards = Array.prototype.slice.call(list.querySelectorAll(".filterable-card"));

            if (input && input.id === "site-search-input") {
                var params = new URLSearchParams(window.location.search);
                var q = params.get("q") || "";
                input.value = q;
            }

            function apply() {
                var query = input ? input.value.trim().toLowerCase() : "";
                var selectedYear = year ? year.value : "";
                var selectedType = type ? type.value : "";
                var visible = 0;
                cards.forEach(function(card) {
                    var target = (card.getAttribute("data-search") || "").toLowerCase();
                    var cardYear = card.getAttribute("data-year") || "";
                    var cardType = card.getAttribute("data-type") || "";
                    var ok = true;
                    if (query && target.indexOf(query) === -1) {
                        ok = false;
                    }
                    if (selectedYear && cardYear !== selectedYear) {
                        ok = false;
                    }
                    if (selectedType && cardType.indexOf(selectedType) === -1) {
                        ok = false;
                    }
                    card.classList.toggle("is-hidden-card", !ok);
                    if (ok) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.classList.toggle("is-visible", visible === 0);
                }
            }

            if (input) {
                input.addEventListener("input", apply);
            }
            if (year) {
                year.addEventListener("change", apply);
            }
            if (type) {
                type.addEventListener("change", apply);
            }
            if (clear && input) {
                clear.addEventListener("click", function() {
                    input.value = "";
                    if (year) {
                        year.value = "";
                    }
                    if (type) {
                        type.value = "";
                    }
                    apply();
                });
            }
            apply();
        });
    }

    ready(function() {
        setupNavigation();
        setupSearchForms();
        setupCarousel();
        setupFilters();
    });
})();
