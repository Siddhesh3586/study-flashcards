/* GSAP Enhance — RecallCards "Library Card Catalogue" personality.
   Cards fan / slide like pulled from a wooden drawer:
   x-offset + slight rotation, power2 ease. The CSS flip stays hero.
   Safe by design:
   - No GSAP (CDN fail / offline)  -> does nothing, site works as before.
   - prefers-reduced-motion        -> does nothing.
   - Never hides content via CSS; initial states are set by GSAP only,
     and a safety timeout force-clears anything left offset/hidden.
   - Transform/opacity only. Never animates #flipInner (the flip),
     inputs, or the site's own .reveal sections. Idempotent. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__gsapEnhanceDone) return;
  window.__gsapEnhanceDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: leave the page exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  var touched = [];
  function drawerFrom(els, vars) {
    els = els.filter(visible);
    if (!els.length) return;
    touched = touched.concat(els);
    gsap.from(els, Object.assign({
      x: -42, rotation: -1.4, autoAlpha: 0, duration: 0.65,
      ease: "power2.out", transformOrigin: "0% 100%",
      clearProps: "transform,opacity,visibility"
    }, vars || {}));
  }

  function run() {
    /* Drawer rail slides in from the left, like a drawer opening. */
    var header = document.querySelector("header.topbar");
    if (header) drawerFrom([header], { x: -60, rotation: 0, duration: 0.55 });

    /* Hero label plate + heading pulled out of the drawer. */
    var hero = document.querySelector(".hero");
    if (hero) {
      var bits = hero.querySelectorAll(".eyebrow, h1, .sub");
      drawerFrom(Array.prototype.slice.call(bits), { stagger: 0.12, delay: 0.08 });
      /* Stat plates fan up from their bottom-left corner. */
      drawerFrom(Array.prototype.slice.call(hero.querySelectorAll(".stat")),
        { x: 34, rotation: 2.2, stagger: 0.09, delay: 0.3, duration: 0.6 });
    }

    /* Divider tabs riffle in sideways. Chips render via script.js,
       so run slightly late and only touch what exists. */
    setTimeout(function () {
      drawerFrom(Array.prototype.slice.call(document.querySelectorAll("#deckChips .chip")),
        { x: 30, rotation: 1.6, stagger: 0.07, duration: 0.5 });
      var toggle = document.querySelector(".mode-toggle");
      if (toggle) drawerFrom([toggle], { x: 30, rotation: 0, duration: 0.5 });
    }, 350);

    /* The index card itself: pulled from the drawer when it first
       scrolls into view. Outer #flipCard only — #flipInner owns
       the flip transform and is never touched here. */
    var flip = document.getElementById("flipCard");
    if (flip && hasST) {
      touched.push(flip);
      gsap.from(flip, {
        x: 64, rotation: 2, autoAlpha: 0, duration: 0.7, ease: "power2.out",
        transformOrigin: "50% 100%", clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: flip, start: "top 92%", once: true }
      });
    } else if (flip) {
      drawerFrom([flip], { x: 64, rotation: 2, duration: 0.7, delay: 0.2 });
    }

    /* How-it-works divider cards fan in on scroll. */
    if (hasST) {
      var cards = Array.prototype.slice.call(document.querySelectorAll(".how-card")).filter(visible);
      if (cards.length) {
        touched = touched.concat(cards);
        gsap.set(cards, { x: 46, rotation: 1.8, autoAlpha: 0, transformOrigin: "0% 100%" });
        window.ScrollTrigger.batch(cards, {
          start: "top 94%", once: true,
          onEnter: function (batch) {
            gsap.to(batch, {
              x: 0, rotation: 0, autoAlpha: 1, duration: 0.65, stagger: 0.1,
              ease: "power2.out", overwrite: true,
              clearProps: "transform,opacity,visibility"
            });
          }
        });
      }
    }

    /* Safety net: nothing may stay offset or invisible. */
    setTimeout(function () {
      touched.forEach(function (el) {
        if (gsap.getProperty(el, "opacity") === 0) {
          gsap.set(el, { clearProps: "transform,opacity,visibility" });
        }
      });
    }, 4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
