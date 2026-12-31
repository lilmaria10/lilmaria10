/* Cursor sparkle trail. Remove this file and its script tag to disable. */
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var coarsePointer = window.matchMedia("(pointer: coarse)");
  var noHover = window.matchMedia("(hover: none)");

  // Touch-first devices: skip the trail. Mouse users still get it.
  if (reduceMotion.matches || (coarsePointer.matches && noHover.matches)) {
    return;
  }

  var colors = ["#b794d0", "#8d6aa8", "#c5bdd0", "#c4a46a", "#a8894a", "#9a86b0"];
  var maxSparkles = 16;
  var throttleMs = 36;
  var lastSpawn = 0;
  var active = 0;

  function spawn(x, y) {
    if (active >= maxSparkles) return;

    var sparkle = document.createElement("span");
    var size = 7 + Math.random() * 8;
    var driftX = (Math.random() - 0.5) * 18;
    var driftY = 8 + Math.random() * 14;

    sparkle.className = "sparkle";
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
    }, 700);
  }

  document.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      var now = performance.now();
      if (now - lastSpawn < throttleMs) return;
      lastSpawn = now;
      spawn(event.clientX, event.clientY);
    },
    { passive: true }
  );
})();
