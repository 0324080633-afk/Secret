/* ==========================================================================
   Chapter 3 — 26 Dec, Anniversary
   Animated timeline of photos & memories + Love Letter at the end
   ========================================================================== */

import gsap from 'gsap';
import { createThemeBowButton } from '../utils/theme.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function miniHeartSVG(fill) {
  return `<svg viewBox="0 0 24 22" width="100%" height="100%" aria-hidden="true"><path d="M12 20C5.5 15 1.5 11.4 1.5 6.9 1.5 3.6 4 1.5 7 1.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3 0 5.5 2.1 5.5 5.4C23.5 11.4 19.5 15 12 20Z" fill="${fill}"/></svg>`;
}

export function mountAnniversaryChapter(container, chapter, onBack) {
  const { content } = chapter;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memories = Array.isArray(content.memories) ? content.memories : [];

  const timelineMarkup =
    memories.length > 0
      ? memories
          .map(
            (m, idx) => `
        <article class="memory-card" data-idx="${idx}">
          ${m.date ? `<p class="memory-card__date">${escapeHtml(m.date)}</p>` : ''}
          ${
            m.photo
              ? `<div class="memory-card__photoWrap" role="button" tabindex="0" aria-label="Tap to celebrate ${escapeHtml(m.date || 'memory')}">
                   <div class="memory-card__photoInner">
                     <img class="memory-card__photo" src="${escapeHtml(m.photo)}" style="object-position:${escapeHtml(m.pos || '50% 30%')}" alt="${escapeHtml(m.alt || m.caption || m.date || 'Memory photo')}" loading="lazy" />
                     <span class="memory-card__sheen" aria-hidden="true"></span>
                   </div>
                 </div>`
              : `<div class="memory-card__placeholder">[PHOTO FILE: ${escapeHtml(m.photoFile || 'add photo')}]</div>`
          }
          ${m.caption ? `<p class="memory-card__caption">${escapeHtml(m.caption)}</p>` : ''}
        </article>`
          )
          .join('')
      : `
        <article class="memory-card">
          <p class="memory-card__date">[DATE]</p>
          <div class="memory-card__placeholder">[PHOTO FILE] &mdash; Waiting for your real photos &amp; dates</div>
          <p class="memory-card__caption">[CAPTION]</p>
        </article>
      `;

  container.innerHTML = `
    <main class="anniv" aria-label="Anniversary chapter">
      <button class="chapter-back" id="annivBack" type="button">&larr; Chapters</button>

      <div class="anniv__inner">
        <header class="anniv__header">
          <p class="anniv__eyebrow">${escapeHtml(content.eyebrow)}</p>
          <h1 class="anniv__title">${escapeHtml(content.title)}</h1>
          <p class="anniv__sub">${escapeHtml(content.subtitle)}</p>
        </header>

        <section class="timeline" aria-label="Timeline of memories">
          ${timelineMarkup}
        </section>

        <section class="letter-card ${reduceMotion ? 'is-open' : ''}" id="letterCard" aria-label="Love letter">
          <h2 class="letter-card__heading">${escapeHtml(content.letterHeading)}</h2>
          ${
            reduceMotion
              ? ''
              : `<button class="letter-card__toggle" id="letterToggle" type="button" aria-expanded="false" aria-controls="letterBody">
                   Open Love Letter
                 </button>`
          }
          <div class="letter-card__body" id="letterBody">
            <p>${escapeHtml(content.letter)}</p>
            <p class="letter-card__sign">&mdash; ${escapeHtml(content.letterSignOff)}</p>
          </div>
        </section>
      </div>
    </main>
  `;

  const backBtn = container.querySelector('#annivBack');
  const annivMain = container.querySelector('.anniv');
  const themeBowBtn = createThemeBowButton('theme-bow--topRight');
  annivMain.appendChild(themeBowBtn);
  const letterCard = container.querySelector('#letterCard');
  const letterToggle = container.querySelector('#letterToggle');
  const letterBody = container.querySelector('#letterBody');

  backBtn.addEventListener('click', onBack);

  if (!reduceMotion && letterToggle) {
    letterToggle.addEventListener('click', () => {
      const opening = !letterCard.classList.contains('is-open');
      letterCard.classList.toggle('is-open', opening);
      letterToggle.setAttribute('aria-expanded', String(opening));
      letterToggle.textContent = opening ? 'Close Letter' : 'Open Love Letter';
      if (opening) {
        gsap.fromTo(
          letterBody,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
        );
      }
    });
  }

  function spawnPhotoHearts(wrap, clientX, clientY) {
    if (reduceMotion) return;
    const rect = wrap.getBoundingClientRect();
    const ox = typeof clientX === 'number' ? clientX - rect.left : rect.width / 2;
    const oy = typeof clientY === 'number' ? clientY - rect.top : rect.height * 0.45;
    const colors = ['#ff6f97', '#ffcf6a', '#ff8fae', '#e23b67', '#ffd9c4'];

    gsap.fromTo(
      wrap,
      { scale: 0.97 },
      { scale: 1, duration: 0.42, ease: 'back.out(2.2)' }
    );

    for (let i = 0; i < 7; i++) {
      const h = document.createElement('span');
      const size = 14 + Math.random() * 10;
      h.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;pointer-events:none;z-index:4;`;
      h.innerHTML = miniHeartSVG(colors[i % colors.length]);
      wrap.appendChild(h);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const dist = 42 + Math.random() * 68;
      gsap.to(h, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 14,
        rotation: (Math.random() - 0.5) * 70,
        scale: 0.8 + Math.random() * 0.5,
        duration: 0.7 + Math.random() * 0.35,
        ease: 'power2.out',
      });
      gsap.to(h, {
        opacity: 0,
        duration: 0.35,
        delay: 0.45,
        ease: 'power1.in',
        onComplete: () => h.remove(),
      });
    }
  }

  const photoWraps = Array.from(container.querySelectorAll('.memory-card__photoWrap'));
  photoWraps.forEach((wrap) => {
    wrap.addEventListener('click', (e) => {
      spawnPhotoHearts(wrap, e.clientX, e.clientY);
    });
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        spawnPhotoHearts(wrap);
      }
    });
  });

  let observer = null;
  if (!reduceMotion) {
    const cards = Array.from(container.querySelectorAll('.memory-card'));
    cards.forEach((card, i) => {
      const tilt = i % 2 === 0 ? -1.8 : 1.8;
      gsap.set(card, { opacity: 0, y: 26, scale: 0.94, rotation: tilt });
      const img = card.querySelector('.memory-card__photo');
      if (img) gsap.set(img, { scale: 1.09 });
      const sheen = card.querySelector('.memory-card__sheen');
      if (sheen) gsap.set(sheen, { xPercent: -130 });
    });

    const animateCardIn = (card) => {
      const idx = Number(card.dataset.idx || 0);
      const img = card.querySelector('.memory-card__photo');
      const sheen = card.querySelector('.memory-card__sheen');

      const tl = gsap.timeline();
      tl.to(card, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.68,
        ease: 'power3.out',
      });

      if (img) {
        tl.to(
          img,
          {
            scale: 1,
            duration: 0.95,
            ease: 'power2.out',
            onComplete: () => {
              // Gentle continuous Ken Burns breathing drift once settled
              gsap.to(img, {
                scale: 1.036,
                yPercent: idx % 2 === 0 ? -1.2 : 1.2,
                duration: 6.5,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              });
            },
          },
          0.08
        );
      }

      if (sheen) {
        tl.to(
          sheen,
          {
            xPercent: 140,
            duration: 0.95,
            ease: 'power2.inOut',
          },
          0.18
        );
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCardIn(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      cards.forEach((c) => observer.observe(c));
    } else {
      cards.forEach((c) => animateCardIn(c));
    }
  }

  return function destroy() {
    themeBowBtn._cleanupTheme();
    if (observer) observer.disconnect();
    gsap.killTweensOf('*');
  };
}
