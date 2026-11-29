// ==UserScript==
// @name         Delfi.lt Reklama Stripper
// @namespace    https://tampermonkey.net/
// @version      1.3
// @description  Hides sponsored articles ("REKLAMA" via DOM or CSS ::before/::after), "UŽSAKOMASIS TURINYS" blocks, and ad slots on delfi.lt
// @match        *://*.delfi.lt/*
// @match        *://delfi.lt/*
// @grant        GM_addStyle
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const HIDDEN_CLASS = 'tm-delfi-reklama-hidden';

  const adCSS = `
    /* Standard ad containers, banners & Delfi paid-content classes */
    [id*="google_ads"],
    [id*="ad-slot"],
    [id*="ad_slot"],
    [id*="banner"],
    [class*="ad-banner"],
    [class*="ad_banner"],
    [class*="advert"],
    [class*="reklama"],
    [class*="sponsor"],
    [data-ad],
    [data-ad-slot],
    article.pt-content,
    [class*="block-type-"].pt-content,
    iframe[src*="doubleclick"],
    iframe[src*="googlesyndication"],
    iframe[src*="adnxs"],
    iframe[src*="rubiconproject"],
    iframe[src*="pubmatic"],
    iframe[src*="criteo"],
    iframe[src*="gemius"],
    iframe[src*="delfi"][src*="reklam"] {
      display: none !important;
      visibility: hidden !important;
      height: 0 !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .${HIDDEN_CLASS} {
      display: none !important;
    }
  `;

  if (typeof GM_addStyle === 'function') {
    GM_addStyle(adCSS);
  } else {
    const style = document.createElement('style');
    style.textContent = adCSS;
    (document.head || document.documentElement).appendChild(style);
  }

  const SPONSOR_KEYWORDS = [
    'REKLAMA',
    'PARTNERIO TURINYS',
    'UŽSAKOMASIS TURINYS'
  ];

  const CARD_CANDIDATE_SELECTOR = [
    'article',
    '[class*="block-type-"]',
    '[class*="headline"]',
    '[class*="article"]',
    '[class*="card"]',
    '[class*="promo"]',
    '[class*="col-"]',
    '.col',
    'li',
    'div'
  ].join(',');

  function matchesSponsorText(raw) {
    if (!raw || raw === 'none' || raw === 'normal') return false;
    // Strip surrounding CSS quotes ("REKLAMA" -> REKLAMA) and normalize whitespace
    const cleaned = raw.replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
    if (!cleaned || cleaned.length > 40) return false;
    return SPONSOR_KEYWORDS.some((kw) => cleaned === kw || cleaned.includes(kw));
  }

  function hasSponsorBadge(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList.contains(HIDDEN_CLASS)) return false;

    // 1. Check direct DOM text (small badge elements only)
    if (el.children.length <= 3 && matchesSponsorText(el.textContent)) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 300 && rect.height <= 90) {
        return true;
      }
    }

    // 2. Check CSS ::before and ::after pseudo-elements (used on Delfi .pt-content cards)
    try {
      const beforeContent = window.getComputedStyle(el, '::before').content;
      if (matchesSponsorText(beforeContent)) return true;

      const afterContent = window.getComputedStyle(el, '::after').content;
      if (matchesSponsorText(afterContent)) return true;
    } catch (_) {
      // Ignore elements that don't support computed pseudo styles
    }

    return false;
  }

  function countArticleLinks(container) {
    if (!container || !container.querySelectorAll) return 0;
    const links = Array.from(container.querySelectorAll('a[href]')).filter((a) => {
      const href = a.getAttribute('href') || '';
      const text = (a.textContent || '').trim();
      return text.length > 15 && !href.includes('/reklama');
    });
    return new Set(links.map((a) => a.getAttribute('href'))).size;
  }

  function findSingleCardContainer(startEl) {
    // If startEl itself is already a single-article card (e.g., <article class="... pt-content">), use it
    let current = startEl;
    let bestMatch = null;

    while (current && current !== document.body && current !== document.documentElement) {
      if (current.matches('main, body, html, header, footer, nav')) break;

      const linkCount = countArticleLinks(current);
      if (linkCount > 1) break;

      if (current.matches(CARD_CANDIDATE_SELECTOR)) {
        bestMatch = current;
      }

      current = current.parentElement;
    }

    return bestMatch || startEl;
  }

  function hideEmptySections() {
    const sections = document.querySelectorAll('section, [class*="block-type-"], [class*="row"], div');

    for (const sec of sections) {
      if (sec === document.body || sec === document.documentElement) continue;
      if (sec.classList.contains(HIDDEN_CLASS)) continue;

      // Collapse multi-column rows or category blocks (like "MANO SVORIS" / "UŽSAKOMASIS TURINYS")
      // when every article inside them has been hidden
      const totalArticles = sec.querySelectorAll('article, [class*="headline"]').length;
      if (totalArticles === 0) continue;

      const visibleArticles = Array.from(
        sec.querySelectorAll('article, [class*="headline"]')
      ).filter((item) => {
        if (item.closest(`.${HIDDEN_CLASS}`)) return false;
        const style = window.getComputedStyle(item);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });

      const rect = sec.getBoundingClientRect();
      if (visibleArticles.length === 0 && rect.height > 0 && rect.height < 950) {
        sec.classList.add(HIDDEN_CLASS);
      }
    }
  }

  function runCleanup(root = document) {
    const elements = root.querySelectorAll('*');

    for (const el of elements) {
      if (!hasSponsorBadge(el)) continue;

      const card = findSingleCardContainer(el);
      if (card) {
        card.classList.add(HIDDEN_CLASS);
      }
      el.classList.add(HIDDEN_CLASS);
    }

    hideEmptySections();
  }

  let timer = null;
  function scheduleCleanup() {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      runCleanup(document);
    }, 100);
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0 || mutation.type === 'attributes') {
        scheduleCleanup();
        break;
      }
    }
  });

  function init() {
    if (!document.body) return;
    runCleanup(document);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.addEventListener('load', () => runCleanup(document), { once: true });
})();