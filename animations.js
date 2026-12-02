
/* HIRA'S PERSONAL WEBSITE — ADVANCED LIBRARY ANIMATIONS */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {

        var root = document.documentElement;

        var reduceMotion = window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        var finePointer = window.matchMedia &&
            window.matchMedia("(hover: hover) and (pointer: fine)").matches;

        /* =====================================
           1. SCROLL REVEAL ANIMATIONS
        ===================================== */

        var selectors = [
            ".main-content > *",
            ".main-content section",
            ".main-content .quick-links > *",
            ".hobby-grid > *",
            ".game-grid > *",
            ".music-grid > *",
            ".anime-grid > *",
            ".reading-grid > *",
            ".drawing-gallery > *",
            ".gallery-grid > *",
            ".gallery > *",
            ".education-slide",
            ".footer"
        ];

        var elements = [];

        document.querySelectorAll(selectors.join(",")).forEach(function (element) {
            if (elements.indexOf(element) === -1) {
                elements.push(element);
            }
        });

        if (!reduceMotion && "IntersectionObserver" in window) {

            root.classList.add("library-motion-ready");

            var observer = new IntersectionObserver(function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("is-visible");

                        observer.unobserve(entry.target);
                    }

                });

            }, {
                threshold: 0.10,
                rootMargin: "0px 0px -45px 0px"
            });

            elements.forEach(function (element, index) {

                element.classList.add("scroll-reveal");

                element.style.setProperty(
                    "--reveal-delay",
                    (index % 5) * 75 + "ms"
                );

                observer.observe(element);

            });

        } else {

            elements.forEach(function (element) {
                element.classList.add("is-visible");
            });

        }


        /* =====================================
           2. NAVIGATION SCROLL EFFECT
        ===================================== */

        var navigation = document.querySelector(".navigation");

        var backToTop = document.getElementById("backToTop");

        if (!backToTop) {

            backToTop = document.createElement("button");

            backToTop.id = "backToTop";

            backToTop.type = "button";

            backToTop.setAttribute(
                "aria-label",
                "Back to top"
            );

            backToTop.textContent = "↑";

            document.body.appendChild(backToTop);

        }

        function updateScrollState() {

            var scrollY =
                window.pageYOffset ||
                document.documentElement.scrollTop;

            if (navigation) {

                navigation.classList.toggle(
                    "is-scrolled",
                    scrollY > 70
                );

            }

            backToTop.classList.toggle(
                "show",
                scrollY > 420
            );

        }

        window.addEventListener(
            "scroll",
            updateScrollState,
            { passive: true }
        );

        updateScrollState();

        backToTop.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: reduceMotion ? "auto" : "smooth"
            });

        });


        /* =====================================
           3. 3D CARD HOVER EFFECT
        ===================================== */

        if (finePointer && !reduceMotion) {

            var cardSelectors = [
                ".quick-links > *",
                ".hobby-grid:not(.reading-grid) > *",
                ".reading-grid > *",
                ".game-grid > *",
                ".music-grid > *",
                ".anime-grid > *",
                ".drawing-gallery > *",
                ".gallery-grid > *",
                ".gallery > *"
            ];

            document.querySelectorAll(
                cardSelectors.join(",")
            ).forEach(function (card) {

                card.classList.add("library-tilt");

                card.addEventListener("pointermove", function (event) {

                    var rect = card.getBoundingClientRect();

                    var x = (event.clientX - rect.left) / rect.width;

                    var y = (event.clientY - rect.top) / rect.height;

                    var rotateY = (x - 0.5) * 5;

                    var rotateX = (0.5 - y) * 5;

                    card.style.setProperty(
                        "--tilt-x",
                        rotateX.toFixed(2) + "deg"
                    );

                    card.style.setProperty(
                        "--tilt-y",
                        rotateY.toFixed(2) + "deg"
                    );

                });

                card.addEventListener("pointerleave", function () {

                    card.style.setProperty("--tilt-x", "0deg");

                    card.style.setProperty("--tilt-y", "0deg");

                });

            });

        }


        /* =====================================
           4. CUSTOM GOLD CURSOR
        ===================================== */

        if (finePointer && !reduceMotion) {

            var cursor = document.createElement("div");

            cursor.className = "library-cursor";

            cursor.setAttribute("aria-hidden", "true");

            var cursorDot = document.createElement("span");

            cursorDot.className = "library-cursor-dot";

            cursor.appendChild(cursorDot);

            document.body.appendChild(cursor);

            var mouseX = -100;

            var mouseY = -100;

            var cursorX = -100;

            var cursorY = -100;

            window.addEventListener("pointermove", function (event) {

                mouseX = event.clientX;

                mouseY = event.clientY;

                cursor.classList.add("cursor-visible");

            }, { passive: true });

            function animateCursor() {

                cursorX += (mouseX - cursorX) * 0.22;

                cursorY += (mouseY - cursorY) * 0.22;

                cursor.style.transform =
                    "translate3d(" +
                    cursorX +
                    "px," +
                    cursorY +
                    "px,0) translate(-50%,-50%)";

                window.requestAnimationFrame(animateCursor);

            }

            window.requestAnimationFrame(animateCursor);

            document.addEventListener("pointerover", function (event) {

                if (event.target.closest(
                    "a, button, input, textarea, select, .library-tilt"
                )) {

                    cursor.classList.add("cursor-hover");

                }

            });

            document.addEventListener("pointerout", function (event) {

                if (event.target.closest(
                    "a, button, input, textarea, select, .library-tilt"
                )) {

                    cursor.classList.remove("cursor-hover");

                }

            });

            document.addEventListener("pointerdown", function () {

                cursor.classList.add("cursor-click");

            });

            document.addEventListener("pointerup", function () {

                cursor.classList.remove("cursor-click");

            });

        }


        /* =====================================
           5. FLOATING GOLDEN PARTICLES
        ===================================== */

        if (!reduceMotion) {

            var canvas = document.createElement("canvas");

            canvas.className = "library-particles";

            canvas.setAttribute("aria-hidden", "true");

            document.body.appendChild(canvas);

            var context = canvas.getContext("2d");

            var particles = [];

            var width = 0;

            var height = 0;

            var pixelRatio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            var particleCount = Math.min(
                65,
                Math.max(28, Math.floor(window.innerWidth / 22))
            );

            function resizeCanvas() {

                width = window.innerWidth;

                height = window.innerHeight;

                canvas.width = Math.floor(width * pixelRatio);

                canvas.height = Math.floor(height * pixelRatio);

                canvas.style.width = width + "px";

                canvas.style.height = height + "px";

                context.setTransform(
                    pixelRatio,
                    0,
                    0,
                    pixelRatio,
                    0,
                    0
                );

            }

            function makeParticle(randomY) {

                return {

                    x: Math.random() * width,

                    y: randomY
                        ? Math.random() * height
                        : height + Math.random() * 40,

                    radius: 0.7 + Math.random() * 1.8,

                    speed: 0.12 + Math.random() * 0.42,

                    drift: (Math.random() - 0.5) * 0.28,

                    alpha: 0.18 + Math.random() * 0.48,

                    phase: Math.random() * Math.PI * 2

                };

            }

            function initParticles() {

                particles = [];

                for (var i = 0; i < particleCount; i++) {

                    particles.push(makeParticle(true));

                }

            }

            function drawParticles() {

                context.clearRect(0, 0, width, height);

                particles.forEach(function (particle) {

                    particle.phase += 0.012;

                    particle.y -= particle.speed;

                    particle.x +=
                        particle.drift +
                        Math.sin(particle.phase) * 0.16;

                    if (particle.y < -10) {

                        Object.assign(
                            particle,
                            makeParticle(false)
                        );

                    }

                    if (particle.x < -10) {
                        particle.x = width + 10;
                    }

                    if (particle.x > width + 10) {
                        particle.x = -10;
                    }

                    context.beginPath();

                    context.arc(
                        particle.x,
                        particle.y,
                        particle.radius,
                        0,
                        Math.PI * 2
                    );

                    context.fillStyle =
                        "rgba(218, 177, 105," +
                        (
                            particle.alpha *
                            (0.75 + Math.sin(particle.phase) * 0.25)
                        ) +
                        ")";

                    context.shadowBlur = 7;

                    context.shadowColor =
                        "rgba(218, 177, 105, 0.55)";

                    context.fill();

                });

                context.shadowBlur = 0;

                window.requestAnimationFrame(drawParticles);

            }

            resizeCanvas();

            initParticles();

            window.addEventListener("resize", function () {

                resizeCanvas();

                particleCount = Math.min(
                    65,
                    Math.max(28, Math.floor(window.innerWidth / 22))
                );

                initParticles();

            }, { passive: true });

            window.requestAnimationFrame(drawParticles);

        }


        /* =====================================
           6. BANNER AND HEADING ENTRANCE
        ===================================== */

        if (!reduceMotion) {

            var banner = document.querySelector(".banner");

            var heading = document.querySelector(".main-content h1");

            if (banner) {

                banner.classList.add(
                    "library-banner-entrance"
                );

            }

            if (heading) {

                heading.classList.add(
                    "library-heading-entrance"
                );

            }

        }

    });

}());
