(function () {
    "use strict";

    var root = document.documentElement;
    var body = document.body;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var themeBtn = document.querySelector("[data-theme-toggle]");

    function syncCvLinks(t) {
        document.querySelectorAll("[data-cv-light][data-cv-dark]").forEach(function (a) {
            a.setAttribute("href", a.getAttribute(t === "dark" ? "data-cv-dark" : "data-cv-light"));
        });
    }

    function setTheme(t) {
        root.setAttribute("data-theme", t);
        syncCvLinks(t);
        try { localStorage.setItem("theme", t); } catch (e) { }
        if (themeBtn) themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
    syncCvLinks(root.getAttribute("data-theme") || "light");
    if (themeBtn) {
        setTheme(root.getAttribute("data-theme") || "light");
        themeBtn.addEventListener("click", function () {
            setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
        });
    }

    var header = document.querySelector("[data-header]");
    var hero = document.querySelector("[data-hero]");
    if (hero) body.classList.add("has-hero");
    function onScroll() {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var navBtn = document.querySelector("[data-nav-toggle]");
    function closeNav() {
        body.classList.remove("nav-open");
        if (navBtn) { navBtn.setAttribute("aria-expanded", "false"); navBtn.setAttribute("aria-label", "Open menu"); }
    }
    if (navBtn) {
        navBtn.addEventListener("click", function () {
            var open = body.classList.toggle("nav-open");
            navBtn.setAttribute("aria-expanded", String(open));
            navBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        });
        document.querySelectorAll(".site-nav a").forEach(function (a) { a.addEventListener("click", closeNav); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
        window.addEventListener("resize", function () { if (window.innerWidth > 760) closeNav(); });
    }

    var video = document.querySelector("[data-hero-video]");
    if (video) {
        if (reduceMotion) {
            video.removeAttribute("autoplay");
            video.pause();
        }
        var showVideo = function () { body.classList.add("hero-video-on"); };
        if (video.readyState >= 2) showVideo();
        video.addEventListener("loadeddata", showVideo, { once: true });
        var sources = video.querySelectorAll("source");
        var last = sources[sources.length - 1];
        if (last) last.addEventListener("error", function () { body.classList.remove("hero-video-on"); });
    }

    var reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
        reveals.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        reveals.forEach(function (el, i) {
            var parent = el.parentElement;
            if (parent && (parent.classList.contains("disciplines") || parent.classList.contains("cards") || parent.classList.contains("glance"))) {
                el.style.transitionDelay = (Array.prototype.indexOf.call(parent.children, el) % 3) * 90 + "ms";
            }
            io.observe(el);
        });
    }

    var filters = document.querySelector("[data-filters]");
    var cards = document.querySelectorAll("[data-cards] .card");
    var empty = document.querySelector("[data-empty]");
    if (filters && cards.length) {
        filters.addEventListener("click", function (e) {
            var btn = e.target.closest("[data-filter]");
            if (!btn) return;
            var f = btn.getAttribute("data-filter");
            filters.querySelectorAll("[data-filter]").forEach(function (b) {
                var on = b === btn;
                b.classList.toggle("is-active", on);
                b.setAttribute("aria-pressed", String(on));
            });
            var shown = 0;
            cards.forEach(function (card) {
                var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
                var match = f === "all" || tags.indexOf(f) !== -1;
                card.hidden = !match;
                if (match) { shown++; card.classList.add("is-visible"); }
            });
            if (empty) empty.hidden = shown !== 0;
        });
    }

    document.querySelectorAll("[data-autoplay-video]").forEach(function (v) {
        if (reduceMotion) {
            v.removeAttribute("autoplay");
            v.pause();
        }
    });

    function safeLocalUrl(value) {
        if (typeof value !== "string") return null;
        return /^\/(?!\/)[A-Za-z0-9._~\-\/%]+$/.test(value) ? value : null;
    }

    function svgIcon(d) {
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        var path = document.createElementNS(ns, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
        return svg;
    }

    function makeButton(className, label, iconPath) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = className;
        b.setAttribute("aria-label", label);
        b.appendChild(svgIcon(iconPath));
        return b;
    }

    function pad(n) { return n < 10 ? "0" + n : String(n); }

    function buildLightbox(links, itemSelector, captionSelector, label, onClose) {
        var entries = links.map(function (a) {
            var item = a.closest(itemSelector);
            var caption = item ? item.querySelector(captionSelector) : null;
            var thumb = a.querySelector("img");
            return {
                type: a.getAttribute("data-type") === "video" ? "video" : "image",
                src: safeLocalUrl(a.getAttribute("href")),
                poster: thumb ? safeLocalUrl(thumb.getAttribute("src")) : null,
                alt: thumb ? thumb.getAttribute("alt") || "" : "",
                caption: caption ? caption.textContent.trim() : ""
            };
        });
        if (!entries.length || typeof HTMLDialogElement === "undefined") return;

        var dialog = document.createElement("dialog");
        dialog.className = "lightbox";
        dialog.setAttribute("aria-label", label);

        var bar = document.createElement("div");
        bar.className = "lightbox__bar";
        var counter = document.createElement("p");
        counter.className = "lightbox__count";
        counter.setAttribute("aria-live", "polite");
        var close = makeButton("lightbox__btn", "Close gallery", "M6 6l12 12M18 6L6 18");
        bar.appendChild(counter);
        bar.appendChild(close);

        var stage = document.createElement("div");
        stage.className = "lightbox__stage";
        var media = document.createElement("div");
        media.className = "lightbox__media";
        var back = makeButton("lightbox__btn lightbox__nav lightbox__nav--prev", "Previous", "M21 12H3M9 6l-6 6 6 6");
        var forward = makeButton("lightbox__btn lightbox__nav lightbox__nav--next", "Next", "M3 12h18M15 6l6 6-6 6");
        stage.appendChild(back);
        stage.appendChild(media);
        stage.appendChild(forward);

        var text = document.createElement("p");
        text.className = "lightbox__caption";

        dialog.appendChild(bar);
        dialog.appendChild(stage);
        dialog.appendChild(text);
        document.body.appendChild(dialog);

        var current = 0;

        function clearMedia() {
            var old = media.querySelector("video");
            if (old) old.pause();
            while (media.firstChild) media.removeChild(media.firstChild);
        }

        function show(i) {
            current = (i + entries.length) % entries.length;
            var e = entries[current];
            clearMedia();
            if (e.src) {
                if (e.type === "video") {
                    var v = document.createElement("video");
                    v.controls = true;
                    v.playsInline = true;
                    v.preload = "metadata";
                    if (e.poster) v.poster = e.poster;
                    v.src = e.src;
                    media.appendChild(v);
                    var p = v.play();
                    if (p && typeof p.catch === "function") p.catch(function () { });
                } else {
                    var img = document.createElement("img");
                    img.alt = e.alt;
                    img.decoding = "async";
                    img.src = e.src;
                    media.appendChild(img);
                }
            }
            counter.textContent = pad(current + 1) + " / " + pad(entries.length);
            text.textContent = e.caption;
            back.hidden = forward.hidden = entries.length < 2;
        }

        function open(i) {
            show(i);
            body.classList.add("lightbox-open");
            dialog.showModal();
        }

        links.forEach(function (a, i) {
            a.addEventListener("click", function (ev) {
                if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
                ev.preventDefault();
                open(i);
            });
        });

        close.addEventListener("click", function () { dialog.close(); });
        back.addEventListener("click", function () { show(current - 1); });
        forward.addEventListener("click", function () { show(current + 1); });
        dialog.addEventListener("close", function () {
            clearMedia();
            body.classList.remove("lightbox-open");
            var target = links[current];
            if (target) {
                if (onClose) onClose(target);
                target.focus({ preventScroll: true });
            }
        });
        var swiped = false;
        dialog.addEventListener("click", function (ev) {
            if (swiped) { swiped = false; return; }
            if (ev.target === dialog || ev.target === stage || ev.target === media) dialog.close();
        });
        dialog.addEventListener("keydown", function (ev) {
            if (ev.key === "ArrowLeft") { ev.preventDefault(); show(current - 1); }
            if (ev.key === "ArrowRight") { ev.preventDefault(); show(current + 1); }
        });

        var startX = null;
        stage.addEventListener("pointerdown", function (ev) { startX = ev.clientX; });
        stage.addEventListener("pointerup", function (ev) {
            if (startX === null) return;
            var dx = ev.clientX - startX;
            startX = null;
            if (Math.abs(dx) > 50 && entries.length > 1) {
                swiped = true;
                show(current + (dx < 0 ? 1 : -1));
            }
        });
    }

    document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
        var track = gallery.querySelector("[data-gallery-track]");
        var controls = gallery.querySelector("[data-gallery-controls]");
        var prev = gallery.querySelector("[data-gallery-prev]");
        var next = gallery.querySelector("[data-gallery-next]");
        var count = gallery.querySelector("[data-gallery-count]");
        var currentCaption = gallery.querySelector("[data-gallery-caption]");
        if (!track) return;
        var items = Array.prototype.slice.call(track.children);
        if (!items.length) return;

        function step() { return track.clientWidth || 1; }

        function currentIndex() {
            return Math.max(0, Math.min(items.length - 1, Math.round(track.scrollLeft / step())));
        }

        function goTo(i) {
            var target = (i + items.length) % items.length;
            track.scrollTo({ left: target * step(), behavior: reduceMotion ? "auto" : "smooth" });
        }

        function update() {
            if (controls) controls.hidden = items.length < 2;
            var index = currentIndex();
            if (count) count.textContent = pad(index + 1) + " / " + pad(items.length);
            if (currentCaption) {
                var c = items[index].querySelector(".gallery__caption");
                currentCaption.textContent = c ? c.textContent.trim() : "";
            }
        }

        var ticking = false;
        track.addEventListener("scroll", function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () { ticking = false; update(); });
        }, { passive: true });
        window.addEventListener("resize", update);
        if (prev) prev.addEventListener("click", function () { goTo(currentIndex() - 1); });
        if (next) next.addEventListener("click", function () { goTo(currentIndex() + 1); });
        update();

        var links = Array.prototype.slice.call(track.querySelectorAll("a[data-gallery-item]"));
        buildLightbox(links, ".gallery__item", ".gallery__caption", "Gallery", function (target) {
            var li = target.closest(".gallery__item");
            goTo(items.indexOf(li));
        });
    });

    var zoomLinks = Array.prototype.slice.call(document.querySelectorAll("a[data-zoom]"));
    if (zoomLinks.length) buildLightbox(zoomLinks, "figure", "figcaption", "Diagrams", null);

    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
})();
