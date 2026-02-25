import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/app";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Page ── */
  .todos-page {
    min-height: 100vh;
    background: #0a0a0f;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow-x: hidden;
  }
  .todos-page::before {
    content: '';
    position: fixed; width: 700px; height: 700px;
    background: radial-gradient(circle, rgba(99,60,255,0.14) 0%, transparent 70%);
    top: -200px; left: -200px; pointer-events: none; z-index: 0;
  }
  .todos-page::after {
    content: '';
    position: fixed; width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(255,80,140,0.09) 0%, transparent 70%);
    bottom: -150px; right: -150px; pointer-events: none; z-index: 0;
  }
  .todos-grid {
    position: fixed; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none; z-index: 0;
  }
  .todos-inner {
    position: relative; z-index: 1;
    max-width: 1000px; margin: 0 auto;
    padding: 40px 20px 80px;
  }

  /* ── Header ── */
  .todos-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 36px;
    animation: headerSlideDown 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes headerSlideDown {
    from { opacity: 0; transform: translateY(-24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .todos-eyebrow {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 12px;
    background: rgba(99,60,255,0.15);
    border: 1px solid rgba(99,60,255,0.3);
    border-radius: 100px;
    font-size: 10px; font-weight: 500;
    letter-spacing: 0.1em; text-transform: uppercase;
    color: #a48aff; margin-bottom: 10px;
    animation: pulseGlow 3s ease-in-out infinite;
  }
  @keyframes pulseGlow {
    0%,100% { box-shadow: 0 0 0 0 rgba(124,92,252,0); }
    50%      { box-shadow: 0 0 12px 2px rgba(124,92,252,0.2); }
  }
  .todos-eyebrow::before {
    content: ''; width: 5px; height: 5px;
    background: #7c5cfc; border-radius: 50%;
    box-shadow: 0 0 8px #7c5cfc;
    animation: dotPulse 2s ease-in-out infinite;
  }
  @keyframes dotPulse {
    0%,100% { opacity: 1; transform: scale(1); }
    50%      { opacity: 0.5; transform: scale(0.7); }
  }
  .todos-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 42px; font-weight: 300;
    color: #f0eeff; letter-spacing: -0.5px; line-height: 1;
  }
  .logout-btn {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 18px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 10px;
    color: rgba(255,255,255,0.45);
    font-size: 13px; font-family: 'DM Sans', sans-serif;
    cursor: pointer; transition: all 0.25s; white-space: nowrap;
  }
  .logout-btn:hover {
    background: rgba(255,80,100,0.1);
    border-color: rgba(255,80,100,0.25);
    color: #ff7a8a;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(255,80,100,0.15);
  }
  .logout-btn svg { transition: transform 0.25s; }
  .logout-btn:hover svg { transform: translateX(3px); }

  /* ── Layout ── */
  .todos-layout {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 24px; align-items: start;
  }

  /* ════ CALENDAR ════ */
  .calendar-panel {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px; padding: 22px;
    position: sticky; top: 24px;
    animation: panelReveal 0.7s 0.1s cubic-bezier(0.16, 1, 0.3, 1) both;
    transition: box-shadow 0.3s;
  }
  .calendar-panel:hover {
    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  }
  @keyframes panelReveal {
    from { opacity: 0; transform: translateX(-20px) scale(0.98); }
    to   { opacity: 1; transform: translateX(0) scale(1); }
  }
  .cal-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 18px;
  }
  .cal-month {
    font-family: 'Cormorant Garamond', serif;
    font-size: 19px; font-weight: 400; color: #f0eeff;
    transition: all 0.3s;
  }
  .cal-nav { display: flex; gap: 4px; }
  .cal-nav-btn {
    width: 28px; height: 28px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 7px; color: rgba(255,255,255,0.5);
    cursor: pointer; transition: all 0.2s; font-size: 14px;
  }
  .cal-nav-btn:hover {
    background: rgba(124,92,252,0.15);
    border-color: rgba(124,92,252,0.3);
    color: #a48aff; transform: scale(1.1);
  }
  .cal-nav-btn:active { transform: scale(0.95); }
  .cal-weekdays {
    display: grid; grid-template-columns: repeat(7,1fr);
    gap: 2px; margin-bottom: 4px;
  }
  .cal-weekday {
    text-align: center; font-size: 9.5px; font-weight: 500;
    letter-spacing: 0.06em; text-transform: uppercase;
    color: rgba(255,255,255,0.22); padding: 4px 0;
  }
  .cal-days {
    display: grid; grid-template-columns: repeat(7,1fr); gap: 3px;
  }
  .cal-day {
    aspect-ratio: 1;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    border-radius: 7px; font-size: 11.5px;
    color: rgba(255,255,255,0.45);
    cursor: pointer; position: relative;
    transition: all 0.2s; border: 1px solid transparent;
  }
  .cal-day:not(.cal-day--empty):hover {
    background: rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.9);
    transform: scale(1.12);
    z-index: 1;
  }
  .cal-day:not(.cal-day--empty):active { transform: scale(0.95); }
  .cal-day--empty { cursor: default; }
  .cal-day--today {
    color: #a48aff;
    border-color: rgba(124,92,252,0.35);
    background: rgba(124,92,252,0.08);
  }
  .cal-day--selected {
    background: linear-gradient(135deg, #7c5cfc, #5b3fe8) !important;
    color: white !important; border-color: transparent !important;
    box-shadow: 0 4px 14px rgba(99,60,255,0.5);
    transform: scale(1.1) !important;
  }
  .cal-day--has-todos::after {
    content: ''; width: 4px; height: 4px; border-radius: 50%;
    background: #7c5cfc; position: absolute; bottom: 3px;
    animation: dotBounce 2s ease-in-out infinite;
  }
  .cal-day--all-done::after { background: #4ade80; animation: none; }
  .cal-day--selected::after { background: rgba(255,255,255,0.6) !important; animation: none !important; }
  @keyframes dotBounce {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-2px); }
  }
  .cal-slide { animation: calSlide 0.25s cubic-bezier(0.16,1,0.3,1) both; }
  @keyframes calSlide {
    from { opacity: 0; transform: translateX(10px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .cal-legend {
    display: flex; gap: 10px; flex-wrap: wrap;
    margin-top: 16px; padding-top: 14px;
    border-top: 1px solid rgba(255,255,255,0.06);
  }
  .cal-legend-item {
    display: flex; align-items: center; gap: 5px;
    font-size: 10px; color: rgba(255,255,255,0.28);
  }
  .cal-legend-dot { width: 6px; height: 6px; border-radius: 50%; }
  .cal-summary {
    margin-top: 14px; padding: 12px 14px;
    background: rgba(124,92,252,0.08);
    border: 1px solid rgba(124,92,252,0.15);
    border-radius: 11px;
    animation: summaryPop 0.3s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes summaryPop {
    from { opacity: 0; transform: scale(0.95) translateY(6px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  .cal-summary-date {
    font-size: 10px; font-weight: 500;
    letter-spacing: 0.07em; text-transform: uppercase;
    color: #a48aff; margin-bottom: 7px;
  }
  .cal-summary-stats { display: flex; gap: 10px; flex-wrap: wrap; }
  .cal-summary-stat { font-size: 12px; color: rgba(255,255,255,0.38); }
  .cal-summary-stat strong { color: rgba(255,255,255,0.75); font-weight: 500; }

  /* ════ RIGHT PANEL ════ */
  .todos-right {
    display: flex; flex-direction: column; gap: 14px;
    animation: rightReveal 0.7s 0.15s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes rightReveal {
    from { opacity: 0; transform: translateX(20px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* ── Add Form ── */
  .add-form { display: flex; gap: 10px; }
  .add-input {
    flex: 1; padding: 13px 16px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 12px; font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.88); outline: none;
    transition: all 0.25s;
  }
  .add-input::placeholder { color: rgba(255,255,255,0.2); }
  .add-input:focus {
    border-color: rgba(124,92,252,0.6);
    background: rgba(124,92,252,0.07);
    box-shadow: 0 0 0 3px rgba(124,92,252,0.12);
    transform: translateY(-1px);
  }
  .add-btn {
    padding: 13px 20px;
    background: linear-gradient(135deg, #7c5cfc 0%, #5b3fe8 100%);
    color: white; border: none; border-radius: 12px;
    font-size: 14px; font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer; white-space: nowrap;
    position: relative; overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s;
    box-shadow: 0 6px 20px rgba(99,60,255,0.35);
  }
  .add-btn::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%);
  }
  .add-btn::after {
    content: ''; position: absolute;
    width: 60px; height: 100%; top: 0; left: -80px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transform: skewX(-20deg);
    transition: left 0.5s;
  }
  .add-btn:hover::after { left: 120%; }
  .add-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 32px rgba(99,60,255,0.5);
  }
  .add-btn:active { transform: translateY(0) scale(0.98); }

  /* ── Toolbar ── */
  .todos-toolbar {
    display: flex; align-items: center;
    justify-content: space-between; flex-wrap: wrap; gap: 10px;
  }
  .stats-bar { display: flex; gap: 7px; flex-wrap: wrap; }
  .stat-pill {
    padding: 5px 12px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 100px; font-size: 11.5px;
    color: rgba(255,255,255,0.32);
    transition: all 0.2s;
    animation: pillPop 0.4s cubic-bezier(0.16,1,0.3,1) both;
  }
  .stat-pill:hover { background: rgba(255,255,255,0.07); }
  @keyframes pillPop {
    from { opacity: 0; transform: scale(0.85); }
    to   { opacity: 1; transform: scale(1); }
  }
  .stat-pill strong { color: rgba(255,255,255,0.65); font-weight: 500; }
  .stat-pill--accent { border-color: rgba(124,92,252,0.25); color: #a48aff; }
  .stat-pill--accent strong { color: #c4acff; }
  .filter-bar {
    display: flex; gap: 3px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px; padding: 3px;
  }
  .filter-btn {
    padding: 6px 13px; border: none; border-radius: 7px;
    font-size: 12px; font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer; transition: all 0.2s;
    background: transparent; color: rgba(255,255,255,0.32);
  }
  .filter-btn:hover { color: rgba(255,255,255,0.65); transform: translateY(-1px); }
  .filter-btn.active {
    background: rgba(124,92,252,0.2);
    color: #c4acff;
    box-shadow: 0 2px 10px rgba(99,60,255,0.25);
  }
  .filter-btn:active { transform: scale(0.97); }

  /* ── Date Section ── */
  .date-section { margin-bottom: 4px; }
  .date-section-label {
    display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
  }
  .date-section-label-text {
    font-size: 10.5px; font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: rgba(255,255,255,0.28); white-space: nowrap;
  }
  .date-section-line { flex: 1; height: 1px; background: rgba(255,255,255,0.06); }
  .date-section-count { font-size: 10px; color: rgba(255,255,255,0.18); white-space: nowrap; }

  /* ── Todo Items ── */
  .todos-list { display: flex; flex-direction: column; gap: 6px; }

  .todo-item {
    display: flex; align-items: center; gap: 12px;
    padding: 13px 15px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px;
    transition: background 0.25s, border-color 0.25s, transform 0.2s, box-shadow 0.25s;
    animation: itemSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
    position: relative; overflow: hidden;
  }
  .todo-item::before {
    content: ''; position: absolute;
    left: 0; top: 0; bottom: 0; width: 3px;
    background: linear-gradient(180deg, #7c5cfc, #5b3fe8);
    opacity: 0; border-radius: 3px 0 0 3px;
    transition: opacity 0.25s;
  }
  .todo-item:hover::before { opacity: 1; }
  .todo-item:hover {
    background: rgba(255,255,255,0.06);
    border-color: rgba(124,92,252,0.2);
    transform: translateX(4px);
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  }
  .todo-item.completed {
    background: rgba(255,255,255,0.02);
    border-color: rgba(255,255,255,0.04);
  }
  .todo-item.completed::before {
    background: linear-gradient(180deg, #4ade80, #22c55e);
  }
  .todo-item.removing {
    animation: itemRemove 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  .todo-item.adding {
    animation: itemAdd 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes itemSlideIn {
    from { opacity: 0; transform: translateX(-16px) scale(0.98); }
    to   { opacity: 1; transform: translateX(0) scale(1); }
  }
  @keyframes itemAdd {
    0%   { opacity: 0; transform: translateY(-12px) scale(0.96); }
    60%  { transform: translateY(3px) scale(1.005); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes itemRemove {
    0%   { opacity: 1; transform: translateX(0) scale(1); max-height: 80px; margin-bottom: 6px; }
    40%  { transform: translateX(8px) scale(1.01); }
    100% { opacity: 0; transform: translateX(60px) scale(0.92); max-height: 0; margin-bottom: 0; padding: 0; border-width: 0; }
  }

  /* Custom checkbox */
  .todo-check {
    appearance: none; -webkit-appearance: none;
    width: 19px; height: 19px;
    border: 2px solid rgba(255,255,255,0.15);
    border-radius: 5px; cursor: pointer; flex-shrink: 0;
    position: relative; transition: all 0.25s; background: transparent;
  }
  .todo-check:checked {
    background: linear-gradient(135deg, #7c5cfc, #5b3fe8);
    border-color: transparent;
    box-shadow: 0 3px 12px rgba(99,60,255,0.5);
    animation: checkBounce 0.35s cubic-bezier(0.16,1,0.3,1);
  }
  @keyframes checkBounce {
    0%   { transform: scale(1); }
    40%  { transform: scale(1.3); }
    70%  { transform: scale(0.9); }
    100% { transform: scale(1); }
  }
  .todo-check:checked::after {
    content: ''; position: absolute;
    left: 4px; top: 1px; width: 5px; height: 9px;
    border: 2px solid white; border-left: none; border-top: none;
    transform: rotate(45deg);
    animation: checkDraw 0.2s ease-in-out both;
  }
  @keyframes checkDraw {
    from { opacity: 0; transform: rotate(45deg) scale(0.5); }
    to   { opacity: 1; transform: rotate(45deg) scale(1); }
  }
  .todo-check:hover:not(:checked) {
    border-color: rgba(124,92,252,0.5);
    background: rgba(124,92,252,0.08);
    transform: scale(1.1);
  }

  .todo-body { flex: 1; min-width: 0; }
  .todo-text {
    font-size: 13.5px; color: rgba(255,255,255,0.82);
    line-height: 1.4; transition: all 0.3s;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .todo-item.completed .todo-text {
    text-decoration: line-through;
    color: rgba(255,255,255,0.25);
  }
  .todo-meta { display: flex; align-items: center; gap: 7px; margin-top: 3px; }
  .todo-time { font-size: 10px; color: rgba(255,255,255,0.18); }
  .todo-status-badge {
    font-size: 9px; font-weight: 500;
    letter-spacing: 0.06em; text-transform: uppercase;
    padding: 2px 7px; border-radius: 100px;
    transition: all 0.3s;
  }
  .todo-status-badge.done {
    background: rgba(74,222,128,0.1); color: #4ade80;
    border: 1px solid rgba(74,222,128,0.18);
  }
  .todo-status-badge.pending {
    background: rgba(251,191,36,0.08); color: #fbbf24;
    border: 1px solid rgba(251,191,36,0.14);
  }

  .delete-btn {
    width: 30px; height: 30px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px; color: rgba(255,255,255,0.22);
    cursor: pointer; flex-shrink: 0; font-size: 16px;
    transition: all 0.2s; font-family: 'DM Sans', sans-serif; line-height: 1;
  }
  .delete-btn:hover {
    background: rgba(255,80,100,0.14);
    border-color: rgba(255,80,100,0.28);
    color: #ff7a8a; transform: scale(1.12) rotate(5deg);
    box-shadow: 0 4px 12px rgba(255,80,100,0.2);
  }
  .delete-btn:active { transform: scale(0.95) rotate(0); }

  /* ── Empty state ── */
  .empty-state {
    text-align: center; padding: 48px 20px;
    animation: emptyFloat 0.6s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes emptyFloat {
    from { opacity: 0; transform: translateY(24px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .empty-icon {
    width: 58px; height: 58px;
    background: rgba(124,92,252,0.1);
    border: 1px solid rgba(124,92,252,0.2);
    border-radius: 18px;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 14px; font-size: 24px;
    animation: iconSpin 8s linear infinite;
  }
  @keyframes iconSpin {
    0%   { transform: rotate(0deg) scale(1); }
    25%  { transform: rotate(5deg) scale(1.05); }
    75%  { transform: rotate(-5deg) scale(1.05); }
    100% { transform: rotate(0deg) scale(1); }
  }
  .empty-state h3 {
    font-family: 'Cormorant Garamond', serif;
    font-size: 20px; font-weight: 300;
    color: rgba(255,255,255,0.45); margin-bottom: 5px;
  }
  .empty-state p { font-size: 12px; color: rgba(255,255,255,0.2); }

  /* ════ TOAST SYSTEM ════ */
  .toast-container {
    position: fixed; bottom: 28px; right: 28px;
    display: flex; flex-direction: column; gap: 10px;
    z-index: 9999; pointer-events: none;
  }
  .toast {
    display: flex; align-items: center; gap: 12px;
    padding: 13px 18px;
    background: rgba(18, 18, 28, 0.92);
    backdrop-filter: blur(20px);
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,0.10);
    box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04);
    pointer-events: all; cursor: default;
    min-width: 260px; max-width: 360px;
    animation: toastIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    position: relative; overflow: hidden;
  }
  .toast.toast--hiding {
    animation: toastOut 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  @keyframes toastIn {
    from { opacity: 0; transform: translateX(100%) scale(0.85); }
    to   { opacity: 1; transform: translateX(0) scale(1); }
  }
  @keyframes toastOut {
    from { opacity: 1; transform: translateX(0) scale(1); max-height: 80px; margin-bottom: 0; }
    to   { opacity: 0; transform: translateX(100%) scale(0.85); max-height: 0; margin-bottom: -10px; }
  }
  .toast::after {
    content: ''; position: absolute; bottom: 0; left: 0;
    height: 2px; border-radius: 0 0 14px 14px;
    animation: toastProgress linear forwards;
  }
  .toast--success { border-color: rgba(74,222,128,0.2); }
  .toast--success::after { background: #4ade80; animation-duration: 3s; }
  .toast--error   { border-color: rgba(255,80,100,0.2); }
  .toast--error::after   { background: #ff5064; animation-duration: 4s; }
  .toast--info    { border-color: rgba(124,92,252,0.2); }
  .toast--info::after    { background: #7c5cfc; animation-duration: 3s; }
  .toast--warning { border-color: rgba(251,191,36,0.2); }
  .toast--warning::after { background: #fbbf24; animation-duration: 3.5s; }
  @keyframes toastProgress {
    from { width: 100%; }
    to   { width: 0%; }
  }
  .toast-icon {
    width: 32px; height: 32px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; flex-shrink: 0;
    animation: iconPop 0.4s 0.1s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes iconPop {
    from { transform: scale(0) rotate(-15deg); }
    to   { transform: scale(1) rotate(0); }
  }
  .toast--success .toast-icon { background: rgba(74,222,128,0.12); }
  .toast--error   .toast-icon { background: rgba(255,80,100,0.12); }
  .toast--info    .toast-icon { background: rgba(124,92,252,0.12); }
  .toast--warning .toast-icon { background: rgba(251,191,36,0.12); }
  .toast-body { flex: 1; min-width: 0; }
  .toast-title {
    font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.88);
    margin-bottom: 1px;
  }
  .toast-msg { font-size: 11.5px; color: rgba(255,255,255,0.4); line-height: 1.4; }
  .toast-close {
    width: 22px; height: 22px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    background: transparent; border: none;
    color: rgba(255,255,255,0.25); cursor: pointer;
    font-size: 14px; transition: all 0.15s; flex-shrink: 0;
    font-family: 'DM Sans', sans-serif; line-height: 1;
  }
  .toast-close:hover {
    background: rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.6);
  }

  /* ── Error inline ── */
  .error-msg {
    display: flex; align-items: center; gap: 8px;
    padding: 12px 16px;
    background: rgba(255,80,100,0.1);
    border: 1px solid rgba(255,80,100,0.2);
    border-radius: 10px; font-size: 13px; color: #ff7a8a;
    animation: shake 0.4s cubic-bezier(0.36,0.07,0.19,0.97) both;
  }

  /* ── Animations ── */
  @keyframes shake {
    10%,90%{transform:translateX(-2px)} 20%,80%{transform:translateX(4px)}
    30%,50%,70%{transform:translateX(-4px)} 40%,60%{transform:translateX(4px)}
  }

  /* ── Responsive: Mobile ≤640px ── */
  @media (max-width: 640px) {
    .todos-inner { padding: 20px 14px 60px; }
    .todos-layout { grid-template-columns: 1fr; gap: 14px; }
    .calendar-panel { position: static; padding: 16px; border-radius: 16px; }
    .cal-month { font-size: 16px; }
    .todos-title { font-size: 30px; }
    .todos-eyebrow { font-size: 9px; }
    .logout-btn { padding: 8px 11px; font-size: 12px; }
    .logout-label { display: none; }
    .add-form { flex-direction: column; gap: 8px; }
    .add-btn { width: 100%; text-align: center; padding: 13px; }
    .todos-toolbar { flex-direction: column; align-items: flex-start; }
    .filter-bar { width: 100%; }
    .filter-btn { flex: 1; text-align: center; }
    .todo-item { padding: 11px 12px; gap: 10px; }
    .todo-text { font-size: 13px; }
    .todo-check { width: 17px; height: 17px; }
    .stats-bar { gap: 5px; }
    .toast-container { bottom: 16px; right: 12px; left: 12px; }
    .toast { min-width: unset; }
  }

  /* ── Responsive: Tablet 641–1024px ── */
  @media (min-width: 641px) and (max-width: 1024px) {
    .todos-layout { grid-template-columns: 240px 1fr; gap: 18px; }
    .todos-inner { padding: 30px 20px 70px; }
    .todos-title { font-size: 36px; }
    .calendar-panel { padding: 18px; }
  }

  /* ── Responsive: QHD 1441px+ ── */
  @media (min-width: 1441px) {
    .todos-inner { max-width: 1200px; padding: 56px 40px 100px; }
    .todos-layout { grid-template-columns: 340px 1fr; gap: 30px; }
    .todos-title { font-size: 52px; }
    .calendar-panel { padding: 28px; border-radius: 24px; }
    .cal-month { font-size: 22px; }
    .add-input,.add-btn { padding: 16px 22px; font-size: 15px; }
    .todo-item { padding: 16px 18px; border-radius: 14px; }
    .todo-text { font-size: 15px; }
    .todo-check { width: 22px; height: 22px; }
    .delete-btn { width: 34px; height: 34px; }
    .filter-btn { font-size: 13px; padding: 7px 16px; }
    .stat-pill { font-size: 12.5px; padding: 6px 14px; }
    .toast { min-width: 300px; }
  }

  /* ── Responsive: 4K 2561px+ ── */
  @media (min-width: 2561px) {
    .todos-inner { max-width: 1800px; padding: 80px 60px 120px; }
    .todos-layout { grid-template-columns: 480px 1fr; gap: 44px; }
    .todos-page::before { width:1200px;height:1200px;top:-300px;left:-300px; }
    .todos-page::after  { width:1000px;height:1000px;bottom:-200px;right:-200px; }
    .todos-grid { background-size: 100px 100px; }
    .todos-title { font-size: 72px; letter-spacing: -1px; }
    .todos-eyebrow { font-size: 13px; padding: 7px 18px; }
    .logout-btn { padding: 16px 28px; font-size: 16px; }
    .calendar-panel { padding: 36px; border-radius: 28px; }
    .cal-month { font-size: 28px; }
    .cal-weekday { font-size: 12px; }
    .cal-day { font-size: 16px; border-radius: 12px; }
    .cal-nav-btn { width: 40px; height: 40px; font-size: 18px; }
    .add-input { padding: 20px 28px; font-size: 18px; border-radius: 18px; }
    .add-btn { padding: 20px 36px; font-size: 18px; border-radius: 18px; }
    .filter-btn { font-size: 14px; padding: 9px 20px; }
    .stat-pill { font-size: 14px; padding: 8px 18px; }
    .todo-item { padding: 22px 24px; gap: 18px; border-radius: 18px; }
    .todo-text { font-size: 19px; }
    .todo-time { font-size: 13px; }
    .todo-status-badge { font-size: 12px; padding: 4px 12px; }
    .todo-check { width: 28px; height: 28px; border-radius: 8px; }
    .todo-check:checked::after { left:7px;top:3px;width:7px;height:13px; }
    .delete-btn { width: 46px; height: 46px; font-size: 22px; border-radius: 12px; }
    .empty-icon { width: 90px; height: 90px; font-size: 38px; }
    .empty-state h3 { font-size: 32px; }
    .empty-state p { font-size: 16px; }
    .toast { min-width: 380px; padding: 18px 22px; border-radius: 18px; }
    .toast-title { font-size: 16px; }
    .toast-msg { font-size: 14px; }
    .toast-icon { width: 42px; height: 42px; font-size: 20px; }
    .toast-container { bottom: 40px; right: 40px; gap: 14px; }
  }
`;

/* ════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════ */
const fmt = (ds) =>
    new Date(ds).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const toDateKey = (ds) => {
    const d = new Date(ds);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const formatDateLabel = (k) => {
    const today = toDateKey(new Date().toISOString());
    const yesterday = toDateKey(new Date(Date.now() - 86400000).toISOString());
    if (k === today) return "Today";
    if (k === yesterday) return "Yesterday";
    return new Date(k + "T00:00:00").toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
};
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const TOAST_ICONS = { success: "✓", error: "✕", info: "✦", warning: "⚠" };

/* ════════════════════════════════════════════
   TOAST HOOK
════════════════════════════════════════════ */
const useToast = () => {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const hide = useCallback((id) => {
        setToasts((ts) =>
            ts.map((t) => (t.id === id ? { ...t, hiding: true } : t)),
        );
        setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 380);
    }, []);

    const toast = useCallback(
        (type, title, msg, duration = type === "error" ? 4000 : 3000) => {
            const id = ++idRef.current;
            setToasts((ts) => [...ts, { id, type, title, msg, hiding: false }]);
            setTimeout(() => hide(id), duration);
            return id;
        },
        [hide],
    );

    return { toasts, toast, hide };
};

/* ════════════════════════════════════════════
   TOAST CONTAINER
════════════════════════════════════════════ */
const ToastContainer = ({ toasts, onClose }) => (
    <div className="toast-container">
        {toasts.map((t) => (
            <div
                key={t.id}
                className={`toast toast--${t.type}${t.hiding ? " toast--hiding" : ""}`}
            >
                <div className="toast-icon">{TOAST_ICONS[t.type]}</div>
                <div className="toast-body">
                    <div className="toast-title">{t.title}</div>
                    {t.msg && <div className="toast-msg">{t.msg}</div>}
                </div>
                <button className="toast-close" onClick={() => onClose(t.id)}>
                    ×
                </button>
            </div>
        ))}
    </div>
);

/* ════════════════════════════════════════════
   CALENDAR
════════════════════════════════════════════ */
const Calendar = ({ todos, selectedDate, onSelectDate }) => {
    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [slideKey, setSlideKey] = useState(0);

    const todayKey = toDateKey(today.toISOString());

    const todoMap = useMemo(() => {
        const m = {};
        todos.forEach((t) => {
            const k = toDateKey(t.created_at);
            if (!m[k]) m[k] = { total: 0, done: 0 };
            m[k].total++;
            if (t.completed) m[k].done++;
        });
        return m;
    }, [todos]);

    const navigate = (dir) => {
        setSlideKey((k) => k + 1);
        if (dir === -1) {
            if (viewMonth === 0) {
                setViewMonth(11);
                setViewYear((y) => y - 1);
            } else setViewMonth((m) => m - 1);
        } else {
            if (viewMonth === 11) {
                setViewMonth(0);
                setViewYear((y) => y + 1);
            } else setViewMonth((m) => m + 1);
        }
    };

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const selInfo = selectedDate ? todoMap[selectedDate] : null;

    return (
        <div className="calendar-panel">
            <div className="cal-header">
                <span className="cal-month">
                    {MONTHS[viewMonth]} {viewYear}
                </span>
                <div className="cal-nav">
                    <button
                        className="cal-nav-btn"
                        onClick={() => navigate(-1)}
                    >
                        ‹
                    </button>
                    <button className="cal-nav-btn" onClick={() => navigate(1)}>
                        ›
                    </button>
                </div>
            </div>

            <div className="cal-weekdays">
                {DAYS.map((d) => (
                    <div key={d} className="cal-weekday">
                        {d}
                    </div>
                ))}
            </div>

            <div key={slideKey} className="cal-days cal-slide">
                {cells.map((day, i) => {
                    if (!day)
                        return (
                            <div
                                key={`e${i}`}
                                className="cal-day cal-day--empty"
                            />
                        );
                    const key = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const info = todoMap[key];
                    const allDone = info && info.done === info.total;
                    let cls = "cal-day";
                    if (key === todayKey) cls += " cal-day--today";
                    if (key === selectedDate) cls += " cal-day--selected";
                    if (info)
                        cls += allDone
                            ? " cal-day--all-done"
                            : " cal-day--has-todos";
                    return (
                        <div
                            key={key}
                            className={cls}
                            onClick={() =>
                                onSelectDate(key === selectedDate ? null : key)
                            }
                            style={{ animationDelay: `${i * 0.012}s` }}
                        >
                            {day}
                        </div>
                    );
                })}
            </div>

            <div className="cal-legend">
                <div className="cal-legend-item">
                    <div
                        className="cal-legend-dot"
                        style={{ background: "#7c5cfc" }}
                    />
                    <span>In progress</span>
                </div>
                <div className="cal-legend-item">
                    <div
                        className="cal-legend-dot"
                        style={{ background: "#4ade80" }}
                    />
                    <span>All done</span>
                </div>
                <div className="cal-legend-item">
                    <div
                        className="cal-legend-dot"
                        style={{ background: "rgba(124,92,252,0.5)" }}
                    />
                    <span>Today</span>
                </div>
            </div>

            {selectedDate && (
                <div className="cal-summary">
                    <div className="cal-summary-date">
                        {formatDateLabel(selectedDate)}
                    </div>
                    <div className="cal-summary-stats">
                        {selInfo ? (
                            <>
                                <div className="cal-summary-stat">
                                    <strong>{selInfo.total}</strong> tasks
                                </div>
                                <div className="cal-summary-stat">
                                    <strong>{selInfo.done}</strong> done
                                </div>
                                <div className="cal-summary-stat">
                                    <strong>
                                        {selInfo.total - selInfo.done}
                                    </strong>{" "}
                                    pending
                                </div>
                            </>
                        ) : (
                            <div
                                className="cal-summary-stat"
                                style={{ color: "rgba(255,255,255,0.22)" }}
                            >
                                No tasks this day
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════ */
const Todos = () => {
    const [todos, setTodos] = useState([]);
    const [newTodo, setNewTodo] = useState("");
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("all");
    const [selectedDate, setSelectedDate] = useState(null);
    const [removingIds, setRemovingIds] = useState(new Set());
    const [addingIds, setAddingIds] = useState(new Set());
    const { logout } = useAuth();
    const { toasts, toast, hide } = useToast();

    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const res = await api.get("/todos");
            setTodos(res.data);
        } catch {
            setError("Failed to load todos");
            toast("error", "Load failed", "Could not fetch your tasks.");
        }
    };

    const addTodo = async (e) => {
        e.preventDefault();
        if (!newTodo.trim()) {
            toast("warning", "Empty task", "Please enter a task title.");
            return;
        }
        try {
            const res = await api.post("/todos", { title: newTodo });
            const newItem = res.data;
            setTodos((prev) => [newItem, ...prev]);
            setAddingIds((prev) => new Set(prev).add(newItem.id));
            setTimeout(
                () =>
                    setAddingIds((prev) => {
                        const s = new Set(prev);
                        s.delete(newItem.id);
                        return s;
                    }),
                500,
            );
            setNewTodo("");
            toast("success", "Task added", `"${newItem.title}" was created.`);
        } catch {
            toast("error", "Failed to add", "Your task could not be created.");
        }
    };

    const toggleTodo = async (id) => {
        try {
            const res = await api.patch(`/todos/${id}`);
            setTodos((prev) => prev.map((t) => (t.id === id ? res.data : t)));
            if (res.data.completed) {
                toast(
                    "success",
                    "Task completed!",
                    `"${res.data.title}" is done.`,
                );
            } else {
                toast(
                    "info",
                    "Marked pending",
                    `"${res.data.title}" moved back.`,
                );
            }
        } catch {
            toast("error", "Update failed", "Could not toggle task status.");
        }
    };

    const deleteTodo = async (id) => {
        const item = todos.find((t) => t.id === id);
        if (!window.confirm("Delete this task?")) return;
        setRemovingIds((prev) => new Set(prev).add(id));
        setTimeout(async () => {
            try {
                await api.delete(`/todos/${id}`);
                setTodos((prev) => prev.filter((t) => t.id !== id));
                setRemovingIds((prev) => {
                    const s = new Set(prev);
                    s.delete(id);
                    return s;
                });
                toast("info", "Task deleted", `"${item?.title}" was removed.`);
            } catch {
                setRemovingIds((prev) => {
                    const s = new Set(prev);
                    s.delete(id);
                    return s;
                });
                toast("error", "Delete failed", "Could not remove the task.");
            }
        }, 350);
    };

    const handleLogout = () => {
        toast("info", "Signing out…", "See you next time!");
        setTimeout(logout, 800);
    };

    const filteredTodos = useMemo(() => {
        let list = todos;
        if (selectedDate)
            list = list.filter((t) => toDateKey(t.created_at) === selectedDate);
        if (filter === "done") list = list.filter((t) => t.completed);
        if (filter === "pending") list = list.filter((t) => !t.completed);
        return list;
    }, [todos, filter, selectedDate]);

    const grouped = useMemo(() => {
        const map = {};
        filteredTodos.forEach((t) => {
            const k = toDateKey(t.created_at);
            if (!map[k]) map[k] = [];
            map[k].push(t);
        });
        return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
    }, [filteredTodos]);

    const completed = todos.filter((t) => t.completed).length;
    const remaining = todos.length - completed;

    return (
        <>
            <style>{styles}</style>
            <div className="todos-page">
                <div className="todos-grid" />
                <div className="todos-inner">
                    {/* Header */}
                    <header className="todos-header">
                        <div>
                            <div className="todos-eyebrow">My Workspace</div>
                            <h1 className="todos-title">Tasks.</h1>
                        </div>
                        <button className="logout-btn" onClick={handleLogout}>
                            <span className="logout-label">Sign out</span>
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </button>
                    </header>

                    {/* Two-column layout */}
                    <div className="todos-layout">
                        {/* Calendar */}
                        <Calendar
                            todos={todos}
                            selectedDate={selectedDate}
                            onSelectDate={setSelectedDate}
                        />

                        {/* Tasks */}
                        <div className="todos-right">
                            {error && (
                                <div className="error-msg">
                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line
                                            x1="12"
                                            y1="16"
                                            x2="12.01"
                                            y2="16"
                                        />
                                    </svg>
                                    {error}
                                </div>
                            )}

                            {/* Add form */}
                            <form className="add-form" onSubmit={addTodo}>
                                <input
                                    className="add-input"
                                    value={newTodo}
                                    onChange={(e) => setNewTodo(e.target.value)}
                                    placeholder="Add a new task..."
                                />
                                <button type="submit" className="add-btn">
                                    + Add
                                </button>
                            </form>

                            {/* Toolbar */}
                            <div className="todos-toolbar">
                                <div className="stats-bar">
                                    <div className="stat-pill">
                                        <strong>{todos.length}</strong> total
                                    </div>
                                    <div className="stat-pill">
                                        <strong>{remaining}</strong> pending
                                    </div>
                                    <div className="stat-pill">
                                        <strong>{completed}</strong> done
                                    </div>
                                    {selectedDate && (
                                        <div className="stat-pill stat-pill--accent">
                                            <strong>
                                                {filteredTodos.length}
                                            </strong>{" "}
                                            on this day
                                        </div>
                                    )}
                                </div>
                                <div className="filter-bar">
                                    {["all", "pending", "done"].map((f) => (
                                        <button
                                            key={f}
                                            className={`filter-btn${filter === f ? " active" : ""}`}
                                            onClick={() => setFilter(f)}
                                        >
                                            {f.charAt(0).toUpperCase() +
                                                f.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Grouped list */}
                            {grouped.length > 0 ? (
                                grouped.map(([dateKey, items]) => (
                                    <div key={dateKey} className="date-section">
                                        <div className="date-section-label">
                                            <span className="date-section-label-text">
                                                {formatDateLabel(dateKey)}
                                            </span>
                                            <div className="date-section-line" />
                                            <span className="date-section-count">
                                                {
                                                    items.filter(
                                                        (t) => t.completed,
                                                    ).length
                                                }
                                                /{items.length} done
                                            </span>
                                        </div>
                                        <div className="todos-list">
                                            {items.map((todo, idx) => (
                                                <div
                                                    key={todo.id}
                                                    className={[
                                                        "todo-item",
                                                        todo.completed
                                                            ? "completed"
                                                            : "",
                                                        removingIds.has(todo.id)
                                                            ? "removing"
                                                            : "",
                                                        addingIds.has(todo.id)
                                                            ? "adding"
                                                            : "",
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" ")}
                                                    style={{
                                                        animationDelay: `${idx * 0.05}s`,
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        className="todo-check"
                                                        checked={todo.completed}
                                                        onChange={() =>
                                                            toggleTodo(todo.id)
                                                        }
                                                    />
                                                    <div className="todo-body">
                                                        <div className="todo-text">
                                                            {todo.title}
                                                        </div>
                                                        <div className="todo-meta">
                                                            <span className="todo-time">
                                                                {fmt(
                                                                    todo.created_at,
                                                                )}
                                                            </span>
                                                            <span
                                                                className={`todo-status-badge ${todo.completed ? "done" : "pending"}`}
                                                            >
                                                                {todo.completed
                                                                    ? "Done"
                                                                    : "Pending"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        className="delete-btn"
                                                        onClick={() =>
                                                            deleteTodo(todo.id)
                                                        }
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="empty-state">
                                    <div className="empty-icon">✦</div>
                                    <h3>
                                        {selectedDate
                                            ? "Nothing here."
                                            : "All clear."}
                                    </h3>
                                    <p>
                                        {selectedDate
                                            ? `No ${filter === "all" ? "" : filter + " "}tasks on ${formatDateLabel(selectedDate)}.`
                                            : "Add your first task above to get started."}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Toast system */}
            <ToastContainer toasts={toasts} onClose={hide} />
        </>
    );
};

export default Todos;
