// ==UserScript==
// @name         Gemini Stop Auto Scroll on Send - Keep Scroll Position
// @namespace    local
// @version      1.0.0
// @description  Stops Google Gemini chat from jumping to the bottom after you send a message. Keeps your scroll position so you can keep reading long responses. Tampermonkey and Violentmonkey compatible.
// @author       local
// @match        https://gemini.google.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gemini.google.com
// @tag          gemini
// @tag          google-gemini
// @tag          auto-scroll
// @tag          scroll
// @tag          chat
// @tag          productivity
// @tag          tampermonkey
// @tag          userscript
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // ponytail: fixed hold window. Gemini's own scroll may fire later while a reply streams; raise HOLD_MS if it still jumps.
  const HOLD_MS = 6000;      // block programmatic scrolling for this long after send
  const USER_GRACE_MS = 300; // wheel/touch within this window after the jump counts as the user scrolling

  let hold = null;           // { el, top, until }
  let lastUserScroll = 0;

  function getScroller() {
    // Walk up from the last user prompt to the first element that really scrolls.
    const anchor = document.querySelector('user-query, .user-query-container, .query-content');
    for (let el = anchor; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 10) {
        const oy = getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll') return el;
      }
    }
    return document.querySelector('.chat-history-scroll-container, infinite-scroller, .chat-history')
      || document.scrollingElement;
  }

  function onSend() {
    const el = getScroller();
    if (!el) return;
    hold = { el, top: el.scrollTop, until: Date.now() + HOLD_MS };
  }

  // Send via Enter (no Shift, not during IME composition).
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    if (e.target.closest && e.target.closest('rich-textarea, .ql-editor, [contenteditable="true"]')) onSend();
  }, true);

  // Send via the send button.
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('button[aria-label*="Send" i], .send-button')) onSend();
  }, true);

  // Track real user scrolling (wheel, touch, scrollbar drag) so manual scrolls are never overridden.
  const markUser = (e) => {
    const s = getScroller();
    if (s && e.target && s.contains(e.target)) lastUserScroll = Date.now();
  };
  document.addEventListener('wheel', markUser, { capture: true, passive: true });
  document.addEventListener('touchmove', markUser, { capture: true, passive: true });
  document.addEventListener('pointerdown', markUser, { capture: true, passive: true });

  // Undo programmatic jumps to the bottom during the hold window.
  document.addEventListener('scroll', (e) => {
    if (!hold) return;
    const target = e.target === document ? document.scrollingElement : e.target;
    if (target !== hold.el) return;
    if (Date.now() > hold.until) { hold = null; return; }
    if (Date.now() - lastUserScroll < USER_GRACE_MS) { hold = null; return; } // user moved it: release
    if (Math.abs(hold.el.scrollTop - hold.top) < 2) return;
    hold.el.scrollTop = hold.top;
  }, { capture: true, passive: true });
})();
