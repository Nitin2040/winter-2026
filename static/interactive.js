/* ============================================================================
   TOP 3 PLAY-WITH-IT INTERACTIVE EXPERIENCES — NITIN & SHREYA
   1. Interactive Christmas Village Map
   2. Shakeable Glass Snow Globe (mouse/touch/button/phone accelerometer)
   3. Scratch-Off Champagne-Gold Foil Memory Cards
   ============================================================================ */

(function () {
  "use strict";

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function miniBurst(el) {
    const layer = document.getElementById("giftBurstLayer");
    if (!layer) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let i = 0; i < 18; i++) {
      const sp = document.createElement("span");
      sp.className = "burst-spark";
      const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
      const dist = 50 + Math.random() * 115;
      sp.style.left = cx + "px";
      sp.style.top = cy + "px";
      sp.style.setProperty("--dx", `${Math.cos(a) * dist}px`);
      sp.style.setProperty("--dy", `${Math.sin(a) * dist}px`);
      layer.appendChild(sp);
      window.setTimeout(() => sp.remove(), 960);
    }
  }

  // --------------------------------------------------------------------------
  // 1. INTERACTIVE CHRISTMAS VILLAGE MAP
  // --------------------------------------------------------------------------
  function initVillageMap() {
    const pins = document.querySelectorAll(".village-landmark");
    const tagEl = document.getElementById("villageInfoTag");
    const titleEl = document.getElementById("villageInfoTitle");
    const descEl = document.getElementById("villageInfoDesc");
    const jumpEl = document.getElementById("villageInfoJump");
    if (!pins.length || !titleEl || !jumpEl) return;

    const places = {
      tree: {
        tag: "Village Square",
        title: "The Glowing Pine",
        desc: "Twelve illuminated ornaments hang among the boughs — click each one for a real photo, exact message, date, and voice note.",
        href: "#tree",
        cta: "Visit the Tree →",
      },
      greenhouse: {
        tag: "Glass Conservatory",
        title: "Photos, Card Stack & Videos",
        desc: "Step inside to flip through 19 Polaroids like physical printed cards, open hanging photo baubles, and watch 5 real video clips.",
        href: "#gallery",
        cta: "Enter Greenhouse →",
      },
      postoffice: {
        tag: "Winter Post Office",
        title: "Messages & Voice Notes",
        desc: "Untouched WhatsApp conversations from Aug 31 to Nov 23 alongside 12 genuine Shreya voice recordings in cassette cards.",
        href: "#messages",
        cta: "Open Post Office →",
      },
      workshop: {
        tag: "Gift Workshop",
        title: "Six Wrapped Presents",
        desc: "Pull the satin ribbons on six interactive boxes hiding photographs, conversations, voice notes, our featured song, and random memories.",
        href: "#gifts",
        cta: "Open Workshop →",
      },
      cottage: {
        tag: "Candlelight Cottage",
        title: "One Little Christmas Letter",
        desc: "A quiet fireside desk holding a burgundy wax-sealed envelope waiting to unfold your own personal written note.",
        href: "#letter",
        cta: "Enter Cottage →",
      },
    };

    function activate(key, btn) {
      const info = places[key];
      if (!info) return;
      pins.forEach((p) => {
        p.classList.toggle("is-active", p === btn);
        p.setAttribute("aria-pressed", String(p === btn));
      });
      tagEl.textContent = info.tag;
      titleEl.textContent = info.title;
      descEl.textContent = info.desc;
      jumpEl.href = info.href;
      jumpEl.textContent = info.cta;
    }

    pins.forEach((btn) => {
      const key = btn.dataset.place;
      btn.addEventListener("mouseenter", () => activate(key, btn));
      btn.addEventListener("focus", () => activate(key, btn));
      btn.addEventListener("click", () => {
        activate(key, btn);
        const href = places[key]?.href;
        if (href) {
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. INTERACTIVE SHAKEABLE SNOW GLOBE
  // --------------------------------------------------------------------------
  function initSnowGlobe() {
    const data = window.NITSU_DATA;
    const assembly = document.getElementById("globeAssembly");
    const sphere = document.getElementById("globeSphere");
    const canvas = document.getElementById("globeSnowCanvas");
    const photoEl = document.getElementById("globePhoto");
    const titleEl = document.getElementById("globeMemoryTitle");
    const dateEl = document.getElementById("globeMemoryDate");
    const quoteEl = document.getElementById("globeMemoryQuote");
    const shakeBtn = document.getElementById("shakeGlobeBtn");
    const nextBtn = document.getElementById("globeViewBtn");

    if (!assembly || !sphere || !canvas || !data || !data.photos.length) return;
    const ctx = canvas.getContext("2d");

    const W = (canvas.width = 340);
    const H = (canvas.height = 340);
    const cx = W / 2;
    const cy = H / 2;
    const R = W / 2 - 4;

    const flakes = Array.from({ length: 118 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * R;
      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.4,
        vy: Math.random() * 0.65 + 0.25,
        r: Math.random() * 2.7 + 0.9,
        alpha: Math.random() * 0.55 + 0.35,
      };
    });

    let swirlEnergy = 0.2;
    let photoIdx = 0;
    let msgIdx = Math.max(0, data.randomMessages.length - 5);

    function showMemory(pIdx, mIdx) {
      const p = data.photos[pIdx % data.photos.length];
      const m = data.randomMessages[mIdx % data.randomMessages.length];
      photoEl.src = p.src;
      photoEl.alt = p.title;
      titleEl.textContent = p.title;
      dateEl.textContent = p.date;
      if (m) {
        quoteEl.textContent = `“${m.text}” — ${m.sender} (${m.date})`;
      }
    }

    function shakeGlobe() {
      swirlEnergy = 1.0;
      assembly.classList.remove("is-shaking");
      void assembly.offsetWidth;
      assembly.classList.add("is-shaking");
      sphere.classList.add("is-swirling");

      // Burst snow outward in a swirl vortex
      flakes.forEach((f) => {
        const dx = f.x - cx;
        const dy = f.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        f.vx = (-dy / d) * (3.2 + Math.random() * 3.8) + (Math.random() - 0.5) * 2.4;
        f.vy = (dx / d) * (2.6 + Math.random() * 3.4) - (2 + Math.random() * 2.8);
      });

      window.setTimeout(() => {
        photoIdx = (photoIdx + 1 + Math.floor(Math.random() * Math.max(1, data.photos.length - 2))) % data.photos.length;
        msgIdx = (msgIdx + 1 + Math.floor(Math.random() * Math.max(1, data.randomMessages.length - 2))) % data.randomMessages.length;
        showMemory(photoIdx, msgIdx);
      }, 360);

      window.setTimeout(() => {
        sphere.classList.remove("is-swirling");
      }, 980);
    }

    function renderGlobeSnow() {
      ctx.clearRect(0, 0, W, H);
      swirlEnergy = Math.max(0.16, swirlEnergy * 0.985);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.vx *= 0.97;
        f.vy = f.vy * 0.96 + (0.28 + swirlEnergy * 0.14) * 0.04;
        if (swirlEnergy > 0.35) {
          const dx = f.x - cx;
          const dy = f.y - cy;
          f.vx += (-dy * 0.0022) * swirlEnergy;
          f.vy += (dx * 0.0012) * swirlEnergy;
        }
        f.x += f.vx;
        f.y += f.vy;

        // Keep flakes inside glass sphere
        const dx = f.x - cx;
        const dy = f.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R) {
          f.x = cx + (dx / dist) * (R - 2);
          f.y = cy + (dy / dist) * (R - 2);
          f.vx *= -0.5;
          if (dy > 0) {
            // Reset settled flake gently near top when calm
            f.y = cy - R + 12 + Math.random() * 24;
            f.x = cx + (Math.random() - 0.5) * R * 1.4;
          }
        }

        ctx.fillStyle = `rgba(247, 245, 240, ${(f.alpha * (0.65 + swirlEnergy * 0.35)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(renderGlobeSnow);
    }

    // Initial state
    showMemory(0, msgIdx);
    requestAnimationFrame(renderGlobeSnow);

    shakeBtn?.addEventListener("click", shakeGlobe);
    nextBtn?.addEventListener("click", () => {
      photoIdx = (photoIdx + 1) % data.photos.length;
      msgIdx = (msgIdx + 1) % data.randomMessages.length;
      showMemory(photoIdx, msgIdx);
    });

    // Click or rapid drag shakes the globe!
    let dragging = false;
    let lastX = 0;
    let dragSum = 0;
    assembly.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      dragSum = 0;
    });
    assembly.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dragSum += Math.abs(e.clientX - lastX);
      lastX = e.clientX;
      if (dragSum > 75) {
        dragging = false;
        shakeGlobe();
      }
    });
    assembly.addEventListener("pointerup", () => {
      if (dragging && dragSum < 12) shakeGlobe();
      dragging = false;
    });

    // Bonus: physical phone shake support
    let lastShakeTime = 0;
    if (window.DeviceMotionEvent) {
      window.addEventListener("devicemotion", (e) => {
        const a = e.accelerationIncludingGravity;
        if (!a) return;
        const mag = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
        if (mag > 32 && Date.now() - lastShakeTime > 1500) {
          lastShakeTime = Date.now();
          shakeGlobe();
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3. SCRATCH-OFF CHAMPAGNE-GOLD FOIL MEMORY CARDS
  // --------------------------------------------------------------------------
  function initScratchCards() {
    const grid = document.getElementById("scratchGrid");
    const refoilBtn = document.getElementById("refoilCardsBtn");
    const data = window.NITSU_DATA;
    if (!grid || !data) return;

    const photoCard = data.photos.find((p) => p.id === "morning-peace") || data.photos[0];
    const voiceCard = data.voices[data.voices.length - 1] || data.voices[0];

    const cards = [
      {
        label: "Foil Card 01 · Secret Photo",
        html: `
          <span class="scratch-meta">${esc(photoCard.date)}</span>
          <img src="${esc(photoCard.src)}" alt="${esc(photoCard.title)}" />
          <strong style="font-family:var(--font-display);color:var(--gold-bright);">${esc(photoCard.title)}</strong>
        `,
      },
      {
        label: "Foil Card 02 · Nov 23, 5:30 AM",
        html: `
          <span class="scratch-meta">From Our Real Chat</span>
          <p class="scratch-quote">&ldquo;Yeah we will see all those days together even though I cannot predict how our future look like but I know it will look much good if you are by my side&rdquo;</p>
          <span class="scratch-meta">&mdash; Shreya &middot; 23 Nov 2026</span>
        `,
      },
      {
        label: "Foil Card 03 · Original Voice",
        html: `
          <span class="scratch-meta">${esc(voiceCard.date)}</span>
          <strong style="font-family:var(--font-display);font-size:1.25rem;color:var(--snow);">${esc(voiceCard.title)}</strong>
          <p class="scratch-quote" style="font-size:0.98rem;">${esc(voiceCard.note)}</p>
          <audio controls src="${esc(voiceCard.src)}"></audio>
        `,
      },
    ];

    function paintFoil(canvas, label) {
      const w = (canvas.width = 420);
      const h = (canvas.height = 310);
      const ctx = canvas.getContext("2d");

      // Rich brushed champagne-gold metallic gradient
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#A98235");
      grad.addColorStop(0.28, "#F2DFA3");
      grad.addColorStop(0.52, "#C9A14E");
      grad.addColorStop(0.76, "#FFF2C7");
      grad.addColorStop(1, "#9B7429");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle metallic grain shimmer lines
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(70,48,14,0.08)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 18 + Math.random() * 44, 1.5);
      }

      // Delicate inner border
      ctx.strokeStyle = "rgba(38, 26, 8, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      // Embossed foil prompt
      ctx.fillStyle = "#2A1E0C";
      ctx.textAlign = "center";
      ctx.font = "600 13px Inter, sans-serif";
      ctx.fillText(label.toUpperCase(), w / 2, h / 2 - 22);
      ctx.font = "italic 600 28px Georgia, serif";
      ctx.fillText("Scratch Here ✦", w / 2, h / 2 + 16);
      ctx.font = "400 12px Inter, sans-serif";
      ctx.fillText("Use your mouse or finger to reveal", w / 2, h / 2 + 44);
    }

    function buildScratchCards() {
      grid.innerHTML = "";
      cards.forEach((c) => {
        const card = document.createElement("div");
        card.className = "scratch-card";
        card.innerHTML = `
          <div class="scratch-underlay">${c.html}</div>
          <span class="scratch-pct-badge">0%</span>
          <canvas class="scratch-canvas" aria-label="Scratch off golden foil to reveal ${esc(c.label)}"></canvas>
        `;
        const canvas = card.querySelector(".scratch-canvas");
        const badge = card.querySelector(".scratch-pct-badge");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        paintFoil(canvas, c.label);

        let scratching = false;
        let revealed = false;
        let moveCounter = 0;

        function scratchAt(e) {
          if (revealed) return;
          const r = canvas.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * canvas.width;
          const y = ((e.clientY - r.top) / r.height) * canvas.height;
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(x, y, 28, 0, Math.PI * 2);
          ctx.fill();

          moveCounter++;
          if (moveCounter % 6 === 0) {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let cleared = 0;
            const total = imgData.length / 4 / 16; // sample every 16th pixel for speed
            for (let i = 3; i < imgData.length; i += 64) {
              if (imgData[i] < 128) cleared++;
            }
            const pct = Math.min(100, Math.round((cleared / total) * 100));
            badge.textContent = `${pct}%`;
            if (pct >= 46) {
              revealed = true;
              badge.textContent = "Revealed ✦";
              card.classList.add("is-revealed");
              miniBurst(card);
            }
          }
        }

        canvas.addEventListener("pointerdown", (e) => {
          scratching = true;
          canvas.setPointerCapture(e.pointerId);
          scratchAt(e);
        });
        canvas.addEventListener("pointermove", (e) => {
          if (scratching) scratchAt(e);
        });
        canvas.addEventListener("pointerup", () => (scratching = false));
        canvas.addEventListener("pointercancel", () => (scratching = false));

        grid.appendChild(card);
      });
    }

    buildScratchCards();
    refoilBtn?.addEventListener("click", () => {
      buildScratchCards();
      miniBurst(refoilBtn);
    });
  }

  // Expose safe initializer invoked when Wonderland unlocks
  window.initTopInteractiveExperiences = function () {
    initVillageMap();
    initSnowGlobe();
    initScratchCards();
  };
})();
