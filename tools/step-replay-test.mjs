#!/usr/bin/env node
/*
 * 3.40.0：分步编辑进度依赖「引擎每一步都能重放出同样的结果」（见 app.js「分步编辑进度」）。
 * 这里用真实 WASM 引擎走一遍完整流程，再按 app.js 的重放顺序重做一遍，逐格比对。
 * 重新编译引擎后如果这项失败，说明旧存档里的步骤会还原出不同的地形，需要提升 PROGRESS_V 并给出迁移方案。
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = resolve(dirname(fileURLToPath(import.meta.url)), '../app/src/main/assets');
const engine = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(readFileSync(`${ASSETS}/wasm-pkg/rust_map_gen.js`, 'utf8')));
await engine.default({ module_or_path: readFileSync(`${ASSETS}/wasm-pkg/rust_map_gen_bg.wasm`) });
const call = (action, params = {}) => engine.rpc_call(action, JSON.stringify(params));
const blueprintXml = readFileSync(`${ASSETS}/blueprints/generator_blueprint5.tmx`, 'utf8');
const mirror = mode => call('place_resource_manual', { row: -1, col: -1, mirrored: false, mirroring: mode });
const same = (a, b) => !a?.data && !b?.data || !!a?.data && !!b?.data && a.data.length === b.data.length && a.data.every((v, i) => v === b.data[i]);

const GRID = [[1, 1, 1, 1, 1], [1, 1, 0, 1, 1], [1, 1, 1, 1, 1], [1, 1, 0, 1, 1], [1, 1, 1, 1, 1]];
const STROKES = [
  { m: 'vertical', stroke: { points: [[60, 40], [61, 41], [62, 42], [63, 43]], value: 1, brush_size: 5 } },
  { m: 'horizontal', stroke: { points: [[100, 50], [100, 51], [100, 52]], value: 1, brush_size: 3 } }, // 中途换过对称方式
  { m: 'vertical', stroke: { points: [[60, 41], [61, 42]], value: 2, brush_size: 1 } }                 // 缺口
];
const POLYS = [{ id: 1, vertices: [[40, 20], [40, 55], [80, 60], [85, 25]], edgeGaps: [true, false, false, false], closed: true }];
const draw = list => { for (const o of list) { mirror(o.m); call('draw_brush_walls', o.stroke); } mirror('vertical'); };
let failed = 0;

for (const mode of ['brush', 'polygon']) for (const magnet of [0, 60]) {
  const size = { width: 160, height: 140, mirroring: 'vertical', tileset: 5, heightLevels: 7, oceanLevels: 3 };
  const height = { heightLevels: 7, oceanLevels: 3, wallMagnetism: magnet, seed: 4242 };
  const early = STROKES.slice(0, 1), polys = () => { call('update_polygons', { polygons: POLYS }); call('set_hill_drawing_mode', { mode: 'polygon' }); };
  // 正常编辑：高度 → 再画 → 资源 → 完成 → 再改 → 再次完成
  call('reset_state');
  const base = call('run_coastline', { ...size, grid: GRID }).snapshot.matrices.coastline_height_map.data.map(v => (v > 0 ? 1 : 0));
  if (mode === 'brush') draw(early); else polys();
  call('run_height_ocean', height);
  const points = call('place_resource_random', { numResources: 10, mirroring: 'vertical' }).snapshot.resource_positions;
  call('run_finalize', { blueprintXml });
  if (mode === 'brush') draw(STROKES.slice(1));
  const live = call('run_finalize', { blueprintXml }).snapshot;
  // 按 app.js replaySteps 的顺序重放：底稿 → 高度 → 每次完成 → 资源点最后放
  call('reset_state');
  call('set_coastline_from_image', { ...size, data: base });
  if (mode === 'brush') draw(early); else polys();
  call('run_height_ocean', height);
  call('run_finalize', { blueprintXml });
  if (mode === 'brush') { call('clear_brush_walls'); draw(STROKES); }
  let again = call('run_finalize', { blueprintXml }).snapshot;
  for (const [row, col] of points) again = call('place_resource_manual', { row, col, mirrored: false, mirroring: 'vertical' }).snapshot;
  const bad = ['coastline_height_map', 'height_map', 'wall_matrix'].filter(k => !same(live.matrices[k], again.matrices[k]));
  if (again.meta.completed_step !== 5) bad.push('completed_step');
  if (bad.length) failed++;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} : ${mode === 'brush' ? '画笔' : '多边形'} · 墙体吸附 ${magnet}${bad.length ? '：不一致 ' + bad.join(', ') : ''}`);
}
console.log(failed ? `STEP REPLAY TEST FAILED (${failed})` : 'STEP REPLAY TEST PASSED');
process.exit(failed ? 1 : 0);
