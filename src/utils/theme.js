/* ==========================================================================
   Theme Switcher — Shoot a Cupid Arrow to Toggle Light / Dark Mode
   ========================================================================== */

import gsap from 'gsap';

const STORAGE_KEY = 'secret_gift_theme';
let animating = false;

export function getTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', next === 'dark' ? '#160b12' : '#f7e7dc');
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('gift-theme-change', { detail: { theme: next } }));
  return next;
}

export function initTheme() {
  return applyTheme(getTheme());
}

function sunOrMoonSVG(toDark) {
  if (toDark) {
    // Crescent moon target
    return `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <defs>
        <radialGradient id="moonG" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#fff6d6" />
          <stop offset="60%" stop-color="#ffd57a" />
          <stop offset="100%" stop-color="#d48c2e" />
        </radialGradient>
      </defs>
      <path d="M31.5 9.5A14.5 14.5 0 1 0 38.5 34a12 12 0 0 1-7-24.5Z" fill="url(#moonG)" />
    </svg>`;
  }
  // Radiant sun target
  return `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <defs>
      <radialGradient id="sunG" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#fffbe6" />
        <stop offset="55%" stop-color="#ffcf6a" />
        <stop offset="100%" stop-color="#e87a3d" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="10.5" fill="url(#sunG)" />
    <g stroke="#ffcf6a" stroke-width="2.4" stroke-linecap="round">
      <line x1="24" y1="5" x2="24" y2="9.5" />
      <line x1="24" y1="38.5" x2="24" y2="43" />
      <line x1="5" y1="24" x2="9.5" y2="24" />
      <line x1="38.5" y1="24" x2="43" y2="24" />
      <line x1="10.6" y1="10.6" x2="13.8" y2="13.8" />
      <line x1="34.2" y1="34.2" x2="37.4" y2="37.4" />
      <line x1="37.4" y1="10.6" x2="34.2" y2="13.8" />
      <line x1="13.8" y1="34.2" x2="10.6" y2="37.4" />
    </g>
  </svg>`;
}

function miniArrowSVG() {
  return `<svg viewBox="0 0 36 120" width="100%" height="100%" aria-hidden="true">
    <rect x="16.2" y="18" width="3.6" height="86" rx="1.8" fill="#7a461c" />
    <path d="M18 6 C 16.5 2.5, 11.5 2.5, 11 7 C 10.6 10.5, 14.5 13.5, 18 17 C 21.5 13.5, 25.4 10.5, 25 7 C 24.5 2.5, 19.5 2.5, 18 6 Z" fill="#ffd269" stroke="#a66b14" stroke-width="0.8" />
    <path d="M18 90 C 9 94, 6 106, 9 116 C 14 112, 17 107, 18 102 Z" fill="#ff6f97" />
    <path d="M18 90 C 27 94, 30 106, 27 116 C 22 112, 19 107, 18 102 Z" fill="#e23b67" />
  </svg>`;
}

/**
 * Fires a Cupid arrow from `triggerEl` to a Sun/Moon target in the center
 * of the viewport, bursting into a circular light/dark transition.
 */
export function shootThemeArrow(triggerEl, onComplete) {
  const current = getTheme();
  const nextTheme = current === 'light' ? 'dark' : 'light';
  const toDark = nextTheme === 'dark';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    applyTheme(nextTheme);
    if (typeof onComplete === 'function') onComplete(nextTheme);
    return;
  }

  if (animating) return;
  animating = true;

  const rect = triggerEl
    ? triggerEl.getBoundingClientRect()
    : { left: 32, top: 32, width: 44, height: 44 };
  const startX = rect.left + rect.width / 2;
  const startY = rect.top + rect.height / 2;
  const targetX = window.innerWidth / 2;
  const targetY = window.innerHeight * 0.42;

  const dx = targetX - startX;
  const dy = targetY - startY;
  const angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;

  const overlay = document.createElement('div');
  overlay.className = 'theme-shot';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="theme-shot__ripple ${toDark ? 'is-dark' : 'is-light'}"></div>
    <div class="theme-shot__target">${sunOrMoonSVG(toDark)}</div>
    <div class="theme-shot__arrow">${miniArrowSVG()}</div>
  `;
  document.body.appendChild(overlay);

  const rippleEl = overlay.querySelector('.theme-shot__ripple');
  const targetEl = overlay.querySelector('.theme-shot__target');
  const arrowEl = overlay.querySelector('.theme-shot__arrow');

  const reach = Math.hypot(
    Math.max(targetX, window.innerWidth - targetX),
    Math.max(targetY, window.innerHeight - targetY)
  );
  const rippleScale = (reach * 2.15) / 80;

  gsap.set(targetEl, {
    left: targetX,
    top: targetY,
    xPercent: -50,
    yPercent: -50,
    scale: 0.3,
    opacity: 0,
  });

  gsap.set(arrowEl, {
    left: startX,
    top: startY,
    xPercent: -50,
    yPercent: -50,
    rotation: angleDeg,
    scale: 0.72,
    opacity: 1,
  });

  gsap.set(rippleEl, {
    left: targetX,
    top: targetY,
    xPercent: -50,
    yPercent: -50,
    scale: 0.01,
    opacity: 0,
  });

  const tl = gsap.timeline({
    onComplete: () => {
      overlay.remove();
      animating = false;
      if (typeof onComplete === 'function') onComplete(nextTheme);
    },
  });

  // 1. Target appears & bow twangs; arrow flies to strike it
  tl.to(targetEl, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(1.8)' }, 0)
    .to(arrowEl, {
      left: targetX,
      top: targetY,
      scale: 0.95,
      duration: 0.28,
      ease: 'power2.in',
    }, 0.06)
    // 2. Impact recoil + radial flood sweep across the screen
    .to(targetEl, { scale: 1.24, duration: 0.08, ease: 'power2.out' }, 0.34)
    .to(arrowEl, { opacity: 0, duration: 0.14 }, 0.36)
    .set(rippleEl, { opacity: 1 }, 0.36)
    .to(rippleEl, { scale: rippleScale, duration: 0.42, ease: 'power2.inOut' }, 0.36)
    // 3. Apply theme once flood covers viewport, then fade overlay cleanly
    .call(() => applyTheme(nextTheme), null, 0.68)
    .to(targetEl, { scale: 1.4, opacity: 0, duration: 0.22, ease: 'power2.out' }, 0.66)
    .to(overlay, { opacity: 0, duration: 0.28, ease: 'power1.out' }, 0.74);
}

/**
 * Builds the bow-and-arrow theme toggle button DOM element.
 */
export function createThemeBowButton(positionClass = 'theme-bow--topRight') {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `theme-bow ${positionClass}`;

  const renderIcon = (theme) => {
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute(
      'aria-label',
      isDark
        ? 'Shoot arrow to switch to light mode'
        : 'Shoot arrow to switch to dark mode'
    );
    btn.innerHTML = `
      <span class="theme-bow__rig" aria-hidden="true">
        <svg viewBox="0 0 36 28" width="22" height="18">
          <path d="M5 20 C 11 8, 25 8, 31 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          <line x1="6" y1="19" x2="18" y2="23" stroke="currentColor" stroke-width="1.3" opacity="0.7" />
          <line x1="30" y1="19" x2="18" y2="23" stroke="currentColor" stroke-width="1.3" opacity="0.7" />
          <line x1="18" y1="24" x2="18" y2="4" stroke="#e8a23d" stroke-width="2" stroke-linecap="round" />
          <path d="M18 2 L14.8 7.5 L21.2 7.5 Z" fill="#ffcf6a" />
        </svg>
      </span>
      <span class="theme-bow__label">${isDark ? 'Light' : 'Dark'}</span>
    `;
  };

  renderIcon(getTheme());

  const onChange = (e) => renderIcon(e.detail.theme);
  window.addEventListener('gift-theme-change', onChange);

  btn.addEventListener('click', () => {
    btn.classList.add('is-firing');
    window.setTimeout(() => btn.classList.remove('is-firing'), 320);
    shootThemeArrow(btn);
  });

  btn._cleanupTheme = () => {
    window.removeEventListener('gift-theme-change', onChange);
  };

  return btn;
}
