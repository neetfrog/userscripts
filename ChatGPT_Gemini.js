
// ==UserScript==
// @name         Terminal AI - ChatGPT & Gemini
// @namespace    terminal-ai
// @version      2.5
// @description  Minimal pure-dark terminal UI for ChatGPT and Gemini
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @match        https://gemini.google.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const VERSION = '2.5';

    const SITE = location.hostname.includes('gemini')
        ? 'gemini'
        : 'chatgpt';

    /* =========================================
       CONFIGURATION
    ========================================= */

    const CONFIG = {
        bg: '#090b09',
        panel: '#0d100d',
        panel2: '#111611',
        border: '#263426',
        text: '#bdcbbd',
        muted: '#748474',
        green: '#8bcf8b',
        bright: '#b7efac',
        accent: '#a4d6a0',
        font: '"JetBrains Mono", "Cascadia Code", "Fira Code", monospace'
    };

    /* =========================================
       TERMINAL CSS
    ========================================= */

    const CSS = `

    :root {
        --term-bg: ${CONFIG.bg};
        --term-panel: ${CONFIG.panel};
        --term-panel-2: ${CONFIG.panel2};
        --term-border: ${CONFIG.border};
        --term-text: ${CONFIG.text};
        --term-muted: ${CONFIG.muted};
        --term-green: ${CONFIG.green};
        --term-bright: ${CONFIG.bright};
        --term-accent: ${CONFIG.accent};
        --term-font: ${CONFIG.font};
    }

    /* GLOBAL */

    html.terminal-ui,
    html.terminal-ui body {
        background: var(--term-bg) !important;
        background-color: var(--term-bg) !important;
        background-image: none !important;
        color: var(--term-text) !important;
        font-family: var(--term-font) !important;
        font-size: 13px !important;
    }

    /* TYPOGRAPHY */

    html.terminal-ui p,
    html.terminal-ui li,
    html.terminal-ui label,
    html.terminal-ui input,
    html.terminal-ui textarea,
    html.terminal-ui [contenteditable="true"] {
        font-family: var(--term-font) !important;
    }

    html.terminal-ui p,
    html.terminal-ui li {
        line-height: 1.7 !important;
    }

    html.terminal-ui h1,
    html.terminal-ui h2,
    html.terminal-ui h3,
    html.terminal-ui h4 {
        font-family: var(--term-font) !important;
        color: var(--term-bright) !important;
        font-weight: 600 !important;
        letter-spacing: -.4px;
    }

    html.terminal-ui strong,
    html.terminal-ui b {
        color: #e0eee0 !important;
    }

    html.terminal-ui a {
        color: var(--term-green) !important;
        text-decoration-color: #526e52 !important;
        text-underline-offset: 3px;
    }

    html.terminal-ui a:hover {
        color: #d0ffd0 !important;
    }

    /* =========================================
       PRESERVE NATIVE ICONS
    ========================================= */

    html.terminal-ui .material-symbols-outlined {
        font-family: "Material Symbols Outlined" !important;
        font-weight: normal !important;
        font-style: normal !important;
        letter-spacing: normal !important;
        text-transform: none !important;
        white-space: nowrap;
        direction: ltr;
        font-feature-settings: "liga";
        -webkit-font-smoothing: antialiased;
    }

    html.terminal-ui .material-symbols-rounded {
        font-family: "Material Symbols Rounded" !important;
        font-weight: normal !important;
        font-style: normal !important;
        font-feature-settings: "liga";
    }

    html.terminal-ui .material-symbols-sharp {
        font-family: "Material Symbols Sharp" !important;
        font-weight: normal !important;
        font-style: normal !important;
        font-feature-settings: "liga";
    }

    html.terminal-ui .material-icons,
    html.terminal-ui .material-icons-outlined,
    html.terminal-ui .material-icons-round,
    html.terminal-ui .material-icons-sharp {
        font-family: "Material Icons" !important;
        font-weight: normal !important;
        font-style: normal !important;
        font-feature-settings: "liga";
    }

    html.terminal-ui svg {
        font-family: initial;
    }

    /* SHAPES */

    html.terminal-ui button,
    html.terminal-ui textarea,
    html.terminal-ui input,
    html.terminal-ui [role="button"],
    html.terminal-ui [role="textbox"] {
        border-radius: 3px !important;
    }

    html.terminal-ui [class*="rounded-3xl"],
    html.terminal-ui [class*="rounded-2xl"],
    html.terminal-ui [class*="rounded-xl"] {
        border-radius: 3px !important;
    }

    html.terminal-ui hr {
        border-color: var(--term-border) !important;
    }

    /* SIDEBAR */

    html.terminal-ui aside,
    html.terminal-ui nav {
        background-color: var(--term-panel) !important;
        border-color: var(--term-border) !important;
    }

    html.terminal-ui [class*="sidebar"],
    html.terminal-ui [data-testid*="sidebar"] {
        background-color: var(--term-panel) !important;
        border-color: var(--term-border) !important;
    }

    /* BUTTONS */

    html.terminal-ui button {
        color: var(--term-text) !important;
        border-color: var(--term-border) !important;
        transition: background .12s ease, color .12s ease !important;
    }

    html.terminal-ui button:hover {
        background-color: #192319 !important;
        color: var(--term-bright) !important;
    }

    html.terminal-ui button:focus-visible {
        outline: 1px solid var(--term-green) !important;
        outline-offset: 2px;
    }

    /* INPUTS */

    html.terminal-ui textarea,
    html.terminal-ui input,
    html.terminal-ui [contenteditable="true"] {
        background-color: #0c100c !important;
        color: var(--term-bright) !important;
        caret-color: var(--term-green) !important;
        border-color: var(--term-border) !important;
    }

    html.terminal-ui textarea::placeholder,
    html.terminal-ui input::placeholder {
        color: #637363 !important;
    }

    /* =========================================
       CHATGPT
    ========================================= */

    html.terminal-ui [data-message-author-role] {
        color: var(--term-text) !important;
    }

    html.terminal-ui
    [data-message-author-role="assistant"] {
        border-left: 1px solid var(--term-border);
        padding-left: 14px !important;
    }

    html.terminal-ui
    [data-message-author-role="user"] {
        color: var(--term-bright) !important;
    }

    html.terminal-ui
    [data-testid="conversation-turn"] {
        border-color: var(--term-border) !important;
        margin-top: 12px !important;
        margin-bottom: 12px !important;
    }

    /* ChatGPT composer */

    html.terminal-ui form:has(#prompt-textarea) {
        background: var(--term-bg) !important;
        background-color: var(--term-bg) !important;
        background-image: none !important;
        border: 1px solid var(--term-border) !important;
        border-radius: 3px !important;
        box-shadow: none !important;
    }

    html.terminal-ui #prompt-textarea {
        background: transparent !important;
    }

    /* ChatGPT bottom black bar fix */

    html.terminal-ui #thread-bottom-container,
    html.terminal-ui #thread-bottom-container > *,
    html.terminal-ui [data-testid="composer"],
    html.terminal-ui [data-testid="composer"] > *,
    html.terminal-ui footer,
    html.terminal-ui footer > div {
        background-color: var(--term-bg) !important;
        background-image: none !important;
        box-shadow: none !important;
    }

    html.terminal-ui main [class*="sticky"],
    html.terminal-ui main [class*="bottom"] {
        background-color: var(--term-bg) !important;
        background-image: none !important;
        box-shadow: none !important;
    }

    html.terminal-ui #thread-bottom-container::before,
    html.terminal-ui #thread-bottom-container::after,
    html.terminal-ui [data-testid="composer"]::before,
    html.terminal-ui [data-testid="composer"]::after,
    html.terminal-ui footer::before,
    html.terminal-ui footer::after {
        background: var(--term-bg) !important;
        background-image: none !important;
        box-shadow: none !important;
    }

    html.terminal-ui main {
        background-color: var(--term-bg) !important;
        background-image: none !important;
    }

    /* =========================================
       GEMINI - PURE BLACK
    ========================================= */

    html.terminal-ui body {
        --gem-sys-color-surface: #090b09;
        --gem-sys-color-surface-container: #090b09;
        --gem-sys-color-surface-container-high: #0d100d;
        --gem-sys-color-on-surface: #bdcbbd;
        --gem-sys-color-primary: #8bcf8b;
    }

    html.terminal-ui bard-app,
    html.terminal-ui bard-app main,
    html.terminal-ui main,
    html.terminal-ui [role="main"] {
        background-color: #090b09 !important;
        background-image: none !important;
    }

    /* Gemini sidebar */

    html.terminal-ui bard-sidenav,
    html.terminal-ui bard-sidenav-container,
    html.terminal-ui mat-sidenav,
    html.terminal-ui mat-drawer,
    html.terminal-ui mat-drawer-content,
    html.terminal-ui mat-sidenav-content,
    html.terminal-ui [role="navigation"],
    html.terminal-ui aside,
    html.terminal-ui nav,
    html.terminal-ui [class*="side-nav"],
    html.terminal-ui [class*="sidenav"],
    html.terminal-ui [class*="sideNav"],
    html.terminal-ui [class*="Sidebar"] {
        background-color: #090b09 !important;
        background-image: none !important;
        border-color: #202820 !important;
    }

    /* Gemini conversation */

    html.terminal-ui .conversation-container,
    html.terminal-ui .chat-history,
    html.terminal-ui .chat-window,
    html.terminal-ui .input-area,
    html.terminal-ui [class*="conversation"],
    html.terminal-ui [class*="chat-history"] {
        background-color: #090b09 !important;
        background-image: none !important;
    }

    /* Gemini input */

    html.terminal-ui .ql-editor,
    html.terminal-ui .text-input-field {
        background-color: #0d100d !important;
        color: var(--term-bright) !important;
    }

    html.terminal-ui .user-query {
        color: var(--term-bright) !important;
    }

    /* Gemini gradient removal */

    html.terminal-ui bard-app::before,
    html.terminal-ui bard-app::after,
    html.terminal-ui main::before,
    html.terminal-ui main::after {
        background-image: none !important;
    }

    /* =========================================
       CODE BLOCKS
    ========================================= */

    html.terminal-ui pre {
        background-color: #080d08 !important;
        color: #a9dca4 !important;
        border: 1px solid var(--term-border) !important;
        border-radius: 3px !important;
        padding: 14px !important;
        overflow-x: auto !important;
    }

    html.terminal-ui code {
        background-color: #101710 !important;
        color: #a9dca4 !important;
        border-radius: 2px !important;
    }

    html.terminal-ui pre code {
        background: transparent !important;
        border: none !important;
    }

    /* TABLES */

    html.terminal-ui table {
        border-collapse: collapse !important;
        border: 1px solid var(--term-border) !important;
    }

    html.terminal-ui th,
    html.terminal-ui td {
        border: 1px solid var(--term-border) !important;
        padding: 8px 12px !important;
        background-color: transparent !important;
    }

    html.terminal-ui th {
        color: var(--term-bright) !important;
        background-color: var(--term-panel) !important;
    }

    /* BLOCKQUOTES */

    html.terminal-ui blockquote {
        border-left: 2px solid var(--term-green) !important;
        background-color: #0c110c !important;
        color: var(--term-muted) !important;
        padding: 8px 14px !important;
    }

    /* SCROLLBARS */

    html.terminal-ui ::-webkit-scrollbar {
        width: 7px;
        height: 7px;
    }

    html.terminal-ui ::-webkit-scrollbar-track {
        background: var(--term-bg);
    }

    html.terminal-ui ::-webkit-scrollbar-thumb {
        background: #344434;
        border-radius: 0;
    }

    /* SELECTION */

    html.terminal-ui ::selection {
        background: #355535 !important;
        color: white !important;
    }

    `;

    /* =========================================
       INSTALL STYLES
    ========================================= */

    const style = document.createElement('style');
    style.id = 'terminal-ui-styles';
    style.textContent = CSS;

    function install() {
        const root = document.documentElement;
        if (!root) return;

        if (!style.isConnected) {
            (document.head || root).appendChild(style);
        }

        if (sessionStorage.getItem('terminal-ui-disabled')) {
            root.classList.remove('terminal-ui');
        } else {
            root.classList.add('terminal-ui');
        }
    }

    /* =========================================
       BADGES AND DISCLAIMERS
    ========================================= */

    const BADGES = SITE === 'chatgpt'
        ? [
            'claim offer',
            'free offer'
        ]
        : [
            'upgrade',
            'get app',
            'get the app'
        ];

    const DISCLAIMERS = SITE === 'gemini'
        ? [
            'gemini is ai and can make mistakes, including about people.',
            'your privacy & gemini'
        ]
        : [
            'chatgpt can make mistakes. check important info.'
        ];

    function normalize(text) {
        return (text || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    /* =========================================
       HIDE ELEMENT
    ========================================= */

    function hideElement(element) {
        if (!element) return;

        if (element.dataset.terminalHidden === 'true') {
            return;
        }

        const rect = element.getBoundingClientRect();

        // Avoid hiding large page sections.
        if (rect.width > 450 || rect.height > 120) {
            return;
        }

        element.dataset.terminalHidden = 'true';

        element.style.setProperty(
            'display',
            'none',
            'important'
        );
    }

    /* =========================================
       REMOVE MATCHING TEXT
    ========================================= */

    function removeMatchingText(strings, exact = true) {
        if (!document.body) return;

        const selectors = [
            'button',
            'a',
            '[role="button"]',
            '[data-testid]',
            '[aria-label]',
            '[title]',
            'span',
            'div',
            'p',
            'footer'
        ].join(',');

        document.querySelectorAll(selectors).forEach(element => {
            if (element.dataset.terminalHidden === 'true') {
                return;
            }

            if (element.children.length > 5) return;

            const text = normalize(element.innerText);

            if (!text || text.length > 350) return;

            const label = normalize(
                element.getAttribute('aria-label') ||
                element.getAttribute('title')
            );

            const matches = strings.some(value => {
                return exact
                    ? text === value || label === value
                    : text.includes(value) || label.includes(value);
            });

            if (!matches) return;

            const clickable = element.closest(
                'button, a, [role="button"]'
            );

            hideElement(clickable || element);
        });
    }

    /* =========================================
       REMOVE PROMOTIONAL BADGES
    ========================================= */

    function removePromotionalBadges() {
        removeMatchingText(BADGES, true);

        // Also detect badges with extra surrounding text.
        if (SITE === 'gemini') {
            removeMatchingText([
                'get app',
                'get the app'
            ], false);
        }
    }

    /* =========================================
       REMOVE DISCLAIMERS
    ========================================= */

    function removeDisclaimers() {
        removeMatchingText(DISCLAIMERS, false);
    }

    /* =========================================
       CLEANUP
    ========================================= */

    function cleanup() {
        if (!document.body) return;

        removePromotionalBadges();
        removeDisclaimers();
    }

    /* =========================================
       MUTATION OBSERVER
    ========================================= */

    let scanScheduled = false;

    function scheduleCleanup() {
        if (scanScheduled) return;

        scanScheduled = true;

        requestAnimationFrame(() => {
            scanScheduled = false;
            cleanup();
        });
    }

    function startObserver() {
        if (!document.body) return;

        cleanup();

        const observer = new MutationObserver(() => {
            scheduleCleanup();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['aria-label', 'title']
        });
    }

    /* =========================================
       KEYBOARD TOGGLE
       CTRL + SHIFT + ;
    ========================================= */

    document.addEventListener('keydown', event => {
        if (
            event.ctrlKey &&
            event.shiftKey &&
            event.code === 'Semicolon'
        ) {
            event.preventDefault();

            const root = document.documentElement;

            root.classList.toggle('terminal-ui');

            if (root.classList.contains('terminal-ui')) {
                sessionStorage.removeItem(
                    'terminal-ui-disabled'
                );
            } else {
                sessionStorage.setItem(
                    'terminal-ui-disabled',
                    '1'
                );
            }
        }
    });

    /* =========================================
       INITIALIZATION
    ========================================= */

    install();

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            startObserver,
            { once: true }
        );
    } else {
        startObserver();
    }

    // Reinstall styles if the app modifies document head.
    const rootObserver = new MutationObserver(() => {
        install();
    });

    rootObserver.observe(document.documentElement, {
        childList: true
    });

    console.info(
        `[Terminal AI] v${VERSION} loaded for ${SITE}`
    );

})();
