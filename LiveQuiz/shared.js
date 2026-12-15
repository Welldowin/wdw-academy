import { auth } from "../Quizzes/firebase-config.js";
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as fs from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { fs };
export const db = fs.getFirestore(getApp());
export const LETTERS = ["ก", "ข", "ค", "ง", "จ", "ฉ", "ช", "ซ"];

// เข้าสู่ระบบแบบไม่ระบุตัวตน (นักเรียนไม่ต้องสมัคร) — ถ้าล็อกอินสมาชิกอยู่แล้วก็ใช้บัญชีนั้น
export async function ensureUser() {
  await new Promise((res) => { const u = onAuthStateChanged(auth, () => { u(); res(); }); });
  if (auth.currentUser) return auth.currentUser;
  try { return (await signInAnonymously(auth)).user; }
  catch (e) {
    if (e.code === "auth/operation-not-allowed" || e.code === "auth/admin-restricted-operation")
      throw new Error("ยังไม่ได้เปิด Anonymous sign-in ใน Firebase Console (Authentication → Sign-in method → Anonymous)");
    throw e;
  }
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- เสียงเอฟเฟกต์ (สังเคราะห์ด้วย WebAudio ไม่ต้องใช้ไฟล์) ----------
let ac = null, muted = localStorage.getItem("lqMute") === "1";
const actx = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
function tone(f, d = 0.12, type = "sine", vol = 0.2, when = 0, slide = 0) {
  if (muted) return;
  const c = actx(), t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03);
}
export const sfx = {
  get muted() { return muted; },
  setMuted(m) { muted = m; localStorage.setItem("lqMute", m ? "1" : "0"); },
  unlock() { try { actx(); } catch (e) {} },
  tick(p = 0) { tone(320 + p * 700, 0.05, "square", 0.07); },
  drum(v = 0.5) { tone(120, 0.14, "sine", v, 0, 0.45); },
  roll(ms) { // กลองรัวเร่งจังหวะ
    let t = 0, gap = 230;
    while (t < ms) { tone(120, 0.12, "sine", 0.25 + 0.4 * (t / ms), t / 1000, 0.5); t += gap; gap = Math.max(55, gap * 0.9); }
    tone(90, 0.4, "sine", 0.7, ms / 1000, 0.4);
  },
  pop() { tone(520, 0.1, "triangle", 0.25); tone(780, 0.14, "triangle", 0.2, 0.07); },
  join() { tone(660, 0.1, "triangle", 0.15); tone(880, 0.12, "triangle", 0.15, 0.08); },
  go() { tone(440, 0.12, "square", 0.12); tone(660, 0.12, "square", 0.12, 0.1); tone(880, 0.2, "square", 0.12, 0.2); },
  fanfare() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, "triangle", 0.28, i * 0.11)); tone(1047, 0.7, "sawtooth", 0.08, 0.55); },
  buzz() { tone(180, 0.35, "sawtooth", 0.18, 0, 0.6); },
  ding() { tone(988, 0.25, "sine", 0.25); tone(1319, 0.4, "sine", 0.2, 0.1); },
};
