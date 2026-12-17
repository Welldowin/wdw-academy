// สร้าง DailyQuest/data.js (โปรเจกต์ "ทบทวนพื้นฐานคณิตศาสตร์" Day 1–7)
// รัน:  node DailyQuest/tools/gen-data.js
// เฉลยทุกข้อคำนวณจากโค้ด (เลขเต็ม/เศษส่วนแท้) ไม่ได้พิมพ์มือ — สุ่มแบบ seed คงที่ รันซ้ำได้ผลเดิม
const fs = require("fs");
const path = require("path");

// ---------- ตัวช่วยพื้นฐาน ----------
let _s = 1;
const seed = (n) => { _s = n >>> 0; };
const rand = () => { _s += 0x6D2B79F5; let t = _s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (a) => a[ri(0, a.length - 1)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
const ns = (v) => (Number.isInteger(v) ? String(v) : String(+v.toFixed(2)));
const M = (n) => (n < 0 ? "−" + -n : "" + n);

// เศษส่วน
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => (b.n === 0 ? null : F(a.n * b.d, a.d * b.n));
const fneg = (a) => F(-a.n, a.d);
const fstr = (a) => { const s = a.n < 0 ? "−" : ""; const n = Math.abs(a.n); return a.d === 1 ? s + n : `${s}${n}/${a.d}`; };

// ทศนิยมจากจำนวนเต็มสเกล
const dec = (v, s) => {
  const neg = v < 0; let str = String(Math.abs(v)).padStart(s + 1, "0");
  if (s > 0) { str = str.slice(0, -s) + "." + str.slice(-s); str = str.replace(/0+$/, "").replace(/\.$/, ""); }
  return (neg ? "−" : "") + str;
};

// ---------- ตัวสร้างข้อสอบ ----------
const seen = new Set();
let NORM = false; // Day 8+ : รวมเครื่องหมายลบให้เป็น "−" แบบเดียวกันทั้งหน้า (Day 1–7 ไม่แตะ เพื่อให้โจทย์เดิมเหมือนเดิมทุกไบต์)
const nm = (s) => (NORM && typeof s === "string" ? s.replace(/(^|[\s{(=,])-(?=\d)/g, "$1−") : s);
function build(q, correct, cands, why, section) {
  q = nm(q); correct = nm(correct); cands = cands.map(nm); why = nm(why);
  if (seen.has(q)) return null;
  const ch = [correct];
  for (const c of cands) { if (c != null && !ch.includes(c)) ch.push(c); if (ch.length === 4) break; }
  if (ch.length < 4) throw new Error("ตัวเลือกไม่พอ: " + q + " " + JSON.stringify(ch));
  seen.add(q);
  const order = shuffle(ch);
  const o = { q, choices: order, answer: order.indexOf(correct), why };
  if (section) o.section = section;
  return o;
}
function take(fn, n, section) {
  const out = []; let guard = 0;
  while (out.length < n) {
    if (++guard > 5000) throw new Error("สร้างไม่ครบ: " + fn.name);
    let x = null;
    try { x = fn(); } catch (e) { if (!String(e.message).startsWith("ตัวเลือกไม่พอ")) throw e; } // ตัวเลือกหลอกไม่พอ → สุ่มข้อใหม่
    if (x) { if (section) x.section = section; out.push(x); }
  }
  return out;
}

// ============ DAY 1: ทศนิยม ============
function mult() {
  const sa = ri(1, 2), sb = ri(1, 2), A = ri(12, 480), B = ri(3, 95);
  if (A % 10 === 0 || B % 10 === 0) return null;
  const P = A * B, s = sa + sb, ans = dec(P, s);
  return build(`${dec(A, sa)} × ${dec(B, sb)}`, ans,
    [dec(P, s - 1), dec(P, s + 1), dec(P + 10, s), dec(P - 10, s), dec(P, Math.max(sa, sb))],
    `${dec(A, sa)} × ${dec(B, sb)} = ${ans} (คูณเหมือนจำนวนเต็ม แล้วนับตำแหน่งทศนิยมรวม ${s} ตำแหน่ง)`);
}
function divd() {
  const sq = ri(1, 2), sd = ri(1, 2), Q = ri(12, 990), D = ri(2, 95);
  if (Q % 10 === 0 || D % 10 === 0) return null;
  const N = Q * D, ans = dec(Q, sq);
  return build(`${dec(N, sq + sd)} ÷ ${dec(D, sd)}`, ans,
    [dec(Q, sq - 1), dec(Q, sq + 1), dec(Q + 10, sq), dec(Q - 10, sq), dec(Q + 1, sq)],
    `${dec(N, sq + sd)} ÷ ${dec(D, sd)} = ${ans} (เลื่อนจุดทศนิยมของตัวตั้งและตัวหารให้ตัวหารเป็นจำนวนเต็มก่อน)`);
}

// ============ DAY 2: จำนวนติดลบ / เศษส่วน ============
function negAddSub(forceDec) {
  const isDec = forceDec === undefined ? rand() < 0.3 : forceDec, s = isDec ? 1 : 0, nT = ri(3, 4);
  const lo = isDec ? 11 : 2, hi = isDec ? 99 : 30, contrib = []; let expr = "", total = 0;
  for (let i = 0; i < nT; i++) {
    const v = ri(lo, hi); if (isDec && v % 10 === 0) return null;
    const sg = rand() < 0.5 ? -1 : 1, c = sg * v; contrib.push(c); total += c;
    if (i === 0) expr += (sg < 0 ? "−" : "") + dec(v, s);
    else expr += (sg < 0 ? " − " : " + ") + dec(v, s);
  }
  if (total === 0) return null;
  const ans = dec(total, s), unit = isDec ? 10 : 1;
  return build(expr, ans,
    [dec(-total, s), ...contrib.map((c) => dec(total - 2 * c, s)), dec(total + unit, s), dec(total - unit, s)],
    `${expr} = ${ans}`);
}
function negParen() {
  const a = ri(2, 12), b = ri(2, 12), c = ri(2, 12), d = ri(2, 12);
  const t = pick([
    `(-${a}) * ${b} + (-${c})`, `${a} * (-${b}) - (-${c})`, `(-${a}) * (-${b}) - ${c}`, `(-${a} + ${b}) * (-${c})`,
    `${a} - (-${b}) * (${c} - ${d})`, `(-${a}) - ${b} * (-${c})`, `(-${a}) * (${b} - ${c}) + (-${d})`, `-${a} * (-${b}) + (-${c}) * ${d}`,
  ]);
  const ev = (e) => Function("return " + e)();
  const r = ev(t); if (r === 0) return null;
  const wrong = ev(t.replace(/\(-/g, "("));
  const disp = t.replace(/-/g, "−").replace(/\*/g, "×");
  return build(disp, M(r), [M(-r), M(wrong), M(-wrong), M(r + 2), M(r - 2), M(r + 10), M(r - 10)], `${disp} = ${M(r)}`);
}
const rawFrac = () => { const d = ri(2, 12); let n = ri(1, 11); if (n === d) n = 1; return { n, d, neg: rand() < 0.5, negDen: rand() < 0.5 }; };
const rawVal = (f) => F(f.neg ? -f.n : f.n, f.neg && f.negDen ? -f.d : f.d); // neg=true: เครื่องหมายลบ (ที่เศษหรือส่วน)
const rawDisp = (f) => (!f.neg ? `${f.n}/${f.d}` : f.negDen ? `${f.n}/(−${f.d})` : `(−${f.n}/${f.d})`);
function fracOp(op) {
  let f1 = rawFrac(), f2 = rawFrac(); if (!f1.neg && !f2.neg) f1.neg = true;
  // neg + negDen: ใช้เศษเป็นลบเสมอเมื่อ negDen → ค่าเป็นลบ (n/(−d) = −n/d)
  const v = (f) => (f.neg ? F(-f.n, f.d) : F(f.n, f.d));
  const v1 = v(f1), v2 = v(f2);
  const r = op === "+" ? fadd(v1, v2) : op === "−" ? fsub(v1, v2) : op === "×" ? fmul(v1, v2) : fdiv(v1, v2);
  if (!r || r.n === 0) return null;
  const alt = op === "+" ? fsub(v1, v2) : op === "−" ? fadd(v1, v2) : op === "×" ? fdiv(v1, v2) : fmul(v1, v2);
  const naive = op === "+" || op === "−" ? F(v1.n + (op === "+" ? 1 : -1) * v2.n, Math.abs(v1.d) + Math.abs(v2.d)) : F(v1.n * v2.d, v1.d * v2.n === 0 ? 1 : v1.d * v2.n);
  const cands = [alt, fneg(r), naive, fadd(r, F(1, r.d)), fsub(r, F(1, r.d)), r.n !== 0 ? F(r.d, r.n) : null].filter(Boolean).map(fstr);
  const q = `${rawDisp(f1)} ${op} ${rawDisp(f2)}`;
  return build(q, fstr(r), cands, `${q} = ${fstr(r)}`);
}
const FRAC_OPS = ["+", "−", "×", "÷", "+", "−", "×", "÷", "+", "−"];
let _fo = 0; const fracNext = () => fracOp(FRAC_OPS[_fo++ % FRAC_OPS.length]);

// ============ DAY 4: ร้อยละ / อัตราส่วน (ปานกลาง) ============
const bz = (v) => `${ns(v)} บาท`, pc = (v) => `${ns(v)}%`;
function pm1() {
  const N = 20 * ri(2, 30), x = pick([5, 8, 12, 15, 16, 20, 25, 35, 40, 45, 60, 75, 80]); if ((N * x) % 100) return null;
  const a = N * x / 100;
  return build(`${x}% ของ ${N} เท่ากับเท่าใด`, ns(a), [ns(a * 10), ns(N - a), ns(a + 10), ns(a / 10), ns(N / x)], `${N} × ${x}/100 = ${ns(a)}`);
}
function pm2() {
  const b = pick([20, 25, 40, 50, 60, 80, 120, 150, 200, 250, 400, 500]), a = ri(1, b - 1); if ((a * 100) % b) return null;
  const x = a * 100 / b;
  return build(`${a} เป็นกี่เปอร์เซ็นต์ของ ${b}`, pc(x), [pc(100 - x), pc(x + 10), pc(Math.max(1, x - 10)), pc(+(b * 100 / a).toFixed(2))], `(${a} ÷ ${b}) × 100 = ${ns(x)}%`);
}
function pm3() {
  const N = 50 * ri(4, 40), x = pick([10, 15, 20, 25, 30, 40, 50]); if ((N * (100 - x)) % 100) return null;
  const a = N * (100 - x) / 100, d = N * x / 100;
  return build(`สินค้าราคา ${N} บาท ลดราคา ${x}% ต้องจ่ายกี่บาท`, bz(a), [bz(d), bz(N + d), bz(N - x), bz(a + 10)], `ลด ${ns(d)} บาท จ่าย ${N} − ${ns(d)} = ${ns(a)} บาท`);
}
function pm4() {
  const N = 50 * ri(4, 40), x = pick([10, 15, 20, 25, 30, 40, 50]); if ((N * x) % 100) return null;
  const d = N * x / 100, a = N + d;
  return build(`ร้านซื้อสินค้ามาราคา ${N} บาท บวกกำไร ${x}% จะขายราคากี่บาท`, bz(a), [bz(d), bz(N - d), bz(N + x), bz(a + 10)], `กำไร ${ns(d)} บาท ขาย ${N} + ${ns(d)} = ${ns(a)} บาท`);
}
function pm5() {
  const W = 20 * ri(3, 40), x = pick([5, 10, 12, 15, 20, 25, 30, 40, 45, 60]); if ((W * x) % 100) return null;
  const p = W * x / 100;
  return build(`${x}% ของจำนวนหนึ่งเท่ากับ ${p} จำนวนนั้นคือเท่าใด`, ns(W), [ns(p * x / 100), ns(p * 10), ns(p + x), ns(W + p)], `จำนวนนั้น = ${p} × 100 ÷ ${x} = ${ns(W)}`);
}
function pm6() {
  const a = 10 * ri(4, 30), pct = pick([5, 10, 15, 20, 25, 30, 40, 50]), up = rand() < 0.5, b = a * (100 + (up ? pct : -pct)) / 100; if (!Number.isInteger(b)) return null;
  const rev = +(Math.abs(b - a) * 100 / b).toFixed(2);
  return build(`ราคาเดิม ${a} บาท เปลี่ยนเป็น ${b} บาท ราคา${up ? "เพิ่มขึ้น" : "ลดลง"}กี่เปอร์เซ็นต์`, pc(pct), [pc(rev), pc(pct + 5), pc(Math.max(1, pct - 5)), pc(pct * 2)], `เปลี่ยนไป ${Math.abs(b - a)} บาท เทียบราคาเดิม ${a}: ${Math.abs(b - a)}×100÷${a} = ${pct}%`);
}
const coprimePair = () => { for (;;) { const a = ri(2, 9), b = ri(2, 9); if (a !== b && gcd(a, b) === 1) return [a, b]; } };
const rt = (...v) => v.join(" : ");
function r1() {
  const [a, b] = coprimePair(), k = ri(2, 9), f = [2, 3, 4, 5].find((f) => k % f === 0 && k / f > 1);
  const partial = f ? rt(a * (k / f), b * (k / f)) : rt(a + 1, b);
  return build(`จงทำอัตราส่วน ${a * k} : ${b * k} ให้เป็นอัตราส่วนอย่างต่ำ`, rt(a, b), [rt(b, a), partial, rt(a, b + 1), rt(a * k, b)], `หารทั้งสองพจน์ด้วย ห.ร.ม. = ${k} ได้ ${rt(a, b)}`);
}
function r2() {
  const [a, b] = coprimePair(), per = ri(3, 15), T = (a + b) * per * 10;
  const names = pick([["แดง", "ดำ"], ["มานะ", "มานี"], ["ก้อง", "กล้า"]]);
  return build(`${names[0]} กับ ${names[1]} แบ่งเงินรวม ${T} บาท ตามอัตราส่วน ${a} : ${b} ${names[0]}ได้กี่บาท`, bz(per * 10 * a),
    [bz(per * 10 * b), bz(per * 10), bz(per * 10 * (a + b) - per * 10 * a + per * 10), bz(T / a)],
    `1 ส่วน = ${T} ÷ ${a + b} = ${per * 10} บาท ${names[0]}ได้ ${a} ส่วน = ${per * 10 * a} บาท`);
}
function r3() {
  const [a, b] = coprimePair(), k = ri(2, 9), c = a * k, x = b * k;
  return build(`ถ้า ${a} : ${b} = ${c} : x แล้ว x เท่ากับเท่าใด`, ns(x), [ns(c + b - a), ns(+(c * a / b).toFixed(2)), ns(x + a), ns(Math.max(1, x - a))], `x = ${b} × ${c} ÷ ${a} = ${x}`);
}
function r4() {
  const u = pick([["นาที", "ชั่วโมง", 60], ["เซนติเมตร", "เมตร", 100], ["กรัม", "กิโลกรัม", 1000], ["เมตร", "กิโลเมตร", 1000]]);
  const x = ri(2, 9) * (u[2] === 60 ? 5 : 10), y = ri(2, 6), big = y * u[2], g = gcd(x, big);
  return build(`จงเขียนอัตราส่วน ${x} ${u[0]} ต่อ ${y} ${u[1]} ให้เป็นอัตราส่วนอย่างต่ำ`, rt(x / g, big / g), [rt(x, y), rt(big / g, x / g), rt(x / gcd(x, y), y / gcd(x, y)), rt(x / g + 1, big / g)], `เปลี่ยนหน่วยให้เหมือนกัน: ${y} ${u[1]} = ${big} ${u[0]} → ${x} : ${big} = ${rt(x / g, big / g)}`);
}
function r5() {
  const [a, b] = coprimePair(); let c = ri(2, 9); if (c === a || c === b) c = ri(2, 9); const per = ri(2, 15) * 10, A = a * per;
  return build(`เงินของ ก : ข : ค = ${a} : ${b} : ${c} ถ้า ก มี ${A} บาท แล้ว ข มีกี่บาท`, bz(per * b), [bz(per * c), bz(per * (a + b + c)), bz(A + b), bz(per)], `1 ส่วน = ${A} ÷ ${a} = ${per} บาท ข = ${b} ส่วน = ${per * b} บาท`);
}
function r6() {
  const p = ri(1, 6), q = ri(2, 7), r = ri(2, 7), s = ri(1, 8); if (p === q || r === s) return null;
  const L = lcm(q, r), x = p * L / q, y = L, z = s * L / r, g = gcd(gcd(x, y), z);
  const ans = rt(x / g, y / g, z / g); if (gcd(p, q) !== 1 || gcd(r, s) !== 1) return null;
  return build(`ถ้า A : B = ${p} : ${q} และ B : C = ${r} : ${s} แล้ว A : B : C เท่ากับเท่าใด`, ans, [rt(p, q, s), rt(p * r, q * s, s), rt(z / g, y / g, x / g), rt(p * s, q * s, q * r)], `ทำพจน์ B ให้เท่ากัน (ค.ร.น. ของ ${q} และ ${r} = ${L}) ได้ ${ans}`);
}

// ============ DAY 5: ประยุกต์ ============
function pa1() {
  const N = pick([400, 500, 800, 1000, 1200, 2000, 2500]), x = pick([10, 20, 25, 30, 40, 50]), y = pick([10, 20, 25, 30, 40, 50]);
  if ((N * (100 - x) * (100 - y)) % 10000) return null;
  const a = N * (100 - x) * (100 - y) / 10000;
  return build(`เสื้อราคา ${N} บาท ลดราคา ${x}% แล้วลดเพิ่มอีก ${y}% จากราคาที่ลดแล้ว ต้องจ่ายกี่บาท`, bz(a),
    [bz(N * (100 - x - y) / 100), bz(N * (100 - x) / 100), bz(N * (100 - y) / 100 - 10), bz(a + 20)],
    `หลังลดครั้งแรก ${ns(N * (100 - x) / 100)} บาท แล้วลดอีก ${y}% → ${ns(a)} บาท (ห้ามบวกเปอร์เซ็นต์รวมกัน)`);
}
function pa2a() {
  const C = 100 * ri(2, 20), p = pick([5, 10, 15, 20, 25, 30, 40]), prof = rand() < 0.5, S = C * (100 + (prof ? p : -p)) / 100; if (!Number.isInteger(S)) return null;
  const ans = `${prof ? "กำไร" : "ขาดทุน"} ${p}%`, bad = +(Math.abs(S - C) * 100 / S).toFixed(2);
  return build(`พ่อค้าซื้อสินค้ามา ${C} บาท ขายไป ${S} บาท เขา${prof ? "ได้กำไร" : "ขาดทุน"}หรือไม่ กี่เปอร์เซ็นต์`, ans,
    [`${prof ? "ขาดทุน" : "กำไร"} ${p}%`, `${prof ? "กำไร" : "ขาดทุน"} ${ns(bad)}%`, `${prof ? "ขาดทุน" : "กำไร"} ${ns(bad)}%`, `${prof ? "กำไร" : "ขาดทุน"} ${p + 5}%`],
    `ต่างกัน ${Math.abs(S - C)} บาท เทียบต้นทุน ${C}: ${ans}`);
}
function pa2b() {
  const C = 100 * ri(2, 25), x = pick([10, 20, 25, 30, 40]), S = C * (100 - x) / 100; if (!Number.isInteger(S)) return null;
  return build(`พ่อค้าขายสินค้าไปราคา ${S} บาท ขาดทุน ${x}% ของราคาทุน ราคาทุนกี่บาท`, bz(C), [bz(S * (100 + x) / 100), bz(S + x), bz(S + 10 * x), bz(C + 100)], `ราคาทุน = ${S} × 100 ÷ ${100 - x} = ${C} บาท`);
}
function pa2c() {
  const C = 100 * ri(2, 20), T = 10 * ri(2, 20), x = pick([10, 20, 25, 30, 40]), tot = C + T; if ((tot * (100 + x)) % 100) return null;
  const S = tot * (100 + x) / 100;
  return build(`ซื้อสินค้ามา ${C} บาท เสียค่าขนส่ง ${T} บาท ต้องการกำไร ${x}% ของต้นทุนรวม ต้องขายกี่บาท`, bz(S),
    [bz(C * (100 + x) / 100 + T), bz(tot * x / 100), bz(S + T), bz(C * (100 + x) / 100)], `ต้นทุนรวม ${tot} บาท ขาย ${tot} × ${100 + x}/100 = ${ns(S)} บาท`);
}
function pa3() {
  const P = 1000 * ri(2, 30), r = pick([2, 3, 4, 5, 6]), t = ri(2, 5), I = P * r * t / 100, ask = rand() < 0.5;
  return build(`ฝากเงิน ${P} บาท ดอกเบี้ยเชิงเดี่ยว ${r}% ต่อปี ฝากไว้ ${t} ปี ${ask ? "ได้ดอกเบี้ยกี่บาท" : "จะมีเงินรวมทั้งหมดกี่บาท"}`, bz(ask ? I : P + I),
    ask ? [bz(P * r / 100), bz(P + I), bz(I * 2), bz(P * r)] : [bz(I), bz(P + P * r / 100), bz(P + I + 100), bz(P * (1 + r * t))],
    `ดอกเบี้ย = ${P} × ${r}/100 × ${t} = ${I} บาท${ask ? "" : ` เงินรวม ${P} + ${I} = ${P + I} บาท`}`);
}
function pa4() {
  const old = 20 * ri(5, 50), x = pick([5, 10, 15, 20, 25, 30, 40]), up = rand() < 0.5, nw = old * (100 + (up ? x : -x)) / 100; if (!Number.isInteger(nw)) return null;
  return build(`ปีนี้โรงเรียนมีนักเรียน ${nw} คน ${up ? "เพิ่มขึ้น" : "ลดลง"}จากปีที่แล้ว ${x}% ปีที่แล้วมีนักเรียนกี่คน`, `${old} คน`,
    [`${ns(nw * (100 + (up ? -x : x)) / 100)} คน`, `${nw - x} คน`, `${ns(nw + (up ? -1 : 1) * 10)} คน`, `${old + 20} คน`], `ปีนี้ = ปีที่แล้ว × ${100 + (up ? x : -x)}/100 → ปีที่แล้ว = ${nw} × 100 ÷ ${100 + (up ? x : -x)} = ${old}`);
}
function pa5() {
  const Mm = 100 * ri(1, 5), x = pick([10, 15, 20, 24, 30, 40]), w = 50 * ri(1, 6), y = Mm * x / (Mm + w); if (!Number.isInteger(y) || y === x) return null;
  return build(`น้ำเกลือ ${Mm} กรัม เข้มข้น ${x}% เติมน้ำเปล่า ${w} กรัม ความเข้มข้นใหม่กี่เปอร์เซ็นต์`, pc(y), [pc(x), pc(y * 2), pc(y + 5), pc(Math.max(1, y - 5))], `เกลือ ${Mm * x / 100} กรัม คงเดิม น้ำเกลือรวม ${Mm + w} กรัม → ${Mm * x / 100} ÷ ${Mm + w} × 100 = ${y}%`);
}
function ra1() {
  const a = ri(1, 6), b = ri(2, 7), c = ri(2, 8), per = 50 * ri(1, 8), T = per * (a + b + c);
  return build(`ก ข ค ร่วมลงทุนด้วยอัตราส่วน ${a} : ${b} : ${c} ได้กำไรรวม ${T} บาท แบ่งตามอัตราส่วนเงินลงทุน ข ได้กำไรกี่บาท`, bz(per * b), [bz(per * a), bz(per * c), bz(per * (a + c)), bz(T / b)], `1 ส่วน = ${T} ÷ ${a + b + c} = ${per} บาท ข ${b} ส่วน = ${per * b} บาท`);
}
function ra2() {
  const [a, b] = coprimePair(), k = ri(2, 6), v = rand() < 0.5;
  const q = v ? `สูตรขนมใช้แป้ง ${a} ถ้วย ต่อน้ำตาล ${b} ถ้วย ถ้าใช้แป้ง ${a * k} ถ้วย ต้องใช้น้ำตาลกี่ถ้วย` : `ผสมสีขาวกับสีน้ำเงินด้วยอัตราส่วน ${a} : ${b} ถ้าใช้สีขาว ${a * k} กระป๋อง ต้องใช้สีน้ำเงินกี่กระป๋อง`;
  const u = v ? "ถ้วย" : "กระป๋อง";
  return build(q, `${b * k} ${u}`, [`${b + a * k - a} ${u}`, `${ns(+(a * k * a / b).toFixed(2))} ${u}`, `${b * k + b} ${u}`, `${a * k} ${u}`], `${a} : ${b} = ${a * k} : x → x = ${b} × ${k} = ${b * k}`);
}
function ra3() {
  const [a0, b0] = coprimePair(), a = Math.max(a0, b0), b = Math.min(a0, b0), per = ri(2, 9), D = (a - b) * per, S = (a + b) * per, ask = rand() < 0.5;
  return ask
    ? build(`อายุพ่อต่ออายุลูกเป็น ${a} : ${b} และอายุรวมกัน ${S} ปี พ่ออายุกี่ปี`, `${per * a} ปี`, [`${per * b} ปี`, `${S - per} ปี`, `${per * a + 5} ปี`, `${per * (a - b)} ปี`], `1 ส่วน = ${S} ÷ ${a + b} = ${per} พ่อ ${a} ส่วน = ${per * a} ปี`)
    : build(`อายุพ่อต่ออายุลูกเป็น ${a} : ${b} และพ่ออายุมากกว่าลูก ${D} ปี ลูกอายุกี่ปี`, `${per * b} ปี`, [`${per * a} ปี`, `${D} ปี`, `${per * (a + b)} ปี`, `${per * b + 5} ปี`], `ต่างกัน ${a - b} ส่วน = ${D} ปี → 1 ส่วน = ${per} ลูก ${b} ส่วน = ${per * b} ปี`);
}
function ra4() {
  const sc = pick([25000, 50000, 100000, 200000]), cm = ri(2, 20); if ((cm * sc) % 100000) return null;
  const km = cm * sc / 100000;
  return build(`แผนที่มาตราส่วน 1 : ${sc} วัดระยะบนแผนที่ได้ ${cm} เซนติเมตร ระยะจริงกี่กิโลเมตร`, `${ns(km)} กิโลเมตร`, [`${ns(km * 10)} กิโลเมตร`, `${ns(km / 10)} กิโลเมตร`, `${ns(cm * sc / 100)} กิโลเมตร`, `${ns(km + cm)} กิโลเมตร`], `${cm} × ${sc} = ${cm * sc} ซม. = ${ns(km)} กม. (100,000 ซม. = 1 กม.)`);
}
function ra5() {
  const a = ri(3, 12), d = ri(4, 20), b = ri(2, 24); if (a === b || (a * d) % b) return null;
  const ans = a * d / b;
  return build(`ช่างก่อสร้าง ${a} คน ทำงานชิ้นหนึ่งเสร็จใน ${d} วัน ถ้ามีช่าง ${b} คน จะทำงานเดียวกันเสร็จในกี่วัน (ทำงานเร็วเท่ากัน)`, `${ns(ans)} วัน`, [`${ns(+(d * b / a).toFixed(2))} วัน`, `${Math.max(1, d + b - a)} วัน`, `${d} วัน`, `${ns(ans + 2)} วัน`], `งานรวม = ${a} × ${d} = ${a * d} คน-วัน ใช้ ${b} คน → ${a * d} ÷ ${b} = ${ns(ans)} วัน`);
}

// ============ DAY 6: สมการ ============
const cs = (c) => (c.n === 1 && c.d === 1 ? "x" : c.n === -1 && c.d === 1 ? "−x" : c.d === 1 ? `${c.n < 0 ? "−" : ""}${Math.abs(c.n)}x` : `${fstr(c)} x`);
const lin = (c, k) => { let s = ""; if (c.n !== 0) s = cs(c); if (k.n !== 0) { if (s) s += (k.n < 0 ? " − " : " + ") + fstr(F(Math.abs(k.n), k.d)); else s = fstr(k); } return s || "0"; };
const I = (n) => F(n);
function eq(q, xs, wrongs, why) {
  if (xs.n === 0) return null;
  const cands = wrongs.filter(Boolean).concat([fneg(xs), fadd(xs, I(1)), fsub(xs, I(1)), fadd(xs, I(2)), fsub(xs, I(2))]).map((w) => `x = ${fstr(w)}`);
  return build(q, `x = ${fstr(xs)}`, cands, why(`x = ${fstr(xs)}`));
}
const nz = (lo, hi) => { for (;;) { const v = ri(lo, hi); if (v) return v; } };
function e1() {
  const xs = nz(-15, 20), a = ri(2, 20), plus = rand() < 0.5, b = plus ? xs + a : xs - a;
  return eq(`x ${plus ? "+" : "−"} ${a} = ${M(b)}`, I(xs), [I(plus ? b + a : b - a)], (r) => `ย้าย ${a} ไปอีกข้างโดยเปลี่ยนเครื่องหมาย ได้ ${r}`);
}
function e2() {
  if (rand() < 0.5) {
    const a = nz(-9, 9), b = nz(-30, 30); if (Math.abs(a) < 2) return null;
    return eq(`${M(a)}x = ${M(b)}`, F(b, a), [F(a, b), I(b - a), I(b + a)], (r) => `หารทั้งสองข้างด้วย ${M(a)} ได้ ${r}`);
  }
  const a = ri(2, 9), b = nz(-12, 12);
  return eq(`x ÷ ${a} = ${M(b)}`, I(a * b), [F(b, a), I(b - a), I(b + a)], (r) => `คูณทั้งสองข้างด้วย ${a} ได้ ${r}`);
}
function e3() {
  const xs = nz(-9, 12), a = nz(-9, 9), b = ri(1, 20); if (Math.abs(a) < 2) return null;
  const t = ri(0, 2);
  if (t === 0) { const c = a * xs + b; return eq(`${M(a)}x + ${b} = ${M(c)}`, I(xs), [F(c + b, a), I((c - b) * a)], (r) => `ย้าย ${b} → ${M(a)}x = ${M(c - b)} แล้วหารด้วย ${M(a)} ได้ ${r}`); }
  if (t === 1) { const c = a * xs - b; return eq(`${M(a)}x − ${b} = ${M(c)}`, I(xs), [F(c - b, a), I((c + b) * a)], (r) => `ย้าย −${b} → ${M(a)}x = ${M(c + b)} แล้วหารด้วย ${M(a)} ได้ ${r}`); }
  const c = b - a * xs; return eq(`${b} − ${a < 0 ? `(${M(a)}x)` : `${a}x`} = ${M(c)}`, I(xs), [F(c - b, a), F(c + b, a), I((b - c) * a)], (r) => `${M(-a)}x = ${M(c - b)} แล้วหารด้วย ${M(-a)} ได้ ${r}`);
}
function e4() {
  const xs = nz(-9, 12), a = ri(2, 9), b = ri(1, 12), t = ri(0, 2);
  if (t === 0) { const c = a * (xs + b); return eq(`${a}(x + ${b}) = ${M(c)}`, I(xs), [I(c / a + b), F(c - b, a)], (r) => `หารด้วย ${a} → x + ${b} = ${M(c / a)} ได้ ${r}`); }
  if (t === 1) { const c = a * (xs - b); return eq(`${a}(x − ${b}) = ${M(c)}`, I(xs), [I(c / a - b), F(c + b, a)], (r) => `หารด้วย ${a} → x − ${b} = ${M(c / a)} ได้ ${r}`); }
  const c = xs / 1; const x2 = a * nz(-8, 8), cc = x2 / a + b; return eq(`x ÷ ${a} + ${b} = ${M(cc)}`, I(x2), [F(cc - b, a), I((cc + b) * a), I(a * cc - b)], (r) => `ย้าย ${b} → x ÷ ${a} = ${M(cc - b)} คูณด้วย ${a} ได้ ${r}`);
}
const rfrac = (lo = 1, hi = 7, dlo = 2, dhi = 6) => { for (;;) { const n = ri(lo, hi), d = ri(dlo, dhi), s = rand() < 0.5 ? -1 : 1; const f = F(s * n, d); if (f.d > 1) return f; } };
function e5() {
  const t = ri(0, 3);
  if (t === 0) { const c = rfrac(), xs = F(nz(-8, 8), 1), r = fmul(c, xs); return eq(`${cs(c)} = ${fstr(r)}`, xs, [fmul(r, c), fdiv(c, r)], (rr) => `คูณทั้งสองข้างด้วยตัวผกผันของ ${fstr(c)} ได้ ${rr}`); }
  if (t === 1) { const k = rfrac(), xs = rfrac(1, 9, 2, 6), r = fadd(xs, k); return eq(`x + ${fstr(k).startsWith("−") ? "(" + fstr(k) + ")" : fstr(k)} = ${fstr(r)}`, xs, [fadd(r, k)], (rr) => `ย้าย ${fstr(k)} ไปอีกข้าง ได้ ${rr}`); }
  if (t === 2) { const k = rfrac(), xs = rfrac(1, 9, 2, 6), r = fsub(xs, k); return eq(`x − ${fstr(k).startsWith("−") ? "(" + fstr(k) + ")" : fstr(k)} = ${fstr(r)}`, xs, [fsub(r, k)], (rr) => `ย้าย −(${fstr(k)}) ไปอีกข้าง ได้ ${rr}`); }
  const c = rfrac(), k = rfrac(1, 9, 2, 6), xs = F(nz(-8, 8)), r = fadd(fmul(c, xs), k);
  return eq(`${lin(c, k)} = ${fstr(r)}`, xs, [fdiv(fadd(r, k), c), fmul(fsub(r, k), c)], (rr) => `ย้าย ${fstr(k)} แล้วคูณด้วยตัวผกผันของ ${fstr(c)} ได้ ${rr}`);
}
function e6() {
  const a = nz(-9, 9), c = nz(-9, 9); if (a === c || a + c === 0 || Math.abs(a) < 2) return null;
  let b, d, xs;
  if (rand() < 0.6) { xs = F(nz(-9, 9)); b = nz(-15, 15); d = (a - c) * xs.n + b; } else { b = nz(-15, 15); d = nz(-15, 15); if (b === d) return null; xs = F(d - b, a - c); }
  return eq(`${lin(I(a), I(b))} = ${lin(I(c), I(d))}`, xs, [F(d + b, a - c), F(d - b, a + c)], (rr) => `ย้ายพจน์ x มารวมกัน: ${M(a - c)}x = ${M(d - b)} ได้ ${rr}`);
}

// ---------- รวมเป็นแต่ละวัน ----------
const days = [];
const day = (n, title, qs) => days.push({ day: n, title, questions: qs });

seed(1001);
day(1, "คูณและหารทศนิยม", [...take(mult, 15, "ส่วนที่ 1 การคูณทศนิยม"), ...take(divd, 15, "ส่วนที่ 2 การหารทศนิยม")]);

seed(2002);
day(2, "จำนวนติดลบและเศษส่วน", [
  ...take(() => negAddSub(), 10, "ส่วนที่ 1 การบวก/ลบ ที่มีค่าติดลบปนอยู่"),
  ...take(negParen, 10, "ส่วนที่ 2 การคูณ/บวก/ลบ (มีวงเล็บ)"),
  ...take(fracNext, 10, "ส่วนที่ 3 เศษส่วน (บวก ลบ คูณ หาร — มีเศษหรือส่วนติดลบ)"),
]);

seed(3003); _fo = 0;
day(3, "ทบทวนวันที่ 1–2", shuffle([...take(mult, 10), ...take(divd, 10), ...take(() => negAddSub(), 10), ...take(negParen, 10), ...take(fracNext, 10)]));

seed(4004);
day(4, "ร้อยละและอัตราส่วน (ปานกลาง)", [
  ...take(() => pick([pm1, pm2, pm3, pm4, pm5, pm6])(), 0 || 20, "ส่วนที่ 1 ร้อยละ"),
  ...take(() => pick([r1, r2, r3, r4, r5, r6])(), 20, "ส่วนที่ 2 อัตราส่วน"),
]);

seed(5005);
day(5, "ร้อยละและอัตราส่วน (ประยุกต์)", [
  ...take(() => pick([pa1, pa2a, pa2b, pa2c, pa3, pa4, pa5])(), 10, "ส่วนที่ 1 ร้อยละ (โจทย์ประยุกต์)"),
  ...take(() => pick([ra1, ra2, ra3, ra4, ra5])(), 10, "ส่วนที่ 2 อัตราส่วน (โจทย์ประยุกต์)"),
]);

seed(6006);
day(6, "แก้สมการตัวแปรเดียว", [
  ...take(e1, 4, "ระดับ 1 บวก/ลบ"), ...take(e2, 4, "ระดับ 2 คูณ/หาร"), ...take(e3, 6, "ระดับ 3 สองขั้นตอน"),
  ...take(e4, 5, "ระดับ 4 มีวงเล็บและการหาร"), ...take(e5, 6, "ระดับ 5 เศษส่วน"), ...take(e6, 5, "ระดับ 6 ตัวแปรอยู่ทั้งสองข้าง"),
]);

seed(7007);
day(7, "ทบทวนวันที่ 4–6", shuffle([
  ...take(() => pick([pm1, pm2, pm3, pm4, pm5, pm6])(), 8), ...take(() => pick([pa1, pa2a, pa2b, pa2c, pa3, pa4, pa5])(), 7),
  ...take(() => pick([r1, r2, r3, r4, r5, r6])(), 8), ...take(() => pick([ra1, ra2, ra3, ra4, ra5])(), 7),
  ...take(e1, 2), ...take(e2, 2), ...take(e3, 4), ...take(e4, 4), ...take(e5, 4), ...take(e6, 4),
]));

// ================================================================
//  DAY 8–14  (เขียนเพิ่มทีหลัง — seed แยกกัน ไม่กระทบโจทย์ Day 1–7)
//  เลขยกกำลังเขียน a^{n}  ·  รากเขียน √n  ·  เศษส่วนเขียน a/b  (หน้าเว็บแปลงเป็นสัญลักษณ์ให้)
// ================================================================
NORM = true;
const fi = (v) => [M(v + 1), M(v - 1), M(-v), M(v + 2), M(v - 2), M(v * 2)];
const fpow = (f, n) => { const b = n >= 0 ? f : F(f.d, f.n); let r = F(1); for (let i = 0; i < Math.abs(n); i++) r = fmul(r, b); return r; };
const sp = (b, e) => `${b}^{${M(e)}}`;
const grp = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const rad = (k, n) => (k === 1 ? `√${n}` : `${k}√${n}`);

// ---------- Day 8 ส่วนที่ 1: ค่าของเลขยกกำลัง ----------
function expA() {
  const t = ri(0, 8);
  if (t <= 1) {
    const a = ri(2, 5), n = ri(2, 5), v = (-a) ** n;
    return build(`(−${a})^{${n}}`, M(v), [M(-v), M(-a * n), M(a * n), ...fi(v)], `(−${a})^{${n}} = ${M(v)} (เลขชี้กำลัง ${n} เป็นจำนวน${n % 2 ? "คี่ ผลเป็นลบ" : "คู่ ผลเป็นบวก"})`);
  }
  if (t === 2) {
    const a = ri(2, 5), n = ri(2, 4), v = -(a ** n);
    return build(`−${a}^{${n}}`, M(v), [M((-a) ** n), M(-a * n), M(a * n), ...fi(v)], `−${a}^{${n}} = −(${a}^{${n}}) = ${M(v)} (เครื่องหมายลบอยู่นอกฐาน จึงไม่ถูกยกกำลังด้วย)`);
  }
  if (t === 3) {
    const a = ri(2, 9), f = ri(0, 2), v = f === 2 ? -1 : 1;
    return build(f === 0 ? `${a}^{0}` : f === 1 ? `(−${a})^{0}` : `−${a}^{0}`, M(v), ["0", String(a), M(-a), M(-v)], `จำนวนใดๆ (ที่ไม่ใช่ 0) ยกกำลัง 0 เท่ากับ 1${f === 2 ? " แต่มีเครื่องหมายลบอยู่ข้างหน้าจึงได้ −1" : ""}`);
  }
  if (t === 4) {
    const a = ri(2, 5), n = ri(2, 3), v = F(1, a ** n);
    return build(`${a}^{−${n}}`, fstr(v), [fstr(F(-1, a ** n)), M(-(a ** n)), fstr(F(1, a * n)), M(a ** n), fstr(F(2, a ** n))], `${a}^{−${n}} = 1/${a}^{${n}} = ${fstr(v)}`);
  }
  if (t === 5) {
    const [p, q] = coprimePair(), n = ri(2, 3), v = fpow(F(p, q), n);
    return build(`(${p}/${q})^{${n}}`, fstr(v), [fstr(F(p ** n, q)), fstr(F(p, q ** n)), fstr(F(p * n, q)), fstr(F(q ** n, p ** n))], `ยกกำลังทั้งเศษและส่วน: (${p}/${q})^{${n}} = ${p ** n}/${q ** n} = ${fstr(v)}`);
  }
  if (t === 6) {
    const [p, q] = coprimePair(), n = ri(2, 3), v = fpow(F(p, q), -n);
    return build(`(${p}/${q})^{−${n}}`, fstr(v), [fstr(F(p ** n, q ** n)), fstr(F(-(q ** n), p ** n)), fstr(F(q, p ** n)), fstr(F(q * n, p))], `เลขชี้กำลังติดลบ กลับเศษส่วนแล้วยกกำลังบวก: (${q}/${p})^{${n}} = ${fstr(v)}`);
  }
  if (t === 7) {
    const a = ri(2, 4), n = ri(2, 3), v = F(1, (-a) ** n);
    return build(`(−${a})^{−${n}}`, fstr(v), [fstr(F(-1, (-a) ** n)), M((-a) ** n), fstr(F(1, a * n)), fstr(F(1, a ** n + 1))], `(−${a})^{−${n}} = 1/(−${a})^{${n}} = ${fstr(v)}`);
  }
  const a = ri(3, 9), b = ri(2, 3), v = a * a - b ** 3;
  return build(`${a}^{2} − ${b}^{3}`, M(v), [M(a * 2 - b * 3), M(a * a - b * 3), M((a - b) ** 2), ...fi(v)], `${a}^{2} − ${b}^{3} = ${a * a} − ${b ** 3} = ${M(v)}`);
}

// ---------- Day 8 ส่วนที่ 2: กฎของเลขยกกำลัง ----------
function expB() {
  const v = pick(["x", "a", "y", "m"]), t = ri(0, 7), m = ri(2, 9), n = ri(2, 9);
  if (t === 0) return build(`${v}^{${m}} × ${v}^{${n}}`, sp(v, m + n), [sp(v, m * n), sp(v, Math.abs(m - n)), sp(v, m + n + 1), sp(v, m + n - 1), sp(v, m + n + 2)], `คูณกันฐานเดียวกัน → บวกเลขชี้กำลัง: ${m} + ${n} = ${m + n}`);
  if (t === 1) { if (m === n) return null; return build(`${v}^{${m}} ÷ ${v}^{${n}}`, sp(v, m - n), [sp(v, n - m), sp(v, m + n), sp(v, m * n), sp(v, m - n + 1), sp(v, m - n - 1)], `หารกันฐานเดียวกัน → ลบเลขชี้กำลัง: ${m} − ${n} = ${M(m - n)}`); }
  if (t === 2) { const k = ri(2, 4); return build(`(${v}^{${m}})^{${k}}`, sp(v, m * k), [sp(v, m + k), sp(v, m * k + 1), sp(v, m * k - 1), sp(v, m ** k)], `ยกกำลังซ้อน → คูณเลขชี้กำลัง: ${m} × ${k} = ${m * k}`); }
  if (t === 3) { const a = ri(2, 3), k = ri(2, 3), e = ri(2, 5); return build(`(${a}${v}^{${e}})^{${k}}`, `${a ** k}${v}^{${e * k}}`, [`${a * k}${v}^{${e * k}}`, `${a}${v}^{${e * k}}`, `${a ** k}${v}^{${e + k}}`, `${a * k}${v}^{${e + k}}`], `ยกกำลังทั้งสัมประสิทธิ์และตัวแปร: ${a}^{${k}} = ${a ** k}, ${v}^{${e}×${k}} = ${v}^{${e * k}}`); }
  if (t === 4) { const a = ri(2, 6), b = ri(2, 6); return build(`${a}${v}^{${m}} × ${b}${v}^{${n}}`, `${a * b}${v}^{${m + n}}`, [`${a + b}${v}^{${m + n}}`, `${a * b}${v}^{${m * n}}`, `${a * b}${v}^{${Math.abs(m - n)}}`, `${a * b}${v}^{${m + n + 1}}`], `คูณสัมประสิทธิ์ ${a} × ${b} = ${a * b} แล้วบวกเลขชี้กำลัง ${m} + ${n} = ${m + n}`); }
  if (t === 5) { const p = ri(2, 9), r = m + n - p; return build(`(${v}^{${m}} × ${v}^{${n}}) ÷ ${v}^{${p}}`, sp(v, r), [sp(v, m + n + p), sp(v, m * n - p), sp(v, m - n - p), sp(v, r + 1), sp(v, r - 1)], `${v}^{${m + n}} ÷ ${v}^{${p}} = ${sp(v, r)}`); }
  const a = ri(2, 3);
  if (t === 6) { const mm = ri(2, 4), nn = ri(2, 4); return build(`${a}^{${mm}} × ${a}^{${nn}} เขียนในรูปเลขยกกำลังฐานเดียว`, `${a}^{${mm + nn}}`, [`${a * a}^{${mm + nn}}`, `${a}^{${mm * nn}}`, `${a * a}^{${mm * nn}}`, `${a}^{${mm + nn + 1}}`], `ฐานเท่ากัน บวกเลขชี้กำลัง ${mm} + ${nn} = ${mm + nn}`); }
  const mm = ri(4, 8), nn = ri(2, mm - 1);
  return build(`${a}^{${mm}} ÷ ${a}^{${nn}} เขียนในรูปเลขยกกำลังฐานเดียว`, `${a}^{${mm - nn}}`, [`1^{${mm - nn}}`, `${a}^{${mm + nn}}`, `${a}^{${mm * nn}}`, `${a}^{${mm - nn + 1}}`], `ฐานเท่ากัน ลบเลขชี้กำลัง ${mm} − ${nn} = ${mm - nn} (ห้ามนำฐานมาหารกัน)`);
}

// ---------- Day 8 ส่วนที่ 3–4: สัญกรณ์วิทยาศาสตร์ ----------
function sciStr(mi, dc, k) { const sh = k - dc; return sh >= 0 ? grp(String(mi) + "0".repeat(sh)) : dec(mi, -sh); }
function sciMant() { const dc = ri(1, 2); let mi; do { mi = dc === 1 ? ri(11, 99) : ri(101, 999); } while (mi % 10 === 0); return [mi, dc]; }
function sciC() {
  const [mi, dc] = sciMant(), k = rand() < 0.5 ? ri(3, 9) : -ri(2, 8), mant = dec(mi, dc), sg = k > 0 ? 1 : -1;
  if (rand() < 0.5) {
    return build(`เขียน ${sciStr(mi, dc, k)} ในรูปสัญกรณ์วิทยาศาสตร์`, `${mant} × 10^{${k}}`,
      [`${mant} × 10^{${k + sg}}`, `${mant} × 10^{${k - sg}}`, `${dec(mi, dc - 1)} × 10^{${k - 1}}`, `${mant} × 10^{${-k}}`],
      `เลื่อนจุดทศนิยมให้เหลือเลขหนึ่งหลักหน้าจุด ได้ ${mant} × 10^{${k}}`);
  }
  return build(`${mant} × 10^{${k}} เขียนเป็นจำนวนทศนิยม/จำนวนเต็มได้เท่าใด`, sciStr(mi, dc, k),
    [sciStr(mi, dc, k + 1), sciStr(mi, dc, k - 1), sciStr(mi, dc, -k), sciStr(mi, dc, k + 2)],
    `เลขชี้กำลัง ${M(k)} → เลื่อนจุดทศนิยม ${Math.abs(k)} ตำแหน่ง ไป${k > 0 ? "ทางขวา" : "ทางซ้าย"} ได้ ${sciStr(mi, dc, k)}`);
}
function sciD() {
  const t = ri(0, 5), m = nz(-6, 8), n = nz(-6, 8), A = ri(12, 95), B = ri(12, 95);
  if (A % 10 === 0 || B % 10 === 0) return null;
  const T = (mant, e) => `${mant} × 10^{${e}}`;
  if (t <= 1) {
    const P = A * B, big = P >= 1000, mant = big ? dec(P, 3) : dec(P, 2), e = m + n + (big ? 1 : 0);
    return build(`(${dec(A, 1)} × 10^{${m}}) × (${dec(B, 1)} × 10^{${n}}) ตอบในรูปสัญกรณ์วิทยาศาสตร์`, T(mant, e),
      [big ? T(dec(P, 2), m + n) : T(mant, e + 1), T(mant, m * n), T(mant, e - 1), T(dec(A + B, 1), e), T(mant, e + 2)],
      `คูณจำนวนหน้า ${dec(A, 1)} × ${dec(B, 1)} = ${dec(P, 2)} แล้วบวกเลขชี้กำลัง ${m} + ${n} = ${m + n}${big ? ` จากนั้นปรับให้เหลือเลขหนึ่งหลักหน้าจุด ได้ ${T(mant, e)}` : ""}`);
  }
  if (t <= 3) {
    const Q = ri(11, 45), Bq = ri(11, 45); if (Q % 10 === 0 || Bq % 10 === 0 || Q * Bq >= 1000) return null;
    return build(`(${dec(Q * Bq, 2)} × 10^{${m}}) ÷ (${dec(Bq, 1)} × 10^{${n}}) ตอบในรูปสัญกรณ์วิทยาศาสตร์`, T(dec(Q, 1), m - n),
      [T(dec(Q, 1), m + n), T(dec(Q, 1), n - m), T(dec(Q, 1), m - n + 1), T(dec(Q, 1), m - n - 1)],
      `หารจำนวนหน้า ${dec(Q * Bq, 2)} ÷ ${dec(Bq, 1)} = ${dec(Q, 1)} แล้วลบเลขชี้กำลัง ${m} − (${n}) = ${m - n}`);
  }
  if (t === 4) {
    if (A + B >= 100) return null;
    return build(`(${dec(A, 1)} × 10^{${m}}) + (${dec(B, 1)} × 10^{${m}}) ตอบในรูปสัญกรณ์วิทยาศาสตร์`, T(dec(A + B, 1), m),
      [T(dec(A + B, 1), 2 * m), T(dec(A + B, 1), m + 1), T(dec(A + B, 1), m - 1), T(dec(A + B, 1), m + 2)], `เลขชี้กำลังเท่ากัน บวกจำนวนหน้าได้เลย ${dec(A, 1)} + ${dec(B, 1)} = ${dec(A + B, 1)} เลขชี้กำลังคงเดิม`);
  }
  const S = A * 10 + B, big = S >= 1000, mant = big ? dec(S, 3) : dec(S, 2), e = m + (big ? 1 : 0);
  return build(`(${dec(A, 1)} × 10^{${m}}) + (${dec(B, 1)} × 10^{${m - 1}}) ตอบในรูปสัญกรณ์วิทยาศาสตร์`, T(mant, e),
    [T(dec(A + B, 1), m), T(dec(A + B, 1), m - 1), T(dec(S, 2), m - 1), T(mant, e + 1)],
    `ปรับให้เลขชี้กำลังเท่ากัน: ${dec(B, 1)} × 10^{${m - 1}} = ${dec(B, 2)} × 10^{${m}} แล้วบวก ${dec(A, 1)} + ${dec(B, 2)} = ${dec(S, 2)}${big ? " (ปรับให้เหลือเลขหนึ่งหลักหน้าจุด)" : ""}`);
}

// ---------- Day 9: รากที่สอง / พีทาโกรัส ----------
function rootA() {
  const t = ri(0, 9);
  if (t <= 2) { const n = ri(11, 30); return build(`√${n * n}`, String(n), [ns(n * n / 2), String(n + 1), String(n - 1), String(n + 2)], `${n}^{2} = ${n * n} จึงได้ √${n * n} = ${n}`); }
  if (t <= 4) { const [p, q] = coprimePair(); return build(`√(${p * p}/${q * q})`, fstr(F(p, q)), [fstr(F(p, q * q)), fstr(F(p * p, q)), fstr(F(q, p)), fstr(F(p + 1, q))], `√${p * p} ÷ √${q * q} = ${p}/${q}`); }
  if (t <= 6) { const d = ri(1, 2), x = ri(2, 19); if (x % 10 === 0) return null; return build(`√${dec(x * x, 2 * d)}`, dec(x, d), [dec(x, d + 1), dec(x, d - 1), dec(x + 1, d), dec(x - 1, d)], `${dec(x, d)} × ${dec(x, d)} = ${dec(x * x, 2 * d)}`); }
  const n = ri(3, 15);
  if (t <= 8) return build(`รากที่สองของ ${n * n} คือข้อใด`, `${n} และ −${n}`, [`${n} เท่านั้น`, `−${n} เท่านั้น`, `${n * n} และ −${n * n}`], `จำนวนบวกทุกจำนวนมีรากที่สองสองค่า คือ ${n} และ −${n}`);
  return build(`−√${n * n} เท่ากับเท่าใด`, M(-n), [String(n), `±${n}`, M(-n * n), String(n * n)], `√${n * n} = ${n} ดังนั้น −√${n * n} = ${M(-n)}`);
}
function rootB() {
  const t = ri(0, 9);
  if (t <= 4) {
    const n = pick([2, 3, 5, 6, 7, 10, 11]), k = ri(2, 9), N = k * k * n; if (N > 500) return null;
    const sv = (a, b) => a * a * b;
    const cands = [[k * k, n], [n, k], [k + 1, n], [k, n * k], [k - 1, n]].filter(([a, b]) => a >= 1 && sv(a, b) !== N).map(([a, b]) => rad(a, b));
    return build(`√${N} เขียนในรูปอย่างง่ายได้เป็น`, rad(k, n), cands, `${N} = ${k * k} × ${n} → √${N} = ${k}√${n}`);
  }
  if (t <= 6) {
    const n = pick([2, 3, 5]), s = ri(1, 4), u = ri(1, 4), x = n * s * s, y = n * u * u, v = n * s * u;
    return build(`√${x} × √${y}`, String(v), [`√${x + y}`, String(v + n), String(v - n > 0 ? v - n : v + 2 * n), String(s * u)], `√${x} × √${y} = √${x * y} = ${v}`);
  }
  const n = pick([2, 3, 5, 7]), a = ri(3, 9), b = ri(2, a - 1), plus = rand() < 0.5, r = plus ? a + b : a - b;
  return build(`${a}√${n} ${plus ? "+" : "−"} ${b}√${n}`, rad(r, n), [rad(a * b, n), `√${r * n}`, rad(r, 2 * n), rad(plus ? a - b : a + b, n)], `รากเหมือนกันรวมสัมประสิทธิ์ได้: ${a} ${plus ? "+" : "−"} ${b} = ${r} → ${rad(r, n)}`);
}
const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
function triple() { const t = pick(TRI), k = t[2] > 25 ? ri(1, 2) : ri(1, 5); return [t[0] * k, t[1] * k, t[2] * k]; }
const near = (v, u) => [v + 1, v - 1, v + 2, v - 2].filter((x) => x > 0).map((x) => `${x} ${u}`);
function pyth() {
  const t = ri(0, 11), [a, b, c] = triple(), sw = rand() < 0.5, [l1, l2] = sw ? [b, a] : [a, b];
  if (t <= 2) return build(`สามเหลี่ยมมุมฉากมีด้านประกอบมุมฉากยาว ${l1} และ ${l2} เซนติเมตร ด้านตรงข้ามมุมฉากยาวกี่เซนติเมตร`, `${c} เซนติเมตร`, [`${a + b} เซนติเมตร`, `${c * c} เซนติเมตร`, ...near(c, "เซนติเมตร")], `c^{2} = ${a}^{2} + ${b}^{2} = ${a * a + b * b} → c = ${c}`);
  if (t <= 4) { const kn = sw ? b : a, un = sw ? a : b; return build(`สามเหลี่ยมมุมฉากมีด้านตรงข้ามมุมฉากยาว ${c} เซนติเมตร และด้านประกอบมุมฉากด้านหนึ่งยาว ${kn} เซนติเมตร ด้านประกอบมุมฉากอีกด้านยาวกี่เซนติเมตร`, `${un} เซนติเมตร`, [`${c - kn} เซนติเมตร`, `${c * c - kn * kn} เซนติเมตร`, `${c + kn} เซนติเมตร`, ...near(un, "เซนติเมตร")], `ด้านที่ต้องการ^{2} = ${c}^{2} − ${kn}^{2} = ${c * c - kn * kn} → ${un}`); }
  if (t === 5) {
    const p = ri(2, 8), q = ri(2, 8), c2 = p * p + q * q; if (p === q || Number.isInteger(Math.sqrt(c2))) return null;
    return build(`สามเหลี่ยมมุมฉากมีด้านประกอบมุมฉากยาว ${p} และ ${q} เซนติเมตร ด้านตรงข้ามมุมฉากยาวเท่าไร`, `√${c2} เซนติเมตร`, [`${p + q} เซนติเมตร`, `√${p + q} เซนติเมตร`, `${c2} เซนติเมตร`, `√${Math.abs(p * p - q * q)} เซนติเมตร`], `c^{2} = ${p}^{2} + ${q}^{2} = ${c2} → c = √${c2}`);
  }
  if (t <= 7) {
    const real = rand() < 0.5, cc = real ? c : c + ri(1, 2), ss = shuffle([a, b, cc]).join(", ");
    const opts = [`เป็น เพราะ ${a}^{2} + ${b}^{2} = ${cc}^{2}`, `ไม่เป็น เพราะ ${a}^{2} + ${b}^{2} ≠ ${cc}^{2}`, `เป็น เพราะ ${a} + ${b} > ${cc}`, `ไม่เป็น เพราะ ${a} + ${b} < ${cc}`];
    return build(`สามเหลี่ยมที่มีด้านยาว ${ss} เซนติเมตร เป็นสามเหลี่ยมมุมฉากหรือไม่`, real ? opts[0] : opts[1], opts.filter((_, i) => i !== (real ? 0 : 1)), `ตรวจ ${a}^{2} + ${b}^{2} = ${a * a + b * b} เทียบกับ ${cc}^{2} = ${cc * cc}`);
  }
  if (t === 8) return build(`บันไดยาว ${c} เมตร พาดกับกำแพงที่ตั้งฉากกับพื้น ปลายล่างห่างจากกำแพง ${l1} เมตร ปลายบนของบันไดสูงจากพื้นกี่เมตร`, `${l2} เมตร`, [`${c - l1} เมตร`, `${c * c - l1 * l1} เมตร`, `${c + l1} เมตร`, ...near(l2, "เมตร")], `${c}^{2} − ${l1}^{2} = ${c * c - l1 * l1} → สูง ${l2} เมตร`);
  if (t === 9) return build(`สนามรูปสี่เหลี่ยมผืนผ้ากว้าง ${l1} เมตร ยาว ${l2} เมตร เดินตามเส้นทแยงมุมยาวกี่เมตร`, `${c} เมตร`, [`${a + b} เมตร`, `${c * c} เมตร`, ...near(c, "เมตร")], `เส้นทแยงมุม = √(${l1}^{2} + ${l2}^{2}) = ${c}`);
  return build(`เดินไปทางทิศตะวันออก ${l1} เมตร แล้วเลี้ยวไปทางทิศเหนืออีก ${l2} เมตร ตอนนี้อยู่ห่างจากจุดเริ่มต้นเป็นเส้นตรงกี่เมตร`, `${c} เมตร`, [`${a + b} เมตร`, `${c * c} เมตร`, `${Math.abs(b - a)} เมตร`, ...near(c, "เมตร")], `ระยะตรง = √(${l1}^{2} + ${l2}^{2}) = ${c} เมตร`);
}

// ---------- Day 11: พหุนาม (อาร์เรย์สัมประสิทธิ์ ดีกรีต่ำ → สูง) ----------
const ptrim = (p) => { p = p.slice(); while (p.length > 1 && p[p.length - 1] === 0) p.pop(); return p; };
const padd = (a, b) => ptrim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + (b[i] || 0)));
const pneg = (a) => a.map((c) => -c || 0);
const psub = (a, b) => padd(a, pneg(b));
const pmul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return ptrim(r); };
const peq = (a, b) => { a = ptrim(a); b = ptrim(b); return a.length === b.length && a.every((x, i) => x === b[i]); };
function pstr(p) {
  let s = "";
  for (let d = p.length - 1; d >= 0; d--) {
    const c = p[d]; if (!c) continue; const ac = Math.abs(c);
    const body = d === 0 ? String(ac) : (ac === 1 ? "" : String(ac)) + "x" + (d > 1 ? `^{${d}}` : "");
    s += s ? (c < 0 ? " − " : " + ") + body : (c < 0 ? "−" : "") + body;
  }
  return s || "0";
}
function perturbs(p) {
  const out = [];
  p.forEach((c, i) => { if (c) { const a = p.slice(); a[i] = -c; out.push(a); const b = p.slice(); b[i] = c + (c > 0 ? 1 : -1); out.push(b); } });
  return shuffle(out);
}
function buildPoly(q, res, wrongs, why) {
  const cands = [...wrongs, ...perturbs(res)].filter((w) => !peq(w, res)).map(pstr);
  return build(q, pstr(res), cands, why);
}
function polyAS() {
  const deg = rand() < 0.75 ? 2 : 3, P = Array.from({ length: deg + 1 }, () => nz(-9, 9)), Q = Array.from({ length: deg + 1 }, () => nz(-9, 9)), add = rand() < 0.5;
  const res = add ? padd(P, Q) : psub(P, Q); if (peq(res, [0])) return null;
  const q = `(${pstr(P)}) ${add ? "+" : "−"} (${pstr(Q)})`;
  const wrongs = add ? [] : [padd(P, Q.map((c, i) => (i === Q.length - 1 ? -c : c)))];
  return buildPoly(q, res, wrongs, `${q} = ${pstr(res)} (รวมพจน์ที่คล้ายกัน${add ? "" : " และเปลี่ยนเครื่องหมายทุกพจน์ในวงเล็บที่ถูกลบ"})`);
}
function polyMono() {
  const c = nz(-5, 5), k = ri(1, 2), mono = [...Array(k).fill(0), c], Pp = Array.from({ length: ri(2, 3) }, () => nz(-8, 8));
  const res = pmul(mono, Pp), lead = Pp.map((x, i) => (i === Pp.length - 1 ? x : 0)), rest = Pp.map((x, i) => (i === Pp.length - 1 ? 0 : x));
  const q = `${pstr(mono)}(${pstr(Pp)})`;
  return buildPoly(q, res, [padd(pmul(mono, lead), rest), pneg(res)], `${q} = ${pstr(res)} (คูณเอกนามเข้าทุกพจน์ในวงเล็บ)`);
}
function polyBin() {
  const monic = rand() < 0.6, p = monic ? 1 : ri(1, 3), q = monic ? 1 : ri(2, 3), a = nz(-9, 9), b = nz(-9, 9);
  const P = [a, p], Q = [b, q], res = pmul(P, Q), text = `(${pstr(P)})(${pstr(Q)})`;
  return buildPoly(text, res, [[a * b, 0, p * q], [a * b, p * b - q * a, p * q], [-a * b, p * b + q * a, p * q]], `${text} = ${pstr(res)} (คูณทุกพจน์ให้ครบ 4 คู่แล้วรวมพจน์กลาง)`);
}
function polySpecial() {
  const t = ri(0, 9), p = ri(1, 4), q = ri(1, 9), px = p === 1 ? "x" : `${p}x`;
  if (t <= 6) {
    const minus = t >= 4, c0 = minus ? -q : q, P = [c0, p], res = pmul(P, P), text = `(${px} ${minus ? "−" : "+"} ${q})^{2}`;
    return buildPoly(text, res, [[c0 * c0, 0, p * p], [c0 * c0, p * c0, p * p], [c0 * c0, -2 * p * c0, p * p]], `${text} = ${pstr(res)} (กำลังสองของพจน์หน้า ± 2 เท่าของผลคูณ + กำลังสองของพจน์หลัง)`);
  }
  const res = [-q * q, 0, p * p], text = `(${px} + ${q})(${px} − ${q})`;
  return buildPoly(text, res, [[q * q, 0, p * p], [-q * q, 0, p], [-q * q, p * q, p * p]], `${text} = ${pstr(res)} (ผลต่างกำลังสอง: พจน์หน้ายกกำลังสอง − พจน์หลังยกกำลังสอง)`);
}

// ---------- Day 12: แยกตัวประกอบ / สมการกำลังสอง ----------
const monoS = (g, k) => (g === 1 ? "" : String(g)) + (k === 0 ? (g === 1 ? "1" : "") : "x" + (k > 1 ? `^{${k}}` : ""));
const fac = (p, r) => `(${p === 1 ? "" : p}x ${r < 0 ? "−" : "+"} ${Math.abs(r)})`;
function facA() {
  const g = ri(1, 6), k = ri(0, 2); if (g === 1 && k === 0) return null;
  const inner = Array.from({ length: ri(2, 3) }, () => nz(-9, 9)); if (inner.reduce(gcd) !== 1 || inner[inner.length - 1] < 0) return null;
  const expr = pmul([...Array(k).fill(0), g], inner), ans = `${monoS(g, k)}(${pstr(inner)})`;
  const cands = [];
  if (k > 0 && g > 1) { cands.push(`${g}(${pstr(pmul([...Array(k).fill(0), 1], inner))})`); cands.push(`${monoS(1, k)}(${pstr(pmul([g], inner))})`); }
  perturbs(inner).slice(0, 3).forEach((w) => cands.push(`${monoS(g, k)}(${pstr(w)})`));
  return build(`แยกตัวประกอบของ ${pstr(expr)} โดยดึงตัวร่วมมากที่สุดออก`, ans, cands.filter((c) => c !== ans), `ดึงตัวร่วมมากสุด ${monoS(g, k)} ออก: ${pstr(expr)} = ${ans}`);
}
function facB() {
  const p = ri(1, 5), q = ri(1, 9), px = p === 1 ? "x" : `${p}x`, p2 = p * p === 1 ? "x" : `${p * p}x`;
  if (rand() < 0.5) {
    const ans = `(${px} + ${q})(${px} − ${q})`;
    return build(`แยกตัวประกอบของ ${pstr([-q * q, 0, p * p])}`, ans, [`(${px} − ${q})^{2}`, `(${px} + ${q})^{2}`, `(${px} + ${q * q})(${px} − ${q * q})`, `(${px} + ${q})(${px} − ${q + 1})`], `ผลต่างกำลังสอง: ${pstr([-q * q, 0, p * p])} = (${px})^{2} − ${q}^{2} = ${ans}`);
  }
  const minus = rand() < 0.5, s = minus ? "−" : "+", o = minus ? "+" : "−", ans = `(${px} ${s} ${q})^{2}`;
  return build(`แยกตัวประกอบของ ${pstr([q * q, minus ? -2 * p * q : 2 * p * q, p * p])}`, ans, [`(${px} ${o} ${q})^{2}`, `(${px} + ${q})(${px} − ${q})`, `(${px} ${s} ${q * q})^{2}`, `(${px} ${s} ${2 * q})^{2}`], `พจน์แรก ${px}^{2} พจน์สุดท้าย ${q}^{2} พจน์กลาง 2 × ${px} × ${q} จึงเป็นกำลังสองสมบูรณ์ ${ans}`);
}
function facC() {
  const monic = rand() < 0.7, p = monic ? 1 : ri(1, 3), q = monic ? 1 : ri(2, 3), r = nz(-9, 9), s = nz(-9, 9);
  if (monic && (r === s || r === -s)) return null;
  if (!monic && (gcd(p, r) !== 1 || gcd(q, s) !== 1 || (p === q && r === s))) return null;
  const expr = pmul([r, p], [s, q]);
  const mk = (p1, r1, q1, s1) => { const f = [[p1, r1], [q1, s1]].sort((x, y) => x[0] - y[0] || x[1] - y[1]); return fac(...f[0]) + fac(...f[1]); };
  const wr = [[p, -r, q, -s], [p, r, q, -s], [p, -r, q, s], [p, r + 1, q, s], [p, r, q, s + 1], [p, s, q, r]];
  const cands = wr.filter(([a, b, c2, d]) => !peq(pmul([b, a], [d, c2]), expr)).map((w) => mk(...w));
  const ans = mk(p, r, q, s);
  return build(`แยกตัวประกอบของ ${pstr(expr)}`, ans, cands, `${pstr(expr)} = ${ans} (ตรวจโดยคูณกลับ)`);
}
const roots2 = (a, b) => (a === b ? `x = ${M(a)}` : `x = ${M(Math.min(a, b))} หรือ x = ${M(Math.max(a, b))}`);
function facD() {
  const t = ri(0, 9), r1 = nz(-9, 9), r2 = nz(-9, 9);
  let q, ra, rb, why;
  if (t <= 2) { if (r1 === r2) return null; q = `${fac(1, -r1)}${fac(1, -r2)} = 0`; ra = r1; rb = r2; why = `ตัวประกอบแต่ละตัวเป็นศูนย์: x = ${r1} หรือ x = ${r2}`; }
  else if (t <= 5) { if (r1 === r2) return null; q = `${pstr(pmul([-r1, 1], [-r2, 1]))} = 0`; ra = r1; rb = r2; why = `แยกตัวประกอบเป็น ${fac(1, -r1)}${fac(1, -r2)} = 0 ได้ x = ${r1} หรือ x = ${r2}`; }
  else if (t === 6) { const n = ri(2, 12); q = `x^{2} = ${n * n}`; ra = -n; rb = n; why = `x = ±√${n * n} = ±${n}`; return build(q, roots2(ra, rb), [`x = ${n}`, `x = ${-n}`, `x = ${n * n}`, `x = ${n * n} หรือ x = ${-n * n}`], why); }
  else if (t === 7) { const b = nz(-9, 9); q = `${pstr([0, b, 1])} = 0`; ra = 0; rb = -b; why = `ดึง x ออก: x(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) = 0 ได้ x = 0 หรือ x = ${-b}`; return build(q, roots2(ra, rb), [roots2(0, b), `x = ${-b}`, `x = ${b}`, roots2(-b, -b - 1)], why); }
  else { const p = ri(2, 5), n = ri(2, 9); q = `${p}x^{2} − ${p * n * n} = 0`; ra = -n; rb = n; why = `${p}x^{2} = ${p * n * n} → x^{2} = ${n * n} → x = ±${n}`; return build(q, roots2(ra, rb), [`x = ${n}`, `x = ${-n}`, `x = ${n * n}`, `x = ${p * n}`], why); }
  return build(q, roots2(ra, rb), [roots2(-ra, -rb), roots2(-ra, rb), roots2(ra, -rb), `x = ${ra}`, `x = ${rb}`], why);
}

// ---------- Day 13: ระบบสมการเชิงเส้นสองตัวแปร ----------
const lt = (c, v, first) => { const ac = Math.abs(c), body = (ac === 1 ? "" : ac) + v; return first ? (c < 0 ? "−" : "") + body : (c < 0 ? " − " : " + ") + body; };
const linEq = (a, b, c) => lt(a, "x", true) + lt(b, "y", false) + ` = ${M(c)}`;
function genSys(kind) {
  for (;;) {
    const X = nz(-6, 9), Y = nz(-6, 9); if (X === Y) continue;
    const a1 = nz(-5, 5), b1 = nz(-5, 5); let a2 = nz(-5, 5), b2 = nz(-5, 5);
    if (kind === "add") b2 = -b1;
    if (kind === "sub") a2 = a1;
    if (kind === "gen" && (Math.abs(a1) === Math.abs(a2) || Math.abs(b1) === Math.abs(b2))) continue;
    if (a1 * b2 - a2 * b1 === 0) continue;
    return { X, Y, a1, b1, c1: a1 * X + b1 * Y, a2, b2, c2: a2 * X + b2 * Y };
  }
}
const sysText = (s) => `${linEq(s.a1, s.b1, s.c1)} และ ${linEq(s.a2, s.b2, s.c2)}`;
const xy = (X, Y) => `x = ${M(X)}, y = ${M(Y)}`;
function sysA() {
  const s = genSys("any"), pr = (X, Y) => `(${M(X)}, ${M(Y)})`;
  return build(`คู่อันดับ (x, y) ใดเป็นคำตอบของระบบสมการ ${sysText(s)}`, pr(s.X, s.Y),
    [pr(s.Y, s.X), pr(s.X + s.b1, s.Y - s.a1), pr(s.X + s.b2, s.Y - s.a2), pr(-s.X, -s.Y)],
    `แทนค่า x = ${s.X}, y = ${s.Y}: ${s.a1}(${M(s.X)}) + (${M(s.b1)})(${M(s.Y)}) = ${M(s.c1)} และ ${s.a2}(${M(s.X)}) + (${M(s.b2)})(${M(s.Y)}) = ${M(s.c2)} เป็นจริงทั้งสองสมการ`);
}
function sysSolve(kind) {
  const s = genSys(kind), how = kind === "add" ? "บวกสมการเพื่อกำจัดตัวแปรหนึ่งตัว" : kind === "sub" ? "ลบสมการเพื่อกำจัดตัวแปรหนึ่งตัว" : "คูณสมการให้สัมประสิทธิ์ของตัวแปรหนึ่งเท่ากัน แล้วบวกหรือลบสมการ";
  return build(`แก้ระบบสมการ ${sysText(s)}`, xy(s.X, s.Y), [xy(s.Y, s.X), xy(s.X, -s.Y), xy(-s.X, s.Y), xy(s.X + 1, s.Y)], `${how} ได้ ${xy(s.X, s.Y)}`);
}
const sysB = () => sysSolve(rand() < 0.5 ? "add" : "sub");
const sysC = () => sysSolve("gen");
function sysD() {
  const t = ri(0, 9);
  if (t <= 1) {
    const u = ri(8, 40), v = ri(2, u - 2), S = u + v, D = u - v, big = rand() < 0.5, ans = big ? u : v; if (S === D) return null;
    return build(`ผลบวกของสองจำนวนเท่ากับ ${S} และผลต่างของสองจำนวนนั้นเท่ากับ ${D} จำนวน${big ? "ที่มากกว่า" : "ที่น้อยกว่า"}คือเท่าใด`, String(ans), [String(big ? v : u), String(D), String(S), String(ans + 1), String(ans - 1)], `ให้สองจำนวนคือ x, y: x + y = ${S}, x − y = ${D} บวกสมการได้ 2x = ${S + D} → x = ${u}, y = ${v}`);
  }
  if (t <= 4) {
    const [i1, i2, u1, u2] = pick([["ดินสอ", "ปากกา", "ด้าม", "ด้าม"], ["สมุด", "ปากกา", "เล่ม", "ด้าม"], ["ขนมปัง", "นม", "ก้อน", "กล่อง"]]);
    const p = ri(3, 30), g = ri(3, 30), a1 = ri(1, 5), b1 = ri(1, 5), a2 = ri(1, 5), b2 = ri(1, 5);
    if (p === g || a1 * b2 - a2 * b1 === 0) return null;
    const T1 = a1 * p + b1 * g, T2 = a2 * p + b2 * g;
    return build(`ซื้อ${i1} ${a1} ${u1} และ${i2} ${b1} ${u2} ราคารวม ${T1} บาท ซื้อ${i1} ${a2} ${u1} และ${i2} ${b2} ${u2} ราคารวม ${T2} บาท ${i2}ราคา${u2}ละกี่บาท`, `${g} บาท`, [`${p} บาท`, `${g + 1} บาท`, `${g - 1} บาท`, `${ns(T1 / (a1 + b1))} บาท`],
      `ให้${i1}ราคา x บาท ${i2}ราคา y บาท: ${a1}x + ${b1}y = ${T1}, ${a2}x + ${b2}y = ${T2} แก้ระบบได้ y = ${g}`);
  }
  if (t <= 6) {
    const A = pick([60, 80, 100, 120, 150]), B = pick([30, 40, 50]), u = ri(10, 40), c = ri(5, 40), N = u + c, R = A * u + B * c;
    return build(`ตั๋วเข้าชมผู้ใหญ่ราคาใบละ ${A} บาท เด็กราคาใบละ ${B} บาท วันหนึ่งขายตั๋วได้ ${N} ใบ ได้เงิน ${R} บาท ขายตั๋วเด็กได้กี่ใบ`, `${c} ใบ`, [`${u} ใบ`, `${c + 1} ใบ`, `${c - 1} ใบ`, `${ns(R / (A + B))} ใบ`], `ให้ผู้ใหญ่ x ใบ เด็ก y ใบ: x + y = ${N}, ${A}x + ${B}y = ${R} ได้ y = ${c}`);
  }
  if (t <= 8) {
    const x = ri(5, 30), y = ri(3, 25), h = x + y, l = 2 * x + 4 * y;
    return build(`ฟาร์มแห่งหนึ่งมีไก่และวัวรวม ${h} ตัว นับขาได้ ${l} ขา มีวัวกี่ตัว`, `${y} ตัว`, [`${x} ตัว`, `${y + 1} ตัว`, `${y - 1} ตัว`, `${ns(l / 4)} ตัว`], `ให้ไก่ x ตัว วัว y ตัว: x + y = ${h}, 2x + 4y = ${l} ได้ y = ${y}`);
  }
  const k = ri(2, 5), c = ri(5, 20), S = (k + 1) * c;
  return build(`พ่อมีอายุเป็น ${k} เท่าของอายุลูก ถ้าอายุของพ่อและลูกรวมกันเป็น ${S} ปี ลูกอายุกี่ปี`, `${c} ปี`, [`${k * c} ปี`, `${ns(S / k)} ปี`, `${c + k} ปี`, `${S - k} ปี`], `ให้ลูกอายุ x ปี พ่ออายุ ${k}x ปี: x + ${k}x = ${S} → x = ${c}`);
}

// ---------- รวมเป็นแต่ละวัน (Day 8–14) ----------
seed(8008);
day(8, "เลขยกกำลังและสัญกรณ์วิทยาศาสตร์", [
  ...take(expA, 10, "ส่วนที่ 1 ค่าของเลขยกกำลัง"), ...take(expB, 10, "ส่วนที่ 2 กฎของเลขยกกำลัง"),
  ...take(sciC, 10, "ส่วนที่ 3 สัญกรณ์วิทยาศาสตร์"), ...take(sciD, 10, "ส่วนที่ 4 คำนวณด้วยสัญกรณ์วิทยาศาสตร์"),
]);
seed(9009);
day(9, "รากที่สองและทฤษฎีบทพีทาโกรัส", [
  ...take(rootA, 10, "ส่วนที่ 1 รากที่สอง"), ...take(rootB, 10, "ส่วนที่ 2 รากอย่างง่ายและการคำนวณราก"), ...take(pyth, 20, "ส่วนที่ 3 ทฤษฎีบทพีทาโกรัส"),
]);
seed(10010);
day(10, "ทบทวนวันที่ 8–9", shuffle([...take(expA, 5), ...take(expB, 5), ...take(sciC, 5), ...take(sciD, 5), ...take(rootA, 5), ...take(rootB, 5), ...take(pyth, 20)]));
seed(11011);
day(11, "พหุนามเบื้องต้น", [
  ...take(polyAS, 10, "ส่วนที่ 1 บวก/ลบพหุนาม"), ...take(polyMono, 10, "ส่วนที่ 2 คูณเอกนามกับพหุนาม"),
  ...take(polyBin, 10, "ส่วนที่ 3 คูณพหุนามกับพหุนาม"), ...take(polySpecial, 10, "ส่วนที่ 4 สูตรกำลังสองและผลต่างกำลังสอง"),
]);
seed(12012);
day(12, "แยกตัวประกอบและสมการกำลังสอง", [
  ...take(facA, 10, "ส่วนที่ 1 แยกตัวประกอบโดยดึงตัวร่วม"), ...take(facB, 10, "ส่วนที่ 2 ผลต่างกำลังสองและกำลังสองสมบูรณ์"),
  ...take(facC, 10, "ส่วนที่ 3 แยกตัวประกอบพหุนามดีกรีสอง"), ...take(facD, 10, "ส่วนที่ 4 แก้สมการกำลังสอง"),
]);
seed(13013);
day(13, "ระบบสมการเชิงเส้นสองตัวแปร", [
  ...take(sysA, 10, "ส่วนที่ 1 ตรวจคำตอบของระบบสมการ"), ...take(sysB, 10, "ส่วนที่ 2 กำจัดตัวแปรด้วยการบวก/ลบสมการ"),
  ...take(sysC, 10, "ส่วนที่ 3 ทำสัมประสิทธิ์ให้เท่ากันก่อนกำจัด"), ...take(sysD, 10, "ส่วนที่ 4 โจทย์ประยุกต์"),
]);
seed(14014);
day(14, "ทบทวนวันที่ 11–13", shuffle([
  ...take(polyAS, 3), ...take(polyMono, 4), ...take(polyBin, 4), ...take(polySpecial, 4),
  ...take(facA, 4), ...take(facB, 4), ...take(facC, 4), ...take(facD, 3),
  ...take(sysA, 5), ...take(sysB, 5), ...take(sysC, 5), ...take(sysD, 5),
]));

// ---------- ตรวจความถูกต้องของโครงสร้าง ----------
for (const d of days) for (const q of d.questions) {
  if (q.choices.length !== 4 || new Set(q.choices).size !== 4 || !(q.answer >= 0 && q.answer < 4)) throw new Error("โครงสร้างผิด: " + q.q);
}

const header = `// 📄 DailyQuest/data.js — โปรเจกต์ "ทบทวนพื้นฐานคณิตศาสตร์"
//  ไฟล์นี้สร้างจาก tools/gen-data.js (เฉลยคำนวณจากโค้ด) — แก้ตรงนี้ได้เลย หรือรัน  node DailyQuest/tools/gen-data.js  เพื่อสร้างใหม่ (จะทับไฟล์นี้)
//  TOTAL_DAYS = 30 เสมอ — วันที่ยังไม่มีเนื้อหาจะขึ้น "เร็วๆ นี้" และปลดล็อกไม่ได้
//  เพิ่มวันใหม่ = เพิ่ม object ใน DQ_DAYS ด้วย day: <เลขวัน> (ไม่ต้องเรียงลำดับ)
//  รูปแบบข้อ: { q, choices:[4 ตัวเลือก], answer:<index 0-3>, why:"เฉลย", section:"หัวข้อย่อย(ไม่ใส่ก็ได้)" }
//  เศษส่วนเขียน a/b ได้เลย ระบบจะแสดงเป็นเศษส่วนซ้อน, ส่วนติดลบเขียน a/(−b)

`;
const cfg = `window.DQ_CONFIG = {\n  TOTAL_DAYS: 30,\n  PASS_PERCENT: 70, // ต้องได้เท่านี้ขึ้นไปถึงนับว่าผ่านเควสต์ (ทำซ้ำได้ในวันเดียวกัน)\n  TITLE: "Daily Quest 30 วัน — ทบทวนพื้นฐานคณิตศาสตร์",\n};\n\n`;
const body = "window.DQ_DAYS = [\n" + days.map((d) =>
  `  { day: ${d.day}, title: ${JSON.stringify(d.title)}, questions: [\n` + d.questions.map((q) => "    " + JSON.stringify(q)).join(",\n") + "\n  ]}"
).join(",\n") + ",\n];\n";
fs.writeFileSync(path.join(__dirname, "..", "data.js"), header + cfg + body, "utf8");
console.log(days.map((d) => `Day ${d.day}: ${d.questions.length} ข้อ`).join("\n"));
