/* ==========================================================================
   Main Entry — Local Fonts, Chapter Hub, UTC Locks, and Theme Switcher
   ========================================================================== */

import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600-italic.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-900.css';
import './styles/main.css';

import gsap from 'gsap';
import { GIFT_DATA, getChapterById } from './config/giftData.js';
import { isChapterUnlocked, startChapterCountdown } from './utils/unlock.js';
import { initTheme, createThemeBowButton } from './utils/theme.js';
import { mountBirthdayChapter } from './chapters/birthday.js';
import { mountChristmasChapter } from './chapters/christmas.js';
import { mountAnniversaryChapter } from './chapters/anniversary.js';

const appEl = document.getElementById('app');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
initTheme();

let activeDestroy = null;
let countdownStops = [];

function clearActiveView() {
  countdownStops.forEach((stop) => stop());
  countdownStops = [];
  if (typeof activeDestroy === 'function') {
    activeDestroy();
    activeDestroy = null;
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function openChapter(chapterId) {
  const chapter = getChapterById(chapterId);
  if (!chapter || !isChapterUnlocked(chapter)) {
    renderHub();
    return;
  }

  clearActiveView();
  window.scrollTo(0, 0);

  const goBack = () => {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    renderHub();
  };

  if (chapter.id === 'birthday') {
    activeDestroy = mountBirthdayChapter(appEl, chapter, goBack);
  } else if (chapter.id === 'christmas') {
    activeDestroy = mountChristmasChapter(appEl, chapter, goBack);
  } else if (chapter.id === 'anniversary') {
    activeDestroy = mountAnniversaryChapter(appEl, chapter, goBack);
  }
}

function renderHub() {
  clearActiveView();
  window.scrollTo(0, 0);

  const { hub, chapters } = GIFT_DATA;

  appEl.innerHTML = `
    <main class="hub" aria-label="Gift chapters hub">
      <div class="hub__motes" id="hubMotes" aria-hidden="true"></div>
      <div class="hub__inner">
        <header class="hub__header">
          <p class="hub__eyebrow">${escapeHtml(hub.eyebrow)}</p>
          <h1 class="hub__title">${escapeHtml(hub.title)}</h1>
          <p class="hub__sub">${escapeHtml(hub.subtitle)}</p>
        </header>

        <section class="hub__grid" id="hubGrid" aria-label="Chapter list"></section>

        <footer class="hub__footer">
          <p>Midnight Ghana time (GMT / UTC)</p>
        </footer>
      </div>
    </main>
  `;

  const hubEl = appEl.querySelector('.hub');
  const themeBowBtn = createThemeBowButton('theme-bow--topLeft');
  hubEl.appendChild(themeBowBtn);

  if (!reduceMotion) {
    const motesWrap = document.getElementById('hubMotes');
    for (let i = 0; i < 10; i++) {
      const m = document.createElement('span');
      m.className = 'mote';
      const s = 4 + Math.random() * 8;
      m.style.width = m.style.height = `${s}px`;
      m.style.left = `${4 + Math.random() * 92}%`;
      m.style.top = `${8 + Math.random() * 86}%`;
      motesWrap.appendChild(m);
      gsap.set(m, { opacity: 0.2 + Math.random() * 0.45 });
      gsap.to(m, {
        y: -(30 + Math.random() * 90),
        x: (Math.random() - 0.5) * 40,
        duration: 7 + Math.random() * 7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }
  }

  const grid = document.getElementById('hubGrid');

  chapters.forEach((chapter) => {
    const card = document.createElement('article');
    card.className = 'chapter-card';
    card.dataset.chapterId = chapter.id;

    const top = document.createElement('div');
    top.className = 'chapter-card__top';

    const titleWrap = document.createElement('div');
    const meta = document.createElement('p');
    meta.className = 'chapter-card__meta';
    meta.textContent = `${chapter.order} · ${chapter.dateLabel}`;
    const name = document.createElement('h2');
    name.className = 'chapter-card__name';
    name.textContent = chapter.title;
    titleWrap.appendChild(meta);
    titleWrap.appendChild(name);

    const badge = document.createElement('span');
    badge.className = 'chapter-card__badge';

    top.appendChild(titleWrap);
    top.appendChild(badge);
    card.appendChild(top);

    const desc = document.createElement('p');
    desc.className = 'chapter-card__desc';
    desc.textContent = chapter.subtitle;
    card.appendChild(desc);

    const timerBox = document.createElement('div');
    timerBox.className = 'chapter-card__timerBox';
    const timerLbl = document.createElement('span');
    timerLbl.className = 'chapter-card__timerLbl';
    const timerVal = document.createElement('span');
    timerVal.className = 'chapter-card__timerVal';
    timerBox.appendChild(timerLbl);
    timerBox.appendChild(timerVal);
    card.appendChild(timerBox);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chapter-card__btn';
    card.appendChild(btn);

    const feedback = document.createElement('p');
    feedback.className = 'chapter-card__feedback';
    feedback.setAttribute('aria-live', 'polite');
    card.appendChild(feedback);

    let feedbackTimer = 0;
    let unlockedNow = isChapterUnlocked(chapter);

    function showLockedMessage() {
      feedback.textContent = `Not yet \u2014 unlocks ${chapter.dateLabel} at 00:00 UTC`;
      feedback.classList.add('is-visible');
      card.classList.remove('is-shaking');
      void card.offsetWidth;
      card.classList.add('is-shaking');
      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => {
        feedback.classList.remove('is-visible');
        card.classList.remove('is-shaking');
      }, 2600);
    }

    function applyOpenState() {
      unlockedNow = true;
      card.classList.add('is-open');
      badge.className = 'chapter-card__badge chapter-card__badge--open';
      badge.textContent = 'Open';
      timerLbl.textContent = 'Status';
      timerVal.textContent = 'Unlocked';
      btn.className = 'chapter-card__btn chapter-card__btn--open';
      btn.textContent = `Open ${chapter.title} \u2192`;
      feedback.textContent = '';
      feedback.classList.remove('is-visible');
    }

    function applyLockedState() {
      unlockedNow = false;
      card.classList.remove('is-open');
      badge.className = 'chapter-card__badge chapter-card__badge--locked';
      badge.textContent = 'Locked';
      timerLbl.textContent = 'Unlocks in';
      btn.className = 'chapter-card__btn chapter-card__btn--locked';
      btn.textContent = `Locked until ${chapter.dateLabel}`;

      const stop = startChapterCountdown(chapter, timerVal, applyOpenState);
      countdownStops.push(stop);
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (unlockedNow) {
        openChapter(chapter.id);
      } else {
        showLockedMessage();
      }
    });

    card.addEventListener('click', () => {
      if (unlockedNow) {
        openChapter(chapter.id);
      } else {
        showLockedMessage();
      }
    });

    if (unlockedNow) {
      applyOpenState();
    } else {
      applyLockedState();
    }

    grid.appendChild(card);
  });

  activeDestroy = () => {
    themeBowBtn._cleanupTheme();
    gsap.killTweensOf('#hubMotes .mote');
  };
}

renderHub();
