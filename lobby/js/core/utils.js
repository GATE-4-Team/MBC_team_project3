/* 공통 도우미 ($, wait, 설정값 등) */

/* ---------- 공통 ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const settings = Object.assign({ sfx: 0.7, bgm: 0.5, sound: true, anim: 'full', shake: true, lang: 'ko' }, JSON.parse(localStorage.getItem('esc_settings') || '{}'));
const saveSettings = () => localStorage.setItem('esc_settings', JSON.stringify(settings));
const wait = (ms) => new Promise((r) => setTimeout(r, settings.anim === 'short' ? ms * 0.35 : ms));
const raf2 = () => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 60); });
