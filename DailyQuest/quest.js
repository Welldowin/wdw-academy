// 📄 DailyQuest/quest.js — ตรรกะล็อก/ปลดล็อก Daily Quest
// ความคืบหน้าเก็บใน Firestore: dailyQuest/{uid} = { done, lastYmd, days, updatedAt }
// กติกา "วันละ 1 ด่าน + ห้ามข้าม" ถูกบังคับที่ firestore.rules (ใช้เวลาเซิร์ฟเวอร์ ไม่ใช่เวลาเครื่อง)
// ฝั่งหน้าเว็บแค่แสดงผล — ถ้านาฬิกาเครื่องเพี้ยน ตอนบันทึกจะถูก rules ปฏิเสธ

const CFG = window.DQ_CONFIG;
const DAYS = new Map(window.DQ_DAYS.map((d) => [d.day, d]));
const $ = (id) => document.getElementById(id);

// ---------- โหมดทดสอบ: ใช้ได้เฉพาะ localhost เท่านั้น ----------
const params = new URLSearchParams(location.search);
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
const MOCK = IS_LOCAL && params.get("mock") === "1";

// แสดงเศษส่วน a/b เป็นเศษส่วนซ้อน (ส่วนติดลบเขียน a/(−b))
// และ a^{n} เป็นเลขยกกำลัง (ตัวยก)
const fmt = (s) => String(s).replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/(−?)(\d+)\/(\(−\d+\)|\d+)/g,
  (m, sg, n, d) => `${sg}<span class="frac"><span>${n}</span><span>${d.replace(/[()]/g, "")}</span></span>`);

// ---------- เวลาไทย ----------
const TH_OFFSET = 7 * 3600 * 1000;
const DAY_MS = 86400000;
const ymdOf = (ms) => {
  const d = new Date(ms + TH_OFFSET);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
const dayIndex = (ymd) =>
  Math.round(Date.UTC(Math.floor(ymd / 10000), Math.floor((ymd % 10000) / 100) - 1, ymd % 100) / DAY_MS);
const fmtYmd = (ymd) =>
  `${ymd % 100}/${Math.floor((ymd % 10000) / 100)}/${Math.floor(ymd / 10000) + 543}`;

// เวลาปัจจุบันที่เชื่อถือได้: ใช้ header Date ของเซิร์ฟเวอร์เว็บ (ไม่ใช่นาฬิกาเครื่อง)
async function serverNowMs() {
  if (MOCK && params.get("today")) {
    const [y, m, d] = params.get("today").split("-").map(Number);
    return Date.UTC(y, m - 1, d, 5, 0, 0) - TH_OFFSET + TH_OFFSET; // 12:00 เวลาไทย
  }
  try {
    const r = await fetch(location.pathname, { method: "HEAD", cache: "no-store" });
    const h = r.headers.get("Date");
    if (h) return new Date(h).getTime();
  } catch (_) { /* ตกไปใช้เวลาเครื่อง */ }
  return Date.now();
}

// ---------- Backend: Firebase จริง / Mock สำหรับเทสต์ ----------
async function createBackend() {
  if (MOCK) {
    const key = "dq-mock-state";
    return {
      uid: "mock-user",
      name: "ผู้ทดสอบ",
      async load() { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
      async complete(prev, day, today) {
        // จำลอง firestore.rules ให้เหมือนกัน
        const done = prev ? prev.done : 0;
        if (day !== done + 1 || day > CFG.TOTAL_DAYS) throw new Error("ต้องทำตามลำดับ");
        if (prev && prev.lastYmd >= today) throw new Error("วันนี้ทำไปแล้ว");
        const next = { done: day, lastYmd: today, days: { ...(prev?.days || {}), [day]: today } };
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      },
    };
  }

  const { auth } = await import("../Quizzes/firebase-config.js");
  const { onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
  const { getApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const fs = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const db = fs.getFirestore(getApp());

  // รอให้ Firebase restore session เสร็จก่อนตัดสินว่ายังไม่ล็อกอิน (กัน redirect ผิดตอนโหลดหน้า)
  const user = await new Promise((resolve) => {
    let timer = setTimeout(() => resolve(auth.currentUser), 2500);
    onAuthStateChanged(auth, (u) => { if (u) { clearTimeout(timer); resolve(u); } });
  });
  if (!user) { location.href = "../login.html"; return null; }

  const ref = fs.doc(db, "dailyQuest", user.uid);
  return {
    uid: user.uid,
    name: user.displayName || user.email || "",
    async load() { const s = await fs.getDoc(ref); return s.exists() ? s.data() : null; },
    async complete(prev, day) {
      const base = { name: this.name, updatedAt: fs.serverTimestamp() };
      if (!prev) {
        // วันที่ใน days/lastYmd ต้องตรงกับ ymd(request.time) ตาม rules — คำนวณจากเวลาเซิร์ฟเวอร์ล่าสุด
        const t = ymdOf(await serverNowMs());
        await fs.setDoc(ref, { ...base, done: 1, lastYmd: t, days: { 1: t } });
        return { done: 1, lastYmd: t, days: { 1: t } };
      }
      const t = ymdOf(await serverNowMs());
      await fs.updateDoc(ref, { ...base, done: day, lastYmd: t, [`days.${day}`]: t });
      return { ...prev, done: day, lastYmd: t, days: { ...prev.days, [day]: t } };
    },
  };
}

// ---------- สถานะ ----------
let backend, state, nowMs;

function compute() {
  const done = state ? state.done : 0;
  const today = ymdOf(nowMs);
  const finished = done >= CFG.TOTAL_DAYS;
  const current = done + 1;
  const doneToday = !!state && state.lastYmd === today;
  const gap = state && state.lastYmd ? dayIndex(today) - dayIndex(state.lastYmd) : 0;
  const missed = !doneToday && state && gap > 1 ? gap - 1 : 0;
  const hasContent = DAYS.has(current);
  const canDoNow = !finished && !doneToday && hasContent;
  return { done, today, finished, current, doneToday, missed, hasContent, canDoNow };
}

function msUntilMidnight() {
  const next = (dayIndex(ymdOf(nowMs)) + 1) * DAY_MS - TH_OFFSET;
  return next - nowMs;
}
const fmtCountdown = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function render() {
  const c = compute();
  const pct = Math.round((c.done / CFG.TOTAL_DAYS) * 100);
  $("progressText").textContent = `ผ่านแล้ว ${c.done} / ${CFG.TOTAL_DAYS} วัน (${pct}%)`;
  $("barFill").style.width = pct + "%";

  // สถานะหลัก
  let html;
  if (c.finished) {
    html = `<h2>🏆 ครบ ${CFG.TOTAL_DAYS} วันแล้ว!</h2><p class="ok">ยินดีด้วย คุณทำ Daily Quest สำเร็จทุกด่าน</p>`;
  } else if (c.doneToday) {
    html = `<h2>✅ วันนี้ทำเสร็จแล้ว</h2>
      <p>ด่านถัดไป (Day ${c.current}) ปลดล็อกในอีก <b id="cd">${fmtCountdown(msUntilMidnight())}</b> (เที่ยงคืนเวลาไทย)</p>`;
  } else if (!c.hasContent) {
    html = `<h2>⏳ Day ${c.current} เร็วๆ นี้</h2><p>เนื้อหาของวันนี้ยังไม่เปิด โปรดรอครูอัปเดต</p>`;
  } else {
    html = `<h2>🎯 ภารกิจวันนี้: Day ${c.current} — ${DAYS.get(c.current).title}</h2>`;
    if (c.missed) {
      html += `<p class="warn">⚠️ คุณพลาดไป ${c.missed} วัน — ต้องกลับมาทำ Day ${c.current} (ด่านที่พลาด) ให้เสร็จก่อน ถึงจะไปต่อได้ และต้องรอข้ามคืนก่อนเปิดด่านถัดไป</p>`;
    } else {
      html += `<p>ทำให้เสร็จก่อนเที่ยงคืนเวลาไทย (เหลือ <b id="cd">${fmtCountdown(msUntilMidnight())}</b>)</p>`;
    }
    html += `<button class="btn" id="startBtn">เริ่มภารกิจ</button>`;
  }
  $("status").innerHTML = html;
  const sb = $("startBtn");
  if (sb) sb.onclick = () => openQuest(c.current);

  // ตาราง 30 ช่อง
  const grid = $("grid");
  grid.innerHTML = "";
  for (let d = 1; d <= CFG.TOTAL_DAYS; d++) {
    const el = document.createElement("button");
    let cls, icon, sub = "";
    if (d <= c.done) { cls = "done"; icon = "✓"; sub = state.days?.[d] ? fmtYmd(state.days[d]).slice(0, -5) : ""; }
    else if (d === c.current && !c.finished && c.hasContent && !c.doneToday) { cls = "open"; icon = "▶"; sub = "วันนี้"; }
    else if (!DAYS.has(d)) { cls = "soon"; icon = "…"; sub = "เร็วๆ นี้"; }
    else { cls = "locked"; icon = "🔒"; }
    el.className = "tile " + cls;
    el.innerHTML = `<b>${d}</b><span>${icon}</span><small>${sub}</small>`;
    el.disabled = cls !== "open" && cls !== "done";
    if (cls === "open") el.onclick = () => openQuest(d);
    grid.appendChild(el);
  }
}

// ---------- ตัวทำข้อสอบ ----------
function openQuest(day) {
  const c = compute();
  if (!c.canDoNow || day !== c.current) return; // กันข้ามด่านจากฝั่ง UI (rules คือตัวตัดสินจริง)
  const d = DAYS.get(day);
  const picks = new Array(d.questions.length).fill(-1);
  const box = $("quest");
  box.classList.remove("hidden");

  const draw = (graded) => {
    let h = `<h2>Day ${day} — ${d.title}</h2>`;
    let lastSec = null;
    d.questions.forEach((q, i) => {
      if (q.section && q.section !== lastSec) { h += `<h3 class="sec">${fmt(q.section)}</h3>`; lastSec = q.section; }
      h += `<div class="q"><span class="qno">ข้อ ${i + 1}</span><p>${fmt(q.q)}</p>`;
      q.choices.forEach((ch, k) => {
        let cls = "choice";
        if (graded) { if (k === q.answer) cls += " right"; else if (picks[i] === k) cls += " wrong"; }
        else if (picks[i] === k) cls += " sel";
        h += `<button class="${cls}" data-q="${i}" data-k="${k}" ${graded ? "disabled" : ""}><span class="ct">${fmt(ch)}</span></button>`;
      });
      if (graded) h += `<p class="why">💡 ${fmt(q.why || "")}</p>`;
      h += `</div>`;
    });
    if (!graded) {
      const n = picks.filter((p) => p !== -1).length;
      h += `<div class="submitbar"><span class="muted">ตอบแล้ว ${n} / ${picks.length} ข้อ</span><button class="btn" id="submitBtn" ${n < picks.length ? "disabled" : ""}>ส่งคำตอบ</button></div>`;
    }
    box.innerHTML = h;
    box.querySelectorAll(".choice").forEach((b) => {
      if (!graded) b.onclick = () => { picks[+b.dataset.q] = +b.dataset.k; draw(false); };
    });
    const sbtn = $("submitBtn");
    if (sbtn) sbtn.onclick = submit;
  };

  async function submit() {
    const right = picks.filter((p, i) => p === d.questions[i].answer).length;
    const pct = Math.round((right / d.questions.length) * 100);
    draw(true);
    const pass = pct >= CFG.PASS_PERCENT;
    let tail = "";
    if (!pass) {
      tail = `<p class="result fail">ได้ ${right}/${d.questions.length} (${pct}%) — ยังไม่ผ่าน (ต้อง ${CFG.PASS_PERCENT}%)</p>
        <p class="muted">ทบทวนเฉลยด้านบน แล้วลองใหม่ได้ภายในวันนี้</p>
        <button class="btn" id="retryBtn">ลองใหม่</button>`;
      box.insertAdjacentHTML("beforeend", tail);
      $("retryBtn").onclick = () => { picks.fill(-1); draw(false); };
      return;
    }
    box.insertAdjacentHTML("beforeend", `<p class="result pass" id="saveMsg">ผ่าน! ได้ ${right}/${d.questions.length} — กำลังบันทึก...</p>`);
    try {
      state = await backend.complete(state, day, ymdOf(nowMs));
      $("saveMsg").textContent = `🎉 ผ่าน Day ${day} แล้ว! (${right}/${d.questions.length}) บันทึกเรียบร้อย`;
      box.insertAdjacentHTML("beforeend", `<button class="btn ghost" id="closeBtn">กลับหน้าหลัก</button>`);
      $("closeBtn").onclick = () => { box.classList.add("hidden"); window.scrollTo({ top: 0, behavior: "smooth" }); };
      render();
    } catch (e) {
      $("saveMsg").className = "result fail";
      $("saveMsg").textContent = "บันทึกไม่สำเร็จ: วันนี้อาจทำไปแล้ว หรือเวลาเครื่องไม่ตรง — รีเฟรชหน้าแล้วลองใหม่";
      console.error(e);
    }
  }

  draw(false);
  box.scrollIntoView({ behavior: "smooth" });
}

// ---------- เริ่มทำงาน ----------
(async function init() {
  $("title").textContent = CFG.TITLE;
  try {
    backend = await createBackend();
    if (!backend) return;
    [nowMs, state] = await Promise.all([serverNowMs(), backend.load()]);
    $("loading").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("clockText").textContent = MOCK ? `🧪 โหมดทดสอบ • วันที่ ${fmtYmd(ymdOf(nowMs))}` : `วันนี้ ${fmtYmd(ymdOf(nowMs))}`;
    render();
    // นับถอยหลัง + ข้ามเที่ยงคืนแล้วรีเฟรชสถานะเอง
    const startTick = Date.now();
    const base = nowMs;
    setInterval(() => {
      const prevYmd = ymdOf(nowMs);
      nowMs = base + (Date.now() - startTick);
      const cd = $("cd");
      if (cd) cd.textContent = fmtCountdown(msUntilMidnight());
      if (ymdOf(nowMs) !== prevYmd) render();
    }, 1000);
  } catch (e) {
    console.error(e);
    $("loading").classList.add("hidden");
    $("error").classList.remove("hidden");
    $("error").textContent = "โหลดข้อมูลไม่สำเร็จ: " + (e.message || e) + " (ถ้าเพิ่งตั้งระบบ ให้ตรวจว่าเปิด Firestore และ deploy rules แล้ว)";
  }
})();
