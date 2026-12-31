/* Cursor sparkle trail and hover bursts. Remove this file and its script tag to disable. */
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var coarsePointer = window.matchMedia("(pointer: coarse)");
  var noHover = window.matchMedia("(hover: none)");

  // Touch-first devices: skip the trail and bursts. Mouse users still get them.
  if (reduceMotion.matches || (coarsePointer.matches && noHover.matches)) {
    return;
  }

  var colors = ["#b794d0", "#8d6aa8", "#c5bdd0", "#c4a46a", "#a8894a", "#9a86b0"];
  var hoverSelector = "a, button, .cert-hero, .cert-card, .project-card";
  var maxSparkles = 28;
  var throttleMs = 36;
  var lastSpawn = 0;
  var active = 0;
  var currentHover = null;

  function spawn(x, y, burst) {
    if (active >= maxSparkles) return;

    var sparkle = document.createElement("span");
    var size = burst ? 9 + Math.random() * 6 : 7 + Math.random() * 8;
    var driftX;
    var driftY;

    if (burst) {
      var angle = Math.random() * Math.PI * 2;
      var distance = 18 + Math.random() * 22;
      driftX = Math.cos(angle) * distance;
      driftY = Math.sin(angle) * distance;
    } else {
      driftX = (Math.random() - 0.5) * 18;
      driftY = 8 + Math.random() * 14;
    }

    sparkle.className = burst ? "sparkle sparkle-burst" : "sparkle";
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.style.left = x + "px";
    sparkle.style.top = y + "px";
    sparkle.style.width = size + "px";
    sparkle.style.height = size + "px";
    sparkle.style.setProperty("--sparkle-color", colors[Math.floor(Math.random() * colors.length)]);
    sparkle.style.setProperty("--sparkle-x", driftX + "px");
    sparkle.style.setProperty("--sparkle-y", driftY + "px");

    document.body.appendChild(sparkle);
    active += 1;

    window.setTimeout(function () {
      sparkle.remove();
      active = Math.max(0, active - 1);
    }, burst ? 520 : 700);
  }

  function burstAt(x, y) {
    var count = 6 + Math.floor(Math.random() * 5);
    for (var i = 0; i < count; i += 1) {
      spawn(x, y, true);
    }
  }

  function hoverTarget(node) {
    if (!node || !node.closest) return null;
    return node.closest(hoverSelector);
  }

  document.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      var now = performance.now();
      if (now - lastSpawn < throttleMs) return;
      lastSpawn = now;
      spawn(event.clientX, event.clientY, false);
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerover",
    function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      var target = hoverTarget(event.target);
      if (target === currentHover) return;
      currentHover = target;
      if (target) burstAt(event.clientX, event.clientY);
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerout",
    function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (!currentHover) return;
      var next = hoverTarget(event.relatedTarget);
      if (next === currentHover) return;
      currentHover = next;
    },
    { passive: true }
  );
})();
