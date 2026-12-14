/* ==========================================================================
   911 CARRERA RS 2.7 (1973) — INTERACTIVE ORCHESTRATION
   ========================================================================== */

import { BLUEPRINT_HOTSPOTS, GALLERY_ITEMS, SPEC_CATEGORIES } from './data.js';
import { initMotionSystem } from './motion.js';

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  const timecodeEl = document.getElementById('nav-timecode-label');
  const navLinks = document.querySelectorAll('.nav-links a');

  // ------------------------------------------------------------------------
  // 1. PINNED ACT HUD UPDATES
  // ------------------------------------------------------------------------
  const actPills = document.querySelectorAll('.cinema-act-pill');
  const annoSets = [
    [
      { k: 'Homologation', v: 'FIA Group 4 Special' },
      { k: 'Debut', v: 'Paris — Oct 5, 1972' },
      { k: 'Engine', v: '2,687 cc Flat-Six' },
    ],
    [
      { k: 'Body Skin', v: '0.8 mm Thin-Gauge Steel' },
      { k: 'Glazing (M471)', v: 'Glaverbel Thin Glass' },
      { k: 'Sport Mass', v: '960–975 kg Unladen' },
    ],
    [
      { k: 'Rear Track', v: '+50 mm Steel Flares' },
      { k: 'Wheels', v: 'Fuchs 6J & 7J × 15' },
      { k: 'Transaxle', v: 'Type 915 5-Speed' },
    ],
    [
      { k: 'Aero Device', v: 'Fiberglass Ducktail' },
      { k: 'Output (DIN)', v: '210 PS @ 6,300 RPM' },
      { k: 'Top Speed', v: '245 km/h (152 mph)' },
    ],
  ];

  const annoContainer = document.getElementById('cinema-annotations');
  let lastAct = -1;

  function renderAnnotations(idx) {
    if (!annoContainer || idx === lastAct) return;
    lastAct = idx;
    actPills.forEach((pill, i) => {
      pill.classList.toggle('is-active', i === idx);
    });
    const items = annoSets[idx] || annoSets[0];
    annoContainer.innerHTML = items
      .map(
        (item) => `
      <div class="cinema-anno-item">
        <span class="cinema-anno-key">${item.k}</span>
        <span class="cinema-anno-val">${item.v}</span>
      </div>`
      )
      .join('');
  }
  renderAnnotations(0);

  // ------------------------------------------------------------------------
  // 2. INITIALIZE GSAP MOTION SYSTEM
  // ------------------------------------------------------------------------
  const motionApi = initMotionSystem({
    onSectionChange: (sec) => {
      if (timecodeEl) timecodeEl.textContent = sec.code;
      if (nav) {
        nav.classList.toggle('is-cream-zone', !sec.dark);
      }
      navLinks.forEach((a) => {
        const href = a.getAttribute('href');
        a.classList.toggle('is-current', href === `#${sec.id}`);
      });
    },
    onPinnedActChange: (actIdx) => {
      renderAnnotations(actIdx);
    },
  });

  // Navbar scrolled state
  const onScrollNav = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  // Smooth anchor scrolling for minimalist nav & drawer links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      closeDrawer();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // ------------------------------------------------------------------------
  // 3. MOBILE NAVIGATION DRAWER
  // ------------------------------------------------------------------------
  const menuBtn = document.getElementById('nav-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('mobile-drawer-close');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  }

  menuBtn?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);

  // ------------------------------------------------------------------------
  // 4. INTERACTIVE BLUEPRINT HOTSPOTS (SECTION 5)
  // ------------------------------------------------------------------------
  const hotspotPinsContainer = document.getElementById('blueprint-pins');
  const blueprintSvg = document.getElementById('blueprint-svg');
  const blueprintTabsContainer = document.getElementById('blueprint-tabs');
  const bpCode = document.getElementById('bp-code');
  const bpTitle = document.getElementById('bp-title');
  const bpBody = document.getElementById('bp-body');
  const bpMetrics = document.getElementById('bp-metrics');

  let activeHotspotId = BLUEPRINT_HOTSPOTS[4].id; // Default focus: Iconic Ducktail

  function buildBlueprint() {
    if (!hotspotPinsContainer || !blueprintSvg || !blueprintTabsContainer) return;

    const toSvg = (xPct, yPct) => ({
      sx: (xPct * 1.6).toFixed(2),
      sy: (yPct * 0.9).toFixed(2),
    });

    // Render SVG hairline paths in 160x90 aspect-matched coordinate space
    const bgPaths = BLUEPRINT_HOTSPOTS.map((hs) => {
      const p1 = toSvg(hs.x, hs.y);
      const p2 = toSvg(hs.x < hs.targetX ? hs.x + 6 : hs.x - 6, hs.targetY);
      const p3 = toSvg(hs.targetX, hs.targetY);
      const d = `M ${p1.sx} ${p1.sy} L ${p2.sx} ${p2.sy} L ${p3.sx} ${p3.sy}`;
      return `<path class="blueprint-line-bg" d="${d}" vector-effect="non-scaling-stroke" />`;
    }).join('');

    blueprintSvg.innerHTML = `${bgPaths}<path id="blueprint-active-path" class="blueprint-line-active" d="" vector-effect="non-scaling-stroke" /><circle id="blueprint-active-node" cx="0" cy="0" r="1.1" fill="#c41e24" />`;

    // Render Hotspot Pins
    hotspotPinsContainer.innerHTML = BLUEPRINT_HOTSPOTS.map(
      (hs) => `
      <button
        type="button"
        class="hotspot-pin"
        data-hotspot="${hs.id}"
        data-cursor="INSPECT"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        aria-label="${hs.num} — ${hs.title}"
        aria-pressed="false"
      >
        <span class="hotspot-num">${hs.num}</span>
        <span class="hotspot-pulse" aria-hidden="true"></span>
        <span class="hotspot-core" aria-hidden="true"></span>
      </button>`
    ).join('');

    // Render Selector Tabs
    blueprintTabsContainer.innerHTML = BLUEPRINT_HOTSPOTS.map(
      (hs) => `
      <button type="button" class="blueprint-tab" data-hotspot="${hs.id}">
        ${hs.num} ${hs.short}
      </button>`
    ).join('');

    document.querySelectorAll('[data-hotspot]').forEach((btn) => {
      btn.addEventListener('click', () => selectHotspot(btn.dataset.hotspot));
    });

    selectHotspot(activeHotspotId);
  }

  function selectHotspot(id) {
    const hs = BLUEPRINT_HOTSPOTS.find((h) => h.id === id) || BLUEPRINT_HOTSPOTS[0];
    activeHotspotId = hs.id;

    document.querySelectorAll('.hotspot-pin').forEach((pin) => {
      const isMatch = pin.dataset.hotspot === hs.id;
      pin.classList.toggle('is-active', isMatch);
      pin.setAttribute('aria-pressed', String(isMatch));
    });

    document.querySelectorAll('.blueprint-tab').forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.hotspot === hs.id);
    });

    // Update Readout
    if (bpCode) bpCode.textContent = hs.code;
    if (bpTitle) bpTitle.textContent = hs.title;
    if (bpBody) bpBody.textContent = hs.body;
    if (bpMetrics) {
      bpMetrics.innerHTML = hs.metrics
        .map(
          (m) => `
        <div>
          <div class="blueprint-metric-k">${m.k}</div>
          <div class="blueprint-metric-v">${m.v}</div>
        </div>`
        )
        .join('');
    }

    // Draw SVG leader line with CSS stroke-dashoffset reset
    const activePath = document.getElementById('blueprint-active-path');
    const activeNode = document.getElementById('blueprint-active-node');
    if (activePath && activeNode) {
      const p1 = { sx: (hs.x * 1.6).toFixed(2), sy: (hs.y * 0.9).toFixed(2) };
      const p2 = { sx: ((hs.x < hs.targetX ? hs.x + 6 : hs.x - 6) * 1.6).toFixed(2), sy: (hs.targetY * 0.9).toFixed(2) };
      const p3 = { sx: (hs.targetX * 1.6).toFixed(2), sy: (hs.targetY * 0.9).toFixed(2) };
      const d = `M ${p1.sx} ${p1.sy} L ${p2.sx} ${p2.sy} L ${p3.sx} ${p3.sy}`;
      activePath.classList.remove('is-drawn');
      activePath.setAttribute('d', d);
      activeNode.setAttribute('cx', p3.sx);
      activeNode.setAttribute('cy', p3.sy);
      void activePath.getBoundingClientRect();
      activePath.classList.add('is-drawn');
    }
  }

  buildBlueprint();

  // ------------------------------------------------------------------------
  // 5. IMMERSIVE GALLERY & LIGHTBOX EXHIBITION (SECTION 7)
  // ------------------------------------------------------------------------
  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCounter = document.getElementById('lightbox-counter');
  const lbTag = document.getElementById('lightbox-tag');
  const lbTitle = document.getElementById('lightbox-title');
  const lbDesc = document.getElementById('lightbox-desc');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let currentLightboxIdx = 0;

  if (galleryGrid) {
    galleryGrid.innerHTML = GALLERY_ITEMS.map(
      (item, idx) => `
      <article
        class="gallery-item ${item.offset ? 'gallery-item-offset' : ''}"
        data-span="${item.span}"
        data-gallery-idx="${idx}"
        data-cursor="VIEW"
        tabindex="0"
        role="button"
        aria-label="Open full-screen view: ${item.title}"
      >
        <div class="gallery-frame">
          <img src="${item.src}" alt="${item.alt}" loading="lazy" decoding="async" />
        </div>
        <div class="gallery-meta">
          <h3 class="gallery-meta-title">${item.title}</h3>
          <span class="gallery-meta-tag">${item.tag}</span>
        </div>
      </article>`
    ).join('');

    galleryGrid.querySelectorAll('.gallery-item').forEach((card) => {
      const openFn = () => openLightbox(parseInt(card.dataset.galleryIdx, 10));
      card.addEventListener('click', openFn);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFn();
        }
      });
    });
  }

  function renderLightboxSlide(idx) {
    const total = GALLERY_ITEMS.length;
    currentLightboxIdx = (idx + total) % total;
    const item = GALLERY_ITEMS[currentLightboxIdx];
    if (lbImg) {
      lbImg.src = item.src;
      lbImg.alt = item.alt;
    }
    if (lbCounter) lbCounter.textContent = `${String(currentLightboxIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (lbTag) lbTag.textContent = item.tag;
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbDesc) lbDesc.textContent = item.caption;
  }

  function openLightbox(idx) {
    renderLightboxSlide(idx);
    lightbox?.classList.add('is-open');
    lightbox?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    lbClose?.focus();
  }

  function closeLightbox() {
    lightbox?.classList.remove('is-open');
    lightbox?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  }

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => renderLightboxSlide(currentLightboxIdx - 1));
  lbNext?.addEventListener('click', () => renderLightboxSlide(currentLightboxIdx + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) {
      closeLightbox();
    }
  });

  // Keyboard & touch swipe in Lightbox
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLightbox();
      if (drawer?.classList.contains('is-open')) closeDrawer();
    }
    if (!lightbox?.classList.contains('is-open')) return;
    if (e.key === 'ArrowLeft') renderLightboxSlide(currentLightboxIdx - 1);
    if (e.key === 'ArrowRight') renderLightboxSlide(currentLightboxIdx + 1);
  });

  let touchStartX = 0;
  lightbox?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 48) {
      renderLightboxSlide(currentLightboxIdx + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  // ------------------------------------------------------------------------
  // 6. INTERACTIVE SPECIFICATIONS DASHBOARD (SECTION 8)
  // ------------------------------------------------------------------------
  const catButtons = document.querySelectorAll('.specs-cat-btn');
  const variantButtons = document.querySelectorAll('.variant-btn');
  const specTitle = document.getElementById('spec-panel-title');
  const specCode = document.getElementById('spec-panel-code');
  const specRows = document.getElementById('spec-panel-rows');
  const specBars = document.getElementById('spec-panel-bars');

  let activeSpecCat = 'engine';
  let activeVariant = 'sport'; // 'sport' (M471) or 'touring' (M472)

  function renderSpecPanel() {
    const data = SPEC_CATEGORIES[activeSpecCat];
    if (!data) return;

    catButtons.forEach((btn) => {
      const active = btn.dataset.specCat === activeSpecCat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    variantButtons.forEach((btn) => {
      const active = btn.dataset.variant === activeVariant;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (specTitle) specTitle.textContent = data.title;
    if (specCode) specCode.textContent = `${data.code} // ${activeVariant === 'sport' ? 'M471 SPORT' : 'M472 TOURING'}`;

    if (specRows) {
      specRows.innerHTML = data.rows
        .map(
          (row) => `
        <div class="spec-datum">
          <span class="spec-datum-label">${row.label}</span>
          <span class="spec-datum-value">${row.value}</span>
          <span class="spec-datum-note">${row.note}</span>
        </div>`
        )
        .join('');
    }

    if (specBars) {
      const meters = data.meters[activeVariant] || data.meters.sport;
      specBars.innerHTML = meters
        .map(
          (m) => `
        <div class="meter-block">
          <div class="meter-head">
            <span>${m.label}</span>
            <span>${m.val}</span>
          </div>
          <div class="meter-track">
            <div class="meter-fill" style="width: ${m.pct}%;"></div>
          </div>
        </div>`
        )
        .join('');
    }
  }

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSpecCat = btn.dataset.specCat;
      renderSpecPanel();
    });
  });

  variantButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeVariant = btn.dataset.variant;
      renderSpecPanel();
    });
  });

  renderSpecPanel();

  // ------------------------------------------------------------------------
  // 7. REPLAY EXPERIENCE (SECTION 9)
  // ------------------------------------------------------------------------
  document.getElementById('replay-experience-btn')?.addEventListener('click', () => {
    motionApi?.replayHero();
  });

  // ------------------------------------------------------------------------
  // 8. SUBTLE PRECISION DESKTOP CURSOR
  // ------------------------------------------------------------------------
  const cursor = document.querySelector('.custom-cursor');
  const cursorLabel = document.querySelector('.cursor-label');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (cursor && isFinePointer && !reducedMotion) {
    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.classList.add('is-active');

        const legacyRect = document.querySelector('.legacy')?.getBoundingClientRect();
        const onCream = legacyRect && mouseY >= legacyRect.top && mouseY <= legacyRect.bottom;
        cursor.classList.toggle('is-on-light', Boolean(onCream));
      },
      { passive: true }
    );

    const hoverTargets = () => document.querySelectorAll('a, button, [data-cursor]');
    const bindCursorHover = () => {
      hoverTargets().forEach((el) => {
        el.addEventListener('mouseenter', () => {
          cursor.classList.add('is-hovering');
          if (cursorLabel) {
            cursorLabel.textContent = el.dataset.cursor || 'OPEN';
          }
        });
        el.addEventListener('mouseleave', () => {
          cursor.classList.remove('is-hovering');
        });
      });
    };
    bindCursorHover();

    const tickCursor = () => {
      curX += (mouseX - curX) * 0.2;
      curY += (mouseY - curY) * 0.2;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }
});
