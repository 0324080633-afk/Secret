/* ==========================================================================
   Chapter 2 — 25 Dec, Christmas
   Tap to light up a tree made of hearts + gentle snow + gift box opening
   ========================================================================== */

import gsap from 'gsap';
import { createThemeBowButton, getTheme } from '../utils/theme.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function mountChristmasChapter(container, chapter, onBack) {
  const { content } = chapter;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = `
    <main class="xmas" aria-label="Christmas chapter">
      <button class="chapter-back chapter-back--dark" id="xmasBack" type="button">&larr; Chapters</button>
      <canvas class="xmas__canvas" id="xmasCanvas" aria-label="A Christmas tree made of hearts with gentle falling snow" role="img"></canvas>

      <div class="xmas__ui">
        <header class="xmas__head">
          <p class="xmas__eyebrow">${escapeHtml(content.eyebrow)}</p>
          <h1 class="xmas__title">${escapeHtml(content.title)}</h1>
          <button class="xmas__treeHit" id="treeLightBtn" type="button" aria-pressed="false">
            ${escapeHtml(content.treeHint)}
          </button>
        </header>

        <section class="xmas__giftWrap" aria-label="Christmas gift box">
          <button class="gift-box" id="giftBox" type="button" aria-expanded="false" aria-controls="xmasMsgCard">
            <span class="gift-box__lid" id="giftLid">
              <span class="gift-box__bow" aria-hidden="true"></span>
            </span>
            <span class="gift-box__body" aria-hidden="true"></span>
          </button>
          <p class="xmas__giftHint" id="giftHint">${escapeHtml(content.giftHint)}</p>

          <article class="xmas__messageCard" id="xmasMsgCard" aria-live="polite">
            <h2 class="xmas__msgHeading">Merry Christmas</h2>
            <p class="xmas__msgBody" id="xmasMsgBody">${escapeHtml(content.message)}</p>
          </article>
        </section>
      </div>
    </main>
  `;

  const backBtn = container.querySelector('#xmasBack');
  const xmasMain = container.querySelector('.xmas');
  const themeBowBtn = createThemeBowButton('theme-bow--topRight');
  xmasMain.appendChild(themeBowBtn);
  const syncBackChrome = () => {
    backBtn.classList.toggle('chapter-back--dark', getTheme() === 'dark');
  };
  syncBackChrome();
  const canvas = container.querySelector('#xmasCanvas');
  const ctx = canvas.getContext('2d');
  const treeBtn = container.querySelector('#treeLightBtn');
  const giftBox = container.querySelector('#giftBox');
  const giftLid = container.querySelector('#giftLid');
  const giftHint = container.querySelector('#giftHint');
  const msgCard = container.querySelector('#xmasMsgCard');

  let W = 0;
  let H = 0;
  let dpr = 1;
  let rafId = 0;
  let destroyed = false;
  let treeLit = reduceMotion;
  let litWave = reduceMotion ? 1 : 0;
  let giftOpened = false;

  const palette = [
    { dim: '#7b3048', lit: '#ff85a9', glow: 'rgba(255, 133, 169, 0.7)' },
    { dim: '#8f4752', lit: '#ffcf6a', glow: 'rgba(255, 207, 106, 0.75)' },
    { dim: '#6d2a42', lit: '#ffa07a', glow: 'rgba(255, 160, 122, 0.7)' },
    { dim: '#75384d', lit: '#ffd8e4', glow: 'rgba(255, 216, 228, 0.75)' },
  ];

  let treeHearts = [];
  let snowflakes = [];
  let sparkles = [];
  let treeCx = 0;
  let treeTopY = 0;
  let treeBottomY = 0;

  function drawHeartPath(c, x, y, size) {
    const w = size;
    const h = size * 0.92;
    const top = y - h * 0.5;
    c.beginPath();
    c.moveTo(x, top + h * 0.28);
    c.bezierCurveTo(x, top, x - w * 0.5, top, x - w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x - w * 0.5, top + h * 0.6, x - w * 0.16, top + h * 0.8, x, top + h);
    c.bezierCurveTo(x + w * 0.16, top + h * 0.8, x + w * 0.5, top + h * 0.6, x + w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x + w * 0.5, top, x, top, x, top + h * 0.28);
    c.closePath();
  }

  function buildScene() {
    treeHearts = [];
    snowflakes = [];
    sparkles = [];

    const headEl = container.querySelector('.xmas__head');
    const giftEl = container.querySelector('.xmas__giftWrap');
    const headBottom = headEl ? headEl.getBoundingClientRect().bottom : 170;
    const giftTop = giftEl ? giftEl.getBoundingClientRect().top : H - 170;

    treeCx = W * 0.5;
    treeTopY = Math.max(headBottom + 36, H * 0.27);
    treeBottomY = Math.max(treeTopY + 110, Math.min(giftTop - 42, H * 0.65, H - 205));
    const treeH = Math.max(110, treeBottomY - treeTopY);
    const maxHalfW = Math.min(W * 0.36, treeH * 0.62);

    // Build rows of heart ornaments forming a Christmas tree silhouette
    const rows = 9;
    for (let r = 0; r < rows; r++) {
      const frac = r / (rows - 1);
      const y = treeTopY + frac * treeH;
      const rowHalfW = maxHalfW * (0.12 + frac * 0.88);
      const count = Math.max(1, Math.round(1 + frac * 7));
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const jitterX = (Math.random() - 0.5) * 8;
        const jitterY = (Math.random() - 0.5) * 6;
        const size = Math.max(14, Math.min(30, treeH * 0.088)) * (0.85 + Math.random() * 0.3);
        treeHearts.push({
          x: treeCx + u * rowHalfW + jitterX,
          y: y + jitterY,
          size,
          delay: (1 - frac) * 0.65 + Math.random() * 0.15,
          phase: Math.random() * Math.PI * 2,
          color: palette[(r + i) % palette.length],
        });
      }
    }

    const snowCount = reduceMotion ? 26 : 52;
    for (let i = 0; i < snowCount; i++) {
      snowflakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.2 + Math.random() * 2.6,
        vy: 14 + Math.random() * 24,
        drift: 8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
    renderFrame(0, 0);
  }

  function lightUpTree() {
    if (treeLit) return;
    treeLit = true;
    treeBtn.classList.add('is-lit');
    treeBtn.setAttribute('aria-pressed', 'true');
    treeBtn.textContent = 'Tree Lit with Love \u2726';

    if (reduceMotion) {
      litWave = 1;
      renderFrame(0, 0);
      return;
    }

    const proxy = { v: litWave };
    gsap.to(proxy, {
      v: 1,
      duration: 1.35,
      ease: 'power2.out',
      onUpdate() {
        litWave = proxy.v;
      },
    });
  }

  function openGift() {
    if (giftOpened) return;
    giftOpened = true;
    giftBox.setAttribute('aria-expanded', 'true');
    giftHint.hidden = true;

    if (reduceMotion) {
      giftBox.hidden = true;
      msgCard.classList.add('is-open');
      return;
    }

    const tl = gsap.timeline();
    tl.to(giftBox, { scale: 1.07, duration: 0.14, ease: 'power2.out' })
      .to(giftLid, { y: -26, rotation: -18, opacity: 0, duration: 0.42, ease: 'back.in(1.4)' })
      .to(giftBox, {
        scale: 0.85,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: () => {
          giftBox.hidden = true;
          msgCard.classList.add('is-open');
          gsap.fromTo(msgCard, { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.4)' });
        },
      });
  }

  function renderFrame(t, dt) {
    const isLight = getTheme() === 'light';

    // Background sky
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (isLight) {
      bg.addColorStop(0, '#f8ebe4');
      bg.addColorStop(0.55, '#eed5cb');
      bg.addColorStop(1, '#e3bfd0');
    } else {
      bg.addColorStop(0, '#18101e');
      bg.addColorStop(0.55, '#2b1627');
      bg.addColorStop(1, '#431a2f');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Warm halo behind the heart tree
    const halo = ctx.createRadialGradient(
      treeCx,
      (treeTopY + treeBottomY) * 0.5,
      10,
      treeCx,
      (treeTopY + treeBottomY) * 0.5,
      Math.max(W, H) * 0.48
    );
    const haloAlpha = 0.14 + litWave * 0.26;
    halo.addColorStop(0, `rgba(255, 195, 130, ${haloAlpha})`);
    halo.addColorStop(0.55, `rgba(212, 35, 92, ${haloAlpha * 0.5})`);
    halo.addColorStop(1, isLight ? 'rgba(248, 235, 228, 0)' : 'rgba(24, 16, 30, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Gentle snow
    ctx.fillStyle = isLight ? '#fffdf9' : '#fff6ee';
    for (const f of snowflakes) {
      if (!reduceMotion && dt > 0) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 0.8 + f.phase) * f.drift * dt;
        if (f.y > H + 8) {
          f.y = -8;
          f.x = Math.random() * W;
        }
      }
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Subtle tree trunk
    const trunkW = 14;
    const trunkH = 34;
    ctx.fillStyle = '#5b3328';
    ctx.fillRect(treeCx - trunkW / 2, treeBottomY + 8, trunkW, trunkH);

    // Tree heart ornaments
    for (const h of treeHearts) {
      const heartLit = litWave <= 0 ? 0 : Math.max(0, Math.min(1, (litWave - h.delay * 0.55) / 0.45));
      const twinkle = heartLit > 0 && !reduceMotion ? 0.85 + 0.15 * Math.sin(t * 3.2 + h.phase) : 1;

      if (heartLit > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = heartLit * 0.48 * twinkle;
        ctx.fillStyle = h.color.glow;
        drawHeartPath(ctx, h.x, h.y, h.size * 1.48);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = (0.55 + heartLit * 0.45) * twinkle;
      ctx.fillStyle = heartLit > 0.35 ? h.color.lit : h.color.dim;
      drawHeartPath(ctx, h.x, h.y, h.size * (0.94 + heartLit * 0.08));
      ctx.fill();
      ctx.restore();
    }

    // Star topper
    const starY = treeTopY - 24;
    const starR = 12 + litWave * 4;
    ctx.save();
    ctx.translate(treeCx, starY);
    if (litWave > 0.2) {
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, starR * 2.5);
      sg.addColorStop(0, `rgba(255, 224, 130, ${0.75 * litWave})`);
      sg.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, starR * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = litWave > 0.3 ? '#ffe082' : '#b88362';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? starR : starR * 0.38;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Sparkles when lit
    if (treeLit && !reduceMotion) {
      if (sparkles.length < 10 && Math.random() < 0.25 && treeHearts.length > 0) {
        const target = treeHearts[(Math.random() * treeHearts.length) | 0];
        sparkles.push({ x: target.x, y: target.y, age: 0, life: 0.75 + Math.random() * 0.5 });
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.age += dt;
        const p = s.age / s.life;
        if (p >= 1) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
        ctx.fillStyle = '#fff3d1';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.2 + Math.sin(p * Math.PI) * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  let startT = 0;
  let lastT = 0;
  function loop(now) {
    if (destroyed) return;
    if (!startT) {
      startT = now;
      lastT = now;
    }
    const t = (now - startT) / 1000;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    renderFrame(t, dt);
    rafId = requestAnimationFrame(loop);
  }

  let resizeRAF = 0;
  const onResize = () => {
    if (resizeRAF) return;
    resizeRAF = requestAnimationFrame(() => {
      resizeRAF = 0;
      if (!destroyed) resize();
    });
  };

  const onThemeChange = () => {
    if (destroyed) return;
    syncBackChrome();
    if (reduceMotion) renderFrame(0, 0);
  };
  window.addEventListener('gift-theme-change', onThemeChange);

  window.addEventListener('resize', onResize);
  backBtn.addEventListener('click', onBack);
  treeBtn.addEventListener('click', lightUpTree);
  canvas.addEventListener('click', lightUpTree);
  giftBox.addEventListener('click', openGift);

  resize();
  if (!reduceMotion) {
    rafId = requestAnimationFrame(loop);
  } else {
    treeBtn.classList.add('is-lit');
    treeBtn.setAttribute('aria-pressed', 'true');
    treeBtn.textContent = 'Tree Lit with Love \u2726';
  }

  return function destroy() {
    destroyed = true;
    themeBowBtn._cleanupTheme();
    window.removeEventListener('gift-theme-change', onThemeChange);
    if (rafId) cancelAnimationFrame(rafId);
    if (resizeRAF) cancelAnimationFrame(resizeRAF);
    window.removeEventListener('resize', onResize);
    gsap.killTweensOf('*');
  };
}
