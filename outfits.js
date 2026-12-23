/* ตู้เสื้อผ้าของหุ่น 3 มิติ: ทะเลทราย / อวกาศ / อัศวิน / นักเวท
   ทุกชิ้นสร้างจากสูตรในไฟล์นี้ ไม่มีไฟล์ภาพหรือโมเดลเพิ่ม
   อยากเปลี่ยนสีชุด: แก้รหัสสีที่ขึ้นต้นด้วย # ในแต่ละชุด */
window.BUDDY_OUTFITS = (function () {
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, pow, sqrt, hypot, sign, max, min, exp, asin } = Math;
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => max(a, min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const hex = (s) => (typeof s === 'string' ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s), tint = (a, b, t) => { a = hex(a); b = hex(b); t = clamp(t, 0, 1); return a.map((q, i) => mix(q, b[i], t)); }, dim = (a, k) => hex(a).map((q) => q * k);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => mul(a, 1 / (hypot(a[0], a[1], a[2]) || 1e-9));
  /* materials: 2 cloth, 3 glossy, 6 white, 10 polished metal, 11 glowing, 13 glass dome */
  const CLOTH = 2, GLOSS = 3, WHITE = 6, METAL = 10, GLOW = 11, DOME = 13;

  /* ---- a small modelling kit: everything is a bent grid ---- */
  function kit() {
    const M = { p: [], n: [], c: [], b: [], i: [], o: 0, side: 1 }, FLIP = { 2: 5, 3: 6, 4: 7 };
    M.grid = (nu, nv, f, o) => {
      const s = M.side, base = M.p.length / 3, nrm = [], key = new Map(), id = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, q = f(u, v), c = hex(typeof o.c === 'function' ? o.c(u, v, q) : o.c), b = typeof o.b === 'function' ? o.b(u, v, q) : o.b || 0, w = Array.isArray(b) ? b : [b, 0, 0], g = (n) => (s < 0 && FLIP[n] ? FLIP[n] : n);
        M.p.push(q[0] * s, q[1], q[2]); M.c.push(c[0], c[1], c[2], 255 * (o.ao ? o.ao(u, v, q) : 1)); M.b.push(g(w[0]), g(w[1]), w[2] * 255, 255 * (o.f ? clamp(o.f(u, v, q), 0, 1) : 0));
        const k = q.map((x) => Math.round(x * 4000)).join(); if (!key.has(k)) { key.set(k, nrm.length); nrm.push([0, 0, 0]); } id.push(key.get(k)); }
      const at = (n) => [M.p[(base + n) * 3], M.p[(base + n) * 3 + 1], M.p[(base + n) * 3 + 2]], fl = (o.flip ? -1 : 1) * s;
      const tri = (a, b, c) => { if (fl < 0) [b, c] = [c, b]; const A = at(a), n = cross(sub(at(b), A), sub(at(c), A)); if (hypot(n[0], n[1], n[2]) < 1e-9) return; [a, b, c].forEach((q) => { const t = nrm[id[q]]; t[0] += n[0]; t[1] += n[1]; t[2] += n[2]; }); M.i.push(base + a, base + b, base + c); };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, e = c + 1; tri(a, b, e); tri(a, e, c); }
      id.forEach((k) => { const n = unit(nrm[k]); M.n.push(n[0] * 127, n[1] * 127, n[2] * 127, o.m === undefined ? CLOTH : o.m); }); };
    /* a tube along a path; sec(angle, t) gives [across, up] radii */
    M.tube = (nt, nr, path, sec, o) => { const E = 1e-3, cap = o.cap ? 1 : 0, N = nt + cap * 2;
      M.grid(nr, N, (u, v) => { let j = Math.round(v * N) - cap, r = 1; if (cap && j < 0) { j = 0; r = 0; } if (cap && j > nt) { j = nt; r = 0; } const t = j / nt, C = path(t), T = unit(sub(path(o.loop ? t + E : min(1, t + E)), path(o.loop ? t - E : max(0, t - E)))), S = unit(cross(o.up ? (typeof o.up === 'function' ? o.up(t) : o.up) : [0, 1, 0], T)), U = cross(T, S), a = u * TAU, q = sec(a, t); return add(C, add(mul(S, cos(a) * q[0] * r), mul(U, sin(a) * q[1] * r))); },
        Object.assign({}, o, { c: typeof o.c === 'function' ? (u, v, q) => o.c(u, clamp((v * N - cap) / nt, 0, 1), q) : o.c, f: o.f ? (u, v) => o.f(clamp((v * N - cap) / nt, 0, 1)) : null, b: typeof o.b === 'function' ? (u, v, q) => o.b(clamp((v * N - cap) / nt, 0, 1), q) : o.b })); };
    /* a ball, or a rounded box when e is small; bend(p) may push points around */
    M.ball = (C, R, o) => { const e = o.e || 1, sp = (x) => sign(x) * pow(abs(x), e), k = o.k || 20; M.grid(k * 2, k, (u, v) => { const a = u * TAU, b = (v - 0.5) * PI; let q = [sp(cos(b)) * sp(sin(a)) * R[0], sp(sin(b)) * R[1], sp(cos(b)) * sp(cos(a)) * R[2]]; if (o.bend) q = o.bend(q); return add(C, q); }, o); };
    M.both = (f) => { M.side = 1; f(1); M.side = -1; f(-1); M.side = 1; };
    M.clear = () => { M.o = M.i.length; }; // what follows is see-through
    return M; }

  /* ---- his body, roughly, so clothes can sit on it ---- */
  const look = (T) => (y) => { if (y >= T[0][0]) return T[0].slice(1); for (let i = 1; i < T.length; i++) if (y >= T[i][0]) { const t = (T[i - 1][0] - y) / (T[i - 1][0] - T[i][0]); return T[i].slice(1).map((q, j) => mix(T[i - 1][j + 1], q, t)); } return T[T.length - 1].slice(1); };
  const TORSO = look([[-1.66, 0.68, 0.20, 0.57, 2.2], [-1.78, 0.88, 0.37, 0.58, 2.4], [-1.9, 1.07, 0.41, 0.59, 2.6], [-2.02, 1.14, 0.45, 0.6, 2.8], [-2.14, 1.17, 0.49, 0.6, 3], [-2.26, 1.17, 0.52, 0.6, 3.2], [-2.5, 1.06, 0.58, 0.6, 3.2], [-3, 0.98, 0.6, 0.61, 3], [-3.5, 0.92, 0.58, 0.6, 3], [-4.4, 0.88, 0.56, 0.58, 3]]);
  const front = (x, y) => { const [ax, bf, , n] = TORSO(y); return -0.15 + bf * pow(max(0, 1 - pow(min(1, abs(x) / ax), n)), 1 / n); };
  const armX = (y) => 0.985 + 0.15 * clamp(-2.2 - y, -0.4, 1.3);

  const cape = (k, o) => { const fn = (u, v) => { const a = (u - 0.5) * 2, A = abs(a), W = mix(o.w0, o.w1, pow(v, 0.55)), fd = mix(0.012, 0.085, ss(0.05, 0.6, v)), ph = a * 12.5 + sin(a * 4) * 0.9, top = -1.40 - 0.42 * pow(A, 1.6), zt = -0.52 + 0.40 * pow(A, 2.2), zb = -0.84 - 0.16 * v + 0.12 * a * a;
      return [a * W + sin(ph) * fd * 0.4, mix(top, -4.5, v) + 0.03 * cos(ph) * v, mix(zt, zb, ss(0, 0.13, v)) + cos(ph) * fd]; };
    k.grid(84, 40, fn, { b: 0, c: (u, v) => { const a = abs(u - 0.5) * 2, e = a > 0.93 ? 1 : 0, ph = (u - 0.5) * 2 * 12.5 + sin((u - 0.5) * 8) * 0.9; return e ? o.edge : dim(o.c, 0.80 + 0.20 * cos(ph) * ss(0.05, 0.5, v)); }, f: (u, v) => pow(v, 1.4) }); };

  /* ================= 1. นักเดินทางทะเลทราย ================= */
  const desert = (k) => {
    const rust = '#b9502b', deep = '#8c3519', cream = '#f1e2c0', sand = '#e2b566', leather = '#5f3a22', brass = '#e6b84e', stone = '#2fb3a6';
    cape(k, { c: rust, edge: sand, w0: 0.92, w1: 2.08 });
    // ผ้าพันคอ 3 ชั้น
    const loop = (y, rx, rz, r, drop, ph, col, lo) => k.tube(110, 22, (t) => { const a = t * TAU, f = pow((1 + cos(a)) / 2, 1.6); return [rx * sin(a) * (1 + 0.02 * sin(a * 3 + ph)), y - drop * f + 0.03 * sin(a * 2 + ph), -0.10 + rz * cos(a)]; },
      (q, t) => { const a = t * TAU, w = 1 + 0.13 * sin(a * 4 + ph) + 0.07 * sin(a * 9 + ph * 2) + 0.075 * cos(q * 4 + a * 3 + ph) + 0.035 * cos(q * 7 - a * 5); return [r * 1.12 * w, r * w]; },
      { loop: 1, b: 0, c: (u, t) => tint(col, lo, 0.5 + 0.5 * cos(u * TAU * 4 + t * TAU * 3 + ph + PI)) });
    loop(-1.70, 0.74, 0.60, 0.185, 0.26, 0.4, rust, deep); loop(-1.50, 0.60, 0.54, 0.165, 0.17, 2.1, '#c65f35', deep); loop(-1.32, 0.52, 0.50, 0.125, 0.16, 4.0, rust, deep);
    // ชายผ้าพันคอด้านหน้า มีลายกับพู่
    const tail = (u, v) => { const x = mix(0.30, 0.46, v) + (u - 0.5) * mix(0.24, 0.42, ss(0, 0.5, v)), y = mix(-1.82, -3.12, v); return [x, y, max(front(x, y), 0.30) + 0.11 + 0.035 * cos(u * 15 + 1) * (1 - 0.3 * v) + 0.10 * (1 - v)]; };
    k.grid(26, 46, tail, { b: 0, c: (u, v) => { const s = v > 0.70 && v < 0.74 || v > 0.90 && v < 0.94 || v > 0.78 && v < 0.86 && abs(((u * 5) % 1) - 0.5) < 0.5 - abs(v - 0.82) * 11; return s ? cream : tint(rust, deep, 0.35 - 0.35 * cos(u * 15 + 1)); }, f: (u, v) => pow(v, 1.6) * 0.55 });
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, a = tail(u, 1); k.tube(5, 6, (t) => [a[0], a[1] - 0.20 * t, a[2]], (q, t) => [0.020 + 0.008 * t, 0.020 + 0.008 * t], { cap: 1, up: [0, 0, 1], b: 0, c: cream, f: () => 0.58 }); }
    // สายสะพายหนัง + หัวเข็มขัด
    const strap = (t) => { const x = mix(-0.60, 0.80, t), y = mix(-1.72, -3.50, t); return [x, y, front(x, y) + 0.055]; };
    k.tube(50, 14, strap, () => [0.095, 0.030], { cap: 1, up: [0, 0, 1], b: 0, m: GLOSS, c: (u) => (abs(cos(u * TAU)) > 0.72 && abs(cos(u * TAU)) < 0.86 ? '#c79a62' : leather) });
    const bk = strap(0.44); k.tube(32, 8, (t) => { const a = t * TAU, e = (x) => sign(x) * pow(abs(x), 0.45); return [bk[0] + e(cos(a)) * 0.10 + e(sin(a)) * 0.10, bk[1] - e(cos(a)) * 0.125 + e(sin(a)) * 0.08, bk[2] + 0.03]; }, () => [0.024, 0.024], { loop: 1, up: [0, 0, 1], b: 0, m: METAL, c: brass });
    // ผ้าโพกหัว: แถบผ้าไขว้กันเป็นชั้น
    const hull = (y) => sqrt(max(0.02, 1 - pow((y + 0.10) / 0.96, 2)));
    k.grid(64, 18, (u, v) => { const a = u * TAU, b = mix(-0.05, PI / 2, v), r = cos(b) * (1 + 0.012 * cos(a * 18)); return [0.915 * r * sin(a), -0.10 + 0.985 * sin(b) - 0.20 * (1 - cos(a)) / 2 * (1 - v), -0.12 + 0.985 * r * cos(a)]; }, { b: 1, c: (u) => tint(sand, '#b07f38', 0.5 + 0.5 * cos(u * TAU * 18)) });
    [[0.14, 0.10, 0.40, 0.150, 0], [0.18, -0.12, 0.40, 0.150, 0.035], [0.33, 0.16, 0.34, 0.150, 0.030], [0.36, -0.17, 0.32, 0.145, 0.065], [0.51, 0.12, 0.22, 0.135, 0.015], [0.53, -0.09, 0.16, 0.125, 0.030]].forEach(([y0, tl, bk2, h, ot], n) => {
      k.tube(120, 26, (t) => { const a = t * TAU, y = y0 + tl * sin(a) - bk2 * pow((1 - cos(a)) / 2, 1.3), r = hull(y) + ot; return [0.89 * r * sin(a), y, -0.12 + 0.965 * r * cos(a)]; },
        (q, t) => { const w = 1 + 0.10 * cos(q * 5 + t * TAU + n) + 0.05 * sin(t * TAU * 3 + n * 2); return [0.078 * w, h * (1 + 0.06 * sin(t * TAU * 2 + n))]; },
        { loop: 1, up: (t) => unit([0.25 * sin(t * TAU) * 0.89, 1, 0.25 * cos(t * TAU)]), b: 1, c: (u, t) => { const g = 0.5 + 0.5 * cos(u * TAU * 5 + t * TAU + n + PI), st = sin(u * TAU) > 0.62 && sin(u * TAU) < 0.86; return st && n % 2 ? tint(rust, deep, g) : tint(n % 2 ? sand : cream, n % 2 ? '#b98236' : '#cfab70', g * 0.8); } }); });
    // เข็มกลัดทองเหลืองกับหินสีฟ้าเขียว
    const pin = [0, 0.27, 0.955]; k.ball(pin, [0.115, 0.135, 0.05], { b: 1, m: METAL, c: brass, k: 12 }); k.ball(add(pin, [0, 0, 0.032]), [0.068, 0.085, 0.045], { b: 1, m: GLOSS, c: stone, k: 12 });
    // ชายผ้าโพกปลิวข้างหู
    k.grid(20, 44, (u, v) => { const w = mix(0.10, 0.36, ss(0, 0.45, v)); return [-(0.84 + 0.22 * ss(0, 0.6, v)) - (u - 0.5) * w, mix(0.02, -1.80, v), -0.30 + 0.20 * v + 0.045 * cos(u * 13 + v * 2) + 0.12 * (u - 0.5)]; }, { b: (u, v) => [1, 0, ss(0.35, 1, v)], c: (u, v) => (v > 0.84 && v < 0.88 || v > 0.92 && v < 0.96 ? rust : tint(cream, '#c9a468', 0.45 - 0.45 * cos(u * 13 + v * 2 + PI))), f: (u, v) => pow(v, 1.3) * 0.75 });
    fennec(k); };

  /* สัตว์ตัวจิ๋วบนไหล่: จิ้งจอกทะเลทราย กับลูกแมวนักเวท ใช้โครงเดียวกัน ต่างกันที่สี หู ตา หาง */
  const critter = (k, o) => {
    const { fur, cream, dark, cat } = o, BODY = 8, HEAD = 9, TAIL = 10, EL = 11, ER = 12, EYE = 13;
    k.ball([0, 0.22, 0], [0.19, 0.25, 0.17], { b: BODY, c: (u, v, q) => tint(fur, cream, ss(0.05, 0.12, q[2] - abs(q[0]) * 0.8)), bend: (q) => [q[0] * (1 - 0.35 * ss(0, 0.25, q[1])), q[1], q[2]] });
    [-1, 1].forEach((s) => { k.tube(10, 10, (t) => [s * 0.085, 0.24 * (1 - t), 0.12 + 0.03 * t], (q, t) => [0.045, 0.045], { cap: 1, up: [0, 0, 1], b: BODY, c: (u, t) => (t > 0.8 ? cream : fur) }); k.ball([s * 0.085, 0.02, 0.17], [0.05, 0.035, 0.07], { b: BODY, c: cream, k: 8 }); });
    if (cat) k.tube(34, 12, (t) => [0.10 + 0.34 * sin(t * 1.7), 0.04 + 0.62 * t * t, -0.10 - 0.05 * t + 0.05 * sin(t * 6)], (q, t) => { const r = 0.042 * (t < 0.98 ? 1 : 0.6); return [r, r]; }, { cap: 1, up: [0, 0, 1], b: TAIL, c: (u, t) => (t > 0.82 ? cream : t % 0.2 > 0.13 ? dark : fur) });
    else k.tube(28, 16, (t) => [0.10 + 0.30 * sin(t * 2.2), 0.05 + 0.34 * t * t, -0.10 - 0.06 * t], (q, t) => { const r = 0.03 + 0.085 * pow(sin(PI * pow(t, 0.8)), 0.7) * (t < 0.99 ? 1 : 0.4); return [r, r]; }, { cap: 1, up: [0, 0, 1], b: TAIL, c: (u, t) => (t > 0.80 ? dark : t > 0.74 ? '#a06a3a' : fur) });
    // หัว
    const len = cat ? 0.050 : 0.115; k.ball([0, 0, 0], [0.225, 0.185, 0.19], { b: HEAD, k: 26, c: (u, v, q) => { const m = max(ss(0.02, 0.07, abs(q[0]) * (cat ? 0.9 : 0.55) - q[1] - (cat ? 0.03 : 0.045) - (cat ? abs(q[0]) * 0.8 : 0)) * ss(0, 0.08, q[2]), 0), st = cat && q[1] > 0.10 && q[2] > -0.05 && (abs(q[0]) < 0.014 || abs(abs(q[0]) - 0.055) < 0.011) ? 1 : 0; return st ? dark : tint(fur, cream, m); }, bend: (q) => { const f = ss(0.05, 0.19, q[2]); return [q[0] * (1 - 0.5 * f * ss(0.03, -0.12, q[1] - 0.03)), q[1] * (1 - 0.15 * f), q[2] + len * f * exp(-pow(q[0] / 0.09, 2) - pow((q[1] + 0.055) / 0.075, 2))]; } });
    k.ball([0, cat ? -0.030 : -0.040, 0.185 + len], [cat ? 0.022 : 0.032, cat ? 0.016 : 0.025, cat ? 0.016 : 0.024], { b: HEAD, m: GLOSS, c: cat ? '#f58fa6' : '#1c1214', k: 8 });
    [-1, 1].forEach((s) => {
      if (cat) { k.ball([s * 0.098, 0.020, 0.158], [0.050, 0.055, 0.034], { b: EYE, m: GLOSS, c: '#ffd34a', k: 14 }); k.ball([s * 0.094, 0.018, 0.180], [0.024, 0.044, 0.018], { b: EYE, m: GLOSS, c: '#1a1024', k: 10 }); [-1, 0, 1].forEach((i) => k.tube(6, 5, (t) => [s * (0.075 + 0.15 * t), -0.055 + i * 0.022 + i * 0.022 * t, 0.195 - 0.07 * t], () => [0.0045, 0.0045], { cap: 1, up: [0, 1, 0], b: HEAD, c: '#ffffff' })); }
      else k.ball([s * 0.092, 0.022, 0.168], [0.036, 0.042, 0.024], { b: EYE, m: GLOSS, c: '#1a0f0c', k: 10 });
      k.ball([s * 0.092 + 0.012, 0.042, cat ? 0.198 : 0.190], [0.011, 0.012, 0.006], { b: EYE, m: WHITE, c: '#ffffff', k: 6 });
      const H = cat ? 0.20 : 0.42, W0 = cat ? 0.115 : 0.125, ear = (inn) => (u, v) => { const w = (cat ? W0 * pow(1 - v, 0.85) * 0.95 + 0.004 : W0 * pow(sin(PI * mix(0.24, 1, v)), 0.75)) * (inn ? 0.70 : 1), a = (u - 0.5) * 2; return [a * w, v * H * (inn ? 0.86 : 1), (inn ? 0.024 : 0) - 0.055 * (1 - a * a) * (1 - v)]; }, B = s > 0 ? EL : ER;
      k.grid(14, 18, ear(0), { b: B, c: (u, v) => tint(fur, cat ? dark : '#a96f38', ss(0.75, 1, v)) }); k.grid(12, 16, ear(1), { b: B, c: (u, v) => tint('#f7b8a4', cream, ss(0.55, 0.9, abs(u - 0.5) * 2)) }); }); };
  const fennec = (k) => critter(k, { fur: '#edbd78', cream: '#fff4df', dark: '#4a2d1b' });
  const kitten = (k) => { critter(k, { fur: '#c3b4e6', cream: '#fffaff', dark: '#8a76c4', cat: 1 });
    // หมวกใบจิ๋วกับปลอกคอกระพรวน
    const H = 9; k.grid(28, 4, (u, v) => { const a = u * TAU, r = mix(0.05, 0.150, v); return [r * sin(a) + 0.02, 0.170 - 0.012 * v, r * 0.9 * cos(a) - 0.02]; }, { b: H, c: (u, v) => (v > 0.8 ? '#ffd23f' : '#7b3fae'), flip: 1 });
    k.tube(20, 14, (t) => [0.02 + 0.07 * pow(t, 2.4), 0.165 + 0.20 * t - 0.03 * pow(t, 5), -0.02 - 0.03 * t], (a, t) => { const r = 0.088 * pow(1 - t, 1.05) + 0.010; return [r, r]; }, { cap: 1, up: [0, 0, 1], b: H, c: (u, t) => (t < 0.20 ? '#ffd23f' : '#7b3fae') }); k.ball([0.092, 0.335, -0.05], [0.026, 0.026, 0.026], { b: H, m: GLOSS, c: '#ffd23f', k: 8 });
    k.tube(30, 8, (t) => { const a = t * TAU; return [0.125 * sin(a), 0.400 - 0.02 * cos(a), 0.02 + 0.115 * cos(a)]; }, () => [0.020, 0.020], { loop: 1, b: 8, m: GLOSS, c: '#ff6f91' }); k.ball([0, 0.372, 0.150], [0.034, 0.034, 0.034], { b: 8, m: METAL, c: '#ffcf4a', k: 10 }); };

  /* ================= 2. นักบินอวกาศ ================= */
  const space = (k) => {
    const white = '#f0f3f7', coral = '#ff6b4a', navy = '#24345c', steel = '#c9d3e2', yellow = '#ffd23f';
    // เป้หลัง
    k.ball([0, -2.36, -0.98], [0.74, 0.92, 0.30], { b: 0, e: 0.34, k: 26, m: GLOSS, c: (u, v, q) => (q[1] > -1.62 ? coral : '#dfe5ee') });
    k.tube(24, 10, (t) => [-0.72 - 0.62 * t, mix(-1.60, -0.46, t), -0.98], (a, t) => [0.030 - 0.014 * t, 0.030 - 0.014 * t], { cap: 1, up: [0, 0, 1], b: 0, m: METAL, c: steel }); k.ball([-0.74, -1.56, -0.98], [0.09, 0.09, 0.09], { b: 0, m: METAL, c: steel, k: 10 }); k.ball([-1.36, -0.42, -0.98], [0.085, 0.085, 0.085], { b: 0, m: GLOW, c: coral, k: 12, ao: () => 0.6 });
    // ปกคอกับวงแหวนล็อกหมวก
    k.grid(72, 10, (u, v) => { const a = u * TAU, r = pow(v, 0.8); return [mix(0.98, 0.66, r) * sin(a), mix(-1.92, -1.52, v) - 0.10 * (1 - v) * max(0, cos(a)), -0.08 + mix(cos(a) > 0 ? 0.50 : 0.64, 0.64, r) * cos(a)]; }, { b: 0, m: GLOSS, c: white });
    const ring = (y, r, h, m, c) => k.tube(80, 12, (t) => { const a = t * TAU; return [r * sin(a), y, -0.06 + r * 0.97 * cos(a)]; }, () => [h, h * 0.9], { loop: 1, b: 0, m, c });
    ring(-1.545, 0.70, 0.080, METAL, steel); ring(-1.435, 0.665, 0.050, GLOSS, coral);
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; k.ball([0.765 * sin(a), -1.545, -0.06 + 0.745 * cos(a)], [0.032, 0.032, 0.032], { b: 0, m: GLOSS, c: navy, k: 6 }); }
    // แผงควบคุมหน้าอก
    const zf = 0.50; k.ball([0, -2.46, zf], [0.46, 0.34, 0.15], { b: 0, e: 0.30, k: 24, m: GLOSS, c: (u, v, q) => (q[2] > zf + 0.135 && abs(q[0]) < 0.40 && abs(q[1] + 2.46) < 0.28 ? navy : steel) });
    k.ball([-0.17, -2.36, zf + 0.145], [0.17, 0.105, 0.03], { b: 0, e: 0.3, m: 12, c: '#38e0c4', k: 14 });
    [[0.10, yellow], [0.22, coral], [0.34, '#5ee06a']].forEach(([x, c], i) => k.ball([x - 0.005, -2.31, zf + 0.150], [0.040, 0.040, 0.032], { b: 0, m: GLOW, c, k: 8, ao: () => 0.3 + 0.2 * i }));
    [-0.26, -0.08].forEach((x) => { k.ball([x, -2.61, zf + 0.150], [0.062, 0.062, 0.045], { b: 0, e: 0.6, m: METAL, c: steel, k: 10 }); k.ball([x, -2.585, zf + 0.193], [0.010, 0.026, 0.010], { b: 0, m: GLOSS, c: coral, k: 6 }); });
    k.ball([0.22, -2.56, zf + 0.148], [0.155, 0.075, 0.03], { b: 0, e: 0.3, m: GLOSS, c: '#ffffff', k: 12 });
    // ตัวอักษร TA บนป้าย
    const bar = (x0, y0, x1, y1) => k.tube(4, 6, (t) => [mix(x0, x1, t), mix(y0, y1, t), zf + 0.180], () => [0.013, 0.010], { cap: 1, up: [0, 0, 1], b: 0, m: GLOSS, c: navy });
    bar(0.125, -2.522, 0.215, -2.522); bar(0.17, -2.522, 0.17, -2.602); bar(0.235, -2.602, 0.272, -2.520); bar(0.272, -2.520, 0.309, -2.602); bar(0.248, -2.576, 0.296, -2.576);
    // สายอากาศพาดไหล่
    k.both((s) => k.tube(60, 12, (t) => { const P = [[0.36, -2.40, 0.62], [0.60, -2.20, 0.72], [0.80, -1.72, 0.36], [0.72, -1.50, -0.30], [0.55, -1.66, -0.85]], q = t * 4, i = min(3, Math.floor(q)), f = q - i, g = (n) => P[clamp(n, 0, 4)]; return [0, 1, 2].map((j) => { const a = g(i - 1)[j], b = g(i)[j], c = g(i + 1)[j], d = g(i + 2)[j]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); }, (a, t) => { const r = 0.055 + 0.007 * cos(t * 190); return [r, r]; }, { b: 0, m: GLOSS, up: [0.3, 0, 1], c: (u, t) => (t < 0.05 ? steel : s > 0 ? coral : '#3f5fa8') }));
    // วงแหวนแขน + ป้ายรูปดาวเคราะห์
    k.both(() => { const cuff = (y, r, h, m, c, b) => k.tube(40, 10, (t) => { const a = t * TAU; return [armX(y) + r * sin(a), y - 0.13 * r * sin(a), -0.20 + r * 1.02 * cos(a)]; }, () => [h * 0.8, h], { loop: 1, b, m, c });
      cuff(-2.60, 0.375, 0.050, GLOSS, coral, 2); cuff(-2.94, 0.350, 0.055, METAL, steel, 2);
      k.ball([1.17, -2.26, 0.135], [0.125, 0.125, 0.03], { b: 2, m: GLOSS, c: navy, k: 12, bend: (q) => [q[0], q[1], q[2] - q[0] * 0.55] }); k.ball([1.17, -2.26, 0.165], [0.058, 0.058, 0.022], { b: 2, m: GLOSS, c: yellow, k: 8 });
      k.tube(20, 6, (t) => { const a = t * TAU; return [1.17 + 0.098 * cos(a), -2.26 + 0.034 * sin(a) + 0.034 * cos(a), 0.178 - 0.055 * cos(a)]; }, () => [0.008, 0.008], { loop: 1, up: [0, 0, 1], b: 2, m: GLOSS, c: '#ffffff' }); });
    rocket(k);
    k.clear();
    k.grid(64, 44, (u, v) => { const a = u * TAU, b = mix(-1.04, PI / 2, v); return [1.25 * cos(b) * sin(a), -0.38 + 1.25 * sin(b), -0.06 + 1.22 * cos(b) * cos(a)]; }, { b: 0, m: DOME, c: '#ffffff' }); };

  /* จรวดจิ๋วบินวนรอบหัว */
  const rocket = (k) => { const B = 8, F = 9, red = '#ff5a3c', R = (y) => 0.115 * pow(max(0, 1 - pow(clamp((y + 0.10) / 0.42, -1, 1), 2)), 0.62) * (y < -0.1 ? 1 - 0.9 * pow((-0.1 - y) / 0.5, 1.5) : 1);
    k.grid(28, 30, (u, v) => { const a = u * TAU, y = mix(-0.27, 0.32, v), r = v === 0 ? 0 : R(y); return [r * sin(a), y, r * cos(a)]; }, { b: B, m: GLOSS, c: (u, v) => (v > 0.76 ? red : v < 0.12 ? '#3b4a6e' : v > 0.70 ? '#ffd23f' : '#ffffff') });
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; [1, -1].forEach((s) => k.grid(6, 10, (u, v) => { const r = mix(0.07, 0.235, u) , y = mix(-0.04 - 0.16 * u, -0.22 - 0.13 * u, v), t = s * 0.014 * (1 - u); return [r * sin(a) + t * cos(a), y, r * cos(a) - t * sin(a)]; }, { b: B, m: GLOSS, c: red, flip: s < 0 })); }
    for (let i = 0; i < 2; i++) { const a = i * PI; k.ball([0.095 * sin(a), 0.05, 0.095 * cos(a)], [0.052, 0.052, 0.035], { b: B, m: METAL, c: '#c9d3e2', k: 10 }); k.ball([0.118 * sin(a), 0.05, 0.118 * cos(a)], [0.036, 0.036, 0.022], { b: B, m: GLOSS, c: '#3fb4ff', k: 8 }); }
    [[0.085, 0.36, '#ff8a2a'], [0.050, 0.24, '#fff0a8']].forEach(([r, l, c]) => k.grid(16, 12, (u, v) => { const a = u * TAU, q = r * pow(sin(PI * mix(0.22, 1, v)), 0.8); return [q * sin(a), -l * v, q * cos(a)]; }, { b: F, m: GLOW, c, flip: 1, ao: () => 1 })); };

  /* ================= 3. อัศวิน ================= */
  const knight = (k) => {
    const steel = '#d5dce8', gold = '#f0b93a', red = '#c8202f', wine = '#8d1220';
    cape(k, { c: red, edge: gold, w0: 0.90, w1: 2.22 });
    // เกราะอก
    const wd = (y) => mix(0.72, 0.99, ss(-1.75, -2.55, y)) - 0.06 * ss(-2.7, -3.4, y), top = (x) => -1.70 - 0.24 * exp(-pow(x / 0.36, 2)), plate = (x, y, o) => { const X = min(abs(x), 0.985 * TORSO(y)[0]); return [x, y, front(X, y) + 0.075 + o + 0.17 * exp(-pow((y + 2.48) / 0.58, 2)) * (1 - 0.95 * min(1, abs(x) / 1.0)) - 0.02 * abs(x)]; };
    const chest = (u, v, o) => { const a = (u - 0.5) * 2, y0 = mix(top(a * 0.72), -3.55, v), x = a * wd(y0); return plate(x, y0, o || 0); };
    k.grid(56, 44, (u, v) => chest(u, v), { b: 0, m: METAL, c: steel });
    k.both(() => k.tube(40, 8, (t) => { const y = mix(-2.02, -3.10, t); return plate(0.42 + 0.20 * pow(sin(t * PI), 0.8) , y, 0.004); }, (a, t) => { const r = 0.020 * pow(sin(PI * mix(0.05, 0.95, t)), 0.5); return [r, r]; }, { cap: 1, up: [0, 0, 1], b: 0, m: METAL, c: gold }));
    const edge = (f, n) => k.tube(n, 8, f, () => [0.034, 0.034], { cap: 1, up: [0, 0, 1], b: 0, m: METAL, c: gold }); edge((t) => chest(t, 0), 50); edge((t) => chest(0, t), 40); edge((t) => chest(1, t), 40); edge((t) => plate((t - 0.5) * 1.90, -3.14 + 0.05 * cos((t - 0.5) * 3), 0.012), 40);
    // ตราดาว 8 แฉก
    const star = (r0, r1, n, z, c, rot) => k.grid(n * 8, 6, (u, v) => { const a = u * TAU, w = abs(((u * n + rot) % 1) * 2 - 1), r = v * mix(r0, r1, pow(w, 1.5)), x = r * sin(a), y = -2.42 + r * cos(a); return plate(x, y, z + 0.045 * (1 - v)); }, { b: 0, m: METAL, c });
    star(0.12, 0.33, 4, 0.018, gold, 0); star(0.10, 0.22, 4, 0.022, '#ffd977', 0.5); k.ball(plate(0, -2.42, 0.075), [0.068, 0.068, 0.045], { b: 0, m: GLOSS, c: red, k: 10 });
    // เกราะคอ
    k.grid(72, 14, (u, v) => { const a = u * TAU, f = (1 + cos(a)) / 2, y = mix(-1.80, mix(-1.26, -1.47, f), v), r = v < 0.5 ? mix(1, 0.62, ss(0, 0.5, v)) : mix(0.62, 0.72, ss(0.5, 1, v)); return [0.90 * r * sin(a), y - 0.06 * f * (1 - v), -0.10 + mix(0.62, 0.86, v) * r * 1.02 * cos(a) + 0.05 * f * (1 - v)]; }, { b: 0, m: METAL, c: steel });
    k.tube(80, 8, (t) => { const a = t * TAU, f = (1 + cos(a)) / 2; return [0.65 * sin(a), mix(-1.26, -1.47, f), -0.10 + 0.63 * cos(a)]; }, () => [0.034, 0.034], { loop: 1, b: 0, m: METAL, c: gold });
    // เกราะไหล่ซ้อน 3 ชั้น ศอก และปลายแขน
    k.both(() => { const S = [1.03, -2.14, -0.20], ax = unit([0.50, 1, 0.05]), e1 = unit(cross(ax, [0, 0, 1])), e2 = cross(ax, e1), W = [0, 1, 2].map(() => 0), b = [2, 0, 0.35];
      [[0, 0.98, 0.500, 0.02], [0.84, 1.36, 0.505, 0.035], [1.22, 1.72, 0.490, 0.045]].forEach(([f0, f1, R, fl], n) => {
        const pt = (a, v, o) => { const f = mix(f0, f1, v), r = R + fl * v * v + (o || 0); return add(S, add(mul(ax, cos(f) * r * 0.95), add(mul(e1, sin(f) * r * cos(a) * 0.92), mul(e2, sin(f) * r * sin(a) * 1.06)))); };
        k.grid(56, 12, (u, v) => pt(u * TAU, v), { b, m: METAL, c: (u, v) => (v > 0.80 && v < 0.85 ? '#9aa6bb' : steel), flip: 1 }); k.tube(64, 8, (t) => pt(t * TAU, 1, 0.004), () => [0.028, 0.028], { loop: 1, up: ax, b, m: METAL, c: gold }); });
      k.ball(add(S, mul(ax, 0.485)), [0.075, 0.075, 0.075], { b, m: METAL, c: gold, k: 10 });
      const E = [1.165, -3.4, -0.2], Wr = [1.235, -4.2, 0.55]; k.ball(E, [0.25, 0.24, 0.26], { b: [2, 3, 0.5], m: METAL, c: steel, k: 14 });
      k.tube(20, 24, (t) => [0, 1, 2].map((i) => mix(E[i], Wr[i], 0.16 + 0.80 * t)), (a, t) => { const r = 0.255 - 0.075 * t + 0.03 * pow(abs(t - 0.5) * 2, 6); return [r, r]; }, { up: [1, 0, 0], b: 3, m: METAL, c: (u, t) => (t < 0.06 || t > 0.94 ? gold : abs(t - 0.5) < 0.02 ? '#98a4ba' : steel) }); });
    // หมวกเกราะ
    const C = [0, -0.10, -0.10], RR = [0.945, 0.975, 1.05];
    const helm = (a, f, o) => { const A = abs(Math.atan2(sin(a), cos(a))), d = max(0, -f), r = (f > 0 ? cos(f) : 1 - 0.24 * d * d + 0.34 * ss(0.5, 1.1, d) * ss(1.5, 2.5, A)) + (o || 0); return [C[0] + RR[0] * r * sin(a), C[1] + (RR[1] + (o || 0)) * sin(f), C[2] + RR[2] * r * cos(a)]; };
    const F0 = 0.315, F1 = -0.98, open = (f) => mix(1.02, 0.66, ss(-0.52, -0.98, f)) + 0.05 * ss(0.05, 0.3, f), brow = (a) => F0 - 0.05 * exp(-a * a * 22), low = (a) => F1 - 0.10 * ss(0.8, 2.2, abs(a));
    k.grid(140, 26, (u, v) => { const a = (u - 0.5) * TAU; return helm(a, mix(brow(a), PI / 2, v)); }, { b: 1, m: METAL, c: steel });
    k.grid(120, 34, (u, v) => { const f = mix(F0, F1, v), s = (u - 0.5) * 2, a = PI + s * (PI - open(f)); return helm(a, f - 0.10 * v * ss(0.8, 2.2, abs(Math.atan2(sin(a), cos(a))))); }, { b: 1, m: METAL, c: steel, flip: 1 });
    { const W = open(F0), path = (t) => { t = ((t % 1) + 1) % 1; if (t < 0.25) { const a = mix(-W, W, t * 4); return helm(a, brow(a), 0.008); } if (t < 0.45) { const f = mix(F0, F1, (t - 0.25) * 5); return helm(open(f), f, 0.008); } if (t < 0.80) { const s = (t - 0.45) / 0.35, a = mix(open(F1), TAU - open(F1), s); return helm(a, low(Math.atan2(sin(a), cos(a))), 0.008); } const f = mix(F1, F0, (t - 0.80) * 5); return helm(-open(f), f, 0.008); };
      k.tube(400, 8, path, () => [0.034, 0.034], { loop: 1, up: (t) => unit(sub(path(t), [0, -0.3, -0.1])), b: 1, m: METAL, c: gold }); }
    // กระบังหน้าที่ยกขึ้น
    const vis = (u, v) => { const a = (u - 0.5) * 2.36, n = 1 - abs(u - 0.5) * 2, f = mix(0.36 + 0.14 * (1 - n), 0.78 + 0.02 * n, v); return helm(a, f, 0.050 + 0.10 * pow(n, 1.4) * (1 - 0.55 * v)); };
    k.grid(64, 16, vis, { b: 16, m: METAL, c: (u, v) => { const s = (v > 0.30 && v < 0.42 || v > 0.56 && v < 0.68) && abs(u - 0.5) > 0.04 && abs(u - 0.5) < 0.33; return s ? '#1a2030' : '#e4e9f2'; } });
    [0, 1].forEach((e) => k.tube(60, 8, (t) => vis(t, e), () => [0.026, 0.026], { cap: 1, up: [0, 0, 1], b: 16, m: METAL, c: gold }));
    k.both(() => k.ball(helm(1.20, 0.30, 0.07), [0.07, 0.10, 0.10], { b: 1, m: METAL, c: gold, k: 12 }));
    // พู่ขนนกสีแดง
    k.tube(10, 14, (t) => [0, mix(0.84, 1.00, t), -0.16], (a, t) => [0.085 - 0.03 * t, 0.085 - 0.03 * t], { cap: 1, up: [0, 0, 1], b: 1, m: METAL, c: gold });
    [[0.95, 0.42, 0.30, 0], [0.55, 0.50, 0.55, 1], [-0.10, 0.44, 0.80, 2], [-0.55, 0.32, 0.62, 3]].forEach(([dx, h, l, n]) => { const P = (t) => [dx * pow(t, 1.25), 0.95 + h * sin(t * 2.75) * (1 - 0.12 * t) - 0.10 * t * t, -0.16 - l * t * t];
      k.tube(44, 20, P, (a, t) => { const r = 0.035 + 0.165 * pow(sin(PI * mix(0.06, 0.97, pow(t, 0.75))), 0.75), e = 1 + 0.035 * cos(t * 70) * pow(abs(cos(a)), 3); return [r * 1.2 * e, r * 0.55]; }, { cap: 1, up: (t) => unit([0.15 + 0.3 * t, 1 - t * 0.6, 0.55]), b: 1, c: (u, t) => { const x = abs(cos(u * TAU)); return tint(tint(n % 2 ? '#d62a3a' : '#f04a57', wine, 0.28 + 0.16 * cos(t * 70 - x * 4) + 0.25 * x * x), '#ffb3a8', x < 0.10 ? 0.45 : 0); }, f: (t) => 0.38 * t * t }); });
    dragon(k); sword(k);
    k.ball([0, 0, 0], [0.125, 0.150, 0.125], { b: 17, m: 14, e: 0.55, k: 16, c: '#fff8f2' }); };

  /* ลูกมังกรเกาะไหล่ */
  const dragon = (k) => { const g = '#6fc24a', dk = '#3d8a35', be = '#ffe08a', ho = '#fff3d0', BODY = 8, HEAD = 9, WL = 10, WR = 11;
    k.ball([0, 0.22, 0], [0.185, 0.25, 0.18], { b: BODY, m: GLOSS, c: (u, v, q) => { const b = ss(0.06, 0.10, q[2] - abs(q[0]) * 0.75); return tint(g, dim(be, 0.86 + 0.14 * sign(sin(q[1] * 70))), b); }, bend: (q) => [q[0] * (1 - 0.28 * ss(0, 0.25, q[1])), q[1], q[2]] });
    [-1, 1].forEach((s) => { k.ball([s * 0.13, 0.05, 0.10], [0.075, 0.07, 0.12], { b: BODY, m: GLOSS, c: g, k: 10 }); [-1, 0, 1].forEach((i) => k.ball([s * 0.13 + i * 0.036, 0.015, 0.215], [0.017, 0.017, 0.028], { b: BODY, m: GLOSS, c: ho, k: 6 })); k.tube(8, 8, (t) => [s * mix(0.12, 0.10, t), mix(0.30, 0.20, t), mix(0.08, 0.20, t)], () => [0.034, 0.034], { cap: 1, up: [0, 1, 0.2], b: BODY, m: GLOSS, c: g }); });
    k.tube(34, 14, (t) => [0.10 + 0.34 * sin(t * 1.9), 0.06 - 0.26 * t + 0.34 * t * t * t, -0.06 + 0.26 * t], (q, t) => { const r = 0.085 * (1 - t) + 0.012; return [r, r]; }, { cap: 1, up: [0, 0, 1], b: BODY, m: GLOSS, c: g });
    k.ball([0.422, 0.145, 0.20], [0.055, 0.065, 0.022], { b: BODY, m: GLOSS, c: dk, k: 8 });
    // หัว
    k.ball([0, 0, 0], [0.205, 0.185, 0.19], { b: HEAD, m: GLOSS, k: 24, c: (u, v, q) => tint(g, be, ss(0.03, 0.07, -q[1] - 0.05 + 0.25 * (q[2] - 0.19))), bend: (q) => { const f = ss(0.02, 0.18, q[2]); return [q[0] * (1 - 0.10 * f), q[1] - 0.02 * f, q[2] + 0.13 * f * exp(-pow(q[0] / 0.13, 4) - pow((q[1] + 0.05) / 0.085, 4))]; } });
    [-1, 1].forEach((s) => { k.ball([s * 0.045, -0.030, 0.318], [0.013, 0.010, 0.010], { b: HEAD, m: GLOSS, c: '#24501f', k: 6 });
      k.ball([s * 0.105, 0.052, 0.140], [0.052, 0.060, 0.042], { b: 14, m: GLOSS, c: '#fff7dd', k: 12 }); k.ball([s * 0.105 - s * 0.006, 0.050, 0.170], [0.028, 0.042, 0.020], { b: 14, m: GLOSS, c: '#1d1420', k: 10 }); k.ball([s * 0.105 + 0.010, 0.072, 0.188], [0.011, 0.012, 0.006], { b: 14, m: WHITE, c: '#fff', k: 6 });
      k.tube(14, 10, (t) => [s * (0.10 + 0.07 * t), 0.13 + 0.20 * t, -0.04 - 0.10 * t * t], (q, t) => [0.034 * (1 - t) + 0.005, 0.034 * (1 - t) + 0.005], { cap: 1, up: [0, 0, 1], b: HEAD, m: GLOSS, c: (u, t) => tint('#e9c77c', ho, t) }); });
    for (let i = 0; i < 4; i++) k.ball([0, 0.19 - 0.05 * i, 0.03 - 0.075 * i], [0.018, 0.055 - 0.006 * i, 0.040], { b: HEAD, m: GLOSS, c: dk, k: 8 });
    // ปีก
    [-1, 1].forEach((s) => k.grid(26, 14, (u, v) => { const a = mix(1.35, -0.45, u), sc = 0.46 * (0.80 + 0.20 * abs(cos(u * PI * 3))) * mix(1, 0.8, u), r = v * sc; return [s * (r * cos(a)), r * sin(a) + 0.02, -0.03 * sin(v * PI) - 0.05 * v]; }, { b: s > 0 ? WL : WR, m: GLOSS, flip: s < 0, c: (u, v) => (abs(cos(u * PI * 3)) > 0.93 || v > 0.94 ? dk : tint('#ffb84a', '#f07f2e', v)) })); };

  /* ดาบ: อยู่ในกรอบของมือ แกน y ชี้ไปทางนิ้วโป้ง */
  const sword = (k) => { const B = 12, o = [0.30, 0, 0.13], gold = '#f0b93a';
    k.tube(24, 12, (t) => add(o, [0, mix(-0.17, 0.17, t), 0]), (a, t) => { const r = 0.046 + 0.007 * cos(t * 75); return [r, r]; }, { cap: 1, up: [0, 0, 1], b: B, c: (u, t) => (cos(t * 75) > -0.3 ? '#9c1b2a' : '#5f0f19') });
    k.ball(add(o, [0, -0.235, 0]), [0.075, 0.075, 0.075], { b: B, m: METAL, c: gold, k: 12 }); k.ball(add(o, [0, 0.215, 0]), [0.075, 0.055, 0.075], { b: B, m: METAL, c: gold, k: 12 });
    k.tube(30, 10, (t) => add(o, [0, 0.215 + 0.10 * pow(abs(t - 0.5) * 2, 2), (t - 0.5) * 0.66]), (a, t) => { const r = 0.034 + 0.022 * pow(abs(t - 0.5) * 2, 8); return [r, r]; }, { cap: 1, up: [0, 1, 0], b: B, m: METAL, c: gold });
    k.grid(8, 30, (u, v) => { const a = u * TAU, w = 0.098 * (v > 0.86 ? sqrt(max(0, (1 - v) / 0.14)) : 1), q = [[1, 0], [0.30, 0.022], [0, 0.014], [-0.30, 0.022], [-1, 0], [-0.30, -0.022], [0, -0.014], [0.30, -0.022], [1, 0]][Math.round(u * 8)]; return add(o, [q[1] * (v > 0.86 ? w / 0.098 : 1), 0.25 + 1.62 * v, q[0] * w]); }, { b: B, m: GLOSS, flip: 1, c: (u, v) => (v > 0.05 && v < 0.80 && Math.round(u * 8) % 4 === 2 ? '#a9b6cb' : '#e3e9f3') }); };

  /* ================= 4. นักเวท ================= */
  const wizard = (k) => {
    const plum = '#8446b8', deep = '#4d2480', gold = '#ffc93c', teal = '#25b7a6', wood = '#8a5a34';
    cape(k, { c: '#6a35a0', edge: gold, w0: 0.92, w1: 2.12 });
    /* a flat star lying on a surface: C centre, N facing */
    const star = (C, N, R, o) => { const n = unit(N), x = unit(cross([0, 1, 0], n)), y = cross(n, x), P = o.p || 5; k.grid(P * 8, 3, (u, v) => { const a = u * TAU + (o.r || 0), w = abs(((u * P) % 1) * 2 - 1), q = v * R * mix(0.42, 1, pow(w, 1.25)); return add(C, add(mul(x, q * sin(a)), add(mul(y, q * cos(a)), mul(n, (o.h || 0.02) * (1 - v * v))))); }, { b: o.b === undefined ? 1 : o.b, m: o.m || METAL, c: o.c || gold }); };
    // ปกคอหยักเป็นแฉก
    k.grid(200, 14, (u, v) => { const a = u * TAU, z = pow(0.5 + 0.5 * cos(a * 11), 0.8), L = mix(0.70, 1, z), q = v * L, f = (1 + cos(a)) / 2; return [mix(0.52, 1.12, q) * sin(a), mix(-1.38, -2.04 - 0.10 * f, pow(q, 1.35)) - 0.10 * f, -0.10 + mix(0.52, 0.80, pow(q, 0.7)) * cos(a) + 0.05 * q * f]; }, { b: 0, c: (u, v) => (v > 0.93 ? gold : v < 0.10 ? gold : tint(teal, '#157a78', 0.5 - 0.5 * cos(u * TAU * 11))) });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, f = (1 + cos(a)) / 2; if (cos(a) > -0.6) k.ball([1.12 * sin(a), -2.06 - 0.20 * f, -0.10 + 0.80 * cos(a) + 0.05 * f], [0.045, 0.045, 0.045], { b: 0, m: METAL, c: gold, k: 8 }); }
    k.tube(80, 10, (t) => { const a = t * TAU, f = (1 + cos(a)) / 2; return [0.51 * sin(a), -1.37 - 0.10 * f, -0.10 + 0.51 * cos(a)]; }, () => [0.060, 0.060], { loop: 1, b: 0, c: tint(plum, deep, 0.2) });
    star([0, -1.72, 0.66], [0, 0.25, 1], 0.165, { b: 0, h: 0.05 }); k.ball([0, -1.72, 0.70], [0.062, 0.062, 0.045], { b: 0, m: GLOSS, c: '#ff5fa2', k: 10 });
    // ขวดยาห้อยเชือก
    const V = [-0.44, -2.86, 0.62]; k.tube(26, 6, (t) => [mix(-0.40, V[0], t), mix(-2.16, V[1] + 0.20, t), mix(0.56, V[2], t)], () => [0.013, 0.013], { b: 0, up: [0, 0, 1], c: '#e8d2a0' });
    k.ball(V, [0.135, 0.135, 0.125], { b: 0, m: GLOSS, k: 16, c: (u, v, q) => (q[1] > V[1] + 0.045 ? '#e8e4ff' : '#ff6fb0') }); k.tube(6, 12, (t) => [V[0], V[1] + mix(0.11, 0.19, t), V[2]], () => [0.048, 0.048], { cap: 1, up: [0, 0, 1], b: 0, m: GLOSS, c: (u, t) => (t > 0.45 ? '#b98350' : '#e8e4ff') }); k.ball(add(V, [-0.045, 0.035, 0.108]), [0.020, 0.034, 0.012], { b: 0, m: WHITE, c: '#ffffff', k: 6 });
    // แขนเสื้อบาน
    k.both(() => { const E = [1.165, -3.4, -0.2], W = [1.235, -4.2, 0.55], P = (t) => [0, 1, 2].map((i) => mix(E[i], W[i], 0.02 + 0.96 * t)), rr = (a, t) => { const q = 0.26 + 0.20 * pow(t, 1.8) + 0.012 * cos(a * 7) * t; return [q, q]; };
      k.tube(20, 40, P, rr, { up: [1, 0, 0], b: 3, c: (u, t) => (t > 0.90 ? gold : t > 0.80 && t < 0.84 ? gold : dim(plum, 0.90 + 0.10 * cos(u * TAU * 7))) }); k.tube(12, 40, P, (a, t) => rr(a, t).map((q) => q - 0.022), { up: [1, 0, 0], b: 3, flip: 1, c: teal }); });
    // หมวก: ปีก ตัวหมวกปลายพับ แถบผ้า ดาว
    const brim = (a, v) => { const f = cos(a), q = mix(0.86, 1.36, v); return [0.97 * q * sin(a), 0.33 + (f > 0 ? -0.15 : -0.10) * abs(f) * v + 0.055 * sin(a * 3 + 0.6) * v * v + 0.05 * abs(sin(a)) * v, -0.12 + 1.03 * q * cos(a) * (f > 0 ? 0.92 : 1)]; };
    k.grid(110, 8, (u, v) => brim(u * TAU, v), { b: 1, flip: 1, c: (u, v) => tint(plum, deep, 0.35 * (1 - v)) }); k.grid(110, 8, (u, v) => add(brim(u * TAU, v), [0, -0.030, 0]), { b: 1, c: '#5b2c8c' });
    k.tube(140, 8, (t) => brim(t * TAU, 1), () => [0.030, 0.030], { loop: 1, b: 1, m: METAL, c: gold });
    const cone = (t) => [-0.66 * pow(t, 2.5), 0.31 + 1.34 * t - 0.50 * pow(t, 4.2), -0.12 - 0.14 * pow(t, 2.5)], fat = (a, t) => { const q = (0.93 * pow(1 - t, 1.12) + 0.035) * (1 + 0.045 * sin(t * 34 + cos(a) * 1.4) * ss(0.12, 0.35, t)); return [q * 0.97, q * 1.03]; };
    k.tube(60, 40, cone, fat, { cap: 1, up: [0, 0, 1], b: 1, c: (u, t) => tint(plum, deep, 0.30 - 0.30 * sin(t * 34 + cos(u * TAU) * 1.4) * ss(0.12, 0.35, t)) });
    const skin = (a, t, o) => { const c = cone(t), q = fat(a + PI / 2, t); return [c[0] + sin(a) * (q[0] + o), c[1], c[2] + cos(a) * (q[1] + o)]; };
    k.grid(100, 8, (u, v) => { const a = u * TAU, t = mix(0.015, 0.135, v); return skin(a, t, 0.030 + 0.022 * sin(v * PI)); }, { b: 1, flip: 0, c: (u, v) => (v < 0.14 || v > 0.86 ? gold : teal) });
    star(skin(0, 0.075, 0.075), [0, 0.2, 1], 0.170, { h: 0.045 });
    [[-0.55, 0.30, 0.085, 0.3], [0.48, 0.27, 0.070, 0.9], [0.05, 0.40, 0.090, 0.1], [-0.30, 0.52, 0.055, 0.6], [0.55, 0.47, 0.050, 0.2], [1.25, 0.32, 0.080, 0], [-1.35, 0.35, 0.075, 0.5], [2.3, 0.33, 0.085, 0.2], [-2.4, 0.30, 0.070, 0.8], [3.1, 0.42, 0.080, 0.3]].forEach(([a, t, R, q]) => star(skin(a, t, 0.022), [sin(a), 0.55, cos(a)], R, { r: q, m: GLOSS, c: '#ffe07a', h: 0.02 }));
    { const T = cone(1); k.tube(8, 6, (t) => [T[0] - 0.015, T[1] - 0.02 - 0.14 * t, T[2]], () => [0.009, 0.009], { b: 1, up: [0, 0, 1], m: METAL, c: gold }); [1, -1].forEach((s) => star([T[0] - 0.015, T[1] - 0.25, T[2]], [0, 0, s], 0.105, { h: 0.04 })); }
    // ไม้เท้าในกรอบของมือ กับคริสตัลลอยได้
    const o = [0.30, 0, 0.13]; k.tube(70, 12, (t) => { const y = mix(-1.5, 1.18, t), g = ss(0.80, 1, t); return add(o, [0.030 * sin(y * 5) * (1 - g), y, 0.022 * cos(y * 6.5) * (1 - g)]); }, (a, t) => { const q = 0.048 + 0.010 * sin(t * 31) + 0.006 * cos(a * 3 + t * 20) + 0.020 * ss(0.85, 1, t); return [q, q]; }, { cap: 1, up: [0, 0, 1], b: 14, c: (u, t) => tint(wood, '#5b371d', 0.5 + 0.5 * cos(u * TAU * 3 + t * 20)) });
    [0, 1, 2].forEach((i) => { const h = i / 3 * TAU + 0.5; k.tube(26, 8, (t) => { const q = 0.03 + 0.185 * sin(t * 2.75); return add(o, [q * sin(h), 1.14 + 0.44 * t, q * cos(h)]); }, (a, t) => { const q = 0.034 * (1 - t * 0.75); return [q, q]; }, { cap: 1, up: [0, 0, 1], b: 14, c: wood }); });
    k.tube(20, 8, (t) => { const a = t * TAU; return add(o, [0.072 * sin(a), 1.12, 0.072 * cos(a)]); }, () => [0.022, 0.022], { loop: 1, b: 14, m: METAL, c: gold });
    k.grid(6, 2, (u, v) => { const a = u * TAU, q = v === 0.5 ? 0.105 : 0; return [q * sin(a), (v - 0.5) * 0.40, q * cos(a)]; }, { b: 15, m: GLOW, c: (u, v) => (v > 0.5 ? '#e6fffb' : v < 0.5 ? '#2fd6e8' : (Math.round(u * 6) % 2 ? '#7df3f0' : '#b8fff4')) });
    kitten(k); };

  /* ---- soft contact shadows, worked out once per outfit on a coarse grid ---- */
  const N3 = [56, 90, 46], LO = [-2, -4.7, -1.7], CELL = 0.07, cell = (x, y, z) => { const i = ((x - LO[0]) / CELL) | 0, j = ((y - LO[1]) / CELL) | 0, l = ((z - LO[2]) / CELL) | 0; return i < 0 || j < 0 || l < 0 || i >= N3[0] || j >= N3[1] || l >= N3[2] ? -1 : i + N3[0] * (j + N3[1] * l); };
  const DIRS = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) if (i || j || l) DIRS.push(unit([i, j, l]));
  const shade = (V, p, n) => { let s = 0, t = 0; for (const D of DIRS) { const q = D[0] * n[0] + D[1] * n[1] + D[2] * n[2]; if (q < 0.33) continue; const w = q * (1 + 0.35 * D[1]); t += w; for (const r of [0.08, 0.16, 0.26, 0.38, 0.54]) { const c = cell(p[0] + n[0] * 0.12 + D[0] * r, p[1] + n[1] * 0.12 + D[1] * r, p[2] + n[2] * 0.12 + D[2] * r); if (c >= 0 && V[c]) { s += w * (1 - r / 0.72); break; } } } return 1 - 0.95 * s / (t || 1); };

  const smooth = (v, I, times) => { const s = new Float32Array(v.length), c = new Uint16Array(v.length); for (let q = 0; q < times; q++) { s.fill(0); c.fill(0); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], e = I[i + 2], m = (v[a] + v[b] + v[e]) / 3; s[a] += m; s[b] += m; s[e] += m; c[a]++; c[b]++; c[e]++; } for (let i = 0; i < v.length; i++) if (c[i]) v[i] = s[i] / c[i]; } };
  /* builds one outfit; body = {p, n, b, count} is the undressed figure */
  const build = (make, body) => {
    const k = kit(); make(k); const n = k.p.length / 3, mine = new Uint8Array(N3[0] * N3[1] * N3[2]);
    const worn = (i) => { const b = k.b[i * 4]; return b < 8 || b === 16; }, mark = (V, x, y, z) => { const c = cell(x, y, z); if (c >= 0) V[c] = 1; };
    for (let i = 0; i < k.o || (!k.o && i < k.i.length); i += 3) { const [a, b, c] = [k.i[i], k.i[i + 1], k.i[i + 2]]; if (!worn(a)) continue; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0.34, 0.33], [0.5, 0.5], [0.5, 0], [0, 0.5]]) mark(mine, ...[0, 1, 2].map((q) => k.p[a * 3 + q] * (1 - u - v) + k.p[b * 3 + q] * u + k.p[c * 3 + q] * v)); }
    const all = mine.slice(), on = (b) => b < 8 || b > 14 && b < 21 || b === 30; for (let i = 0; i < body.count; i++) if (on(body.b[i * 4])) mark(all, body.p[i * 3], body.p[i * 3 + 1], body.p[i * 3 + 2]);
    const sh = new Float32Array(n).fill(1), lit = (i) => worn(i) && k.n[i * 4 + 3] !== GLOW && k.n[i * 4 + 3] !== DOME;
    for (let i = 0; i < n; i++) if (lit(i)) sh[i] = clamp(shade(all, k.p.slice(i * 3, i * 3 + 3), k.n.slice(i * 4, i * 4 + 3).map((q) => q / 127)), 0.12, 1);
    smooth(sh, k.i, 5); for (let i = 0; i < n; i++) if (lit(i)) k.c[i * 4 + 3] *= sh[i];
    const sb = new Float32Array(body.count).fill(1); for (let i = 0; i < body.count; i++) if (on(body.b[i * 4]) || body.b[i * 4] === 8) sb[i] = clamp(shade(mine, [body.p[i * 3], body.p[i * 3 + 1], body.p[i * 3 + 2]], [body.n[i * 4] / 127, body.n[i * 4 + 1] / 127, body.n[i * 4 + 2] / 127]), 0.18, 1);
    smooth(sb, body.i, 4); const ao = new Uint8Array(body.count); for (let i = 0; i < body.count; i++) { const f = body.b[i * 4] === 1 || body.b[i * 4] === 30; ao[i] = 255 * (f ? 0.52 + 0.48 * sb[i] : sb[i]); } // the face only gets a light shadow
    return { p: new Float32Array(k.p), n: new Int8Array(k.n), c: new Uint8ClampedArray(k.c), b: new Uint8Array(k.b), i: new Uint16Array(k.i), o: k.o || k.i.length, t: k.i.length, ao, count: n }; };

  return { build, list: [null, desert, space, knight, wizard] };
})();
