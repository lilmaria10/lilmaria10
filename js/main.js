(function () {
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var header = document.querySelector(".site-header");
  var scrollHeader = document.getElementById("scroll-header");
  var hero = document.querySelector(".hero");
  var sectionIds = ["certifications", "projects", "about", "skills", "contact"];

  function bindMenu(toggle, nav) {
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  bindMenu(document.querySelector(".site-header .nav-toggle"), document.getElementById("site-nav"));
  bindMenu(scrollHeader && scrollHeader.querySelector(".nav-toggle"), document.getElementById("scroll-nav"));

  function closeScrollMenu() {
    if (!scrollHeader) return;
    var nav = document.getElementById("scroll-nav");
    var toggle = scrollHeader.querySelector(".nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function updateScrollHeader() {
    if (!scrollHeader || !hero) return;
    var pastHero = hero.getBoundingClientRect().bottom <= 0;
    scrollHeader.classList.toggle("is-visible", pastHero);
    scrollHeader.setAttribute("aria-hidden", pastHero ? "false" : "true");
    scrollHeader.inert = !pastHero;
    if (!pastHero) closeScrollMenu();

    var current = "";
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      if (section.getBoundingClientRect().top <= 180) current = id;
    });
    scrollHeader.querySelectorAll(".site-nav a").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === "#" + current);
    });
  }

  window.addEventListener("scroll", updateScrollHeader, { passive: true });
  window.addEventListener("resize", updateScrollHeader);
  updateScrollHeader();

  if (header) {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  var modal = document.getElementById("score-modal");
  var lastFocus = null;

  function openScoreModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeScoreModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.querySelectorAll("[data-open-score]").forEach(function (el) {
    el.addEventListener("click", openScoreModal);
  });

  document.querySelectorAll("[data-close-score]").forEach(function (el) {
    el.addEventListener("click", closeScoreModal);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeScoreModal();
    }
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var revealSelector = [
    ".hero-copy",
    ".hero-portrait",
    ".section-head",
    ".cert-hero",
    ".cert-card",
    ".project-card",
    ".story-timeline li",
    ".story-copy",
    ".skill-grid article",
    ".contact-inner"
  ].join(", ");

  function setRevealState(el, visible, past) {
    el.classList.toggle("is-visible", visible);
    el.classList.toggle("is-past", !visible && past);
  }

  function initReveal() {
    var targets = document.querySelectorAll(revealSelector);
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.remove("reveal", "is-visible", "is-past");
        el.style.removeProperty("--reveal-delay");
      });
      return null;
    }

    targets.forEach(function (el) {
      el.classList.add("reveal");
    });

    targets.forEach(function (el) {
      var group = el.parentElement;
      var siblings = group ? group.querySelectorAll(":scope > .reveal") : [];
      var index = Array.prototype.indexOf.call(siblings, el);
      el.style.setProperty("--reveal-delay", String(Math.max(0, index)));
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var past = entry.boundingClientRect.bottom < 72;
          setRevealState(entry.target, entry.isIntersecting, past);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
    return observer;
  }

  var revealObserver = initReveal();
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function () {
      if (revealObserver) revealObserver.disconnect();
      revealObserver = initReveal();
    });
  }
})();
