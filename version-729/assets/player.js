(function () {
    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    function attach(wrapper) {
        var video = wrapper.querySelector("video");
        var overlay = wrapper.querySelector(".player-overlay");
        var stream = wrapper.getAttribute("data-stream");
        var started = false;
        var hlsInstance = null;
        if (!video || !stream) {
            return;
        }
        function load() {
            if (started) {
                video.play().catch(function () {});
                return;
            }
            started = true;
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = stream;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    maxBufferLength: 30,
                    enableWorker: true
                });
                hlsInstance.loadSource(stream);
                hlsInstance.attachMedia(video);
            } else {
                video.src = stream;
            }
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
            video.controls = true;
            video.play().catch(function () {
                if (overlay) {
                    overlay.classList.remove("is-hidden");
                }
            });
        }
        if (overlay) {
            overlay.addEventListener("click", load);
        }
        video.addEventListener("click", function () {
            if (video.paused) {
                load();
            }
        });
        window.addEventListener("pagehide", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
                hlsInstance = null;
            }
        });
    }

    ready(function () {
        Array.prototype.slice.call(document.querySelectorAll(".watch-player")).forEach(attach);
    });
})();
