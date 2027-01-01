/* Cursor and touch sparkle trail, plus hover and tap bursts. Remove this file and its script tag to disable. */
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  var colors = ["#b794d0", "#8d6aa8", "#c5bdd0", "#e4d7ee", "#c4a46a", "#d4b56a", "#a8894a", "#9a86b0"];
  var hoverSelector = "a, button, .cert-hero, .cert-card, .project-card";
  var maxSparkles = 150;
  var trailThrottleMs = 28;
  var lastTrail = 0;
  var particles = [];
  var running = false;
  var lastFrame = 0;
  var currentHover = null;
  var touchStart = null;
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");
  var dpr = 1;

  canvas.className = "sparkle-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, burst) {
    if (particles.length >= maxSparkles) particles.shift();

    var angle = Math.random() * Math.PI * 2;
    var speed = burst ? 70 + Math.random() * 110 : 18 + Math.random() * 36;
    var life = 1000 + Math.random() * 500;

    particles.push({
      x: x + (Math.random() - 0.5) * (burst ? 8 : 14),
      y: y + (Math.random() - 0.5) * (burst ? 8 : 14),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed + (burst ? 0 : 12),
      size: burst ? 20 + Math.random() * 12 : 16 + Math.random() * 12,
      life: life,
      age: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 2.4
    });

    start();
  }

  function trailAt(x, y) {
    var now = performance.now();
    if (now - lastTrail < trailThrottleMs) return;
    lastTrail = now;
    var count = 3 + Math.floor(Math.random() * 2);
    for (var i = 0; i < count; i += 1) spawn(x, y, false);
  }

  function burstAt(x, y) {
    var count = 14 + Math.floor(Math.random() * 6);
    for (var i = 0; i < count; i += 1) spawn(x, y, true);
  }

  function drawStar(p, alpha) {
    var radius = p.size * 0.5;
    var i;
    var ang;
    var rad;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.size * 0.85;
    ctx.fillStyle = p.color;

    ctx.beginPath();
    for (i = 0; i < 8; i += 1) {
      ang = (Math.PI / 4) * i - Math.PI / 2;
      rad = i % 2 === 0 ? radius : radius * 0.28;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = p.size * 0.35;
    ctx.fillStyle = "#fffaf2";
    ctx.globalAlpha = alpha * 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.6, radius * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    var dt = lastFrame ? Math.min(32, now - lastFrame) : 16;
    var i;
    var p;
    var t;
    var alpha;

    lastFrame = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (i = particles.length - 1; i >= 0; i -= 1) {
      p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * (dt / 1000);
      p.y += p.vy * (dt / 1000);
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.rot += p.spin * (dt / 1000);

      t = p.age / p.life;
      alpha = t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9;
      drawStar(p, Math.max(0, alpha));
    }

    if (particles.length) {
      window.requestAnimationFrame(frame);
    } else {
      running = false;
      lastFrame = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function start() {
    if (running) return;
    running = true;
    window.requestAnimationFrame(frame);
  }

  function hoverTarget(node) {
    if (!node || !node.closest) return null;
    return node.closest(hoverSelector);
  }

  function stopSparkles() {
    particles = [];
    running = false;
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });

  document.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      trailAt(event.clientX, event.clientY);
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

  document.addEventListener(
    "touchstart",
    function (event) {
      var touch = event.changedTouches[0];
      if (!touch) return;
      touchStart = { x: touch.clientX, y: touch.clientY, t: performance.now() };
      trailAt(touch.clientX, touch.clientY);
    },
    { passive: true }
  );

  document.addEventListener(
    "touchmove",
    function (event) {
      var touch = event.changedTouches[0];
      if (!touch) return;
      trailAt(touch.clientX, touch.clientY);
    },
    { passive: true }
  );

  document.addEventListener(
    "touchend",
    function (event) {
      var touch = event.changedTouches[0];
      if (!touch || !touchStart) return;
      var dx = touch.clientX - touchStart.x;
      var dy = touch.clientY - touchStart.y;
      var tapped = dx * dx + dy * dy < 144 && performance.now() - touchStart.t < 450;
      touchStart = null;
      if (tapped) burstAt(touch.clientX, touch.clientY);
    },
    { passive: true }
  );

  document.addEventListener(
    "touchcancel",
    function () {
      touchStart = null;
    },
    { passive: true }
  );

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function (event) {
      if (event.matches) stopSparkles();
    });
  }
})();
