/*
 * TMX MapForge Offline · 实景贴图渲染器（3.36.0 新增）
 *
 * 画布原本用色块示意地形高度，看不出游戏里真正的样子。TMX 的每个瓦片集都内嵌了贴图（瓦片集属性 embedded_png），
 * 所以可以直接拿「将要导出的那份 TMX」逐格贴图：看到的 Ground / Items 图层就是游戏会加载的内容，不需要联网或额外素材。
 *
 * 性能：
 *  · 按 32×32 格分块光栅化成离屏画布并缓存，平移缩放时只贴图块；缓存按像素总量淘汰最久未用的块。
 *  · 三级细节（每格 20 / 8 / 4 像素），缩得更小时直接用「每格 1 像素的平均色」底图。
 *  · 每帧光栅化有时间上限，没轮到的块先显示底图，下一帧继续，2000×2000 的地图也不会卡住界面。
 *  · 只改了出生点 / 近家资源时 TMX 会整份重写，update() 逐格比较，只重画真正变化的块。
 *
 * 本文件只负责「给定瓦片数组 → 画出来」，不读取应用状态；与 app.js 的衔接见 app.js「实景贴图」一节。
 */
(function (root) {
  'use strict';
  const CHUNK = 32, LODS = [20, 8, 4];
  const F_H = 0x80000000, F_V = 0x40000000, F_D = 0x20000000, GID = 0x1fffffff; // Tiled 的翻转标志位
  const lowMem = (navigator.deviceMemory || 8) <= 4;
  const CACHE_PX = lowMem ? 12e6 : 24e6;

  const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const attr = (tag, name) => { const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag); return m ? (m[1] ?? m[2]) : null; };

  /** 从 TMX 头部（第一个 <layer> 之前）读出瓦片集与内嵌贴图的 base64 */
  function readTilesets(head) {
    const out = [], re = /<tileset\b([^>]*?)(\/?)>/g;
    let m;
    while ((m = re.exec(head))) {
      let body = '';
      if (!m[2]) { const end = head.indexOf('</tileset>', re.lastIndex); if (end < 0) break; body = head.slice(re.lastIndex, end); re.lastIndex = end + 10; }
      let png = null;
      const at = body.indexOf('"embedded_png"');
      if (at >= 0) {
        const tagStart = body.lastIndexOf('<property', at), tagEnd = body.indexOf('>', at);
        const tag = body.slice(tagStart, tagEnd), v = attr(tag, 'value');
        png = v != null ? v : body.slice(tagEnd + 1, body.indexOf('</property>', tagEnd));
        png = png.replace(/\s+/g, '');
      }
      const n = k => Number(attr(m[1], k)) || 0;
      out.push({ first: n('firstgid'), name: attr(m[1], 'name') || '', count: n('tilecount'), columns: n('columns'), tw: n('tilewidth') || 20, th: n('tileheight') || 20, margin: n('margin'), spacing: n('spacing'), png });
    }
    return out;
  }

  /* 贴图解码结果跨地图复用：同一套蓝图的贴图完全相同，没必要每次生成都重新解码 */
  const images = new Map();
  function decode(png) {
    const key = `${png.length}:${png.slice(60, 120)}:${png.substr(png.length >> 1, 60)}:${png.slice(-60)}`;
    let job = images.get(key);
    if (!job) {
      job = (async () => {
        const bin = atob(png), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'image/png' });
        if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
        const img = new Image(), url = URL.createObjectURL(blob);
        try { await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('贴图解码失败')); img.src = url; }); }
        finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
        return img;
      })();
      images.set(key, job);
      job.catch(() => images.delete(key));
      if (images.size > 24) images.delete(images.keys().next().value);
    }
    return job;
  }

  /** 读出全部可用瓦片集（贴图已解码）；没有内嵌贴图的瓦片集会被跳过 */
  async function loadTilesets(head) {
    const list = await Promise.all(readTilesets(head).map(async t => {
      if (!t.png || !t.first) return null;
      let img; try { img = await decode(t.png); } catch { return null; }
      const columns = t.columns || Math.max(1, Math.floor((img.width - 2 * t.margin + t.spacing) / (t.tw + t.spacing)));
      const rows = Math.max(1, Math.floor((img.height - 2 * t.margin + t.spacing) / (t.th + t.spacing)));
      return { ...t, png: null, img, columns, rows, count: t.count || columns * rows };
    }));
    return list.filter(Boolean).sort((a, b) => a.first - b.first);
  }

  /** 每个瓦片的平均色（按透明度加权），用于最小一级的底图 */
  function averages(t) {
    if (t.avg) return t.avg;
    const cv = makeCanvas(t.img.width, t.img.height), cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(t.img, 0, 0);
    const px = cx.getImageData(0, 0, cv.width, cv.height).data, avg = new Uint8ClampedArray(t.count * 4);
    for (let id = 0; id < t.count; id++) {
      const x0 = t.margin + (id % t.columns) * (t.tw + t.spacing), y0 = t.margin + Math.floor(id / t.columns) * (t.th + t.spacing);
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let y = y0; y < y0 + t.th && y < cv.height; y++) for (let x = x0; x < x0 + t.tw && x < cv.width; x++) {
        const k = (y * cv.width + x) * 4, al = px[k + 3]; r += px[k] * al; g += px[k + 1] * al; b += px[k + 2] * al; a += al; n++;
      }
      if (a) { avg[id * 4] = r / a; avg[id * 4 + 1] = g / a; avg[id * 4 + 2] = b / a; avg[id * 4 + 3] = a / Math.max(1, n); }
    }
    return (t.avg = avg);
  }
  /** 缩放到每格 T 像素的图集。逐块缩放，避免相邻瓦片的颜色渗进来 */
  function atlasFor(t, T) {
    t.atlas = t.atlas || {};
    if (t.atlas[T]) return t.atlas[T];
    const cv = makeCanvas(t.columns * T, t.rows * T), cx = cv.getContext('2d');
    cx.imageSmoothingEnabled = T < t.tw; cx.imageSmoothingQuality = 'high';
    for (let id = 0; id < t.count; id++) {
      const c = id % t.columns, r = Math.floor(id / t.columns);
      cx.drawImage(t.img, t.margin + c * (t.tw + t.spacing), t.margin + r * (t.th + t.spacing), t.tw, t.th, c * T, r * T, T, T);
    }
    return (t.atlas[T] = cv);
  }

  class Scene {
    constructor(o) { this.chunks = new Map(); this.px = 0; this.base = null; this.set(o); }
    set({ rows, cols, ground, items, units, tilesets }) { Object.assign(this, { rows, cols, ground, items, units, tilesets }); this.last = null; }
    find(gid) {
      const L = this.last; if (L && gid >= L.first && gid < L.first + L.count) return L;
      for (const t of this.tilesets) if (gid >= t.first && gid < t.first + t.count) return (this.last = t);
      return null;
    }
    /** 有贴图的 Ground 格子占比；第三方地图可能只内嵌了一部分瓦片集 */
    coverage() {
      let ok = 0, n = 0; const step = Math.max(1, Math.floor(this.ground.length / 4000));
      for (let i = 0; i < this.ground.length; i += step) { const g = this.ground[i] & GID; if (!g) continue; n++; if (this.find(g)) ok++; }
      return n ? ok / n : 0;
    }
    /** 换成新的瓦片数组，只让真正变化的块失效；返回变化的格子数 */
    update(o) {
      const same = o.rows === this.rows && o.cols === this.cols;
      let changed = 0;
      if (same) {
        const dirty = new Set(), mark = (a, b) => { if (!a || !b) return; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { changed++; const r = (i / this.cols) | 0, c = i - r * this.cols; dirty.add(((r / CHUNK) | 0) + ':' + ((c / CHUNK) | 0)); } };
        mark(this.ground, o.ground); mark(this.items, o.items);
        if (!!this.items !== !!o.items) this.clear();
        for (const k of [...this.chunks.keys()]) if (dirty.has(k.slice(k.indexOf(':') + 1))) this.drop(k);
      } else { this.clear(); changed = o.rows * o.cols; }
      this.set(o);
      if (changed) this.base = null;
      return changed;
    }
    drop(k) { const c = this.chunks.get(k); if (!c) return; this.px -= c.width * c.height; this.chunks.delete(k); c.width = c.height = 0; }
    clear() { for (const k of [...this.chunks.keys()]) this.drop(k); this.base = null; }

    baseCanvas() {
      if (this.base) return this.base;
      const { rows, cols, ground, items } = this, cv = makeCanvas(cols, rows), cx = cv.getContext('2d'), img = cx.createImageData(cols, rows), d = img.data;
      const put = (g, k) => {
        const t = this.find(g & GID); if (!t) return;
        const a = averages(t), j = ((g & GID) - t.first) * 4, al = a[j + 3] / 255;
        for (let q = 0; q < 3; q++) d[k + q] = d[k + q] * (1 - al) + a[j + q] * al;
        d[k + 3] = Math.max(d[k + 3], a[j + 3]);
      };
      for (let i = 0; i < ground.length; i++) { if (ground[i]) put(ground[i], i * 4); if (items && items[i]) put(items[i], i * 4); }
      cx.putImageData(img, 0, 0);
      return (this.base = cv);
    }
    tile(cx, raw, x, y, T, S = T) {
      const gid = raw & GID, t = gid ? this.find(gid) : null; if (!t) return;
      const id = gid - t.first, sx = (id % t.columns) * T, sy = Math.floor(id / t.columns) * T, at = atlasFor(t, T);
      if ((raw & ~GID) === 0) { cx.drawImage(at, sx, sy, T, T, x, y, S, S); return; }
      // Tiled 的顺序：先对角翻转（转置），再水平、垂直翻转
      cx.save(); cx.translate(x + S / 2, y + S / 2);
      cx.scale(raw & F_H ? -1 : 1, raw & F_V ? -1 : 1);
      if (raw & F_D) cx.transform(0, 1, 1, 0, 0, 0);
      cx.drawImage(at, sx, sy, T, T, -S / 2, -S / 2, S, S); cx.restore();
    }
    raster(cr, cc, T) {
      const r0 = cr * CHUNK, c0 = cc * CHUNK, h = Math.min(CHUNK, this.rows - r0), w = Math.min(CHUNK, this.cols - c0);
      const cv = makeCanvas(w * T, h * T), cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
        const i = (r0 + r) * this.cols + c0 + c;
        if (this.ground[i]) this.tile(cx, this.ground[i], c * T, r * T, T);
        if (this.items && this.items[i]) this.tile(cx, this.items[i], c * T, r * T, T);
      }
      return cv;
    }
    /** 画到主画布。view = { x, y, zoom }（CSS 像素），返回 true 表示还有块没画完，调用方应再排一帧 */
    draw(cx, view, vw, vh, dpr, budget = 9) {
      const z = view.zoom, p = z * dpr, snap = v => Math.round(v * dpr) / dpr;
      const X = c => snap(view.x + c * z), Y = r => snap(view.y + r * z);
      cx.save();
      cx.imageSmoothingEnabled = p < 1.5; cx.imageSmoothingQuality = 'medium';
      cx.drawImage(this.baseCanvas(), X(0), Y(0), X(this.cols) - X(0), Y(this.rows) - Y(0));
      let lod = p >= 8.5 ? 0 : p >= 4 ? 1 : p >= 1.7 ? 2 : -1, pending = false;
      if (lod >= 0) {
        const cr0 = Math.max(0, Math.floor(-view.y / z / CHUNK)), cr1 = Math.min(Math.ceil(this.rows / CHUNK) - 1, Math.floor((vh - view.y) / z / CHUNK));
        const cc0 = Math.max(0, Math.floor(-view.x / z / CHUNK)), cc1 = Math.min(Math.ceil(this.cols / CHUNK) - 1, Math.floor((vw - view.x) / z / CHUNK));
        const list = [];
        for (let r = cr0; r <= cr1; r++) for (let c = cc0; c <= cc1; c++) list.push([r, c]);
        while (lod < LODS.length - 1 && list.length * (CHUNK * LODS[lod]) ** 2 > CACHE_PX * 0.9) lod++; // 一屏放不下时降一级，避免边画边淘汰
        const T = LODS[lod], mr = (cr0 + cr1) / 2, mc = (cc0 + cc1) / 2;
        list.sort((a, b) => Math.hypot(a[0] - mr, a[1] - mc) - Math.hypot(b[0] - mr, b[1] - mc)); // 先画视野中央
        cx.imageSmoothingEnabled = T > p * 1.02 || p < T; cx.imageSmoothingQuality = 'medium';
        const t0 = performance.now();
        for (const [r, c] of list) {
          const key = `${lod}:${r}:${c}`;
          let cv = this.chunks.get(key);
          if (cv) { this.chunks.delete(key); this.chunks.set(key, cv); }
          else if (performance.now() - t0 < budget) {
            cv = this.raster(r, c, T); this.chunks.set(key, cv); this.px += cv.width * cv.height;
            while (this.px > CACHE_PX && this.chunks.size > list.length) this.drop(this.chunks.keys().next().value);
          } else {
            pending = true;
            for (let k = 0; k < LODS.length && !cv; k++) cv = this.chunks.get(`${k}:${r}:${c}`); // 缩放途中先用别的细节级顶上
          }
          if (!cv || !cv.width) continue;
          const x0 = X(c * CHUNK), y0 = Y(r * CHUNK), x1 = X(Math.min(this.cols, (c + 1) * CHUNK)), y1 = Y(Math.min(this.rows, (r + 1) * CHUNK));
          cx.drawImage(cv, x0, y0, x1 - x0, y1 - y0);
        }
      }
      cx.restore();
      return pending;
    }
    /** 画单个瓦片（出生点 / 建造者图标），左上角 (x, y)，边长 size */
    drawTile(cx, gid, x, y, size) { cx.save(); cx.imageSmoothingEnabled = size < 20; this.tile(cx, gid, x, y, 20, size); cx.restore(); }
    /** 整张渲染，每格 T 像素；分批让出主线程，onProgress(0~1) */
    async full(T, onProgress) {
      const cv = makeCanvas(this.cols * T, this.rows * T), cx = cv.getContext('2d');
      if (T <= 1) { cx.drawImage(this.baseCanvas(), 0, 0); return cv; }
      cx.imageSmoothingEnabled = false;
      let t0 = performance.now();
      for (let r = 0; r < Math.ceil(this.rows / CHUNK); r++) for (let c = 0; c < Math.ceil(this.cols / CHUNK); c++) {
        const part = this.raster(r, c, T); cx.drawImage(part, c * CHUNK * T, r * CHUNK * T); part.width = part.height = 0;
        if (performance.now() - t0 > 24) { onProgress?.((r * CHUNK) / this.rows); await new Promise(f => setTimeout(f)); t0 = performance.now(); }
      }
      return cv;
    }
  }

  root.TileView = { CHUNK, LODS, readTilesets, loadTilesets, create: o => new Scene(o) };
})(window);
