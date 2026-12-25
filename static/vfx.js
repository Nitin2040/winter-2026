/* ============================================================================
   HOLLYWOOD CINEMA VFX ENGINE
   Volumetric Aurora · Parallax Warp Starfield · Gravity Constellation ·
   4-Point Diamond Lens Star Glints · Real Physics Aerial Fireworks ·
   Comet Cursor Ribbon · Specular Foil Card Lighting · Click Shockwaves
   ============================================================================ */

(function () {
  "use strict";

  function isCalm() {
    const w = document.getElementById("wonderland");
    return !w || w.hidden || w.classList.contains("reduced-motion");
  }

  function spawnBokehOrbs() {
    const layer = document.getElementById("vfxBokehLayer");
    if (!layer || layer.children.length > 0) return;

    const palette = [
      "rgba(240, 217, 155, 0.62)",
      "rgba(168, 52, 66, 0.48)",
      "rgba(205, 218, 234, 0.42)",
      "rgba(214, 181, 109, 0.56)",
    ];

    for (let i = 0; i < 14; i++) {
      const orb = document.createElement("span");
      orb.className = "bokeh-orb";
      const size = 110 + Math.random() * 230;
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${(Math.random() * 94 - 4).toFixed(1)}%`;
      orb.style.top = `${(Math.random() * 94 - 4).toFixed(1)}%`;
      orb.style.setProperty("--col", palette[i % palette.length]);
      orb.style.setProperty("--op", (0.07 + Math.random() * 0.11).toFixed(2));
      orb.style.setProperty("--dur", `${(13 + Math.random() * 14).toFixed(1)}s`);
      orb.style.setProperty("--delay", `${(-Math.random() * 12).toFixed(1)}s`);
      orb.style.setProperty("--dx", `${((Math.random() - 0.5) * 100).toFixed(0)}px`);
      orb.style.setProperty("--dy", `${((Math.random() - 0.5) * 76).toFixed(0)}px`);
      layer.appendChild(orb);
    }
  }

  function triggerEnterSupernova() {
    const flash = document.createElement("div");
    flash.className = "vfx-enter-flash";
    document.body.appendChild(flash);
    window.setTimeout(() => flash.remove(), 1300);
  }

  function attachSpecularLighting() {
    const targets = document.querySelectorAll(
      ".heirloom-frame, .featured-song-card, .ornament-panel, .village-map-stage, .globe-story-card, .random-memory-box, .voice-studio-hero, .finale-letter-card"
    );
    targets.forEach((el) => {
      el.classList.add("vfx-specular-card");
      el.addEventListener("pointermove", (e) => {
        if (isCalm()) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--spec-x", `${(e.clientX - r.left).toFixed(1)}px`);
        el.style.setProperty("--spec-y", `${(e.clientY - r.top).toFixed(1)}px`);
      });
    });
  }

  function initCinemaVFX() {
    const canvas = document.getElementById("vfxCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    spawnBokehOrbs();
    triggerEnterSupernova();
    attachSpecularLighting();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let nodes = [];
    let deepStars = [];
    let rockets = [];
    let sparks = [];
    let cometTrail = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    function buildScene() {
      const nodeCount = Math.min(58, Math.max(24, Math.floor((W * H) / 26000)));
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 2 + 0.85,
        phase: Math.random() * Math.PI * 2,
        isGold: Math.random() > 0.32,
        hasGlint: Math.random() > 0.72,
      }));

      // Deep parallax warp stars
      deepStars = Array.from({ length: 78 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        z: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener(
      "scroll",
      () => {
        const dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        scrollVelocity = Math.max(-28, Math.min(28, scrollVelocity * 0.4 + dy * 0.55));
      },
      { passive: true }
    );

    window.addEventListener("pointermove", (e) => {
      if (isCalm()) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      cometTrail.push({ x: e.clientX, y: e.clientY, life: 1.0 });
      if (cometTrail.length > 26) cometTrail.shift();
    });
    window.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    // Click shockwave ring
    const wonderland = document.getElementById("wonderland");
    wonderland?.addEventListener("click", (e) => {
      if (isCalm()) return;
      const ring = document.createElement("span");
      ring.className = "vfx-shockwave";
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);
      window.setTimeout(() => ring.remove(), 800);
    });

    // ------------------------------------------------------------------------
    // REAL PHYSICS AERIAL FIREWORKS ENGINE
    // ------------------------------------------------------------------------
    const fwPalettes = [
      ["#FFF7DC", "#F0D99B", "#D6B56D"], // Champagne Gold
      ["#FFD5DA", "#E05A6B", "#FFF0BE"], // Ruby Rose & Gold
      ["#FFFFFF", "#CFE0F5", "#F0D99B"], // Ice Silver & Gold
    ];

    function launchFirework(targetX, targetY) {
      if (isCalm()) return;
      const sx = targetX ?? (W * 0.14 + Math.random() * W * 0.72);
      const ty = targetY ?? (H * 0.14 + Math.random() * H * 0.3);
      rockets.push({
        x: sx,
        y: H + 12,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(Math.sqrt(Math.max(120, H - ty)) * 0.43 + 3.2),
        ty,
        pal: fwPalettes[Math.floor(Math.random() * fwPalettes.length)],
        trail: [],
      });
    }

    function explodeFirework(x, y, pal) {
      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.6 + Math.random() * 4.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.0,
          decay: 0.011 + Math.random() * 0.012,
          col: pal[i % pal.length],
          r: 1.4 + Math.random() * 1.8,
          trail: [],
          twinkle: Math.random() > 0.55,
        });
      }
      // Subtle radial bloom flash on detonation
      sparks.push({ x, y, vx: 0, vy: 0, life: 0.85, decay: 0.05, isFlash: true, col: pal[0], r: 72 });
    }

    function triggerSalvo(rounds) {
      for (let i = 0; i < rounds; i++) {
        window.setTimeout(() => launchFirework(), i * 380);
      }
    }

    // Wire Fireworks button
    document.getElementById("fireworksBtn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerSalvo(4);
    });

    // Welcome firework pair softly after stepping inside!
    window.setTimeout(() => triggerSalvo(2), 900);

    // ------------------------------------------------------------------------
    // DRAWING LAYERS
    // ------------------------------------------------------------------------
    function drawDiamondGlint(x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(255, 246, 214, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    function drawAurora(t) {
      const bands = [
        { yBase: H * 0.14, amp: 40, freq: 0.0021, speed: 0.36, col: "rgba(214, 181, 109, 0.095)", thick: 155 },
        { yBase: H * 0.21, amp: 48, freq: 0.0016, speed: -0.28, col: "rgba(158, 52, 68, 0.085)", thick: 175 },
        { yBase: H * 0.11, amp: 32, freq: 0.0027, speed: 0.45, col: "rgba(196, 216, 240, 0.072)", thick: 128 },
      ];

      bands.forEach((b) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, b.yBase);
        for (let x = 0; x <= W; x += 28) {
          const wave =
            Math.sin(x * b.freq + t * b.speed) * b.amp +
            Math.cos(x * b.freq * 1.65 - t * b.speed * 0.72) * (b.amp * 0.45);
          ctx.lineTo(x, b.yBase + wave);
        }
        for (let x = W; x >= 0; x -= 28) {
          const wave =
            Math.sin(x * b.freq + t * b.speed) * b.amp +
            Math.cos(x * b.freq * 1.65 - t * b.speed * 0.72) * (b.amp * 0.45);
          ctx.lineTo(x, b.yBase + wave + b.thick);
        }
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, b.yBase - b.amp, 0, b.yBase + b.thick + b.amp);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(0.42, b.col);
        grad.addColorStop(0.72, b.col);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });
    }

    function drawWarpStars(t) {
      scrollVelocity *= 0.9;
      for (let i = 0; i < deepStars.length; i++) {
        const s = deepStars[i];
        s.y -= scrollVelocity * s.z * 0.45;
        if (s.y < -12) s.y = H + 12;
        if (s.y > H + 12) s.y = -12;

        const tw = 0.4 + 0.6 * Math.sin(t * 1.8 + s.phase);
        const streak = Math.abs(scrollVelocity) * s.z * 0.9;
        if (streak > 1.8) {
          ctx.strokeStyle = `rgba(247, 240, 220, ${(0.36 * tw).toFixed(3)})`;
          ctx.lineWidth = s.z * 1.4;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x, s.y + (scrollVelocity > 0 ? streak : -streak));
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(247, 242, 226, ${(0.35 * tw).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.z * 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawConstellation(t) {
      const linkDist = 142;
      const ptrDist = 175;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -10) n.x = W + 10;
        if (n.x > W + 10) n.x = -10;
        if (n.y < -10) n.y = H + 10;
        if (n.y > H + 10) n.y = -10;

        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < ptrDist && d > 12) {
            n.x += (dx / d) * 0.28;
            n.y += (dy / d) * 0.28;
            ctx.strokeStyle = `rgba(244, 223, 159, ${((1 - d / ptrDist) * 0.3).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.16;
            ctx.strokeStyle = `rgba(214, 181, 109, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.72;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const twinkle = 0.52 + 0.48 * Math.sin(t * 2.4 + n.phase);
        if (n.hasGlint && twinkle > 0.76) {
          drawDiamondGlint(n.x, n.y, n.r * 5.2, twinkle * 0.58);
        }
        ctx.fillStyle = n.isGold
          ? `rgba(244, 223, 159, ${(0.62 * twinkle).toFixed(3)})`
          : `rgba(220, 232, 244, ${(0.48 * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawFireworks() {
      // Launch rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.trail.push({ x: rk.x, y: rk.y });
        if (rk.trail.length > 10) rk.trail.shift();
        rk.x += rk.vx;
        rk.y += rk.vy;
        rk.vy += 0.095;

        for (let j = 1; j < rk.trail.length; j++) {
          ctx.strokeStyle = `rgba(255, 240, 190, ${(j / rk.trail.length) * 0.65})`;
          ctx.lineWidth = (j / rk.trail.length) * 2.6;
          ctx.beginPath();
          ctx.moveTo(rk.trail[j - 1].x, rk.trail[j - 1].y);
          ctx.lineTo(rk.trail[j].x, rk.trail[j].y);
          ctx.stroke();
        }

        if (rk.y <= rk.ty || rk.vy >= -0.4) {
          explodeFirework(rk.x, rk.y, rk.pal);
          rockets.splice(i, 1);
        }
      }

      // Explosion glitter sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        if (sp.isFlash) {
          const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sp.r);
          g.addColorStop(0, `rgba(255, 245, 212, ${(sp.life * 0.55).toFixed(3)})`);
          g.addColorStop(1, "rgba(255, 245, 212, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > 5) sp.trail.shift();
        sp.vx *= 0.975;
        sp.vy = sp.vy * 0.975 + 0.055; // realistic gravity droop
        sp.x += sp.vx;
        sp.y += sp.vy;

        const blink = sp.twinkle && Math.random() > 0.65 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, sp.life * blink);
        ctx.fillStyle = sp.col;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life + 0.4, 0, Math.PI * 2);
        ctx.fill();

        if (sp.trail.length > 1) {
          ctx.strokeStyle = sp.col;
          ctx.lineWidth = Math.max(0.6, sp.r * sp.life);
          ctx.beginPath();
          ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    function drawCometTail() {
      if (cometTrail.length < 2) return;
      for (let i = 1; i < cometTrail.length; i++) {
        const prev = cometTrail[i - 1];
        const curr = cometTrail[i];
        curr.life -= 0.042;
        if (curr.life <= 0) continue;
        const alpha = curr.life * 0.56;
        ctx.strokeStyle = `rgba(255, 238, 186, ${alpha.toFixed(3)})`;
        ctx.lineWidth = curr.life * 3.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
      cometTrail = cometTrail.filter((pt) => pt.life > 0);
    }

    function frame(now) {
      if (isCalm()) {
        ctx.clearRect(0, 0, W, H);
        requestAnimationFrame(frame);
        return;
      }
      const t = now * 0.001;
      ctx.clearRect(0, 0, W, H);
      drawAurora(t);
      drawWarpStars(t);
      drawConstellation(t);
      drawFireworks();
      drawCometTail();
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  window.initCinemaVFX = initCinemaVFX;
})();
