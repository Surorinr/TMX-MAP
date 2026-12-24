/*
 * TMX MapForge Offline · 二维码编码器（3.38.0 新增）
 * 只做一件事：把配方码这类短文本编成二维码点阵，供「配方码二维码」弹窗与分享海报使用。
 * 按 ISO/IEC 18004 实现：字节模式、纠错等级 M（约 15% 容错）、版本 1～15（最多 412 字节，30×30 网格的配方码约 191 字节）。
 * 完全离线、不依赖第三方库；生成结果在 tools/qr-test.py 中用 OpenCV 解码器逐个读回核对。
 */
(function (root) {
  'use strict';
  /* 每个版本（纠错等级 M）：[每块纠错码字数, 块数, 数据码字总数] */
  const M = [null, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 64], [24, 2, 86], [16, 4, 108], [18, 4, 124], [22, 4, 154], [22, 5, 182],
    [26, 5, 216], [30, 5, 254], [22, 8, 290], [22, 9, 334], [24, 9, 365], [24, 10, 415]];
  const MAX = M.length - 1;

  /* GF(256)，本原多项式 0x11d */
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function generator(n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const next = new Array(g.length + 1).fill(0);
      g.forEach((c, k) => { next[k] ^= c; next[k + 1] ^= mul(c, EXP[i]); });
      g = next;
    }
    return g;
  }
  function remainder(data, gen) {
    const r = new Array(gen.length - 1).fill(0);
    for (const b of data) {
      const f = b ^ r.shift(); r.push(0);
      if (f) for (let i = 0; i < r.length; i++) r[i] ^= mul(gen[i + 1], f);
    }
    return r;
  }

  const countBits = v => (v < 10 ? 8 : 16);
  const capacity = v => Math.floor((M[v][2] * 8 - 4 - countBits(v)) / 8);

  function codewords(bytes, v) {
    const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    const [ecLen, blocks, total] = M[v];
    put(4, 4); put(bytes.length, countBits(v));
    for (const b of bytes) put(b, 8);
    put(0, Math.min(4, total * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    for (let pad = 0xec; data.length < total; pad ^= 0xec ^ 0x11) data.push(pad);
    // 分块：前面的块短一个码字，按列交织
    const short = Math.floor(total / blocks), nShort = blocks - total % blocks, gen = generator(ecLen), D = [], E = [];
    for (let i = 0, k = 0; i < blocks; i++) { const n = short + (i < nShort ? 0 : 1), d = data.slice(k, k + n); k += n; D.push(d); E.push(remainder(d, gen)); }
    const out = [];
    for (let i = 0; i <= short; i++) for (const d of D) if (i < d.length) out.push(d[i]);
    for (let i = 0; i < ecLen; i++) for (const e of E) out.push(e[i]);
    return out;
  }

  function alignment(v) {
    if (v === 1) return [];
    const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6];
    for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p);
    return out;
  }
  const MASKS = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
    (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];

  function build(cw, v, mask) {
    const n = v * 4 + 17, m = Array.from({ length: n }, () => new Uint8Array(n)), fixed = Array.from({ length: n }, () => new Uint8Array(n));
    const set = (r, c, on) => { if (r < 0 || c < 0 || r >= n || c >= n) return; m[r][c] = on ? 1 : 0; fixed[r][c] = 1; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [r0, c0] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) { const d = Math.max(Math.abs(r), Math.abs(c)); set(r0 + r, c0 + c, d !== 2 && d !== 4); }
    const al = alignment(v), last = al.length - 1;
    al.forEach((r, i) => al.forEach((c, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) set(r + a, c + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    }));
    // 格式信息：纠错等级 M 的编码是 00，后接掩码号，BCH(15,5)
    let rem = mask; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const fmt = ((mask << 10) | rem) ^ 0x5412, bit = i => (fmt >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8));
    for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) set(n - 15 + i, 8, bit(i));
    set(n - 8, 8, 1);
    if (v >= 7) { // 版本信息 BCH(18,6)
      let vr = v; for (let i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1f25);
      const ver = (v << 12) | vr;
      for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, b = Math.floor(i / 3), on = (ver >>> i) & 1; set(a, b, on); set(b, a, on); }
    }
    let k = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let t = 0; t < n; t++) for (let j = 0; j < 2; j++) {
        const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - t : t;
        if (fixed[r][c]) continue;
        const on = k < cw.length * 8 && ((cw[k >> 3] >>> (7 - (k & 7))) & 1); k++;
        m[r][c] = (on ? 1 : 0) ^ (MASKS[mask](r, c) ? 1 : 0);
      }
    }
    return m;
  }
  /* 掩码评分：连续同色、2×2 同色块、类定位图形、黑白比例；取罚分最低的掩码，便于扫码识别 */
  function penalty(m) {
    const n = m.length; let s = 0, dark = 0;
    const line = get => {
      for (let i = 0; i < n; i++) {
        let run = 1, hist = '';
        for (let j = 0; j < n; j++) {
          const v = get(i, j); hist += v;
          if (j && v === get(i, j - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1;
        }
        for (const p of ['10111010000', '00001011101']) for (let at = hist.indexOf(p); at >= 0; at = hist.indexOf(p, at + 1)) s += 40;
      }
    };
    line((i, j) => m[i][j]); line((i, j) => m[j][i]);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) s += 3; }
    return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  }

  /** 返回 { size, version, get(r,c), path }；path 是以模块为单位的 SVG 路径（不含静区） */
  function encode(text) {
    const bytes = new TextEncoder().encode(String(text));
    let v = 1; while (v <= MAX && capacity(v) < bytes.length) v++;
    if (v > MAX) throw new Error('内容太长，无法生成二维码');
    const cw = codewords(bytes, v);
    let best = null, bp = Infinity;
    for (let k = 0; k < 8; k++) { const m = build(cw, v, k), p = penalty(m); if (p < bp) { bp = p; best = m; } }
    let path = '';
    best.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c]) { let w = 1; while (row[c + w]) w++; path += `M${c} ${r}h${w}v1h-${w}z`; c += w - 1; } });
    return { size: best.length, version: v, get: (r, c) => !!best[r]?.[c], path };
  }
  /** 画到画布：px = 每个模块的像素数（整数才清晰），四周留 4 个模块的静区；返回总边长 */
  function draw(ctx, q, x, y, px, { dark = '#0b1220', light = '#ffffff', quiet = 4 } = {}) {
    const side = (q.size + quiet * 2) * px;
    ctx.save(); ctx.fillStyle = light; ctx.fillRect(x, y, side, side); ctx.fillStyle = dark;
    for (let r = 0; r < q.size; r++) for (let c = 0; c < q.size; c++) if (q.get(r, c)) ctx.fillRect(x + (c + quiet) * px, y + (r + quiet) * px, px, px);
    ctx.restore();
    return side;
  }
  root.QRLite = { encode, draw, capacity, MAX_VERSION: MAX };
})(typeof window !== 'undefined' ? window : globalThis);
