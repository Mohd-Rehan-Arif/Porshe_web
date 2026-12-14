/* ==========================================================================
   911 CARRERA RS 2.7 (1973) — GSAP & SCROLLTRIGGER MOTION SYSTEM
   ========================================================================== */

export function initMotionSystem({ onSectionChange, onPinnedActChange }) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  if (!hasGSAP) {
    revealFallback();
    return { replayHero: () => window.scrollTo({ top: 0, behavior: 'smooth' }) };
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // ------------------------------------------------------------------------
  // 1. HERO OPENING SEQUENCE (Black -> Thin Horizontal Light -> Car -> Type)
  // ------------------------------------------------------------------------
  function playHeroSequence() {
    const curtain = document.querySelector('.hero-curtain');
    const beam = document.querySelector('.hero-light-beam');
    const heroImg = document.querySelector('.hero-media img');
    const nav = document.querySelector('.site-nav');
    const label = document.querySelector('.hero-label');
    const lines = document.querySelectorAll('.hero-headline .mask-line-inner');
    const bottom = document.querySelector('.hero-bottom');
    const scrollInd = document.querySelector('.scroll-indicator');

    if (prefersReducedMotion) {
      gsap.set([heroImg, nav, label, lines, bottom, scrollInd], { opacity: 1, y: 0, scale: 1 });
      if (curtain) curtain.style.display = 'none';
      if (beam) beam.style.display = 'none';
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.set(curtain, { opacity: 1, display: 'block' })
      .set(beam, { scaleX: 0, scaleY: 1, opacity: 1, display: 'block' })
      .set(heroImg, { opacity: 0, scale: 1.07 })
      .set(label, { opacity: 0, y: 16 })
      .set(lines, { yPercent: 110, opacity: 0 })
      .set(bottom, { opacity: 0, y: 16 })
      .set(nav, { opacity: 0, y: -14 })
      .set(scrollInd, { opacity: 0 });

    // Step 2: Thin horizontal light blade sweeps across black screen
    tl.to(beam, { scaleX: 1, duration: 0.72, ease: 'expo.inOut' })
      // Step 3: Light expands subtly and curtain fades as the Carrera RS 2.7 emerges
      .to(beam, { opacity: 0, scaleY: 8, duration: 0.55, ease: 'power2.out' }, '+=0.08')
      .to(curtain, { opacity: 0, duration: 0.9, ease: 'power2.inOut', onComplete: () => {
        if (curtain) curtain.style.display = 'none';
      } }, '<')
      .to(heroImg, { opacity: 1, scale: 1, duration: 1.45, ease: 'power3.out' }, '<0.08')
      // Step 4: Editorial typography staggered masked reveal
      .to(label, { opacity: 1, y: 0, duration: 0.65 }, '-=0.95')
      .to(lines, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.14, ease: 'power4.out' }, '-=0.75')
      // Step 5 & 6: Minimalist navigation & scroll indicator enter subtly
      .to(nav, { opacity: 1, y: 0, duration: 0.7 }, '-=0.55')
      .to(bottom, { opacity: 1, y: 0, duration: 0.7 }, '-=0.55')
      .to(scrollInd, { opacity: 1, duration: 0.6 }, '-=0.35');
  }

  playHeroSequence();

  if (prefersReducedMotion) {
    return {
      replayHero: () => window.scrollTo({ top: 0, behavior: 'auto' }),
    };
  }

  // Global scroll progress hairline
  gsap.to('.scroll-progress-line', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
  });

  // Hero subtle parallax as visitor scrolls away
  gsap.to('.hero-media img', {
    yPercent: 12,
    scale: 1.04,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // ------------------------------------------------------------------------
  // 2. PINNED VEHICLE EXPERIENCE (Desktop Film Timeline)
  // ------------------------------------------------------------------------
  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    const stage = document.querySelector('.cinema-stage-desktop');
    const frames = gsap.utils.toArray('.cinema-frame');
    const actCopies = gsap.utils.toArray('.cinema-act-copy');
    const scrubberFill = document.querySelector('.cinema-scrubber-fill');

    if (!stage || frames.length < 4 || actCopies.length < 4) return;

    const pinTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.cinema-sequence',
        start: 'top top',
        end: '+=340%',
        pin: '.cinema-stage-desktop',
        scrub: 1.05,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          const actIdx = p < 0.25 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
          onPinnedActChange?.(actIdx, p);
          if (scrubberFill) {
            scrubberFill.style.transform = `scaleX(${p.toFixed(4)})`;
          }
        },
      },
    });

    // Act 0 -> Act 1: Front 3/4 wipes horizontally into Crisp Side Profile ("LIGHTWEIGHT.")
    pinTl
      .to(frames[0].querySelector('img'), { scale: 1.08, xPercent: -3, duration: 1 }, 0)
      .to(actCopies[0], { opacity: 0, y: -24, duration: 0.45 }, 0.55)
      .to(frames[1], { clipPath: 'inset(0 0 0 0%)', duration: 1, ease: 'power2.inOut' }, 0.6)
      .fromTo(frames[1].querySelector('img'), { scale: 1.08 }, { scale: 1.0, duration: 1.1 }, 0.6)
      .to(stage, { backgroundColor: '#111317', duration: 0.8 }, 0.7)
      .to(actCopies[1], { opacity: 1, y: 0, duration: 0.55 }, 0.9)

      // Act 1 -> Act 2: Vertical shutter wipe into Rear 3/4 Haunches ("PURPOSE BUILT.")
      .to(actCopies[1], { opacity: 0, y: -24, duration: 0.45 }, 1.85)
      .to(frames[2], { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power2.inOut' }, 1.9)
      .fromTo(frames[2].querySelector('img'), { scale: 1.07, xPercent: 2 }, { scale: 1.0, xPercent: 0, duration: 1.1 }, 1.9)
      .to(stage, { backgroundColor: '#151214', duration: 0.8 }, 2.0)
      .to(actCopies[2], { opacity: 1, y: 0, duration: 0.55 }, 2.2)

      // Act 2 -> Act 3: Horizontal wipe into Symmetrical Rear / Ducktail ("TIMELESS.")
      .to(actCopies[2], { opacity: 0, y: -24, duration: 0.45 }, 3.15)
      .to(frames[3], { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power2.inOut' }, 3.2)
      .fromTo(frames[3].querySelector('img'), { scale: 1.09 }, { scale: 1.0, duration: 1.15 }, 3.2)
      .to(stage, { backgroundColor: '#0a0a0c', duration: 0.8 }, 3.3)
      .to(actCopies[3], { opacity: 1, y: 0, duration: 0.55 }, 3.5)
      .to({}, { duration: 0.4 });
  });

  // ------------------------------------------------------------------------
  // 3. MASKED TYPOGRAPHY & SECTION REVEALS
  // ------------------------------------------------------------------------
  gsap.utils.toArray('[data-reveal="mask"]').forEach((el) => {
    const inner = el.querySelector('.mask-line-inner') || el;
    gsap.fromTo(
      inner,
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray('[data-reveal="fade"]').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  // Legacy full-width photograph vertical parallax
  const legacyImg = document.querySelector('.legacy-photo-frame img');
  if (legacyImg) {
    gsap.to(legacyImg, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.legacy-photo-frame',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // Engineering image gentle scale-in on scroll
  const engImg = document.querySelector('.engineering-photo img');
  if (engImg) {
    gsap.to(engImg, {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '.engineering-photo',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // Verified animated counters in Engineering section
  gsap.utils.toArray('[data-counter]').forEach((counter) => {
    const target = parseFloat(counter.dataset.counter);
    const decimals = parseInt(counter.dataset.decimals || '0', 10);
    const obj = { val: 0 };

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power3.out',
          onUpdate: () => {
            counter.textContent = decimals > 0
              ? obj.val.toFixed(decimals)
              : Math.round(obj.val).toLocaleString('en-US');
          },
        });
      },
    });
  });

  // Closing finale parallax
  const finaleImg = document.querySelector('.finale-bg img');
  if (finaleImg) {
    gsap.to(finaleImg, {
      scale: 1,
      yPercent: -4,
      ease: 'none',
      scrollTrigger: {
        trigger: '.finale',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // Section tracking for top nav timecode and theme awareness (dark vs cream)
  const sections = [
    { sel: '#hero', id: 'hero', code: '01 / OPENING', dark: true },
    { sel: '#sequence', id: 'sequence', code: '02 / MOTION', dark: true },
    { sel: '#legacy', id: 'legacy', code: '03 / LEGACY', dark: false },
    { sel: '#design', id: 'design', code: '04 / DESIGN', dark: true },
    { sel: '#engineering', id: 'engineering', code: '05 / FLAT-SIX', dark: true },
    { sel: '#gallery', id: 'gallery', code: '06 / EXHIBITION', dark: true },
    { sel: '#specifications', id: 'specifications', code: '07 / TELEMETRY', dark: true },
    { sel: '#finale', id: 'finale', code: '08 / TIMELESS', dark: true },
  ];

  sections.forEach((sec) => {
    const el = document.querySelector(sec.sel);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => onSectionChange?.(sec),
      onEnterBack: () => onSectionChange?.(sec),
    });
  });

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  return {
    replayHero: () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const checkTop = setInterval(() => {
        if (window.scrollY <= 4) {
          clearInterval(checkTop);
          playHeroSequence();
        }
      }, 60);
      setTimeout(() => clearInterval(checkTop), 4500);
    },
  };
}

function revealFallback() {
  const curtain = document.querySelector('.hero-curtain');
  const beam = document.querySelector('.hero-light-beam');
  const heroImg = document.querySelector('.hero-media img');
  if (curtain) curtain.style.display = 'none';
  if (beam) beam.style.display = 'none';
  if (heroImg) {
    heroImg.style.opacity = '1';
    heroImg.style.transform = 'none';
  }
}
