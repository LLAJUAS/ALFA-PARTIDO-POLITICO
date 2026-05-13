
/* ============================================================
   FIX: SIEMPRE INICIAR ARRIBA AL RECARGAR
   ============================================================ */
(function () {
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }
    window.addEventListener("beforeunload", () => {
        window.scrollTo(0, 0);
    });
    window.addEventListener("load", () => {
        window.scrollTo(0, 0);
    });
})();

/* ============================================================
   ANIMACIONES CON GSAP (SOLO SCROLL NORMAL)
   ============================================================ */
(function () {
    "use strict";

    gsap.registerPlugin(ScrollTrigger);

    const qs = (s, ctx = document) => ctx.querySelector(s);
    const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];

    function waitImages(container, callback) {
        const images = qsa("img", container);
        let loaded = 0;
        if (!images.length) return callback();
        images.forEach(img => {
            if (img.complete) {
                loaded++;
                if (loaded === images.length) callback();
            } else {
                img.onload = img.onerror = () => {
                    loaded++;
                    if (loaded === images.length) callback();
                };
            }
        });
    }

    function initHero() {
        const breadcrumb = qs(".breadcrumb");
        const title = qs(".header-content h1");
        const line = qs(".hero-divider");
        if (!breadcrumb || !title) return;

        gsap.timeline({ defaults: { ease: "power3.out" } })
            .to(breadcrumb, { opacity: 1, y: 0, duration: 0.8, delay: 0.2 })
            .to(title, { opacity: 1, y: 0, duration: 1 }, "-=0.4")
            .to(line, { scaleX: 1, duration: 0.9 }, "-=0.5");
    }

    function initSectionHeaders() {
        qsa(".section-eyebrow").forEach(el => {
            gsap.fromTo(el, 
                { opacity: 0, y: 20 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    scrollTrigger: { trigger: el, start: "top 85%", once: true }
                }
            );
        });

        qsa(".section-title").forEach(el => {
            gsap.fromTo(el,
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.9,
                    scrollTrigger: { trigger: el, start: "top 85%", once: true }
                }
            );
        });
    }

    function initCards() {
        // Animar cada slide card al hacer scroll
        qsa(".slide-card").forEach((card, index) => {
            gsap.fromTo(card,
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay: index * 0.1,
                    scrollTrigger: {
                        trigger: card,
                        start: "top 80%",
                        once: true
                    }
                }
            );
        });

        // Animar la card del vicepresidente
        const viceCard = qs(".vice-card");
        if (viceCard) {
            gsap.fromTo(viceCard,
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    scrollTrigger: {
                        trigger: viceCard,
                        start: "top 80%",
                        once: true
                    }
                }
            );
        }
    }

    function initDivider() {
        const divider = qs(".section-divider");
        if (!divider) return;

        gsap.fromTo(divider,
            { scaleX: 0 },
            {
                scaleX: 1,
                duration: 1.2,
                scrollTrigger: {
                    trigger: divider,
                    start: "top 90%",
                    once: true
                }
            }
        );
    }

    function initAll() {
        waitImages(document, () => {
            initHero();
            initSectionHeaders();
            initCards();
            initDivider();
            ScrollTrigger.refresh();
        });
    }

    let resizeTimeout;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 200);
    });

    window.addEventListener("load", initAll);
})();