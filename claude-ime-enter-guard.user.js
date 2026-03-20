// ==UserScript==
// @name         Claude IME Guard (Safari)
// @name:zh-cn        Claude 输入法 Enter 防误发 (Safari)
// @description:zh-cn 在 claude.ai 使用中文输入法时，防止按 Enter 确认候选字意外发送消息（Safari 适配）
// @namespace    https://github.com/taozhe6/claude-ime-enter-guard
// @version      0.3.0
// @description  Prevent accidental send when confirming IME candidates on claude.ai (Safari-friendly)
// @author       taozhe6
// @match        https://claude.ai/*
// @run-at       document-start
// @license      MIT
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const DEBUG = false;
  const log = (...args) => DEBUG && console.log("[IME-GUARD]", ...args);

  const SEND_SELECTOR = [
    'button[data-testid="send-button"]',
    'button[aria-label*="Send message" i]',
    'button[aria-label="Send" i]',
    'button[aria-label*="发送" i]',
    'form button[type="submit"]'
  ].join(",");

  const state = {
    composing: false,
    blockNextEnter: false,   // Safari: compositionend may fire before keydown; block the next Enter too
    blockSendUntil: 0,       // block click/submit triggered in the same event round
    lastEditable: null
  };

  const now = () => performance.now();
  const armSendGuard = (ms) => {
    state.blockSendUntil = Math.max(state.blockSendUntil, now() + ms);
  };
  const sendGuardActive = () => now() < state.blockSendUntil;

  const isTextInput = (el) => {
    if (!el || !(el instanceof Element)) return false;
    if (el.closest('[contenteditable="true"]')) return true;
    if (el instanceof HTMLTextAreaElement) return true;
    if (el instanceof HTMLInputElement) {
      const t = (el.type || "text").toLowerCase();
      return !["button", "submit", "reset", "checkbox", "radio", "file", "color", "range"].includes(t);
    }
    return false;
  };

  const block = (e, reason) => {
    log("block:", reason, e.type, "key=", e.key, "isComposing=", e.isComposing);
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
  };

  const markEditable = (target) => {
    if (isTextInput(target)) state.lastEditable = target;
  };

  // 1) Track composition state
  window.addEventListener("compositionstart", (e) => {
    if (!isTextInput(e.target)) return;
    state.composing = true;
    state.blockNextEnter = false;
    markEditable(e.target);
    log("compositionstart");
  }, true);

  window.addEventListener("compositionend", (e) => {
    if (!isTextInput(e.target)) return;
    state.composing = false;
    state.blockNextEnter = true;
    markEditable(e.target);
    armSendGuard(150);
    log("compositionend -> blockNextEnter=true");
  }, true);

  window.addEventListener("beforeinput", (e) => {
    if (!isTextInput(e.target)) return;
    if (e.inputType === "insertCompositionText") {
      state.composing = true;
      markEditable(e.target);
      log("beforeinput insertCompositionText");
    }
  }, true);

  window.addEventListener("blur", () => {
    state.composing = false;
  }, true);

  // 2) Intercept Enter before React handlers
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") {
      // User continues typing normally — clear the post-composition block
      if (isTextInput(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1) {
        state.blockNextEnter = false;
      }
      return;
    }

    if (!isTextInput(e.target)) return;
    markEditable(e.target);

    const plainEnter = !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (!plainEnter) return;

    const likelyImeEnter =
      state.composing ||
      e.isComposing ||
      e.keyCode === 229 ||
      e.which === 229 ||
      state.blockNextEnter;

    if (!likelyImeEnter) return;

    block(e, "ime-enter");
    state.blockNextEnter = false;
    armSendGuard(350);
  }, true);

  // 3) Also block send-button click / form submit triggered in the same round
  window.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const sendBtn = t.closest(SEND_SELECTOR);
    if (!sendBtn) return;

    if (state.composing || sendGuardActive()) {
      block(e, "send-click");
      state.blockSendUntil = 0;
    }
  }, true);

  window.addEventListener("submit", (e) => {
    if (state.composing || sendGuardActive()) {
      block(e, "form-submit");
      state.blockSendUntil = 0;
    }
  }, true);

  // 4) Patch KeyboardEvent.isComposing to help React's own handler
  try {
    const desc = Object.getOwnPropertyDescriptor(KeyboardEvent.prototype, "isComposing");
    if (desc && typeof desc.get === "function" && desc.configurable) {
      const nativeGetter = desc.get;
      Object.defineProperty(KeyboardEvent.prototype, "isComposing", {
        configurable: true,
        enumerable: desc.enumerable ?? false,
        get() {
          const nativeVal = nativeGetter.call(this);
          if (nativeVal) return true;
          // Safari fallback: treat the Enter right after compositionend as still composing
          if (this.key === "Enter" && state.blockNextEnter && isTextInput(this.target)) return true;
          return false;
        }
      });
      log("patched KeyboardEvent.isComposing");
    }
  } catch (err) {
    log("patch isComposing failed:", err);
  }
})();
