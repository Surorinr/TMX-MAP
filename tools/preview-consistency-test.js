/*
 * 预览 ↔ 实际地图一致性回归测试（无需浏览器 / WASM）
 *
 * 覆盖两类曾经的不一致：
 *  ① 低分辨率快速预览（preview，stride>1）在自己的网格上跑带绝对格数阈值的后处理，
 *     与全尺寸 build 的地形有可见偏差 —— 现在由 exact 校准消除；
 *  ② 生成结束后卡片立刻换成下一个随机种子的预览 —— 现在由 build 回传的「当前地图」缩略图消除。
 *
 * 断言：
 *  - exact 接口回传的全尺寸矩阵与 build 接口逐格相同（同一份数据，生成可直接复用）；
 *  - exact 的小图与 build 回传的 thumb 逐像素相同（生成后卡片显示的就是刚生成的地图）；
 *  - 小图每一格都等于全尺寸 view 在对应坐标上的取值（精确预览 = 实际地图的 1:N 缩略）。
 *
 * 运行：node tools/preview-consistency-test.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
const tsSrc = fs.readFileSync(path.join(ASSETS, 'terrain-shapes.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(ASSETS, 'shape-worker.js'), 'utf8');

function makeWorker() {
  const ctx = {
    Uint8Array, Uint8ClampedArray, Int8Array, Int16Array, Int32Array, Float32Array, Float64Array,
    ArrayBuffer, DataView, Math, Date, JSON, Map, Set, console,
    performance: { now: () => Date.now() },
    messages: [],
    postMessage(m) { this.messages.push(m); },
    importScripts() { vm.runInContext(tsSrc, ctx); }
  };
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(swSrc, ctx);
  return ctx;
}

function send(ctx, id, action, opts) {
  ctx.messages.length = 0;
  ctx.onmessage({ data: { id, action, opts } });
  const m = ctx.messages.find(x => x && x.id === id && x.ok);
  if (!m) throw new Error(`${action} 未返回结果：${JSON.stringify(ctx.messages.find(x => x && x.id === id))}`);
  return m.result;
}
const asInt32 = x => x instanceof ArrayBuffer ? new Int32Array(x) : Int32Array.from(x);
const asRGBA = x => x instanceof ArrayBuffer ? new Uint8ClampedArray(x) : new Uint8ClampedArray(x.buffer || x);

const shapes = ['island', 'archipelago', 'labyrinth', 'mountain_lake', 'delta', 'snowland', 'volcano', 'two_sides', 'wetland', 'atoll'];
const cases = [];
for (const shape of shapes) cases.push({ shape, width: 256, height: 256, seed: 12345, land: 0.5, rough: 0.3, mirror: 'both', maxSide: 160 });
for (const shape of ['island', 'archipelago', 'labyrinth', 'delta']) cases.push({ shape, width: 512, height: 384, seed: 987654, land: 0.7, rough: 0.8, mirror: 'none', maxSide: 160 });

let fail = 0, quickMismatchSum = 0;
for (let i = 0; i < cases.length; i++) {
  const o = cases[i];
  const w1 = makeWorker(), w2 = makeWorker();
  const ex = send(w1, 1, 'exact', o);
  const bd = send(w2, 1, 'build', o);

  // ① 精确预览的矩阵 == 正式生成的矩阵
  const a = asInt32(ex.data), b = asInt32(bd.data);
  let diff = 0;
  if (a.length !== b.length) diff = Math.abs(a.length - b.length);
  else for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) diff++;
  if (ex.dataWidth !== o.width || ex.dataHeight !== o.height) diff++;

  // ② 精确预览的小图 == 生成回传的「当前地图」缩略图
  const ra = asRGBA(ex.rgba), rb = asRGBA(bd.thumb.rgba);
  let pxDiff = 0;
  if (ra.length !== rb.length) pxDiff = Math.abs(ra.length - rb.length);
  else for (let k = 0; k < ra.length; k++) if (ra[k] !== rb[k]) pxDiff++;
  if (ex.width !== bd.thumb.width || ex.height !== bd.thumb.height || ex.stride !== bd.thumb.stride) pxDiff++;

  // ③ 小图逐像素 == 全尺寸 view 的 1:N 取样（与生成器同一套 paint 配色）
  const TS = w1.TerrainShapes;
  const full = TS.build({ ...o, stride: 1 });
  const t = TS.thumbFromBuild(full, o.maxSide);
  const expect = TS.paint(t.view, t.width, t.height, new Uint8ClampedArray(t.width * t.height * 4));
  const sample = asRGBA(ex.rgba);
  let sampleDiff = 0;
  if (sample.length !== expect.length) sampleDiff = Math.abs(sample.length - expect.length);
  else for (let k = 0; k < sample.length; k++) if (sample[k] !== expect[k]) sampleDiff++;

  // 快速预览与全尺寸结果的偏差（仅记录，作为修复必要性的回归基线）
  const q = TS.preview(o, o.maxSide), qv = q.view;
  let qm = 0;
  for (let k = 0; k < qv.length; k++) {
    const x = k % q.width, y = (k / q.width) | 0;
    if (qv[k] !== full.view[Math.min(full.height - 1, y * q.stride) * full.width + Math.min(full.width - 1, x * q.stride)]) qm++;
  }
  quickMismatchSum += qm / qv.length;

  const ok = diff === 0 && pxDiff === 0 && sampleDiff === 0;
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${o.shape.padEnd(14)} ${o.width}x${o.height} st=${ex.stride}  matrixDiff=${diff} pngDiff=${pxDiff} quickMismatch=${(qm / qv.length * 100).toFixed(2)}%`);
}

console.log(`\n精确预览与生成一致：${cases.length - fail}/${cases.length} 组通过；快速预览平均偏差 ${(quickMismatchSum / cases.length * 100).toFixed(2)}%（由精确校准消除）`);
if (fail) { console.error('PREVIEW CONSISTENCY TEST FAILED'); process.exit(1); }
console.log('PREVIEW CONSISTENCY TEST PASSED');
