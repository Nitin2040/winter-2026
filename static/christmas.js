/* ============================================================================
   LUXURY CHRISTMAS WONDERLAND — INTERACTIVE ENGINE
   Boots ONLY after clicking "Enter Our Little Universe" on the protected opening screen.
   100% private & local — zero analytics, zero uploads, zero invented content.
   ============================================================================ */

(function () {
  "use strict";

  const data = window.NITSU_DATA;
  let initialized = false;
  let reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Shared audio coordination so voice notes & song never clash
  let voiceAudioEl = null;
  let songAudioEl = null;
  let snowController = null;
  let activeVoiceId = null;
  let lastHeardIdx = -1;
  let currentLightboxList = [];
  let currentLightboxIdx = 0;

  // Escape HTML cleanly for verbatim WhatsApp messages & editable text
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function spawnGoldBurst(originEl) {
    const layer = document.getElementById("giftBurstLayer");
    if (!layer || reducedMotion) return;
    const rect = originEl
      ? originEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < 24; i++) {
      const spark = document.createElement("span");
      spark.className = "burst-spark";
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 65 + Math.random() * 145;
      spark.style.left = cx + "px";
      spark.style.top = cy + "px";
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      layer.appendChild(spark);
      window.setTimeout(() => spark.remove(), 980);
    }
  }

  // --------------------------------------------------------------------------
  // D. ATMOSPHERE: Lightweight Snowfall Canvas & Fairy Light Garland
  // --------------------------------------------------------------------------
  function buildFairyGarland() {
    const garland = document.getElementById("fairyGarland");
    if (!garland) return;
    const count = window.innerWidth < 640 ? 12 : 22;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = i % 5 === 2 ? "fairy-bulb is-ruby" : "fairy-bulb";
      bulb.style.setProperty("--dur", `${(2.2 + Math.random() * 2.4).toFixed(2)}s`);
      bulb.style.setProperty("--delay", `${(Math.random() * 2).toFixed(2)}s`);
      const sag = Math.sin((i / (count - 1)) * Math.PI) * 7;
      bulb.style.marginTop = `${sag.toFixed(1)}px`;
      frag.appendChild(bulb);
    }
    garland.innerHTML = "";
    garland.appendChild(frag);
  }

  function createSnowfall() {
    const canvas = document.getElementById("snowCanvas");
    if (!canvas) return { setPaused() {} };
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];
    let rafId = null;
    let paused = reducedMotion;

    function setupFlakes() {
      const target = Math.min(72, Math.max(28, Math.floor((width * height) / 22000)));
      flakes = Array.from({ length: target }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.3 + 0.8,
        speedY: Math.random() * 0.65 + 0.28,
        drift: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.42 + 0.16,
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setupFlakes();
    }

    function render(now) {
      if (paused) {
        ctx.clearRect(0, 0, width, height);
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.0007;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(t + f.phase) * f.drift;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.fillStyle = `rgba(247, 245, 240, ${f.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!paused) rafId = requestAnimationFrame(render);

    return {
      setPaused(next) {
        paused = next;
        if (paused) {
          ctx.clearRect(0, 0, width, height);
          if (rafId) cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!rafId) {
          rafId = requestAnimationFrame(render);
        }
      },
    };
  }

  // --------------------------------------------------------------------------
  // NAVIGATION, SCROLL REVEALS, PARALLAX, REDUCED MOTION
  // --------------------------------------------------------------------------
  function setupNavigationAndMotion() {
    const wonderland = document.getElementById("wonderland");
    const motionBtn = document.getElementById("motionToggleBtn");
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");

    function applyMotion() {
      wonderland.classList.toggle("reduced-motion", reducedMotion);
      if (motionBtn) {
        motionBtn.setAttribute("aria-pressed", String(reducedMotion));
        motionBtn.querySelector(".motion-label").textContent = reducedMotion ? "Calm" : "Motion";
      }
      if (snowController) snowController.setPaused(reducedMotion);
    }

    applyMotion();

    if (motionBtn) {
      motionBtn.addEventListener("click", () => {
        reducedMotion = !reducedMotion;
        applyMotion();
      });
    }

    if (mobileBtn && navLinks) {
      mobileBtn.addEventListener("click", () => {
        const open = navLinks.classList.toggle("is-open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      navLinks.addEventListener("click", (e) => {
        if (e.target.matches("a")) {
          navLinks.classList.remove("is-open");
          mobileBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    // Intersection Observer for reveal animations
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reducedMotion) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
      );
      reveals.forEach((el) => obs.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-revealed"));
    }

    // Active nav scroll spy
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const links = Array.from(document.querySelectorAll(".nav-link"));
    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              links.forEach((l) => {
                l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      sections.forEach((s) => spy.observe(s));
    }

    // Subtle hero portrait parallax on desktop
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (reducedMotion || ticking || window.innerWidth < 960) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          parallaxEls.forEach((el) => {
            const speed = parseFloat(el.dataset.parallax || "0.05");
            const clamped = Math.min(48, y * speed);
            el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
          });
          ticking = false;
        });
      },
      { passive: true }
    );

    // Close dialogs helper
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close();
      });
    });

    document.querySelectorAll("dialog.luxury-dialog").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    // Replay opening screen
    const replayBtn = document.getElementById("replayOpeningBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (voiceAudioEl) voiceAudioEl.pause();
        if (songAudioEl) songAudioEl.pause();
        window.scrollTo({ top: 0, behavior: "instant" });
        if (typeof window.replayOpeningUniverse === "function") {
          window.replayOpeningUniverse();
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // E. HERO STATS
  // --------------------------------------------------------------------------
  function renderHeroStats() {
    const el = document.getElementById("heroStats");
    if (!el) return;
    el.innerHTML = `
      <div class="stat-item">
        <strong data-count-to="${data.stats.totalMessages}">0</strong>
        <span>Real Messages</span>
      </div>
      <div class="stat-item">
        <strong data-count-to="${data.stats.voiceNotesTotal}">0</strong>
        <span>Voice Notes</span>
      </div>
      <div class="stat-item">
        <strong data-count-to="${data.photos.length}">0</strong>
        <span>Curated Photos</span>
      </div>
    `;

    // Smooth animated count-up when entering the Wonderland
    el.querySelectorAll("[data-count-to]").forEach((node) => {
      const target = parseInt(node.dataset.countTo, 10) || 0;
      if (reducedMotion) {
        node.textContent = target.toLocaleString();
        return;
      }
      const start = performance.now();
      const dur = 1250;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // --------------------------------------------------------------------------
  // K. INTERACTIVE CHRISTMAS TREE OF MEMORIES
  // --------------------------------------------------------------------------
  function renderMemoryTree() {
    const layer = document.getElementById("treeOrnamentsLayer");
    const panel = document.getElementById("ornamentPanel");
    if (!layer || !panel) return;

    function selectOrnament(orn, triggerBtn) {
      layer.querySelectorAll(".tree-ornament").forEach((b) => {
        b.classList.toggle("is-selected", b === triggerBtn);
        b.setAttribute("aria-pressed", String(b === triggerBtn));
      });

      const photo = data.photos[orn.photoIdx] || data.photos[0];
      const voice = data.voices[orn.voiceIdx] || data.voices[0];
      const msg = orn.msg;

      panel.innerHTML = `
        <div class="orn-card-header">
          <span class="orn-badge">Ornament ${String(orn.id).padStart(2, "0")} &middot; Memory</span>
          <span class="orn-date">${esc(photo.date)}</span>
        </div>
        <div class="orn-photo-wrap" id="ornPhotoTrigger" title="Click to view full photograph">
          <img src="${esc(photo.src)}" alt="${esc(photo.title)}" loading="lazy" />
        </div>
        <h3 class="orn-title">${esc(orn.title)}</h3>
        <div class="orn-msg-bubble">
          &ldquo;${esc(msg.text)}&rdquo;
          <span class="orn-msg-meta">${esc(msg.sender)} &middot; ${esc(msg.date)} at ${esc(msg.time)}</span>
        </div>
        <div class="orn-actions">
          <button class="btn btn-gold btn-sm" type="button" id="ornPlayVoiceBtn">
            &#9834; Play ${esc(voice.title)}
          </button>
          <button class="btn btn-ghost btn-sm" type="button" id="ornViewPhotoBtn">
            View Frame
          </button>
        </div>
      `;

      const openPhoto = () => openLightbox(data.photos, data.photos.indexOf(photo));
      document.getElementById("ornPhotoTrigger")?.addEventListener("click", openPhoto);
      document.getElementById("ornViewPhotoBtn")?.addEventListener("click", openPhoto);
      document.getElementById("ornPlayVoiceBtn")?.addEventListener("click", () => {
        playVoiceTrack(data.voices.indexOf(voice), true);
        document.getElementById("voice")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    layer.innerHTML = "";
    data.ornaments.forEach((orn, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tree-ornament orn-${orn.color}`;
      btn.style.left = orn.x + "%";
      btn.style.top = orn.y + "%";
      btn.style.setProperty("--sz", orn.size + "px");
      btn.style.setProperty("--sway-delay", `${(i * 0.27).toFixed(2)}s`);
      btn.setAttribute("aria-label", `Memory ornament ${orn.id}: ${orn.title}`);
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        spawnGoldBurst(btn);
        selectOrnament(orn, btn);
      });
      layer.appendChild(btn);
    });

    // Show the iconic 5:38 AM, Nov 23 ornament by default
    const defaultIdx = data.ornaments.length - 1;
    const defaultBtn = layer.children[defaultIdx];
    if (defaultBtn) {
      selectOrnament(data.ornaments[defaultIdx], defaultBtn);
    }
  }

  // --------------------------------------------------------------------------
  // F. CHRISTMAS MEMORY GALLERY (Ornaments + Polaroids + Gift Photo Boxes)
  // --------------------------------------------------------------------------
  function renderGallery() {
    const ornamentsRow = document.getElementById("photoOrnamentsRow");
    const wall = document.getElementById("polaroidWall");
    const pills = document.querySelectorAll(".filter-pill");
    if (!ornamentsRow || !wall) return;

    // 6 miniature hanging photo ornaments (safe remaining indices)
    const baubleIds = ["warm-evening", "christmas-morning", "morning-peace", "shreya-festive", "auto-ride", "nov-sunlight-1"];
    ornamentsRow.innerHTML = "";
    baubleIds.forEach((id, i) => {
      const pIdx = data.photos.findIndex((item) => item.id === id);
      const p = pIdx >= 0 ? data.photos[pIdx] : data.photos[i % data.photos.length];
      if (!p) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "photo-bauble";
      btn.style.setProperty("--delay", `${(i * 0.45).toFixed(2)}s`);
      btn.title = `${p.title} (${p.date})`;
      btn.setAttribute("aria-label", `Open photo ornament: ${p.title}`);
      btn.innerHTML = `<img src="${esc(p.thumb)}" alt="${esc(p.title)}" loading="lazy" />`;
      btn.addEventListener("click", () => openLightbox(data.photos, pIdx >= 0 ? pIdx : i));
      ornamentsRow.appendChild(btn);
    });

    // Interactive Card Stack Deck state
    const stackWrap = document.getElementById("cardStackWrap");
    const stackStage = document.getElementById("cardStackStage");
    const deckCounter = document.getElementById("deckCounter");
    const deckPrevBtn = document.getElementById("deckPrevBtn");
    const deckNextBtn = document.getElementById("deckNextBtn");
    const deckShuffleBtn = document.getElementById("deckShuffleBtn");
    const viewBtns = document.querySelectorAll(".view-mode-btn");
    let deckList = data.photos.slice();
    let deckIndex = 0;

    function renderDeck() {
      if (!stackStage || !deckList.length) return;
      stackStage.innerHTML = "";
      const visible = Math.min(4, deckList.length);
      for (let offset = visible - 1; offset >= 0; offset--) {
        const idx = (deckIndex + offset) % deckList.length;
        const p = deckList[idx];
        const card = document.createElement("div");
        card.className = "stack-card";
        const rot = offset === 0 ? 0 : offset % 2 === 0 ? 3.2 : -3.4;
        const ty = offset * 8;
        const sc = 1 - offset * 0.045;
        card.style.zIndex = String(visible - offset);
        card.style.transform = `translate3d(0, ${ty}px, 0) scale(${sc}) rotate(${rot}deg)`;
        card.style.opacity = String(1 - offset * 0.14);
        card.innerHTML = `
          <img src="${esc(p.src)}" alt="${esc(p.title)}" draggable="false" />
          <p class="stack-card-title">${esc(p.title)}</p>
          <div class="stack-card-meta">
            <span>${esc(p.date)}</span>
            <span>&#10052;</span>
          </div>
          <p class="stack-card-caption">${esc(p.caption)}</p>
        `;

        if (offset === 0) {
          let startX = 0;
          let dx = 0;
          let dragging = false;
          card.addEventListener("pointerdown", (e) => {
            dragging = true;
            startX = e.clientX;
            dx = 0;
            card.classList.add("is-dragging");
            card.setPointerCapture(e.pointerId);
          });
          card.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            dx = e.clientX - startX;
            card.style.transform = `translate3d(${dx}px, ${Math.abs(dx) * 0.08}px, 0) rotate(${dx * 0.06}deg)`;
          });
          const finishDrag = () => {
            if (!dragging) return;
            dragging = false;
            card.classList.remove("is-dragging");
            if (Math.abs(dx) > 78) {
              const dir = dx > 0 ? 1 : -1;
              card.style.transform = `translate3d(${dir * 420}px, 30px, 0) rotate(${dir * 18}deg)`;
              card.style.opacity = "0";
              window.setTimeout(() => {
                deckIndex = (deckIndex + 1) % deckList.length;
                renderDeck();
              }, 220);
            } else {
              card.style.transform = `translate3d(0, 0, 0) scale(1) rotate(0deg)`;
            }
          };
          card.addEventListener("pointerup", finishDrag);
          card.addEventListener("pointercancel", finishDrag);
          card.addEventListener("dblclick", () => openLightbox(deckList, deckIndex));
        }

        stackStage.appendChild(card);
      }
      if (deckCounter) {
        deckCounter.textContent = `${deckIndex + 1} / ${deckList.length}`;
      }
    }

    function applyFilter(filter) {
      const list =
        filter === "all"
          ? data.photos
          : data.photos.filter((p) => p.category === filter);
      deckList = list.slice();
      deckIndex = 0;
      buildWall(filter);
      renderDeck();
    }

    function buildWall(filter) {
      const list =
        filter === "all"
          ? data.photos
          : data.photos.filter((p) => p.category === filter);

      wall.innerHTML = "";
      list.forEach((p, idx) => {
        // Insert interactive surprise gift box inside "All" wall after 4th & 12th photo
        if (filter === "all" && (idx === 5 || idx === 13)) {
          const gift = document.createElement("button");
          gift.type = "button";
          gift.className = "gallery-gift-card";
          gift.innerHTML = `
            <div class="gallery-gift-inner">
              <p class="eyebrow" style="margin-bottom:6px;">Surprise Frame</p>
              <strong style="font-family:var(--font-display);font-size:1.15rem;display:block;">Unwrap a Photo</strong>
              <span style="font-size:0.76rem;color:var(--silver);">Tap to reveal a random memory</span>
            </div>
          `;
          gift.addEventListener("click", () => {
            spawnGoldBurst(gift);
            const randIdx = Math.floor(Math.random() * data.photos.length);
            openLightbox(data.photos, randIdx);
          });
          wall.appendChild(gift);
        }

        const card = document.createElement("button");
        card.type = "button";
        card.className = "polaroid-card";
        const tilt = ((idx % 5) - 2) * 1.15 + (idx % 2 === 0 ? -0.4 : 0.4);
        const tapeRot = idx % 2 === 0 ? -3 : 2.5;
        card.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
        card.style.setProperty("--tape-rot", `${tapeRot}deg`);
        card.innerHTML = `
          <div class="polaroid-img-wrap">
            <img src="${esc(p.thumb)}" alt="${esc(p.title)}" loading="lazy" />
          </div>
          <p class="polaroid-title">${esc(p.title)}</p>
          <p class="polaroid-date">${esc(p.date)}</p>
          <span class="polaroid-snowflake" aria-hidden="true">&#10052;</span>
        `;
        card.addEventListener("click", () => openLightbox(list, idx));
        wall.appendChild(card);
      });
    }

    applyFilter("all");

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((el) => {
          const active = el === pill;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-selected", String(active));
        });
        applyFilter(pill.dataset.filter || "all");
      });
    });

    viewBtns.forEach((vb) => {
      vb.addEventListener("click", () => {
        const mode = vb.dataset.view;
        viewBtns.forEach((el) => el.classList.toggle("is-active", el === vb));
        const showDeck = mode === "deck";
        wall.hidden = showDeck;
        wall.style.display = showDeck ? "none" : "";
        if (stackWrap) stackWrap.hidden = !showDeck;
        if (showDeck) renderDeck();
      });
    });

    deckNextBtn?.addEventListener("click", () => {
      deckIndex = (deckIndex + 1) % deckList.length;
      renderDeck();
    });
    deckPrevBtn?.addEventListener("click", () => {
      deckIndex = (deckIndex - 1 + deckList.length) % deckList.length;
      renderDeck();
    });
    deckShuffleBtn?.addEventListener("click", () => {
      for (let i = deckList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deckList[i], deckList[j]] = [deckList[j], deckList[i]];
      }
      deckIndex = 0;
      spawnGoldBurst(deckShuffleBtn);
      renderDeck();
    });
  }

  function openLightbox(list, idx) {
    const dlg = document.getElementById("lightboxDialog");
    if (!dlg || !list.length) return;
    currentLightboxList = list;
    currentLightboxIdx = (idx + list.length) % list.length;
    updateLightboxFrame();
    if (!dlg.open) dlg.showModal();
  }

  function updateLightboxFrame() {
    const p = currentLightboxList[currentLightboxIdx];
    if (!p) return;
    const img = document.getElementById("lightboxImg");
    img.src = p.src;
    img.alt = p.title;
    document.getElementById("lightboxDate").textContent = p.date;
    document.getElementById("lightboxTitle").textContent = p.title;
    document.getElementById("lightboxCaption").textContent = p.caption;
  }

  function setupLightboxControls() {
    document.getElementById("lightboxPrev")?.addEventListener("click", () => {
      currentLightboxIdx =
        (currentLightboxIdx - 1 + currentLightboxList.length) % currentLightboxList.length;
      updateLightboxFrame();
    });
    document.getElementById("lightboxNext")?.addEventListener("click", () => {
      currentLightboxIdx = (currentLightboxIdx + 1) % currentLightboxList.length;
      updateLightboxFrame();
    });
    document.addEventListener("keydown", (e) => {
      const dlg = document.getElementById("lightboxDialog");
      if (!dlg || !dlg.open) return;
      if (e.key === "ArrowLeft") {
        currentLightboxIdx =
          (currentLightboxIdx - 1 + currentLightboxList.length) % currentLightboxList.length;
        updateLightboxFrame();
      } else if (e.key === "ArrowRight") {
        currentLightboxIdx = (currentLightboxIdx + 1) % currentLightboxList.length;
        updateLightboxFrame();
      }
    });
  }

  // --------------------------------------------------------------------------
  // G. WHATSAPP MEMORIES ("Little Messages, Big Memories.")
  // --------------------------------------------------------------------------
  function renderMessages() {
    const grid = document.getElementById("convoGrid");
    const randQuote = document.getElementById("randomMemoryQuote");
    const randDate = document.getElementById("randomMemoryDate");
    const randSender = document.getElementById("randomMemorySender");
    const randBtn = document.getElementById("randomMemoryBtn");
    if (!grid) return;

    grid.innerHTML = data.conversations
      .map(
        (c) => `
      <article class="convo-card reveal is-revealed">
        <header class="convo-header">
          <h3 class="convo-title">${esc(c.title)}</h3>
          <span class="convo-date">${esc(c.date)}</span>
        </header>
        <div class="convo-thread">
          ${c.messages
            .map(
              (m) => `
            <div class="wa-bubble ${m.sender === "Nitin" ? "is-nitin" : "is-shreya"}">
              <div>${esc(m.text)}</div>
              <div class="wa-meta">
                <span>${esc(m.sender)}</span>
                <span>${esc(m.time)}</span>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </article>
    `
      )
      .join("");

    let lastRandIdx = -1;
    function drawRandomMemory() {
      if (!data.randomMessages.length) return;
      let idx = Math.floor(Math.random() * data.randomMessages.length);
      if (idx === lastRandIdx && data.randomMessages.length > 1) {
        idx = (idx + 1) % data.randomMessages.length;
      }
      lastRandIdx = idx;
      const m = data.randomMessages[idx];
      randQuote.style.opacity = "0";
      window.setTimeout(() => {
        randQuote.textContent = `“${m.text}”`;
        randDate.textContent = `${m.date} · ${m.time}`;
        randSender.textContent = `— ${m.sender}`;
        randQuote.style.opacity = "1";
      }, 180);
    }

    drawRandomMemory();
    randBtn?.addEventListener("click", () => {
      spawnGoldBurst(randBtn);
      drawRandomMemory();
    });
  }

  // --------------------------------------------------------------------------
  // J. SIX INTERACTIVE CHRISTMAS GIFTS
  // --------------------------------------------------------------------------
  function renderGifts() {
    const grid = document.getElementById("giftsGrid");
    const rewrapBtn = document.getElementById("rewrapGiftsBtn");
    const dialog = document.getElementById("giftDialog");
    const content = document.getElementById("giftDialogContent");
    if (!grid || !dialog || !content) return;

    const gifts = [
      { id: 1, label: "Gift 01", sub: "A random photograph of us", theme: "burgundy" },
      { id: 2, label: "Gift 02", sub: "A memorable conversation", theme: "evergreen" },
      { id: 3, label: "Gift 03", sub: "Her original voice recording", theme: "midnight" },
      { id: 4, label: "Gift 04", sub: "A personal Christmas letter", theme: "burgundy" },
      { id: 5, label: "Gift 05", sub: "Our featured song", theme: "evergreen" },
      { id: 6, label: "Gift 06", sub: "A completely random memory", theme: "midnight" },
    ];

    function showGiftSurprise(giftId) {
      let type = giftId;
      if (giftId === 6) {
        type = [1, 2, 3][Math.floor(Math.random() * 3)];
      }

      if (type === 1) {
        const couplePhotos = data.photos.filter((p) => p.category === "us");
        const pick = couplePhotos[Math.floor(Math.random() * couplePhotos.length)] || data.photos[0];
        content.innerHTML = `
          <span class="badge-gold">Unwrapped &middot; Photograph</span>
          <h3 class="section-title" style="font-size:1.8rem;margin-top:10px;">${esc(pick.title)}</h3>
          <img src="${esc(pick.src)}" alt="${esc(pick.title)}" />
          <p style="font-family:var(--font-serif);font-size:1.1rem;color:var(--cream);margin:6px 0;">
            ${esc(pick.caption)}
          </p>
          <p style="font-size:0.76rem;color:var(--gold);letter-spacing:0.12em;">${esc(pick.date)}</p>
        `;
        dialog.showModal();
      } else if (type === 2) {
        const pick = data.conversations[Math.floor(Math.random() * data.conversations.length)];
        content.innerHTML = `
          <span class="badge-gold">Unwrapped &middot; Conversation</span>
          <h3 class="section-title" style="font-size:1.7rem;margin-top:10px;">${esc(pick.title)}</h3>
          <p style="font-size:0.76rem;color:var(--silver);margin-bottom:14px;">${esc(pick.date)}</p>
          <div class="convo-thread" style="text-align:left;padding:0;max-height:50vh;overflow-y:auto;">
            ${pick.messages
              .map(
                (m) => `
              <div class="wa-bubble ${m.sender === "Nitin" ? "is-nitin" : "is-shreya"}">
                <div>${esc(m.text)}</div>
                <div class="wa-meta"><span>${esc(m.sender)}</span><span>${esc(m.time)}</span></div>
              </div>
            `
              )
              .join("")}
          </div>
        `;
        dialog.showModal();
      } else if (type === 3) {
        const pick = data.voices[Math.floor(Math.random() * data.voices.length)];
        content.innerHTML = `
          <span class="badge-gold">Unwrapped &middot; Original Voice Note</span>
          <h3 class="section-title" style="font-size:1.7rem;margin-top:10px;">${esc(pick.title)}</h3>
          <p style="font-size:0.8rem;color:var(--gold);">${esc(pick.date)} &middot; ${esc(pick.durationLabel)}</p>
          <p style="font-family:var(--font-serif);font-size:1.08rem;color:var(--cream);">${esc(pick.note)}</p>
          <audio controls src="${esc(pick.src)}"></audio>
          <button class="btn btn-ghost btn-sm" type="button" id="giftOpenStudioBtn">Open in Voice Studio</button>
        `;
        dialog.showModal();
        dialog.querySelector("#giftOpenStudioBtn")?.addEventListener("click", () => {
          dialog.close();
          playVoiceTrack(data.voices.indexOf(pick), false);
          document.getElementById("voice")?.scrollIntoView({ behavior: "smooth" });
        });
      } else if (type === 4) {
        document.getElementById("letter")?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => {
          document.getElementById("waxSealBtn")?.click();
        }, 620);
      } else if (type === 5) {
        const fs = data.featuredSong || {
          title: "Chalray Chalray Waal (Tu Sanwal Phul Kasturi)",
          artist: "Irfan Idrisi & Ali",
          url: "https://youtu.be/bre-QnYA0bY",
        };
        content.innerHTML = `
          <span class="badge-gold">Unwrapped &middot; Our Featured Song</span>
          <h3 class="section-title" style="font-size:1.65rem;margin-top:10px;">${esc(fs.title)}</h3>
          <p style="font-size:0.84rem;color:var(--gold);margin:4px 0 12px;">${esc(fs.artist)}</p>
          <img src="media/photos/christmas-morning.jpg" alt="Our song sleeve" style="max-height:210px;object-position:center 22%;" />
          <p style="font-family:var(--font-serif);font-size:1.1rem;color:var(--cream);">
            Ready beneath the Christmas lights whenever you press play.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
            <button class="btn btn-gold btn-sm" type="button" id="giftJumpSongBtn">&#9654; Go to Song Player</button>
            <a class="btn btn-ghost btn-sm" href="${esc(fs.url)}" target="_blank" rel="noopener noreferrer">Open on YouTube &nearr;</a>
          </div>
        `;
        dialog.showModal();
        dialog.querySelector("#giftJumpSongBtn")?.addEventListener("click", () => {
          dialog.close();
          document.getElementById("featuredSongCard")?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }

    grid.innerHTML = "";
    gifts.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gift-box-btn gift-theme-${g.theme}`;
      btn.innerHTML = `
        <div class="gift-3d" aria-hidden="true">
          <div class="gift-bow"></div>
          <div class="gift-lid"></div>
          <div class="gift-base"></div>
        </div>
        <span class="gift-box-label">${esc(g.label)}</span>
        <span class="gift-box-sub">${esc(g.sub)}</span>
      `;
      btn.addEventListener("click", () => {
        btn.classList.add("is-unwrapped");
        spawnGoldBurst(btn);
        window.setTimeout(() => showGiftSurprise(g.id), 320);
      });
      grid.appendChild(btn);
    });

    rewrapBtn?.addEventListener("click", () => {
      grid.querySelectorAll(".gift-box-btn").forEach((b) => b.classList.remove("is-unwrapped"));
    });
  }

  // --------------------------------------------------------------------------
  // H. CHRISTMAS VOICE STUDIO ("Your Voice, My Favourite Christmas Melody.")
  // --------------------------------------------------------------------------
  let voiceCtx = null;
  let voiceAnalyser = null;
  let voiceSourceConnected = false;

  function setupVoiceStudio() {
    voiceAudioEl = document.getElementById("voiceAudio");
    const grid = document.getElementById("cassetteGrid");
    const hearBtn = document.getElementById("hearHerVoiceBtn");
    const playPauseBtn = document.getElementById("voicePlayPauseBtn");
    const stopBtn = document.getElementById("voiceStopBtn");
    const seek = document.getElementById("voiceSeek");
    const timeNow = document.getElementById("voiceTimeNow");
    const timeTotal = document.getElementById("voiceTimeTotal");
    const canvas = document.getElementById("voiceWaveformCanvas");
    const wctx = canvas?.getContext("2d");

    if (!voiceAudioEl || !grid || !canvas || !wctx) return;

    // Render 12 cassette cards
    grid.innerHTML = "";
    data.voices.forEach((v, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cassette-card";
      card.dataset.voiceId = v.id;
      card.innerHTML = `
        <div class="cassette-label">
          <div class="cassette-side">${esc(v.sideLabel)}</div>
          <h4 class="cassette-title">${esc(v.title)}</h4>
          <p class="cassette-date">${esc(v.date)}</p>
        </div>
        <div class="cassette-window" aria-hidden="true">
          <span class="cassette-reel"></span>
          <span class="cassette-dur">${esc(v.durationLabel)}</span>
          <span class="cassette-reel"></span>
        </div>
        <p class="cassette-note">${esc(v.note)}</p>
      `;
      card.addEventListener("click", () => {
        if (activeVoiceId === v.id && !voiceAudioEl.paused) {
          voiceAudioEl.pause();
        } else {
          playVoiceTrack(idx, true);
        }
      });
      grid.appendChild(card);
    });

    function ensureVoiceAnalyser() {
      if (voiceSourceConnected || !window.AudioContext) return;
      try {
        voiceCtx = new (window.AudioContext || window.webkitAudioContext)();
        const src = voiceCtx.createMediaElementSource(voiceAudioEl);
        voiceAnalyser = voiceCtx.createAnalyser();
        voiceAnalyser.fftSize = 128;
        src.connect(voiceAnalyser);
        voiceAnalyser.connect(voiceCtx.destination);
        voiceSourceConnected = true;
      } catch (_err) {
        // Fallback smoothly if browser restricts Web Audio on file://
      }
    }

    function updateCards() {
      const isPlaying = !voiceAudioEl.paused && !voiceAudioEl.ended;
      playPauseBtn.innerHTML = isPlaying ? "&#10074;&#10074;" : "&#9654;";
      grid.querySelectorAll(".cassette-card").forEach((c) => {
        c.classList.toggle("is-playing", isPlaying && c.dataset.voiceId === activeVoiceId);
      });
    }

    voiceAudioEl.addEventListener("play", () => {
      if (songAudioEl && !songAudioEl.paused) songAudioEl.pause();
      ensureVoiceAnalyser();
      if (voiceCtx && voiceCtx.state === "suspended") voiceCtx.resume().catch(() => {});
      updateCards();
    });
    voiceAudioEl.addEventListener("pause", updateCards);
    voiceAudioEl.addEventListener("ended", updateCards);

    voiceAudioEl.addEventListener("timeupdate", () => {
      if (voiceAudioEl.duration) {
        seek.value = String((voiceAudioEl.currentTime / voiceAudioEl.duration) * 100);
        timeNow.textContent = formatTime(voiceAudioEl.currentTime);
        timeTotal.textContent = formatTime(voiceAudioEl.duration);
      }
    });

    voiceAudioEl.addEventListener("loadedmetadata", () => {
      timeTotal.textContent = formatTime(voiceAudioEl.duration);
    });

    seek.addEventListener("input", () => {
      if (voiceAudioEl.duration) {
        voiceAudioEl.currentTime = (parseFloat(seek.value) / 100) * voiceAudioEl.duration;
      }
    });

    hearBtn?.addEventListener("click", () => {
      spawnGoldBurst(hearBtn);
      let nextIdx = Math.floor(Math.random() * data.voices.length);
      if (nextIdx === lastHeardIdx && data.voices.length > 1) {
        nextIdx = (nextIdx + 1) % data.voices.length;
      }
      lastHeardIdx = nextIdx;
      playVoiceTrack(nextIdx, true);
    });

    playPauseBtn?.addEventListener("click", () => {
      if (!activeVoiceId) {
        playVoiceTrack(0, true);
      } else if (voiceAudioEl.paused) {
        voiceAudioEl.play().catch(() => {});
      } else {
        voiceAudioEl.pause();
      }
    });

    stopBtn?.addEventListener("click", () => {
      voiceAudioEl.pause();
      voiceAudioEl.currentTime = 0;
      seek.value = "0";
      timeNow.textContent = "0:00";
      updateCards();
    });

    // Golden waveform animation loop
    const bars = 62;
    const freqBuf = new Uint8Array(64);
    function drawWave(now) {
      const W = canvas.width;
      const H = canvas.height;
      wctx.clearRect(0, 0, W, H);
      const isPlaying = !voiceAudioEl.paused && !voiceAudioEl.ended;
      let hasLive = false;
      if (isPlaying && voiceAnalyser) {
        voiceAnalyser.getByteFrequencyData(freqBuf);
        hasLive = freqBuf.some((v) => v > 2);
      }

      const step = W / bars;
      for (let i = 0; i < bars; i++) {
        let amp = 0.14;
        if (hasLive) {
          amp = 0.12 + (freqBuf[i % freqBuf.length] / 255) * 0.84;
        } else if (isPlaying) {
          amp = 0.25 + 0.55 * Math.abs(Math.sin(now * 0.0045 + i * 0.38));
        } else {
          amp = 0.1 + 0.12 * Math.abs(Math.sin(i * 0.45 + now * 0.0008));
        }
        const bh = Math.max(6, amp * (H - 18));
        const x = i * step + step * 0.22;
        const y = (H - bh) / 2;
        const grad = wctx.createLinearGradient(0, y, 0, y + bh);
        grad.addColorStop(0, isPlaying ? "#FFF0BC" : "rgba(214,181,109,0.55)");
        grad.addColorStop(0.5, isPlaying ? "#D6B56D" : "rgba(214,181,109,0.42)");
        grad.addColorStop(1, isPlaying ? "#9C7830" : "rgba(214,181,109,0.28)");
        wctx.fillStyle = grad;
        wctx.beginPath();
        wctx.roundRect(x, y, step * 0.52, bh, 4);
        wctx.fill();
      }
      requestAnimationFrame(drawWave);
    }
    requestAnimationFrame(drawWave);
  }

  function playVoiceTrack(idx, autoPlay) {
    const v = data.voices[idx];
    if (!v || !voiceAudioEl) return;
    activeVoiceId = v.id;
    voiceAudioEl.src = v.src;
    document.getElementById("voiceKicker").textContent = v.sideLabel;
    document.getElementById("voiceCurrentTitle").textContent = v.title;
    document.getElementById("voiceCurrentMeta").textContent = `${v.date} · ${v.note}`;
    document.getElementById("voiceTimeTotal").textContent = v.durationLabel;
    if (autoPlay) {
      voiceAudioEl.play().catch(() => {});
    }
  }

  // --------------------------------------------------------------------------
  // I. CHRISTMAS SOUNDTRACK ("Songs Beneath the Christmas Lights.")
  // --------------------------------------------------------------------------
  function setupSoundtrack() {
    const sharedEl = document.getElementById("sharedLinksList");
    if (!sharedEl || !Array.isArray(data.sharedLinks)) return;
    sharedEl.innerHTML = data.sharedLinks
      .map(
        (lk) => `
      <li>
        <a class="shared-song-pill" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">
          <span class="shared-note-icon" aria-hidden="true">&#9834;</span>
          <span>${esc(lk.label)}</span>
          <span class="shared-arrow" aria-hidden="true">&nearr;</span>
        </a>
      </li>
    `
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // L. WAX-SEALED CHRISTMAS LETTER (Strictly editable — zero invented text!)
  // --------------------------------------------------------------------------
  function setupLetter() {
    const wrap = document.getElementById("envelopeWrap");
    const sealBtn = document.getElementById("waxSealBtn");
    const paper = document.getElementById("letterPaper");
    const display = document.getElementById("letterDisplay");
    const editor = document.getElementById("letterEditor");
    const editBtn = document.getElementById("editLetterBtn");
    const saveBtn = document.getElementById("saveLetterBtn");
    const closeBtn = document.getElementById("closeEnvelopeBtn");
    const downloadBtn = document.getElementById("downloadLetterBtn");
    const status = document.getElementById("letterStatus");
    if (!wrap || !sealBtn || !display || !editor) return;

    const STORAGE_KEY = "nitsu_christmas_letter_v1";

    function renderDisplay() {
      const saved = localStorage.getItem(STORAGE_KEY) || "";
      if (saved.trim()) {
        display.classList.remove("letter-placeholder-note");
        display.textContent = saved;
      } else {
        display.classList.add("letter-placeholder-note");
        display.textContent =
          "This stationery is intentionally left blank so your own genuine words live here. Click “Write / Edit Letter” below to compose and save your personal Christmas note for Shreya privately on this device.";
      }
    }

    renderDisplay();

    sealBtn.addEventListener("click", () => {
      spawnGoldBurst(sealBtn);
      wrap.classList.add("is-open");
      paper.setAttribute("aria-hidden", "false");
    });

    closeBtn.addEventListener("click", () => {
      editor.hidden = true;
      display.hidden = false;
      saveBtn.hidden = true;
      editBtn.hidden = false;
      wrap.classList.remove("is-open");
      paper.setAttribute("aria-hidden", "true");
      status.textContent = "";
    });

    editBtn.addEventListener("click", () => {
      editor.value = localStorage.getItem(STORAGE_KEY) || "";
      display.hidden = true;
      editor.hidden = false;
      editBtn.hidden = true;
      saveBtn.hidden = false;
      editor.focus();
    });

    saveBtn.addEventListener("click", () => {
      localStorage.setItem(STORAGE_KEY, editor.value);
      renderDisplay();
      editor.hidden = true;
      display.hidden = false;
      saveBtn.hidden = true;
      editBtn.hidden = false;
      status.textContent = "Saved privately on this device.";
    });

    downloadBtn?.addEventListener("click", () => {
      const bodyText = (editor.hidden ? localStorage.getItem(STORAGE_KEY) : editor.value) || "";
      if (!bodyText.trim()) {
        status.textContent = "Write your letter first before downloading.";
        return;
      }
      const full = `December 25, 2026\n\nDear Shreya,\n\n${bodyText}\n\nWith all my warmth,\nNitin\n`;
      const blob = new Blob([full], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "christmas-letter-for-shreya.txt";
      a.click();
      URL.revokeObjectURL(url);
      status.textContent = "Downloaded a private backup (.txt).";
    });
  }

  // --------------------------------------------------------------------------
  // LIVE DAYS COUNTER, TIMELINE, VIDEO MOMENTS & OPTIONAL WINTER CHIMES
  // --------------------------------------------------------------------------
  function renderDaysCounter() {
    const el = document.getElementById("daysCounterText");
    if (!el) return;
    const start = new Date(2026, 7, 31); // Aug 31, 2026 — first WhatsApp message
    const now = new Date();
    const diffDays = Math.max(1, Math.floor((now - start) / 86400000));
    el.textContent = `${diffDays} days since our very first message · Aug 31, 2026`;
  }

  function renderTimeline() {
    const track = document.getElementById("timelineTrack");
    if (!track || !Array.isArray(data.timeline)) return;
    track.innerHTML = data.timeline
      .map(
        (item) => `
      <div class="timeline-item reveal">
        <span class="timeline-node" aria-hidden="true"></span>
        <article class="timeline-card">
          <img class="timeline-thumb" src="${esc(item.photo)}" alt="${esc(item.title)}" loading="lazy" />
          <div>
            <span class="timeline-tag">${esc(item.date)} &middot; ${esc(item.tag)}</span>
            <h3 class="timeline-title">${esc(item.title)}</h3>
            <p class="timeline-quote">&ldquo;${esc(item.quote)}&rdquo;</p>
            <span class="timeline-who">&mdash; ${esc(item.who)}</span>
          </div>
        </article>
      </div>
    `
      )
      .join("");
  }

  function renderVideos() {
    const grid = document.getElementById("videoGrid");
    if (!grid || !Array.isArray(data.videos)) return;
    grid.innerHTML = data.videos
      .map(
        (v) => `
      <article class="video-card">
        <video controls preload="metadata" playsinline>
          <source src="${esc(v.src)}" type="video/mp4" />
        </video>
        <div class="video-card-body">
          <span class="video-card-date">${esc(v.date)} &middot; ${esc(v.sender)}</span>
          <h3 class="video-card-title">${esc(v.title)}</h3>
          <p class="video-card-note">${esc(v.note)}</p>
        </div>
      </article>
    `
      )
      .join("");
  }

  function setupWinterChimes() {
    const btn = document.getElementById("chimeToggleBtn");
    if (!btn) return;
    let chimeCtx = null;
    let timer = null;
    let playing = false;
    // Gentle winter celesta notes (C major 9 / F major 7 arpeggio)
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 880.0, 698.46, 587.33];
    let step = 0;

    function playChimeNote() {
      if (!playing || !chimeCtx) return;
      const osc = chimeCtx.createOscillator();
      const gain = chimeCtx.createGain();
      const freq = notes[step % notes.length];
      step++;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, chimeCtx.currentTime);
      gain.gain.setValueAtTime(0.0001, chimeCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.032, chimeCtx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, chimeCtx.currentTime + 2.2);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start();
      osc.stop(chimeCtx.currentTime + 2.3);
    }

    btn.addEventListener("click", () => {
      playing = !playing;
      btn.setAttribute("aria-pressed", String(playing));
      if (playing) {
        if (!chimeCtx && window.AudioContext) {
          chimeCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (chimeCtx && chimeCtx.state === "suspended") chimeCtx.resume().catch(() => {});
        playChimeNote();
        timer = window.setInterval(playChimeNote, 2400);
      } else if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    });
  }

  // --------------------------------------------------------------------------
  // UNIQUE DYNAMIC ENGINE: Scroll progress, Timeline draw, Moods, Cursor Glow,
  // 3D Magnetic Tilt & Click-to-Sparkle
  // --------------------------------------------------------------------------
  function setupDynamicInteractions() {
    const wonderland = document.getElementById("wonderland");
    const progressFill = document.getElementById("scrollProgressFill");
    const timelineTrack = document.getElementById("timelineTrack");
    const candleGlow = document.getElementById("cursorCandleGlow");

    // 2. Scroll progress golden bar & scroll-drawn timeline thread
    let scrollTick = false;
    function updateScrollFX() {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;

      if (timelineTrack) {
        const rect = timelineTrack.getBoundingClientRect();
        const trigger = window.innerHeight * 0.65;
        const tPct = Math.min(100, Math.max(0, ((trigger - rect.top) / Math.max(1, rect.height)) * 100));
        timelineTrack.style.setProperty("--timeline-progress", `${tPct.toFixed(1)}%`);
      }
      scrollTick = false;
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTick) {
          scrollTick = true;
          requestAnimationFrame(updateScrollFX);
        }
      },
      { passive: true }
    );
    updateScrollFX();

    // 3. Soft trailing candlelight glow following pointer
    if (candleGlow && window.matchMedia("(pointer: fine)").matches) {
      let gx = -999;
      let gy = -999;
      let tx = -999;
      let ty = -999;
      document.addEventListener("pointermove", (e) => {
        if (reducedMotion) return;
        tx = e.clientX - 170;
        ty = e.clientY - 170;
        candleGlow.classList.add("is-active");
      });
      document.addEventListener("pointerleave", () => candleGlow.classList.remove("is-active"));
      function followLoop() {
        if (!reducedMotion) {
          gx += (tx - gx) * 0.14;
          gy += (ty - gy) * 0.14;
          candleGlow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
        }
        requestAnimationFrame(followLoop);
      }
      requestAnimationFrame(followLoop);
    }

    // 4. 3D Magnetic Tilt on Heirloom Hero Frame & Gift Boxes
    function attachTilt(el, maxDeg) {
      el.addEventListener("pointermove", (e) => {
        if (reducedMotion || window.innerWidth < 768) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    }
    document.querySelectorAll(".heirloom-frame, .gift-box-btn").forEach((el) => attachTilt(el, 8));

    // 5. Click anywhere empty to release a gentle ring of golden micro-sparks
    wonderland?.addEventListener("click", (e) => {
      if (reducedMotion) return;
      if (e.target.closest("a, button, input, textarea, video, iframe, audio, dialog, .polaroid-card, .stack-card")) {
        return;
      }
      for (let i = 0; i < 8; i++) {
        const sp = document.createElement("span");
        sp.className = "click-spark";
        const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.35;
        const dist = 28 + Math.random() * 48;
        sp.style.left = e.clientX + "px";
        sp.style.top = e.clientY + "px";
        sp.style.setProperty("--dx", `${Math.cos(a) * dist}px`);
        sp.style.setProperty("--dy", `${Math.sin(a) * dist}px`);
        document.body.appendChild(sp);
        window.setTimeout(() => sp.remove(), 700);
      }
    });
  }

  // --------------------------------------------------------------------------
  // BOOTSTRAP: Trigger Wonderland ONLY when Opening Screen Enter is clicked
  // --------------------------------------------------------------------------
  function enterChristmasWonderland() {
    const wonderland = document.getElementById("wonderland");
    if (!wonderland) return;

    wonderland.hidden = false;
    wonderland.setAttribute("aria-hidden", "false");
    document.body.classList.add("wonderland-active");

    if (!initialized) {
      initialized = true;
      buildFairyGarland();
      snowController = createSnowfall();
      renderHeroStats();
      renderDaysCounter();
      renderTimeline();
      renderMemoryTree();
      renderGallery();
      renderVideos();
      setupLightboxControls();
      renderMessages();
      renderGifts();
      setupVoiceStudio();
      setupSoundtrack();
      setupLetter();
      setupWinterChimes();
      setupNavigationAndMotion();
      setupDynamicInteractions();
      if (typeof window.initTopInteractiveExperiences === "function") {
        window.initTopInteractiveExperiences();
      }
      if (typeof window.initSantaFlyover === "function") {
        window.initSantaFlyover();
      }
      if (typeof window.initCinemaVFX === "function") {
        window.initCinemaVFX();
      }
    } else if (snowController) {
      snowController.setPaused(reducedMotion);
    }

    requestAnimationFrame(() => {
      wonderland.classList.add("is-entered");
    });
  }

  // Boot the strictly protected opening experience immediately on load
  document.addEventListener("DOMContentLoaded", () => {
    if (typeof window.initOpeningUniverse === "function") {
      window.initOpeningUniverse(enterChristmasWonderland);
    }
  });
})();
