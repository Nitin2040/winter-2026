/* ============================================================================
   DYNAMIC SANTA CLAUS, LUMINOUS GOLDEN REINDEER TEAM & SLEIGH
   + Shooting Stars & Floating Golden Embers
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

  function buildReindeerSVG(x, y, scale, cls, isRudolph) {
    const nose = isRudolph
      ? `<circle cx="51" cy="11" r="11" fill="rgba(255,66,76,0.5)" class="rudolph-nose-glow"/>
         <circle cx="51" cy="11" r="4" fill="#FF3D4A"/>`
      : `<circle cx="51" cy="11" r="2.2" fill="#FFF3CF"/>`;

    const beam = isRudolph
      ? `<polygon points="54,11 124,-10 124,32" fill="url(#rudolphBeam)" opacity="0.72"/>`
      : "";

    return `
      <g class="${cls}" transform="translate(${x},${y}) scale(${scale})">
        ${beam}
        <!-- Luminous golden antlers -->
        <path d="M40 5 L34 -10 M36 -2 L28 -7 M38 -5 L42 -13 M44 4 L51 -11 M47 -3 L56 -7"
              stroke="#FFF0BC" stroke-width="2.2" stroke-linecap="round" fill="none"/>
        <!-- Back legs (pivoting cleanly via fill-box) -->
        <g class="deer-back-legs">
          <path d="M12 27 L2 40 L-5 44" stroke="#E5C078" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M16 28 L9 43 L3 47" stroke="#F6E2AE" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g>
        <!-- Front legs (pivoting cleanly via fill-box) -->
        <g class="deer-front-legs">
          <path d="M31 27 L42 37 L50 35" stroke="#E5C078" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M34 28 L44 42 L52 42" stroke="#F6E2AE" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g>
        <!-- Bright sculpted champagne-gold body (high contrast on midnight sky!) -->
        <ellipse cx="23" cy="24" rx="17.5" ry="8.2" fill="url(#reindeerCoat)" stroke="#FFF3CF" stroke-width="1"/>
        <ellipse cx="24" cy="26" rx="12" ry="4.5" fill="#FFF7DC" opacity="0.35"/>
        <!-- Fluffy cream tail -->
        <path d="M6 21 Q-2 15 0 23 Q3 26 7 25" fill="#FFF7E4"/>
        <!-- Crimson & gold harness -->
        <path d="M16 16 L16 32 M28 16 L33 29 M16 24 L37 22" stroke="#A8323F" stroke-width="2.4" fill="none"/>
        <path d="M16 16 L16 32 M28 16 L33 29" stroke="#FFF0BC" stroke-width="0.9" fill="none"/>
        <!-- Neck & sculpted head -->
        <path d="M32 20 Q39 10 43 7 L52 10 L51 16 L41 17 Q39 24 33 26 Z" fill="url(#reindeerCoat)" stroke="#FFF3CF" stroke-width="0.9"/>
        <!-- Ear -->
        <ellipse cx="39" cy="6" rx="2.6" ry="4.6" transform="rotate(-38 39 6)" fill="#E9C77E"/>
        <!-- Glowing golden jingle bell collar -->
        <path d="M35 22 L42 16" stroke="#C83745" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="39" cy="20" r="2.8" fill="#FFF3B8" stroke="#9A7228" stroke-width="0.7"/>
        ${nose}
      </g>
    `;
  }

  function buildSantaSleighSVG() {
    return `
      <svg viewBox="0 0 600 175" width="100%" height="100%" aria-label="Animated Santa Claus in his sleigh pulled by four luminous golden reindeer">
        <defs>
          <linearGradient id="goldRunner" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#C89E48"/>
            <stop offset="50%" stop-color="#FFF7D8"/>
            <stop offset="100%" stop-color="#D6B56D"/>
          </linearGradient>
          <linearGradient id="reindeerCoat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7E4B4"/>
            <stop offset="55%" stop-color="#D6AF62"/>
            <stop offset="100%" stop-color="#A87D36"/>
          </linearGradient>
          <linearGradient id="sleighBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C83A48"/>
            <stop offset="55%" stop-color="#8C2A35"/>
            <stop offset="100%" stop-color="#4D151B"/>
          </linearGradient>
          <linearGradient id="rudolphBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FF6F75" stop-opacity="0.78"/>
            <stop offset="45%" stop-color="#FFF0BC" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#FFF0BC" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF8D9" stop-opacity="1"/>
            <stop offset="100%" stop-color="#D6B56D" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <g class="santa-bob">
          <!-- Shimmering magic trail behind sleigh -->
          <path d="M6 122 Q54 134 102 108" stroke="#FFF0BC" stroke-width="2.4" stroke-opacity="0.58" stroke-dasharray="5 7" fill="none"/>

          <!-- Ornate Victorian Sleigh -->
          <g transform="translate(26, 48)">
            <!-- Gift sack -->
            <path d="M36 48 Q26 22 48 14 Q68 12 76 34 L76 52 Z" fill="#8C2A35" stroke="#F0D99B" stroke-width="1.5"/>
            <rect x="44" y="16" width="14" height="15" rx="2" fill="#F0D99B" transform="rotate(-14 51 23)"/>
            <rect x="59" y="12" width="12" height="14" rx="2" fill="#EDE1CE" transform="rotate(12 65 19)"/>
            <rect x="33" y="25" width="12" height="13" rx="2" fill="#C83A48" stroke="#F0D99B" stroke-width="0.9" transform="rotate(-22 39 31)"/>

            <!-- Santa Claus -->
            <g transform="translate(76, 6)">
              <path class="santa-scarf" d="M8 28 Q-10 23 -25 32 Q-12 36 8 33 Z" fill="#FFF7EA"/>
              <path d="M12 24 Q25 22 31 44 L6 48 Q4 32 12 24 Z" fill="#C83745"/>
              <path d="M14 25 L16 46" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
              <rect x="7" y="38" width="22" height="4.2" fill="#181210"/>
              <rect x="15" y="37.5" width="5.4" height="5.4" fill="#FFF0BC"/>
              <circle cx="19" cy="18" r="8" fill="#FAD8BA"/>
              <path d="M11 18 Q18 33 29 22 Q24 19 19 20 Z" fill="#FFFFFF"/>
              <path d="M11 14 Q16 1 2 -3 Q10 10 27 14 Z" fill="#C83745"/>
              <ellipse cx="19" cy="13.5" rx="9" ry="2.8" fill="#FFFFFF"/>
              <circle cx="1" cy="-3" r="3.4" fill="#FFF6D6"/>
              <path d="M24 28 L41 31" stroke="#C83745" stroke-width="5.5" stroke-linecap="round"/>
              <circle cx="42" cy="31" r="2.8" fill="#FFFFFF"/>
            </g>

            <!-- Sleigh Chassis -->
            <path d="M22 44 C14 34 22 26 32 34 C38 39 42 50 56 50 L122 50 C138 50 148 38 152 28 L156 34 C152 56 136 74 114 74 L40 74 C24 74 18 56 22 44 Z"
                  fill="url(#sleighBody)" stroke="#FFF0BC" stroke-width="2"/>
            <path d="M36 60 Q70 70 110 60 Q130 54 140 44" stroke="#FFF0BC" stroke-width="1.8" fill="none" stroke-opacity="0.9"/>

            <!-- Glowing bow lantern -->
            <circle cx="156" cy="30" r="19" fill="url(#lanternGlow)" class="twinkle-fast"/>
            <rect x="152" y="25" width="8" height="10" rx="2" fill="#FFF8D9" stroke="#D6B56D" stroke-width="1"/>

            <!-- Struts & Scrolled golden runners -->
            <line x1="48" y1="74" x2="48" y2="88" stroke="url(#goldRunner)" stroke-width="3.2"/>
            <line x1="116" y1="74" x2="116" y2="88" stroke="url(#goldRunner)" stroke-width="3.2"/>
            <path d="M10 88 L136 88 Q162 88 170 66 Q174 56 164 54"
                  stroke="url(#goldRunner)" stroke-width="4.5" stroke-linecap="round" fill="none"/>
            <path d="M10 88 Q2 88 4 78" stroke="url(#goldRunner)" stroke-width="3.4" stroke-linecap="round" fill="none"/>
          </g>

          <!-- Luminous Golden Reins -->
          <path d="M144 85 Q214 98 278 82 Q348 72 446 66" stroke="#FFF0BC" stroke-width="1.8" fill="none" stroke-opacity="0.9"/>
          <path d="M144 88 Q226 112 316 90 Q388 80 486 72" stroke="#D6B56D" stroke-width="1.4" fill="none" stroke-opacity="0.78"/>

          <!-- 4 BRIGHT CHAMPAGNE-GOLD GALLOPING REINDEER -->
          ${buildReindeerSVG(224, 66, 0.96, "deer-group-1", false)}
          ${buildReindeerSVG(302, 56, 0.99, "deer-group-2", false)}
          ${buildReindeerSVG(382, 48, 1.02, "deer-group-3", false)}
          ${buildReindeerSVG(462, 38, 1.06, "deer-group-4", true)}
        </g>
      </svg>
    `;
  }

  function spawnDroppedGift(rig) {
    const data = window.NITSU_DATA;
    const dialog = document.getElementById("giftDialog");
    const content = document.getElementById("giftDialogContent");
    if (!rig || !data || !dialog || !content) return;

    const r = rig.getBoundingClientRect();
    const dropX = Math.min(window.innerWidth - 60, Math.max(60, r.left + r.width * 0.22));
    const dropY = Math.max(60, r.top + r.height * 0.65);

    const parcel = document.createElement("button");
    parcel.type = "button";
    parcel.className = "dropped-gift";
    parcel.style.left = `${dropX}px`;
    parcel.style.top = `${dropY}px`;
    parcel.setAttribute("aria-label", "Catch the gift Santa dropped");
    parcel.innerHTML = `
      <svg viewBox="0 0 46 58" width="48" height="60">
        <path d="M6 20 Q23 2 40 20 Z" fill="#F7F5F0" stroke="#D6B56D" stroke-width="1.4"/>
        <line x1="8" y1="20" x2="18" y2="34" stroke="#D6B56D" stroke-width="1.1"/>
        <line x1="38" y1="20" x2="28" y2="34" stroke="#D6B56D" stroke-width="1.1"/>
        <rect x="12" y="34" width="22" height="20" rx="3" fill="#A02B37" stroke="#FFF0BC" stroke-width="1.2"/>
        <rect x="21" y="34" width="4" height="20" fill="#FFF0BC"/>
        <rect x="12" y="42" width="22" height="4" fill="#FFF0BC"/>
      </svg>
    `;

    parcel.addEventListener("click", (e) => {
      e.stopPropagation();
      parcel.remove();
      const pick = data.photos[Math.floor(Math.random() * data.photos.length)];
      const msg = data.randomMessages[Math.floor(Math.random() * data.randomMessages.length)];
      content.innerHTML = `
        <span class="badge-gold">Delivered by Santa&rsquo;s Sleigh ✦</span>
        <h3 class="section-title" style="font-size:1.75rem;margin-top:10px;">${esc(pick.title)}</h3>
        <img src="${esc(pick.src)}" alt="${esc(pick.title)}" />
        <p style="font-family:var(--font-serif);font-style:italic;font-size:1.08rem;color:var(--cream);margin:8px 0;">
          &ldquo;${esc(msg.text)}&rdquo;
        </p>
        <p style="font-size:0.74rem;color:var(--gold);">&mdash; ${esc(msg.sender)} &middot; ${esc(msg.date)}</p>
      `;
      dialog.showModal();
    });

    document.body.appendChild(parcel);
    window.setTimeout(() => parcel.remove(), 7600);
  }

  function startDynamicNightSky() {
    // 1. Periodic shooting stars streaking across the midnight sky
    function spawnShootingStar() {
      const w = document.getElementById("wonderland");
      if (!w || w.hidden || w.classList.contains("reduced-motion")) return;
      const star = document.createElement("span");
      star.className = "shooting-star";
      star.style.left = `${(Math.random() * 58 + 4).toFixed(1)}vw`;
      star.style.top = `${(Math.random() * 34 + 6).toFixed(1)}vh`;
      document.body.appendChild(star);
      window.setTimeout(() => star.remove(), 1450);
    }

    // Immediate welcome shooting star + gentle interval
    window.setTimeout(spawnShootingStar, 1400);
    window.setInterval(() => {
      if (Math.random() < 0.72) spawnShootingStar();
    }, 5200);

    // 2. Rising golden fireflies / warm embers
    function spawnEmber() {
      const w = document.getElementById("wonderland");
      if (!w || w.hidden || w.classList.contains("reduced-motion")) return;
      const ember = document.createElement("span");
      ember.className = "golden-ember";
      ember.style.left = `${(Math.random() * 94 + 3).toFixed(1)}vw`;
      ember.style.setProperty("--sz", `${(Math.random() * 3 + 2.5).toFixed(1)}px`);
      ember.style.setProperty("--drift", `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
      ember.style.setProperty("--dur", `${(9 + Math.random() * 6).toFixed(1)}s`);
      document.body.appendChild(ember);
      window.setTimeout(() => ember.remove(), 15500);
    }

    for (let i = 0; i < 6; i++) {
      window.setTimeout(spawnEmber, i * 650);
    }
    window.setInterval(spawnEmber, 2200);
  }

  function initSantaFlyover() {
    const stage = document.getElementById("santaSkyStage");
    const summonBtn = document.getElementById("summonSantaBtn");
    if (!stage) return;

    const rig = document.createElement("div");
    rig.className = "santa-flight-rig";
    rig.id = "santaFlightRig";
    rig.title = "Click Santa's sleigh to drop a surprise gift!";
    rig.innerHTML = buildSantaSleighSVG();
    stage.appendChild(rig);

    // Trailing golden stardust behind the sleigh
    window.setInterval(() => {
      const w = document.getElementById("wonderland");
      if (!w || w.hidden || w.classList.contains("reduced-motion")) return;
      const r = rig.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth) return;
      const dot = document.createElement("span");
      dot.className = "sleigh-dust-particle";
      dot.style.left = `${r.left + r.width * 0.14 + (Math.random() - 0.5) * 18}px`;
      dot.style.top = `${r.top + r.height * 0.62 + (Math.random() - 0.5) * 18}px`;
      document.body.appendChild(dot);
      window.setTimeout(() => dot.remove(), 1450);
    }, 140);

    rig.addEventListener("click", (e) => {
      e.stopPropagation();
      spawnDroppedGift(rig);
    });

    summonBtn?.addEventListener("click", () => {
      rig.style.animation = "none";
      void rig.offsetWidth;
      rig.style.animation = "santaGlide 10.5s linear 1 forwards";
      window.setTimeout(() => spawnDroppedGift(rig), 3200);
      window.setTimeout(() => {
        rig.style.animation = "";
      }, 10600);
    });

    startDynamicNightSky();
  }

  window.initSantaFlyover = initSantaFlyover;
})();
