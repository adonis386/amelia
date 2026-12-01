#!/usr/bin/env python3
"""Render a state-complete mobile prototype contract as a standalone HTML runner.

The runner is deliberately a design-review surface rather than production code. It
keeps the contract visible, provides deterministic failure switches, and exposes a
small product-like phone canvas for testing the critical flow in a browser.
"""

import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]


HTML_TEMPLATE = r'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>__PRODUCT__ · Prototype Runner</title>
  <link rel="icon" href="data:,">
  <style>
    :root {
      color-scheme: light;
      --margin-canvas: #f4f0e6;
      --margin-paper: #fffdf8;
      --margin-paper-muted: #eee9dd;
      --margin-ink: #1e1f22;
      --margin-muted: #625f59;
      --margin-line: #d7d0c3;
      --margin-rust: #b94f35;
      --margin-rust-dark: #873a28;
      --margin-green: #2f6a52;
      --margin-amber: #8a5a20;
      --margin-danger: #a23d32;
      --margin-accent-lavender: #b8a5ff;
      --margin-accent-mint: #b9e7d1;
      --margin-accent-yellow: #f5d65a;
      --margin-accent-coral: #ff9b7b;
      --margin-radius: 14px;
      --margin-control-radius: 14px;
      --margin-grid: 4px;
      --margin-space-1: 4px;
      --margin-space-2: 8px;
      --margin-space-3: 12px;
      --margin-space-4: 16px;
      --margin-space-5: 20px;
      --margin-space-6: 24px;
      --margin-space-8: 32px;
      --margin-writing-font: Georgia, "Times New Roman", serif;
      --margin-interface-font: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --margin-shadow: 0 16px 40px rgba(50, 43, 32, .12);
    }

    * { box-sizing: border-box; }

    html { background: #ddd6c9; }

    body {
      margin: 0;
      min-width: 320px;
      background: var(--margin-canvas);
      color: var(--margin-ink);
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      line-height: 1.45;
    }

    button, input, select, textarea { font: inherit; }

    button, select { min-height: 44px; }

    button {
      border: 1px solid var(--margin-line);
      border-radius: var(--margin-control-radius);
      padding: 10px 15px;
      background: var(--margin-paper);
      color: var(--margin-ink);
      cursor: pointer;
      transition: background .16s ease, border-color .16s ease, color .16s ease, transform .16s ease;
    }

    button:hover { border-color: var(--margin-rust); background: #fff8ef; }
    button:active { transform: translateY(1px); }
    button:focus-visible, select:focus-visible, textarea:focus-visible {
      outline: 3px solid rgba(185, 79, 53, .32);
      outline-offset: 3px;
    }

    button.primary { border-color: var(--margin-rust); background: var(--margin-rust); color: #fffdf8; }
    button.primary:hover { background: var(--margin-rust-dark); border-color: var(--margin-rust-dark); }
    button.quiet { border-color: transparent; background: transparent; padding-inline: 8px; }
    button.danger { color: var(--margin-danger); border-color: #d8aaa1; }
    button:disabled { cursor: not-allowed; opacity: .48; transform: none; }

    .app-shell { max-width: 1440px; margin: 0 auto; padding: var(--margin-space-6); }

    .topbar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
      margin-bottom: 22px;
    }

    .eyebrow {
      margin: 0 0 5px;
      color: var(--margin-rust-dark);
      font-size: 12px;
      font-weight: 750;
      letter-spacing: .12em;
      text-transform: uppercase;
    }

    h1, h2, h3, .phone-heading, .prose, .prompt-copy {
      font-family: var(--margin-writing-font, Georgia, "Times New Roman", serif);
      font-weight: 500;
    }

    h1 { margin: 0; font-size: clamp(26px, 4vw, 42px); letter-spacing: -.035em; }

    .topbar-copy { max-width: 760px; }
    .topbar-copy p:last-child { margin: 8px 0 0; color: var(--margin-muted); }

    .evidence-badge {
      flex: 0 0 auto;
      border: 1px solid var(--margin-line);
      border-radius: 999px;
      padding: 9px 13px;
      background: rgba(255, 253, 248, .72);
      color: var(--margin-muted);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .04em;
      text-transform: uppercase;
    }

    .workspace {
      display: grid;
      grid-template-columns: minmax(350px, 480px) minmax(0, 1fr);
      align-items: start;
      gap: 24px;
    }

    .phone-stage, .inspector {
      border: 1px solid var(--margin-line);
      background: rgba(255, 253, 248, .56);
      box-shadow: var(--margin-shadow);
    }

    .phone-stage { display: grid; place-items: center; min-height: 820px; padding: var(--margin-space-8); }

    .phone-frame {
      width: min(100%, 390px);
      overflow: hidden;
      border: 8px solid #242326;
      border-radius: 34px;
      background: var(--margin-paper);
      box-shadow: 0 18px 32px rgba(33, 28, 22, .2);
    }

    .phone-chrome {
      height: 26px;
      background: #242326;
      color: #fffdf8;
      font-size: 10px;
      letter-spacing: .04em;
      text-align: center;
    }

    .phone-body {
      position: relative;
      min-height: 720px;
      background:
        radial-gradient(circle at 88% 8%, color-mix(in srgb, var(--margin-rust) 10%, transparent), transparent 24%),
        var(--margin-paper);
    }
    .phone-screen { min-height: 720px; padding: var(--margin-space-5) var(--margin-space-4) var(--margin-space-3); }

    .phone-nav {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 8px;
      min-height: 56px;
      padding-inline: 2px;
    }

    .phone-nav > :first-child { justify-self: start; }
    .phone-nav > :last-child { justify-self: end; }
    .nav-title { font-size: 16px; font-weight: 650; letter-spacing: -.01em; text-align: left; }
    .phone-nav button { min-height: 44px; border-color: transparent; background: transparent; padding-inline: 5px; color: var(--margin-muted); font-size: 13px; }

    .phone-content { display: flex; min-height: calc(720px - 56px); flex-direction: column; padding: var(--margin-space-8) var(--margin-grid) var(--margin-space-5); }
    .today-hero { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--margin-space-4); }
    .today-hero-copy { min-width: 0; }
    .today-mark {
      position: relative;
      display: grid;
      flex: 0 0 62px;
      place-items: center;
      width: 62px;
      height: 62px;
      margin-top: 2px;
      border: 1px solid var(--margin-rust);
      border-radius: 50%;
      color: var(--margin-rust-dark);
      transform: rotate(-9deg);
    }
    .today-mark::before {
      position: absolute;
      inset: 6px -5px 6px 5px;
      border: 1px solid var(--margin-rust);
      border-left-color: transparent;
      border-radius: 50%;
      content: "";
      opacity: .55;
    }
    .today-mark span { font-family: var(--margin-writing-font, Georgia, "Times New Roman", serif); font-size: 20px; }
    .phone-heading { margin: 0; font-size: clamp(36px, 9vw, 50px); line-height: .98; letter-spacing: -.055em; text-wrap: balance; }
    .phone-heading.compact { font-size: 28px; }
    .phone-kicker { margin: 0 0 10px; color: var(--margin-rust-dark); font-size: 12px; font-weight: 650; letter-spacing: .02em; }
    .phone-lede { max-width: 31ch; margin: 16px 0 0; color: var(--margin-muted); font-size: 16px; line-height: 1.48; }

    .surface-block {
      margin-top: var(--margin-space-6);
      border: 1px solid var(--margin-line);
      border-radius: var(--margin-radius);
      padding: var(--margin-space-4);
      background: var(--margin-paper);
    }

    .surface-block.muted { background: var(--margin-paper-muted); }
    .surface-block h3 { margin: 0; font-size: 22px; line-height: 1.12; }
    .surface-block p { margin: 8px 0 0; color: var(--margin-muted); font-size: 13px; }
    .surface-block p.prose { color: var(--margin-ink); font-size: 20px; line-height: 1.44; }

    .prompt-sheet {
      position: relative;
      border-top: 1px solid var(--margin-line);
      border-bottom: 1px solid var(--margin-line);
      border-radius: 0;
      padding: var(--margin-space-4) 0 var(--margin-space-5) var(--margin-space-4);
      background: transparent;
    }
    .prompt-sheet::before {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 3px;
      background: var(--margin-rust);
      content: "";
      opacity: .78;
    }
    .prompt-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--margin-muted); font-size: 12px; }
    .prompt-meta strong { color: var(--margin-rust-dark); font-weight: 700; }
    .prompt-copy { max-width: 23ch; margin: 12px 0 0; font-size: 25px; line-height: 1.18; text-wrap: pretty; }
    .button-stack { display: grid; gap: var(--margin-space-2); margin-top: var(--margin-space-4); }
    .prompt-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; }
    .prompt-actions button { width: auto; }
    .prompt-actions button.primary { flex: 0 1 auto; min-width: 148px; box-shadow: 0 6px 16px color-mix(in srgb, var(--margin-rust) 24%, transparent); }
    .prompt-actions button:not(.primary) { border-color: transparent; padding-inline: 0; background: transparent; text-decoration: underline; text-decoration-color: var(--margin-line); text-underline-offset: 5px; }
    .prompt-actions button:not(.primary):hover { border-color: transparent; background: transparent; color: var(--margin-rust-dark); text-decoration-color: var(--margin-rust); }
    .button-row { display: flex; flex-wrap: wrap; gap: var(--margin-space-2); margin-top: var(--margin-space-4); }
    .button-row > button { flex: 1 1 130px; }

    .notice {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      margin-top: 16px;
      border-left: 3px solid var(--margin-amber);
      padding: 10px 0 10px 12px;
      color: var(--margin-amber);
      font-size: 13px;
    }

    .notice.success { border-left-color: var(--margin-green); color: var(--margin-green); }
    .notice.failure { border-left-color: var(--margin-danger); color: var(--margin-danger); }
    .notice strong { display: block; color: currentColor; }
    .notice span { display: block; color: var(--margin-muted); }

    .meta-line { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 14px; color: var(--margin-muted); font-size: 12px; }
    .meta-line span + span { border-left: 1px solid var(--margin-line); padding-left: 12px; }
    .writing-field { display: grid; gap: 9px; margin-top: 18px; }
    .writing-field label { color: var(--margin-muted); font-size: 12px; font-weight: 700; }
    .writing-field textarea { width: 100%; min-height: 260px; resize: vertical; border: 0; border-bottom: 1px solid var(--margin-line); border-radius: 0; padding: 4px 0 14px; background: transparent; color: var(--margin-ink); font-family: var(--margin-writing-font, Georgia, "Times New Roman", serif); font-size: 21px; line-height: 1.5; }
    .writing-field textarea::placeholder { color: #9b958b; }
    .writing-field textarea:focus { outline: none; border-bottom-color: var(--margin-rust); }
    .small-copy { color: var(--margin-muted); font-size: 12px; }

    .tab-bar { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: auto; border-top: 1px solid var(--margin-line); padding-top: 12px; }
    .tab-bar button { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 58px; border-color: transparent; background: transparent; color: var(--margin-muted); font-size: 12px; }
    .tab-bar button::after { width: 4px; height: 4px; border-radius: 50%; background: transparent; content: ""; }
    .tab-bar button.active { color: var(--margin-rust-dark); font-weight: 700; }
    .tab-bar button.active::after { background: var(--margin-rust); }
    .tab-icon { display: inline-grid; place-items: center; width: 20px; height: 20px; }
    .tab-icon svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }

    .page-row { display: grid; gap: 4px; width: 100%; margin-top: 18px; border: 1px solid var(--margin-line); border-radius: var(--margin-radius); padding: 14px; background: var(--margin-paper); text-align: left; }
    .page-row strong { font-family: var(--margin-writing-font, Georgia, "Times New Roman", serif); font-size: 19px; font-weight: 500; }
    .page-row span { color: var(--margin-muted); font-size: 12px; }
    .page-row:hover { border-color: var(--margin-rust); }
    .detail-prose { margin-top: 22px; white-space: pre-wrap; font-family: var(--margin-writing-font, Georgia, "Times New Roman", serif); font-size: 20px; line-height: 1.56; }

    .inspector { min-width: 0; padding: 22px; }
    .inspector-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; }
    .inspector-head h2 { margin: 0; font-size: 27px; letter-spacing: -.03em; }
    .inspector-head p { margin: 5px 0 0; color: var(--margin-muted); font-size: 13px; }
    .reset-button { flex: 0 0 auto; }
    .inspector-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 20px; }
    .inspector-card { min-width: 0; border: 1px solid var(--margin-line); border-radius: var(--margin-radius); padding: 16px; background: rgba(255, 253, 248, .76); }
    .inspector-card.full { grid-column: 1 / -1; }
    .inspector-card h3 { margin: 0; font-size: 18px; }
    .inspector-card > p { margin: 7px 0 0; color: var(--margin-muted); font-size: 12px; }
    .state-chip { display: inline-flex; align-items: center; gap: 7px; margin-top: 12px; border: 1px solid var(--margin-rust); border-radius: 999px; padding: 7px 10px; color: var(--margin-rust-dark); font-size: 12px; font-weight: 750; }
    .state-chip::before { width: 7px; height: 7px; border-radius: 50%; background: var(--margin-rust); content: ""; }
    .detail-list { display: grid; gap: 9px; margin: 14px 0 0; }
    .detail-list dt { color: var(--margin-muted); font-size: 11px; font-weight: 750; letter-spacing: .05em; text-transform: uppercase; }
    .detail-list dd { margin: 2px 0 0; font-size: 13px; }
    .contract-control { display: grid; gap: 8px; margin-top: 14px; }
    .contract-control label { color: var(--margin-muted); font-size: 12px; font-weight: 750; }
    .contract-control select { width: 100%; border: 1px solid var(--margin-line); border-radius: 10px; padding: 10px; background: var(--margin-paper); color: var(--margin-ink); }
    .toggle-list { display: grid; gap: 8px; margin-top: 14px; }
    .toggle { display: flex; align-items: flex-start; gap: 9px; color: var(--margin-ink); font-size: 13px; }
    .toggle input { width: 18px; height: 18px; margin: 2px 0 0; accent-color: var(--margin-rust); }
    .edge-list, .log-list { display: grid; gap: 8px; margin: 14px 0 0; padding: 0; list-style: none; }
    .edge-list button { width: 100%; border-radius: 10px; padding: 10px 12px; text-align: left; }
    .edge-list button span { display: block; color: var(--margin-muted); font-size: 11px; }
    .log-list { max-height: 190px; overflow: auto; }
    .log-list li { border-left: 2px solid var(--margin-line); padding-left: 9px; color: var(--margin-muted); font-size: 12px; }
    .log-list li strong { color: var(--margin-ink); font-weight: 650; }
    .metric-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 14px; }
    .metric { border: 1px solid var(--margin-line); border-radius: 10px; padding: 10px; background: var(--margin-canvas); }
    .metric strong { display: block; font-size: 20px; font-weight: 650; }
    .metric span { display: block; margin-top: 3px; color: var(--margin-muted); font-size: 11px; }
    .source-note { margin-top: 20px; color: var(--margin-muted); font-size: 11px; overflow-wrap: anywhere; }

    .overlay-scrim { position: absolute; inset: 0; display: grid; align-items: end; background: rgba(30, 31, 34, .32); z-index: 3; }
    .overlay-sheet { border-top: 1px solid var(--margin-line); border-radius: 20px 20px 0 0; padding: 22px 18px 26px; background: var(--margin-paper); box-shadow: 0 -12px 28px rgba(33, 28, 22, .16); }
    .overlay-sheet h3 { margin: 0; font-size: 23px; }
    .overlay-sheet p { margin: 8px 0 0; color: var(--margin-muted); font-size: 13px; }

    .runner-footnote { margin-top: 18px; color: var(--margin-muted); font-size: 11px; }

    @media (max-width: 920px) {
      .workspace { grid-template-columns: 1fr; }
      .phone-stage { min-height: 0; }
    }

    @media (max-width: 560px) {
      .app-shell { padding: 14px; }
      .topbar { display: block; }
      .evidence-badge { display: inline-flex; margin-top: 13px; }
      .phone-stage { padding: 12px; }
      .phone-frame { border-width: 6px; border-radius: 26px; }
      .phone-screen, .phone-body { min-height: 680px; }
      .phone-screen { padding-inline: 14px; }
      .phone-content { min-height: calc(680px - 56px); }
      .inspector { padding: 16px; }
      .inspector-grid { grid-template-columns: 1fr; }
      .inspector-card.full { grid-column: auto; }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
    }

    .reduced-motion *, .reduced-motion *::before, .reduced-motion *::after { scroll-behavior: auto !important; transition: none !important; animation: none !important; }

    /* The product preview is intentionally free of the QA shell. Add ?inspect=1 for the bench. */
    body.preview-mode { background: var(--margin-canvas); }
    body.preview-mode .app-shell { max-width: none; min-height: 100dvh; padding: 0; }
    body.preview-mode .topbar, body.preview-mode .inspector { display: none; }
    body.preview-mode .workspace { display: block; width: 100%; }
    body.preview-mode .phone-stage { min-height: 100dvh; border: 0; background: transparent; box-shadow: none; padding: var(--margin-space-8) var(--margin-space-4) var(--margin-space-6); }
    body.preview-mode .phone-frame { width: min(100%, 390px); border: 1px solid var(--margin-line); border-radius: 28px; box-shadow: 0 24px 70px rgba(50, 43, 32, .16); }
    body.preview-mode .phone-chrome { display: none; }
    body.preview-mode .phone-body, body.preview-mode .phone-screen { min-height: 720px; }
    body.preview-mode .preview-access { display: block; }
    body.inspect-mode .preview-access { display: none; }
    .preview-access { display: none; max-width: 390px; margin: 0 auto; padding: 0 16px 24px; text-align: center; }
    .preview-access a, .mode-toggle { color: var(--margin-muted); font-size: 12px; text-decoration: underline; text-underline-offset: 3px; }
    .mode-toggle { display: inline-block; margin-top: 11px; }

    .button-stack button { width: 100%; border-radius: 0; border-width: 0 0 1px; border-color: var(--margin-line); padding-inline: 0; background: transparent; text-align: left; }
    .button-stack button.primary { border-width: 1px; border-radius: var(--margin-control-radius); padding-inline: 15px; background: var(--margin-rust); color: var(--margin-paper); text-align: center; }
    .button-stack button:not(.primary):hover { background: transparent; color: var(--margin-rust-dark); }
    .prompt-sheet { margin-top: var(--margin-space-8); border-top: 1px solid var(--margin-line); border-bottom: 1px solid var(--margin-line); padding: var(--margin-space-4) 0 var(--margin-space-5) var(--margin-space-4); background: transparent; }
    .prompt-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; }
    .prompt-actions button { width: auto; }
    .prompt-actions button.primary { min-width: 148px; box-shadow: 0 6px 16px color-mix(in srgb, var(--margin-rust) 24%, transparent); }
    .prompt-actions button:not(.primary) { border-color: transparent; padding-inline: 0; background: transparent; text-decoration: underline; text-decoration-color: var(--margin-line); text-underline-offset: 5px; }
    .surface-block { border: 0; border-radius: 0; padding: 0; background: transparent; }
    .surface-block.muted { border-top: 1px solid var(--margin-line); border-bottom: 1px solid var(--margin-line); border-radius: 0; padding: var(--margin-space-4) 0; background: transparent; }
    .prompt-sheet { margin-top: var(--margin-space-8); border-top: 1px solid var(--margin-line); border-bottom: 1px solid var(--margin-line); border-radius: 0; padding: var(--margin-space-4) 0 var(--margin-space-5) var(--margin-space-4); background: transparent; }
    .prompt-sheet::before { position: absolute; top: 0; bottom: 0; left: 0; width: 3px; background: var(--margin-rust); content: ""; opacity: .78; }
    .prompt-actions button { width: auto; }
    .phone-content > .surface-block:first-of-type { margin-top: var(--margin-space-8); }
    .phone-content > .surface-block h3 { max-width: 28ch; }

    /* Reference-rich modular direction: color and density are structural, not decoration. */
    body.reference-rich .phone-body {
      background: var(--margin-canvas);
    }
    body.reference-rich .phone-screen {
      padding: 12px 12px 10px;
    }
    body.reference-rich .phone-nav {
      min-height: 48px;
      padding-inline: 4px;
    }
    body.reference-rich .phone-nav .nav-title {
      font-size: 15px;
      font-weight: 760;
    }
    body.reference-rich .phone-content {
      gap: 12px;
      padding: 14px 2px 8px;
    }
    body.reference-rich .today-hero {
      align-items: stretch;
      gap: 12px;
      border-radius: 24px;
      padding: 18px;
      background: var(--margin-accent-lavender);
    }
    body.reference-rich .today-hero-copy {
      display: grid;
      align-content: space-between;
      min-height: 150px;
    }
    body.reference-rich .phone-kicker {
      color: var(--margin-ink);
      font-size: 11px;
      letter-spacing: .08em;
      text-transform: uppercase;
    }
    body.reference-rich .phone-heading {
      max-width: 7ch;
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: clamp(31px, 8vw, 44px);
      font-weight: 780;
      letter-spacing: -.065em;
      line-height: .94;
    }
    body.reference-rich .phone-lede {
      max-width: 27ch;
      margin-top: 10px;
      color: color-mix(in srgb, var(--margin-ink) 72%, transparent);
      font-size: 13px;
      line-height: 1.35;
    }
    body.reference-rich .today-mark {
      flex-basis: 74px;
      width: 74px;
      height: 74px;
      align-self: flex-start;
      margin: -4px -4px 0 0;
      border: 0;
      border-radius: 24px;
      background: var(--margin-accent-yellow);
      color: var(--margin-ink);
      transform: rotate(6deg);
    }
    body.reference-rich .today-mark::before { display: none; }
    body.reference-rich .today-mark span {
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 25px;
      font-weight: 800;
    }
    body.reference-rich .surface-block {
      margin-top: 0;
      border: 0;
      border-radius: 22px;
      padding: 16px;
      background: var(--margin-paper);
      box-shadow: 0 5px 0 color-mix(in srgb, var(--margin-ink) 10%, transparent);
    }
    body.reference-rich .surface-block h3 {
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 20px;
      font-weight: 760;
      letter-spacing: -.03em;
    }
    body.reference-rich .surface-block p.prose {
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 15px;
      line-height: 1.4;
    }
    body.reference-rich .prompt-sheet {
      border: 0;
      border-radius: 22px;
      padding: 17px;
      background: var(--margin-accent-yellow);
    }
    body.reference-rich .prompt-sheet::before { display: none; }
    body.reference-rich .prompt-meta,
    body.reference-rich .prompt-meta strong {
      color: var(--margin-ink);
    }
    body.reference-rich .prompt-copy {
      max-width: 18ch;
      margin-top: 11px;
      font-family: var(--margin-interface-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 22px;
      font-weight: 750;
      letter-spacing: -.035em;
    }
    body.reference-rich .prompt-actions button.primary {
      border-color: var(--margin-ink);
      background: var(--margin-ink);
      box-shadow: none;
    }
    body.reference-rich .prompt-actions button:not(.primary) {
      color: var(--margin-ink);
      text-decoration-color: color-mix(in srgb, var(--margin-ink) 40%, transparent);
    }
    body.reference-rich .surface-block.muted {
      border: 0;
      border-radius: 22px;
      padding: 16px;
      background: var(--margin-accent-mint);
    }
    body.reference-rich .tab-bar {
      gap: 2px;
      border: 0;
      border-radius: 22px;
      padding: 4px;
      background: var(--margin-ink);
    }
    body.reference-rich .tab-bar button {
      min-height: 48px;
      border-radius: 17px;
      color: rgba(255,255,255,.7);
    }
    body.reference-rich .tab-bar button.active {
      background: var(--margin-paper);
      color: var(--margin-ink);
    }
    body.reference-rich .tab-bar button.active::after { display: none; }
</style>
  <style id="contract-theme">__THEME_STYLE__</style>
</head>
<body>
  <main class="app-shell" data-prototype-runner="mobile-design-os">
    <header class="topbar">
      <div class="topbar-copy">
        <p class="eyebrow">Mobile Design OS · Prototype bench</p>
        <h1>__PRODUCT__ / clickable behavior review</h1>
        <p>Review the product surface on the left; inspect contract states, transitions, and deterministic failures on the right.</p>
      </div>
      <div class="evidence-badge">Structure only · runtime evidence not tested</div>
    </header>

    <section class="workspace" aria-label="Prototype review workspace">
      <section class="phone-stage" aria-label="Phone prototype canvas">
        <div class="phone-frame">
          <div class="phone-chrome" aria-hidden="true">behavior review</div>
          <div class="phone-body">
            <div id="phone-screen" class="phone-screen"></div>
          </div>
        </div>
      </section>

      <aside class="inspector" aria-label="Prototype contract inspector">
        <div class="inspector-head">
          <div>
            <p class="eyebrow">Contract inspector</p>
            <h2 id="inspector-title">Current UI state</h2>
            <p id="inspector-subtitle">Choose a product action or jump to a contract node.</p>
            <a id="mode-toggle" class="mode-toggle" href="?">Product preview</a>
          </div>
          <button id="reset-runner" class="reset-button" type="button">Reset</button>
        </div>
        <div id="inspector-content"></div>
        <p class="source-note">Generated from <span id="source-paths"></span>. This runner demonstrates interaction intent and recovery boundaries; it is not a production app or device accessibility proof.</p>
      </aside>
    </section>
    <p id="preview-access" class="preview-access"><a id="preview-mode-link" href="?inspect=1">Open behavior inspector</a></p>
  </main>

  <script id="prototype-data" type="application/json">__PROTOTYPE_DATA__</script>
  <script id="ui-design-data" type="application/json">__UI_DATA__</script>
  <script id="design-system-data" type="application/json">__DESIGN_SYSTEM_DATA__</script>
  <script>
    const prototype = JSON.parse(document.getElementById('prototype-data').textContent);
    const uiDesign = JSON.parse(document.getElementById('ui-design-data').textContent);
    const designSystem = JSON.parse(document.getElementById('design-system-data').textContent);
    const inspectMode = new URLSearchParams(window.location.search).get('inspect') === '1';
    document.body.classList.add(inspectMode ? 'inspect-mode' : 'preview-mode');
    document.documentElement.dataset.designSystem = designSystem.meta?.productName || '';
    const visualLock = designSystem.visualLock || {};
    document.documentElement.dataset.visualLock = visualLock.status || 'missing';
    document.body.dataset.themeVariant = visualLock.themeVariant || 'unlocked';
    if (visualLock.themeVariant === 'reference-rich-modular') document.body.classList.add('reference-rich');
    const modeToggle = document.getElementById('mode-toggle');
    const previewModeLink = document.getElementById('preview-mode-link');
    if (modeToggle) {
      modeToggle.href = inspectMode ? './' : '?inspect=1';
      modeToggle.textContent = inspectMode ? 'Product preview' : 'Inspect behavior';
    }
    if (previewModeLink) previewModeLink.href = '?inspect=1';
    const phoneScreen = document.getElementById('phone-screen');
    const inspectorContent = document.getElementById('inspector-content');
    const sourcePaths = document.getElementById('source-paths');
    const productName = prototype.meta?.productName || 'Mobile app';
    const nodes = Array.isArray(prototype.nodes) ? prototype.nodes : [];
    const transitions = Array.isArray(prototype.transitions) ? prototype.transitions : [];
    const nodeById = Object.fromEntries(nodes.map((node) => [node.id, node]));
    const transitionsByFrom = transitions.reduce((groups, transition) => {
      (groups[transition.fromNodeId] ||= []).push(transition);
      return groups;
    }, {});
    const uiScreens = Array.isArray(uiDesign.screens) ? uiDesign.screens : [];
    const stateByKey = {};
    uiScreens.forEach((screen) => {
      (screen.stateSpecs || []).forEach((state) => {
        stateByKey[screen.sourceScreenId + ':' + state.stateId] = state;
      });
    });

    const samplePage = 'The room was quiet enough to hear the first thought arrive. I left it on the page without asking it to become anything else.';
    const behavior = {
      currentNodeId: nodes[0]?.id || '',
      draftText: '',
      pageText: '',
      hasPage: false,
      promptUsed: false,
      overlay: null,
      reduceMotion: false,
      failures: { save: false, index: false, permission: false, delete: false },
      log: ['Runner ready. Runtime evidence is not claimed.']
    };

    function escapeHtml(value) {
      return String(value ?? '').replace(/[&<>'"]/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
      }[character]));
    }

    function currentNode() { return nodeById[behavior.currentNodeId] || nodes[0] || {}; }
    function currentScreen() { return uiScreens.find((screen) => screen.sourceScreenId === currentNode().screenId) || {}; }
    function currentState() { return stateByKey[currentNode().screenId + ':' + currentNode().stateId] || {}; }
    function stateFor(screenId, stateId) { return nodes.find((node) => node.screenId === screenId && node.stateId === stateId); }
    function screenName(node = currentNode()) {
      return uiScreens.find((screen) => screen.sourceScreenId === node.screenId)?.name || node.screenId || 'Screen';
    }
    function stateLabel(node = currentNode()) { return node.stateId || 'Unknown state'; }
    function isState(stateId, node = currentNode()) { return node.stateId === stateId; }
    function wordCount(text) { return text.trim() ? text.trim().split(/\s+/).length : 0; }
    function shortText(text, limit = 90) {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      return clean.length > limit ? clean.slice(0, limit - 1) + '…' : clean;
    }
    function addLog(message) {
      behavior.log.unshift(message);
      behavior.log = behavior.log.slice(0, 14);
    }
    function findState(screenId, stateId, fallback = '') {
      return stateFor(screenId, stateId)?.id || fallback || nodes[0]?.id || '';
    }
    function navigate(nodeId, reason) {
      if (!nodeById[nodeId]) return;
      behavior.currentNodeId = nodeId;
      behavior.overlay = null;
      addLog((reason ? reason + ' · ' : '') + screenName(nodeById[nodeId]) + ' / ' + stateLabel(nodeById[nodeId]));
      renderAll();
    }
    function button(action, label, variant = '') {
      return '<button type="button" data-action="' + escapeHtml(action) + '" class="' + variant + '">' + escapeHtml(label) + '</button>';
    }
    function notice(title, body, variant = '') {
      return '<div class="notice ' + variant + '" role="status"><div><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(body) + '</span></div></div>';
    }
    function nav(title, leadingAction, leadingLabel, trailingAction, trailingLabel) {
      const leading = leadingAction ? button(leadingAction, leadingLabel || 'Back', 'quiet') : '<span aria-hidden="true"></span>';
      const trailing = trailingAction ? button(trailingAction, trailingLabel || 'Settings', 'quiet') : '<span aria-hidden="true"></span>';
      return '<div class="phone-nav">' + leading + '<div class="nav-title">' + escapeHtml(title) + '</div>' + trailing + '</div>';
    }
    function svgIcon(name) {
      const paths = {
        today: '<path d="M3.5 10.5 12 3l8.5 7.5v8a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18.5z"/><path d="M8.5 20v-5.5h7V20"/>',
        volume: '<path d="M4 5.5h16M4 10h16M4 14.5h16M4 19h10"/><path d="M17 16.5 19 18.5l3-3"/>',
      };
      return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || paths.today) + '</svg>';
    }
    function tabButton(action, label, iconName, active) {
      return '<button type="button" data-action="' + escapeHtml(action) + '" class="' + (active ? 'active' : '') + '"' + (active ? ' aria-current="page"' : '') + '><span class="tab-icon">' + svgIcon(iconName) + '</span><span>' + escapeHtml(label) + '</span></button>';
    }
    function tabs(active) {
      return '<nav class="tab-bar" aria-label="Main navigation">' +
        tabButton('today', active === 'today' ? 'Today · selected' : 'Today', 'today', active === 'today') +
        tabButton('volume', active === 'volume' ? 'Volume · selected' : 'Volume', 'volume', active === 'volume') +
        '</nav>';
    }

    function renderToday(node, state) {
      const promptState = isState('ST3', node) ? notice('Prompt unavailable', 'A blank page is ready. You can start without waiting.', 'failure') :
        isState('ST2', node) ? notice('Preparing a prompt', 'Blank page remains available while this region loads.', '') : '';
      const hasDraft = Boolean(behavior.draftText && !behavior.hasPage);
      let primary = '';
      if (isState('ST8', node) || hasDraft) {
        primary = '<section class="surface-block"><p class="phone-kicker">Retained draft</p><h3>Your words are still here.</h3><p class="prose">' + escapeHtml(shortText(behavior.draftText || samplePage, 155)) + '</p><div class="meta-line"><span>Saved on this iPhone</span><span>Draft · ' + wordCount(behavior.draftText || samplePage) + ' words</span></div><div class="button-row">' + button('resume', 'Resume', 'primary') + button('blank', 'Start fresh') + '</div></section>';
      } else if (isState('ST17', node)) {
        primary = '<section class="surface-block"><p class="phone-kicker">Welcome back</p><h3>Your pages are still here.</h3><p>Nothing to repair and no score to catch up. Begin a page or look through Volume.</p><div class="button-row">' + button('blank', 'Start writing', 'primary') + button('volume', 'Open Volume') + '</div></section>';
      } else {
        const prompt = isState('ST4', node) ? 'A small page can hold the thought before it has a destination.' : 'Write for five minutes.';
        primary = '<section class="surface-block prompt-sheet"><div class="prompt-meta"><strong>' + (isState('ST3', node) ? 'Prompt unavailable' : 'A quiet starting point') + '</strong><span>01 / 01</span></div><p class="prompt-copy">' + escapeHtml(prompt) + '</p>' + promptState + '<div class="button-stack prompt-actions">' + (isState('ST3', node) ? button('prompt-retry', 'Retry prompt') : button('prompt', 'Use this prompt', 'primary')) + button('blank', 'Start a blank page') + '</div></section>';
      }
      const context = isState('ST18', node) ? '<div class="meta-line"><span>Reminders off</span><span>Writing is unaffected</span></div>' : isState('ST19', node) ? '<div class="meta-line"><span>Reminder scheduled</span><span>Tomorrow · 08:00</span></div>' : isState('ST20', node) ? notice('Reminders are off', 'You can keep writing; this setting does not change your pages.', '') : '';
      const rhythm = behavior.hasPage ? '<section class="surface-block muted"><p class="phone-kicker">Volume 01</p><h3>One page is here.</h3><div class="meta-line"><span>1 page written</span><span>Local pages</span></div></section>' : '<section class="surface-block muted"><p class="phone-kicker">Your Volume</p><h3>Nothing to catch up on.</h3><p>One page is enough to begin. Your writing stays local on this iPhone.</p><div class="meta-line"><span>0 pages</span><span>Private by default</span></div><div class="button-row">' + button('volume', 'View Volume') + '</div></section>';
      return nav('Today', '', '', 'settings', 'Settings') + '<div class="phone-content"><section class="today-hero"><div class="today-hero-copy"><p class="phone-kicker">' + escapeHtml(productName) + ' · Today</p><h2 class="phone-heading">Today.</h2><p class="phone-lede">A private place to begin, continue, or simply leave a thought.</p></div><div class="today-mark" aria-hidden="true"><span>01</span></div></section>' + primary + context + rhythm + tabs('today') + '</div>';
    }

    function renderEditor(node, state) {
      const status = isState('ST10', node) ? notice('Save failed', 'Your words are still here. Retry when ready or export the text.', 'failure') :
        isState('ST9', node) ? notice('Offline', 'Drafts and pages still save on this iPhone.', '') :
        isState('ST11', node) ? notice('Page saved', 'Saved on this iPhone. The page is now in Volume.', 'success') :
        isState('ST7', node) ? notice('Draft saved', 'Saved on this iPhone. You can keep writing.', 'success') :
        isState('ST6', node) ? notice('Saving draft', 'Saving draft on this iPhone…', '') :
        isState('ST21', node) ? notice('Discard needs confirmation', 'The draft is retained until you confirm the irreversible action.', '') : '';
      const hasText = Boolean(behavior.draftText.trim());
      const saveDisabled = !hasText && isState('ST5', node) ? ' disabled' : '';
      const savedSheet = isState('ST11', node) ? '<section class="surface-block muted"><p class="phone-kicker">Page added</p><h3>One page, kept here.</h3><p class="prose">' + escapeHtml(shortText(behavior.pageText || behavior.draftText || samplePage, 180)) + '</p><div class="meta-line"><span>Saved on this iPhone</span><span>' + wordCount(behavior.pageText || behavior.draftText || samplePage) + ' words</span></div><div class="button-row">' + button('volume', 'Open Volume', 'primary') + button('done', 'Done') + '</div></section>' : '';
      const editContext = behavior.promptUsed ? '<div class="surface-block muted"><p class="phone-kicker">Optional prompt</p><p>Keep the prompt nearby, or let the page move in its own direction.</p></div>' : '';
      const failureAction = isState('ST10', node) ? button('retry-save', 'Retry save', 'primary') + button('export-text', 'Export text') : '';
      return nav('Editor', 'close', 'Close', '', '') + '<div class="phone-content"><p class="phone-kicker">' + (behavior.hasPage ? 'Edit page' : 'New page') + '</p><h2 class="phone-heading compact">Start anywhere.</h2>' + editContext + '<div class="writing-field"><label for="draft-text">Page text</label><textarea id="draft-text" aria-label="Page text" placeholder="Write the first sentence…">' + escapeHtml(behavior.draftText) + '</textarea><span class="small-copy">' + (hasText ? wordCount(behavior.draftText) + ' words · local draft' : 'Write something to save') + '</span></div>' + status + '<div class="button-row"><button type="button" data-action="save" class="primary"' + saveDisabled + '>Save page</button>' + button('close', 'Close and keep draft') + '</div>' + failureAction + savedSheet + '</div>';
    }

    function renderVolume(node, state) {
      const failed = isState('ST16', node) || behavior.failures.index;
      const stateNotice = failed ? notice('Volume index unavailable', 'Your local page remains intact. Retry the index or return to Today.', 'failure') : '';
      const page = behavior.hasPage ? '<button type="button" class="page-row" data-action="open-page"><strong>Today, just now</strong><span>' + escapeHtml(shortText(behavior.pageText || samplePage, 130)) + '</span><span>' + wordCount(behavior.pageText || samplePage) + ' words · Saved on this iPhone</span></button>' : '<section class="surface-block"><p class="phone-kicker">No pages yet</p><h3>Your volume starts with one page.</h3><p>There is no debt to catch up on. Start whenever the page feels useful.</p><div class="button-row">' + button('start', 'Start writing', 'primary') + '</div></section>';
      const retry = failed ? '<div class="button-row">' + button('index-retry', 'Retry index', 'primary') + button('today', 'Return to Today') + '</div>' : '';
      return nav('Volume', 'today', 'Today', '', '') + '<div class="phone-content"><p class="phone-kicker">Local pages</p><h2 class="phone-heading">Volume 01.</h2><p class="phone-lede">A quiet record of what you chose to keep.</p>' + stateNotice + page + retry + tabs('volume') + '</div>';
    }

    function renderDetail(node, state) {
      const failedDelete = isState('ST22', node) || behavior.failures.delete;
      const failure = failedDelete ? notice('Page could not be deleted', 'The page is still here. No content was removed.', 'failure') : '';
      if (!behavior.hasPage && !failedDelete) return nav('Page', 'volume', 'Volume', '', '') + '<div class="phone-content">' + notice('No page selected', 'Return to Volume to choose a saved page.', '') + button('volume', 'Back to Volume', 'primary') + '</div>';
      const text = behavior.pageText || samplePage;
      return nav('Page detail', 'volume', 'Volume', '', '') + '<div class="phone-content"><p class="phone-kicker">Today · Page 01</p><h2 class="phone-heading compact">Kept on this iPhone.</h2><div class="detail-prose">' + escapeHtml(text) + '</div><div class="meta-line"><span>' + wordCount(text) + ' words</span><span>Saved on this iPhone</span></div>' + failure + '<div class="button-row">' + button('edit', 'Edit page', 'primary') + button('export', 'Export') + button('delete', 'Delete', 'danger') + '</div></div>';
    }

    function renderSettings(node, state) {
      const denied = isState('ST20', node) || behavior.failures.permission;
      const body = denied ? notice('Reminders are not allowed', 'Writing is unaffected. If you want reminders, enable them in system Settings.', '') : '<section class="surface-block"><p class="phone-kicker">Optional reminder</p><h3>Return when it helps.</h3><p>Margin can offer one quiet local reminder. It never contains your page text or a score.</p></section>';
      const actions = denied ? button('settings-open', 'Open Settings', 'primary') + button('settings-continue', 'Continue without reminders') : button('settings-continue', 'Allow reminder', 'primary') + button('settings-not-now', 'Not now');
      return nav('Settings', 'today', 'Today', '', '') + '<div class="phone-content"><p class="phone-kicker">Preferences</p><h2 class="phone-heading compact">Keep it optional.</h2>' + body + '<div class="button-row">' + actions + '</div></div>';
    }

    function renderGeneric(node, state) {
      const actions = (state.actions || []).map((action) => '<li>' + escapeHtml(action) + '</li>').join('');
      return nav(screenName(node), 'today', 'Today', '', '') + '<div class="phone-content"><p class="phone-kicker">Contract state</p><h2 class="phone-heading compact">' + escapeHtml(stateLabel(node)) + '</h2><section class="surface-block"><h3>' + escapeHtml(state.changes || node.uiChanges || 'State-specific content') + '</h3><p>' + escapeHtml(state.feedback || node.feedback || 'Follow the contract edge in the inspector.') + '</p><ul class="detail-list">' + actions + '</ul></section></div>';
    }

    function overlayMarkup() {
      if (!behavior.overlay) return '';
      if (behavior.overlay === 'export') return '<div class="overlay-scrim"><section class="overlay-sheet" role="dialog" aria-modal="true" aria-labelledby="export-title"><h3 id="export-title">Export page text</h3><p>The system share surface would open here. The text remains local until you choose a destination.</p><div class="button-row">' + button('confirm-export', 'Open share sheet', 'primary') + button('cancel-overlay', 'Cancel') + '</div></section></div>';
      return '<div class="overlay-scrim"><section class="overlay-sheet" role="dialog" aria-modal="true" aria-labelledby="delete-title"><h3 id="delete-title">Delete this page?</h3><p>This page cannot be recovered on this iPhone under the current design assumption.</p><div class="button-row">' + button('cancel-overlay', 'Cancel') + button('confirm-delete', 'Delete page', 'danger') + '</div></section></div>';
    }

    function renderPhone() {
      const node = currentNode();
      const state = currentState();
      let content;
      if (screenName(node) === 'Today') content = renderToday(node, state);
      else if (screenName(node) === 'Editor') content = renderEditor(node, state);
      else if (screenName(node) === 'Volume') content = renderVolume(node, state);
      else if (screenName(node) === 'Page Detail') content = renderDetail(node, state);
      else if (screenName(node) === 'Reminder & Settings' || screenName(node) === 'Settings') content = renderSettings(node, state);
      else content = renderGeneric(node, state);
      phoneScreen.innerHTML = content + overlayMarkup();
      phoneScreen.querySelectorAll('[data-action]').forEach((control) => control.addEventListener('click', () => handleAction(control.dataset.action)));
      const textarea = phoneScreen.querySelector('#draft-text');
      if (textarea) textarea.addEventListener('input', (event) => {
        behavior.draftText = event.target.value;
        const saveButton = phoneScreen.querySelector('[data-action="save"]');
        if (saveButton && isState('ST5')) saveButton.disabled = !behavior.draftText.trim();
        const fieldHint = textarea.parentElement?.querySelector('.small-copy');
        if (fieldHint) fieldHint.textContent = behavior.draftText.trim() ? wordCount(behavior.draftText) + ' words · local draft' : 'Write something to save';
        addLog('Draft text changed; content remains editable in the current state.');
        renderInspector();
      });
    }

    function savePage() {
      behavior.draftText = phoneScreen.querySelector('#draft-text')?.value ?? behavior.draftText;
      if (!behavior.draftText.trim()) {
        addLog('Save blocked: empty page has an explicit reason.');
        renderAll();
        return;
      }
      if (behavior.failures.save) {
        addLog('Injected persistence failure: text retained and editable.');
        navigate(findState('S2', 'ST10'), 'Save attempt');
        return;
      }
      behavior.hasPage = true;
      behavior.pageText = behavior.draftText.trim();
      addLog('Page saved locally with one stable page identity.');
      navigate(findState('S2', 'ST11'), 'Save succeeded');
    }

    function handleAction(action) {
      if (action === 'blank' || action === 'start') return navigate(findState('S2', 'ST5'), 'Started a blank page');
      if (action === 'prompt') { behavior.promptUsed = true; return navigate(findState('S2', 'ST5'), 'Used the prompt as optional context'); }
      if (action === 'prompt-retry') return navigate(findState('S1', 'ST4'), 'Prompt region retried');
      if (action === 'resume') { if (!behavior.draftText) behavior.draftText = samplePage; return navigate(findState('S2', 'ST8'), 'Resumed retained draft'); }
      if (action === 'today' || action === 'done') return navigate(findState('S1', behavior.hasPage ? 'ST17' : 'ST1'), action === 'done' ? 'Dismissed saved page' : 'Opened Today');
      if (action === 'volume') return navigate(findState('S3', behavior.hasPage ? 'ST14' : 'ST12'), 'Opened Volume');
      if (action === 'settings') return navigate(findState('S5', behavior.failures.permission ? 'ST20' : 'ST18'), 'Opened reminder settings');
      if (action === 'close') {
        behavior.draftText = phoneScreen.querySelector('#draft-text')?.value ?? behavior.draftText;
        return navigate(findState('S1', behavior.draftText.trim() ? 'ST8' : 'ST1'), 'Closed editor');
      }
      if (action === 'save' || action === 'retry-save') return savePage();
      if (action === 'export' || action === 'export-text') { behavior.overlay = 'export'; addLog('Prepared export system-surface boundary.'); return renderAll(); }
      if (action === 'confirm-export') { behavior.overlay = null; addLog('Share sheet boundary acknowledged; no external export was performed.'); return renderAll(); }
      if (action === 'open-page') return navigate(findState('S4', 'ST14'), 'Opened saved page');
      if (action === 'edit') { behavior.draftText = behavior.pageText || samplePage; return navigate(findState('S2', 'ST7'), 'Opened page editor'); }
      if (action === 'delete') { behavior.overlay = 'delete'; addLog('Opened named destructive confirmation.'); return renderAll(); }
      if (action === 'confirm-delete') {
        behavior.overlay = null;
        if (behavior.failures.delete) { addLog('Injected delete failure: page remains available.'); return navigate(findState('S4', 'ST22'), 'Delete attempt'); }
        behavior.hasPage = false;
        behavior.pageText = '';
        addLog('Page deleted without claiming an undo path.');
        return navigate(findState('S4', 'ST22'), 'Delete completed');
      }
      if (action === 'cancel-overlay') { behavior.overlay = null; addLog('Dismissed overlay; invoking content remains unchanged.'); return renderAll(); }
      if (action === 'index-retry') {
        if (behavior.failures.index) { addLog('Injected index failure still active; local content remains safe.'); return renderAll(); }
        return navigate(findState('S3', behavior.hasPage ? 'ST14' : 'ST12'), 'Volume index retried');
      }
      if (action === 'settings-continue') return navigate(findState('S5', behavior.failures.permission ? 'ST20' : 'ST19'), behavior.failures.permission ? 'Permission denial preserved' : 'Reminder allowed');
      if (action === 'settings-open') return navigate(findState('S5', 'ST20'), 'Opened system Settings boundary');
      if (action === 'settings-not-now') return navigate(findState('S1', 'ST17'), 'Skipped optional reminder');
      if (action.startsWith('contract:')) return navigate(action.slice('contract:'.length), 'Jumped via contract edge');
    }

    function transitionLabel(transition) {
      const trigger = shortText(transition.trigger || 'Contract action', 84);
      const source = transition.source ? ' · ' + transition.source : '';
      return '<strong>' + escapeHtml(trigger) + '</strong><span>→ ' + escapeHtml(transition.toNodeId || '') + escapeHtml(source) + '</span>';
    }

    function renderInspector() {
      const node = currentNode();
      const state = currentState();
      const outgoing = transitionsByFrom[node.id] || [];
      const options = nodes.map((item) => '<option value="' + escapeHtml(item.id) + '"' + (item.id === node.id ? ' selected' : '') + '>' + escapeHtml(screenName(item) + ' / ' + item.stateId + ' · ' + item.id) + '</option>').join('');
      const edges = outgoing.length ? outgoing.map((transition) => '<li><button type="button" data-action="contract:' + escapeHtml(transition.toNodeId) + '">' + transitionLabel(transition) + '</button></li>').join('') : '<li class="small-copy">No outgoing contract edge recorded for this node.</li>';
      const log = behavior.log.map((item) => '<li><strong>•</strong> ' + escapeHtml(item) + '</li>').join('');
      inspectorContent.innerHTML = '<div class="inspector-grid">' +
        '<section class="inspector-card full"><h3>' + escapeHtml(screenName(node)) + ' / ' + escapeHtml(stateLabel(node)) + '</h3><span class="state-chip">' + escapeHtml(node.id || 'No node') + '</span><dl class="detail-list"><div><dt>State changes</dt><dd>' + escapeHtml(state.changes || node.uiChanges || 'No UI state description supplied.') + '</dd></div><div><dt>Feedback</dt><dd>' + escapeHtml(state.feedback || node.feedback || 'No feedback description supplied.') + '</dd></div><div><dt>Primary action</dt><dd>' + escapeHtml(node.primaryAction || 'Not specified') + '</dd></div></dl></section>' +
        '<section class="inspector-card"><h3>Jump through the contract</h3><p>Use this for state review when a product action is not mapped in the small runner.</p><div class="contract-control"><label for="state-jump">Contract state</label><select id="state-jump">' + options + '</select></div><div class="metric-row"><div class="metric"><strong>' + nodes.length + '</strong><span>state nodes</span></div><div class="metric"><strong>' + transitions.length + '</strong><span>transitions</span></div><div class="metric"><strong>' + outgoing.length + '</strong><span>outgoing here</span></div></div></section>' +
        '<section class="inspector-card"><h3>Failure injection</h3><p>Switch one deterministic outcome, then use the phone surface to exercise recovery.</p><div class="toggle-list"><label class="toggle"><input id="save-failure" type="checkbox" data-failure="save"' + (behavior.failures.save ? ' checked' : '') + '>Save operation fails</label><label class="toggle"><input id="index-failure" type="checkbox" data-failure="index"' + (behavior.failures.index ? ' checked' : '') + '>Volume index fails</label><label class="toggle"><input id="permission-denied" type="checkbox" data-failure="permission"' + (behavior.failures.permission ? ' checked' : '') + '>Reminder permission denied</label><label class="toggle"><input id="delete-failure" type="checkbox" data-failure="delete"' + (behavior.failures.delete ? ' checked' : '') + '>Delete operation fails</label><label class="toggle"><input id="reduced-motion" type="checkbox"' + (behavior.reduceMotion ? ' checked' : '') + '>Reduce Motion equivalent</label></div></section>' +
        '<section class="inspector-card full"><h3>Contract edges from this state</h3><p>These buttons expose the transition contract directly; the product actions above remain the primary review path.</p><ul class="edge-list">' + edges + '</ul></section>' +
        '<section class="inspector-card full"><h3>Event log</h3><p aria-live="polite">Every action is recorded as review evidence context, not as a runtime pass claim.</p><ul class="log-list" aria-live="polite">' + log + '</ul></section>' +
        '</div>';
      const jump = document.getElementById('state-jump');
      if (jump) jump.addEventListener('change', (event) => navigate(event.target.value, 'State review jump'));
      inspectorContent.querySelectorAll('[data-failure]').forEach((control) => control.addEventListener('change', (event) => {
        behavior.failures[event.target.dataset.failure] = event.target.checked;
        addLog((event.target.checked ? 'Enabled ' : 'Disabled ') + event.target.dataset.failure + ' failure injection.');
        renderAll();
      }));
      const reducedMotion = document.getElementById('reduced-motion');
      if (reducedMotion) reducedMotion.addEventListener('change', (event) => {
        behavior.reduceMotion = event.target.checked;
        document.body.classList.toggle('reduced-motion', behavior.reduceMotion);
        addLog((behavior.reduceMotion ? 'Enabled' : 'Disabled') + ' reduced-motion equivalence.');
        renderAll();
      });
      inspectorContent.querySelectorAll('[data-action^="contract:"]').forEach((control) => control.addEventListener('click', () => handleAction(control.dataset.action)));
    }

    function renderAll() {
      renderPhone();
      renderInspector();
      const sourceNames = [...(prototype.meta?.sourcePaths || [])];
      if (Object.keys(designSystem).length) sourceNames.push('design-system.json');
      sourcePaths.textContent = sourceNames.join(', ') || 'prototype.json';
      document.body.classList.toggle('reduced-motion', behavior.reduceMotion);
    }

    document.getElementById('reset-runner').addEventListener('click', () => {
      behavior.currentNodeId = nodes[0]?.id || '';
      behavior.draftText = '';
      behavior.pageText = '';
      behavior.hasPage = false;
      behavior.promptUsed = false;
      behavior.overlay = null;
      behavior.failures = { save: false, index: false, permission: false, delete: false };
      behavior.log = ['Runner reset. Runtime evidence is not claimed.'];
      renderAll();
    });

    renderAll();
  </script>
</body>
</html>
'''


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def run_validator(script: Path, *args: str):
    result = subprocess.run([sys.executable, str(script), *args], cwd=ROOT, text=True, capture_output=True)
    if result.returncode != 0:
        raise SystemExit(result.stdout + result.stderr)


def token_lookup(*sources, role, fallback):
    for source in sources:
        for token in source.get("tokens", []) if isinstance(source, dict) else []:
            if token.get("role") == role and token.get("value"):
                return str(token["value"])
    return fallback


def safe_css_value(value, fallback):
    value = str(value or "").strip()
    if re.fullmatch(r"[#A-Za-z0-9 .,()%/\-+]+", value):
        return value
    return fallback


def dimension_value(value, fallback="4px"):
    match = re.search(r"(\d+(?:\.\d+)?)\s*(px|pt|rem|em)?", str(value or "").lower())
    if not match:
        return fallback
    unit = match.group(2) or "px"
    return f"{match.group(1)}{unit}"


def scaled_dimension(value, multiplier, fallback):
    match = re.fullmatch(r"(\d+(?:\.\d+)?)(px|pt|rem|em)", dimension_value(value, fallback))
    if not match:
        return fallback
    scaled = float(match.group(1)) * multiplier
    number = str(int(scaled)) if scaled.is_integer() else str(round(scaled, 2)).rstrip("0").rstrip(".")
    return f"{number}{match.group(2)}"


def font_stack(value, fallback):
    normalized = str(value or "").lower()
    if "serif" in normalized or "writing" in normalized:
        return "Georgia, 'Times New Roman', serif"
    if "sans" in normalized or "system" in normalized or "interface" in normalized:
        return "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    return safe_css_value(value, fallback)


def theme_style(ui_design: dict, design_system: dict) -> str:
    sources = (design_system, ui_design)
    visual_lock = design_system.get("visualLock", {}) if isinstance(design_system, dict) else {}
    locked_tokens = visual_lock.get("themeTokens", {}) if isinstance(visual_lock, dict) else {}

    def locked_lookup(role, fallback):
        value = locked_tokens.get(role)
        return str(value) if isinstance(value, str) and value.strip() else token_lookup(*sources, role=role, fallback=fallback)

    values = {
        "canvas": locked_lookup("surface-canvas", "#F4F0E6"),
        "paper": locked_lookup("surface-raised", "#FFFDF8"),
        "ink": locked_lookup("text-primary", "#1E1F22"),
        "rust": locked_lookup("action-primary", "#B94F35"),
        "muted": locked_lookup("text-secondary", "#625F59"),
        "line": locked_lookup("border-subtle", "#D7D0C3"),
        "green": locked_lookup("status-success", "#2F6A52"),
        "amber": locked_lookup("status-warning", "#8A5A20"),
        "accent_lavender": locked_lookup("surface-accent-lavender", "#B8A5FF"),
        "accent_mint": locked_lookup("surface-accent-mint", "#B9E7D1"),
        "accent_yellow": locked_lookup("surface-accent-yellow", "#F5D65A"),
        "accent_coral": locked_lookup("surface-accent-coral", "#FF9B7B"),
    }
    radius = locked_lookup("radius-contained", "14px")
    writing_font = locked_lookup("text-writing", "iOS semantic serif")
    interface_font = locked_lookup("text-interface", "iOS system sans")
    grid = dimension_value(locked_lookup("space-grid", "4px"))
    radius_value = dimension_value(radius, "14px")
    return ":root {\n" + "\n".join([
        f"  --margin-canvas: {safe_css_value(values['canvas'], '#F4F0E6')};",
        f"  --margin-paper: {safe_css_value(values['paper'], '#FFFDF8')};",
        f"  --margin-paper-muted: {safe_css_value(values['canvas'], '#F4F0E6')};",
        f"  --margin-ink: {safe_css_value(values['ink'], '#1E1F22')};",
        f"  --margin-rust: {safe_css_value(values['rust'], '#B94F35')};",
        f"  --margin-muted: {safe_css_value(values['muted'], '#625F59')};",
        f"  --margin-line: {safe_css_value(values['line'], '#D7D0C3')};",
        f"  --margin-green: {safe_css_value(values['green'], '#2F6A52')};",
        f"  --margin-amber: {safe_css_value(values['amber'], '#8A5A20')};",
        f"  --margin-accent-lavender: {safe_css_value(values['accent_lavender'], '#B8A5FF')};",
        f"  --margin-accent-mint: {safe_css_value(values['accent_mint'], '#B9E7D1')};",
        f"  --margin-accent-yellow: {safe_css_value(values['accent_yellow'], '#F5D65A')};",
        f"  --margin-accent-coral: {safe_css_value(values['accent_coral'], '#FF9B7B')};",
        f"  --margin-radius: {safe_css_value(radius_value, '14px')};",
        f"  --margin-control-radius: {safe_css_value(radius_value, '14px')};",
        f"  --margin-grid: {safe_css_value(grid, '4px')};",
        f"  --margin-space-1: {scaled_dimension(grid, 1, '4px')};",
        f"  --margin-space-2: {scaled_dimension(grid, 2, '8px')};",
        f"  --margin-space-3: {scaled_dimension(grid, 3, '12px')};",
        f"  --margin-space-4: {scaled_dimension(grid, 4, '16px')};",
        f"  --margin-space-5: {scaled_dimension(grid, 5, '20px')};",
        f"  --margin-space-6: {scaled_dimension(grid, 6, '24px')};",
        f"  --margin-space-8: {scaled_dimension(grid, 8, '32px')};",
        f"  --margin-writing-font: {font_stack(writing_font, "Georgia, 'Times New Roman', serif")};",
        f"  --margin-interface-font: {font_stack(interface_font, "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif")};",
    ]) + "\n}"


def build_html(product_name: str, prototype: dict, ui_design: dict, design_system: dict) -> str:
    prototype_json = json.dumps(prototype, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    ui_json = json.dumps(ui_design, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    design_system_json = json.dumps(design_system, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return (HTML_TEMPLATE
            .replace("__PRODUCT__", html.escape(product_name))
            .replace("__PROTOTYPE_DATA__", prototype_json)
            .replace("__UI_DATA__", ui_json)
            .replace("__DESIGN_SYSTEM_DATA__", design_system_json)
            .replace("__THEME_STYLE__", theme_style(ui_design, design_system)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prototype", required=True, type=Path, help="Path to prototype.json")
    parser.add_argument("--ui-design", type=Path, help="Optional path to ui-design.json")
    parser.add_argument("--design-system", type=Path, help="Optional path to design-system.json")
    parser.add_argument("--output", required=True, type=Path, help="Output HTML path")
    args = parser.parse_args()

    prototype_path = args.prototype.resolve()
    ui_path = args.ui_design.resolve() if args.ui_design else None
    design_system_path = args.design_system.resolve() if args.design_system else None
    output_path = args.output.resolve()
    prototype = load_json(prototype_path)
    ui_design = load_json(ui_path) if ui_path else {"screens": []}
    design_system = load_json(design_system_path) if design_system_path else {}

    visual_lock = design_system.get("visualLock") if isinstance(design_system, dict) else None
    if (
        not isinstance(visual_lock, dict)
        or visual_lock.get("status") != "locked"
        or visual_lock.get("selectionSource") not in {"user", "user-delegated"}
        or not isinstance(visual_lock.get("themeTokens"), dict)
        or not visual_lock.get("themeTokens")
    ):
        raise SystemExit("ERROR: prototype Runner is blocked until a user-selected visualLock with themeTokens is present in design-system.json")

    run_validator(ROOT / "skills/mobile-prototype/scripts/validate_prototype.py", str(prototype_path))
    if ui_path:
        run_validator(ROOT / "skills/mobile-prototype/scripts/validate_ui_prototype_alignment.py", "--ui-design", str(ui_path), "--prototype", str(prototype_path))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(build_html(prototype.get("meta", {}).get("productName", "Mobile app"), prototype, ui_design, design_system), encoding="utf-8")
    report = {
        "runnerVersion": "0.1.0",
        "status": "generated",
        "runtimeEvidence": "not-tested",
        "productName": prototype.get("meta", {}).get("productName", "Mobile app"),
        "sourcePrototypePath": str(prototype_path),
        "sourceUiPath": str(ui_path) if ui_path else None,
        "sourceDesignSystemPath": str(design_system_path) if design_system_path else None,
        "designSystemConsumed": bool(design_system_path),
        "visualLockConsumed": True,
        "selectedDirectionId": visual_lock.get("directionId"),
        "selectedStyleFamily": visual_lock.get("styleFamily"),
        "themeVariant": visual_lock.get("themeVariant"),
        "defaultMode": "clean-product-preview",
        "inspectMode": "?inspect=1",
        "counts": {
            "nodes": len(prototype.get("nodes", [])),
            "transitions": len(prototype.get("transitions", [])),
            "failureHooks": len(prototype.get("failureHooks", [])),
            "runtimeChecks": len(prototype.get("runtimeChecks", [])),
        },
        "reviewSurface": [
            f"{visual_lock.get('themeVariant')} product preview from the selected {visual_lock.get('styleFamily')} direction",
            "reference fingerprint, color hierarchy, module rhythm, and selected theme tokens consumed by the Runner",
            "contract state jump and outgoing transition controls",
            "save, index, permission, and delete failure injection",
            "event log and reduced-motion equivalent",
        ],
        "nextEvidence": [
            "Browser core-flow click test",
            "Large text and keyboard reflow review",
            "VoiceOver/TalkBack and device interruption review",
        ],
    }
    output_path.with_name("runner-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PASS: prototype runner generated at {output_path}")
    print(f"      {report['counts']['nodes']} nodes, {report['counts']['transitions']} transitions, runtime evidence remains not-tested")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
