/* ============================================================================
   STRICTLY PROTECTED OPENING SCREEN CONTROLLER
   Original black universe · Actual couple photograph forming from particles
   Original emotional message · "Enter Our Little Universe" button
   DO NOT add festive logic, snow, decorations, or audio here.
   ============================================================================ */

(function () {
  "use strict";

  function initOpeningUniverse(onEnter) {
    const screen = document.getElementById("openingScreen");
    const canvas = document.getElementById("openingCanvas");
    const enterBtn = document.getElementById("openingEnterBtn");
    const hintEl = document.getElementById("openingHint");

    if (!screen || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let active = true;
    let startTime = performance.now();
    let formed = false;
    let portraitParticles = [];
    let ambientStars = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let photoBounds = { x: 0, y: 0, w: 0, h: 0 };
    let portraitImg = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildAmbientStars();
      if (portraitImg) {
        buildPortraitParticles(portraitImg);
      }
    }

    function buildAmbientStars() {
      const count = Math.min(180, Math.max(70, Math.floor((width * height) / 9500)));
      ambientStars = [];
      for (let i = 0; i < count; i++) {
        ambientStars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.25 + 0.35,
          alpha: Math.random() * 0.45 + 0.12,
          twinkleSpeed: Math.random() * 1.8 + 0.6,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.08,
          vy: (Math.random() - 0.5) * 0.06,
        });
      }
    }

    function buildPortraitParticles(img) {
      const isMobile = width < 640;
      const contentReserve = isMobile ? 112 : 118;
      const topPad = isMobile ? 42 : 44;
      const availableH = Math.max(240, height - contentReserve - topPad);
      const maxW = isMobile ? width * 0.94 : Math.min(820, width * 0.80);
      const maxH = Math.min(680, availableH * 0.96);
      const imgAspect = img.naturalWidth / img.naturalHeight;

      let drawW = maxW;
      let drawH = drawW / imgAspect;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * imgAspect;
      }

      const cx = width * 0.5;
      const cy = topPad + availableH * 0.5;
      photoBounds = { x: cx - drawW / 2, y: cy - drawH / 2, w: drawW, h: drawH };

      // High-resolution pixel sampling so the enlarged couple portrait is razor crisp
      const sampleCols = isMobile ? 104 : 148;
      const sampleRows = Math.max(66, Math.round(sampleCols / imgAspect));
      const off = document.createElement("canvas");
      off.width = sampleCols;
      off.height = sampleRows;
      const octx = off.getContext("2d");
      octx.drawImage(img, 0, 0, sampleCols, sampleRows);
      const pixels = octx.getImageData(0, 0, sampleCols, sampleRows).data;

      const nextParticles = [];
      const cellW = drawW / sampleCols;
      const cellH = drawH / sampleRows;

      for (let row = 0; row < sampleRows; row++) {
        for (let col = 0; col < sampleCols; col++) {
          const idx = (row * sampleCols + col) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];
          // Perceived luminance for crisp facial recognition
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Elliptical soft vignette so the portrait floats naturally in deep black space
          const nx = (col / sampleCols - 0.5) * 2;
          const ny = (row / sampleRows - 0.5) * 2;
          const dist = Math.sqrt(nx * nx * 0.92 + ny * ny * 1.08);
          if (dist > 1.02) continue;
          const edgeFade = Math.max(0, Math.min(1, (1.02 - dist) / 0.24));

          // Skip near-black pixels to preserve crisp depth
          if (lum * edgeFade < 0.08) continue;

          // Mild contrast curve so faces stand out vividly in monochrome stardust
          const shaped = Math.pow(lum, 0.92);
          const tx = photoBounds.x + (col + 0.5) * cellW;
          const ty = photoBounds.y + (row + 0.5) * cellH;

          // Random cosmic start location orbiting outside the portrait
          const angle = Math.random() * Math.PI * 2;
          const spread = Math.max(width, height) * (0.28 + Math.random() * 0.52);
          const sx = cx + Math.cos(angle) * spread;
          const sy = cy + Math.sin(angle) * spread;

          // Monochrome luminous silver-ivory particle shade (zero festive color)
          const gray = Math.round(145 + shaped * 110);
          const alpha = Math.min(0.98, (0.28 + shaped * 0.76) * edgeFade);
          const radius = Math.max(0.85, Math.min(3.15, (0.62 + shaped * 1.65) * (cellW / 3.9)));

          nextParticles.push({
            x: reduced ? tx : sx,
            y: reduced ? ty : sy,
            vx: 0,
            vy: 0,
            tx,
            ty,
            r: radius,
            gray,
            alpha,
            delay: reduced ? 0 : (Math.random() * 820 + dist * 460),
            seed: Math.random() * Math.PI * 2,
            shimmerSpeed: 0.9 + Math.random() * 1.8,
          });
        }
      }

      portraitParticles = nextParticles;
    }

    function revealCopy() {
      if (hintEl) hintEl.classList.add("is-visible");
      if (enterBtn) enterBtn.classList.add("is-visible");
    }

    function tick(now) {
      if (!active) return;
      const elapsed = now - startTime;

      // Pure #000000 deep space backdrop
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Subtle monochrome ambient stardust
      for (let i = 0; i < ambientStars.length; i++) {
        const s = ambientStars[i];
        if (!reduced) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;
        }
        const tw = 0.65 + 0.35 * Math.sin(now * 0.001 * s.twinkleSpeed + s.phase);
        ctx.fillStyle = `rgba(255,255,255,${(s.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Couple photograph forming from crisp monochrome particles
      const convergeStart = 550;
      const breathe = now * 0.0012;

      for (let i = 0; i < portraitParticles.length; i++) {
        const p = portraitParticles[i];

        if (!reduced) {
          const localTime = elapsed - (convergeStart + p.delay);
          if (localTime > 0) {
            const ease = Math.min(0.115, 0.025 + localTime * 0.000048);
            const dxTarget = p.tx - p.x;
            const dyTarget = p.ty - p.y;
            p.vx = (p.vx + dxTarget * ease) * 0.78;
            p.vy = (p.vy + dyTarget * ease) * 0.78;

            // Gentle living hover when settled
            if (Math.abs(dxTarget) < 2.2 && Math.abs(dyTarget) < 2.2) {
              p.vx += Math.sin(breathe + p.seed) * 0.018;
              p.vy += Math.cos(breathe * 0.9 + p.seed) * 0.018;
            }
          } else {
            // Soft initial cosmic drift
            p.vx += Math.cos(breathe * 0.5 + p.seed) * 0.02;
            p.vy += Math.sin(breathe * 0.5 + p.seed) * 0.02;
            p.vx *= 0.96;
            p.vy *= 0.96;
          }

          // Interactive cursor/touch ripple
          if (pointer.active) {
            const mdx = p.x - pointer.x;
            const mdy = p.y - pointer.y;
            const d2 = mdx * mdx + mdy * mdy;
            const radius = 84;
            if (d2 < radius * radius && d2 > 0.1) {
              const d = Math.sqrt(d2);
              const force = ((radius - d) / radius) * 2.2;
              p.vx += (mdx / d) * force;
              p.vy += (mdy / d) * force;
            }
          }

          p.x += p.vx;
          p.y += p.vy;
        }

        const shimmer = 0.88 + 0.12 * Math.sin(now * 0.0018 * p.shimmerSpeed + p.seed);
        const a = Math.min(1, p.alpha * shimmer);
        ctx.fillStyle = `rgba(${p.gray},${p.gray},${Math.min(255, p.gray + 4)},${a.toFixed(3)})`;
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r * 1.15, p.r * 1.15);
      }

      if (!formed && elapsed > (reduced ? 150 : 2800)) {
        formed = true;
        revealCopy();
      }

      rafId = requestAnimationFrame(tick);
    }

    function onPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onTouchMove(e) {
      if (e.touches && e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.touches[0].clientX - rect.left;
        pointer.y = e.touches[0].clientY - rect.top;
        pointer.active = true;
      }
    }

    function handleEnter() {
      if (!active) return;
      screen.classList.add("is-leaving");
      window.setTimeout(() => {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        screen.classList.add("is-hidden");
        window.removeEventListener("resize", resize);
      }, 1150);

      if (typeof onEnter === "function") {
        onEnter();
      }
    }

    function restart() {
      screen.classList.remove("is-hidden");
      // Force reflow so transition replays cleanly
      void screen.offsetWidth;
      screen.classList.remove("is-leaving");
      if (enterBtn) enterBtn.classList.remove("is-visible");
      if (hintEl) hintEl.classList.remove("is-visible");
      active = true;
      formed = false;
      startTime = performance.now();
      resize();
      window.addEventListener("resize", resize);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    }

    // Load actual couple photograph for pixel sampling (data URI avoids file:// canvas taint)
    const img = new Image();
    img.onload = function () {
      portraitImg = img;
      resize();
      rafId = requestAnimationFrame(tick);
    };
    img.onerror = function () {
      resize();
      revealCopy();
      rafId = requestAnimationFrame(tick);
    };
    img.src = window.OPENING_COUPLE_PHOTO || "media/thumbs/warm-evening.jpg";

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onPointerLeave);
    window.addEventListener("resize", resize);

    if (enterBtn) {
      enterBtn.addEventListener("click", handleEnter);
    }

    // Expose safe replay hook for the footer link after entering
    window.replayOpeningUniverse = restart;
  }

  window.initOpeningUniverse = initOpeningUniverse;
})();
