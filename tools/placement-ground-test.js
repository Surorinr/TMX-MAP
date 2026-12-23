#!/usr/bin/env node
/*
 * 3.34.0：出生点 / 矿点不得落在水面或岩浆上 —— WASM 引擎 + app.js 落点体检的端到端回归。
 *
 * 做法与 near-res-tests/extract.js 一致：按顶层语句切片，把 app.js 里真正会被打进 APK / exe 的
 * 「TMX 解析 / 修补 / 合法性判定 / 落点体检」函数原样拼成 Node 模块（不重新实现一遍），
 * 再用真实的 WASM 引擎生成多组地图（经典 + 地形形态），检查修复前后的落点：
 *   修复前：允许存在「界面判定陆地、Ground 图层却是水/岩浆」的落点（这正是被修的 bug）；
 *   修复后：所有出生点 / 资源点的 3×3 footprint 必须全是可建造陆地，Units / Items 图层与快照一致，
 *          Ground 图层逐格不变（修补只动 Units / Items）。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'app/src/main/assets/app.js');

/* ---------- 1. 从 app.js 原样抽取所需函数 ---------- */
const lines = fs.readFileSync(APP, 'utf8').split('\n');
const starts = [];
for (let i = 0; i < lines.length; i++) if (/^(async function |function |const |let )\S/.test(lines[i])) starts.push(i);
starts.push(lines.length);
const chunks = {}, order = [];
for (let j = 0; j < starts.length - 1; j++) {
  const i0 = starts[j], i1 = starts[j + 1], line = lines[i0];
  let m = line.match(/^(?:async function|function)\s+([A-Za-z0-9_$]+)\s*\(/);
  if (!m) m = line.match(/^(?:const|let)\s+([A-Za-z0-9_$]+)\s*=/);
  if (m && !(m[1] in chunks)) { chunks[m[1]] = [i0, i1]; order.push(m[1]); }
}
const needed = ['keyOf', 'dist2', 'clamp', 'intOf', 'base64ToBytes', 'bytesToBase64', 'streamTransform', 'gunzip', 'gzip',
  'XML_ENT', 'unescapeXml', 'xmlAttrs', 'parseTilesets', 'itemTileInfo', 'decodeLayerData', 'tmxHeadXml', 'buildCcMap',
  'ccMapFor', 'ccMapCache', 'defaultCcMap', 'readSpawnSlots', 'findLayerByName', 'readLayerByName', 'readUnitsLayer',
  'resourcePoolGids', 'patchTmxItems', 'patchTmxItemsRemove', 'patchTmxUnits', 'buildBuilderMap', 'findBuilderCell',
  'extendCcTileset', 'verifySpawnMapping', 'CC_UNIT_RE', 'finalTerrainFromTmx', 'applyFinalTerrain', 'groundFootprintOk',
  'nearestValidCell', 'syncUnitsMatrix', 'poolGidSet', 'mutateItemsFootprint', 'repairGroundPlacements',
  'spawnCellValid', 'resourceCellValid', 'isWallBlocking', 'resTerrainValid', 'TILE_HEIGHT', 'NEAR_RES_DEFAULTS', 'NEAR_RES_SEP', 'NEAR_RES_SPAWN_SEP'];
const missing = needed.filter(n => !(n in chunks));
if (missing.length) { console.error('placement-ground-test: app.js 缺少函数', missing); process.exit(1); }
const picked = new Set(needed);
const body = order.filter(n => picked.has(n)).map(n => lines.slice(...chunks[n]).join('\n').replace(/\s+$/, '')).join('\n\n');
const prelude = `
const S = { snapshot: null, lastTmx: null, nearRes: { enabled: true, perSpawn: 2, min: 10, max: 20 }, teamOverrides: new Map(), spawnAuthority: [] };
const $ = () => null;
const CC_GID_BASE = 101, ENGINE_MAX_CC = 50, MAX_SPAWN_POINTS = 100, MAX_MAP_DIMENSION = 2000;
const toast = () => {}, setStatus = () => {}, scheduleRender = () => {};
function getMatrix(key, s = S.snapshot) { return s?.matrices?.[key] || null; }
function terrainMatrix(s = S.snapshot) { return getMatrix('height_map', s) || getMatrix('coastline_height_map', s); }
function dimsOf(s = S.snapshot) {
  const m = terrainMatrix(s) || getMatrix('id_matrix', s) || getMatrix('wall_matrix', s);
  if (m?.shape) return [m.shape[0], m.shape[1]];
  return [Number(s?.meta?.height) || 0, Number(s?.meta?.width) || 0];
}
`;
const exportsList = ['finalTerrainFromTmx', 'applyFinalTerrain', 'repairGroundPlacements', 'groundFootprintOk',
  'spawnCellValid', 'resourceCellValid', 'dimsOf', 'terrainMatrix', 'getMatrix', 'readLayerByName', 'TILE_HEIGHT', 'patchTmxUnits', 'syncUnitsMatrix', 'buildCcMap', 'readSpawnSlots', 'tmxHeadXml'];
const mod = { exports: {} };
new Function('module', 'exports', prelude + '\n' + body + `\nmodule.exports = { ${exportsList.join(', ')} };`)(mod, mod.exports);
const M = mod.exports;

/* ---------- 2. TMX 检查工具（独立于被测代码，避免用被测逻辑自证） ---------- */
const zlib = require('zlib');
function layer(name, xml, rows, cols) {
  const re = new RegExp(`<layer\\b[^>]*name="${name}"[^>]*>\\s*(?:<properties>[\\s\\S]*?<\\/properties>\\s*)?<data\\b([^>]*)>([\\s\\S]*?)<\\/data>`);
  const m = xml.match(re); if (!m) return null;
  let b = Buffer.from(m[2].trim(), 'base64');
  if (/gzip/.test(m[1])) b = zlib.gunzipSync(b);
  else if (/zlib/.test(m[1])) b = zlib.inflateSync(b);
  const a = new Int32Array(rows * cols);
  if (/encoding="csv"/.test(m[1])) return m[2].split(',').map(Number);
  for (let i = 0; i < a.length; i++) a[i] = b.readUInt32LE(i * 4);
  return a;
}
function groundHeight(tmx) {
  const xml = Buffer.from(tmx).toString('utf8');
  const ma = xml.match(/<map\b[^>]*>/)[0];
  // 注意：不能用 /height="(\d+)"/，会误命中 tileheight / tilewidth 的尾部子串
  const rows = Number(/(?:^|\s)height="(\d+)"/.exec(ma)[1]), cols = Number(/(?:^|\s)width="(\d+)"/.exec(ma)[1]);
  const ts = [...xml.matchAll(/<tileset\b[^>]*>/g)].map(m => m[0]);
  const auto = ts.find(t => /autolight/i.test(t));
  const base = auto ? Number(/firstgid="(\d+)"/.exec(auto)[1]) : 201;
  const g = layer('Ground', xml, rows, cols);
  const h = new Int32Array(rows * cols);
  for (let i = 0; i < h.length; i++) h[i] = M.TILE_HEIGHT.get((g[i] & 0x1fffffff) - base) ?? 1;
  return { rows, cols, h, g };
}
const footprintOk = (h, rows, cols, p) => {
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const r = p[0] + dr, c = p[1] + dc;
    if (r < 0 || c < 0 || r >= rows || c >= cols || h[r * cols + c] <= 0) return false;
  }
  return true;
};
function badPlacements(tmx, snap) {
  const { rows, cols, h } = groundHeight(tmx);
  const cc = (snap.cc_positions || []).filter(p => !footprintOk(h, rows, cols, p));
  const res = (snap.resource_positions || []).filter(p => !footprintOk(h, rows, cols, p));
  return { cc, res, rows, cols, h };
}
function layerNamesMatch(a, b, name, rows, cols) {
  const x = layer(name, Buffer.from(a).toString('utf8'), rows, cols), y = layer(name, Buffer.from(b).toString('utf8'), rows, cols);
  if (!x || !y || x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

/* ---------- 3. 真实 WASM 引擎生成场景 ---------- */
(async () => {
  const wasm = await import('../app/src/main/assets/wasm-pkg/rust_map_gen.js');
  await wasm.default({ module_or_path: fs.readFileSync(path.join(ROOT, 'app/src/main/assets/wasm-pkg/rust_map_gen_bg.wasm')) });
  const call = (method, params = {}) => wasm.rpc_call(method, JSON.stringify(params));
  const bp = fs.readFileSync(path.join(ROOT, 'app/src/main/assets/blueprints/generator_blueprint1.tmx'), 'utf8');
  const TS = require(path.join(ROOT, 'app/src/main/assets/terrain-shapes.js'));
  const cases = [];

  // 经典快速生成：多种尺寸 / 人数 / 资源数 / 对称
  for (const [w, h, players, resources, mirror] of [[120, 120, 6, 24, 'none'], [160, 160, 10, 30, 'vertical'], [80, 80, 4, 18, 'both'], [200, 160, 12, 40, 'horizontal']]) {
    const params = { blueprintXml: bp, width: w, height: h, numPlayers: players, numResources: resources, heightLevels: 7, oceanLevels: 3, mirroring: mirror, tileset: 1 };
    cases.push({ label: `经典 ${w}x${h} ${players}人 ${resources}资源 ${mirror}`, run: () => call('quick_generate', params) });
  }
  // 地形形态流水线：火山（岩浆）/ 山湖 / 岛屿 / 两岸狭路
  for (const shape of ['volcano', 'mountain_lake', 'island', 'two_sides', 'labyrinth']) {
    const meta = TS.SHAPE_MAP.get(shape);
    const w = Math.min(160, meta.size[0]), h = Math.min(160, meta.size[1]);
    const theme = meta.theme;
    cases.push({
      label: `形态 ${shape} ${w}x${h} 主题${theme}`,
      run: () => {
        const seed = 12345;
        const r = TS.build({ shape, width: w, height: h, seed, land: 0.5, rough: 0.3, mirror: meta.mirror, theme });
        call('reset_state');
        call('set_coastline_from_image', { data: Array.from(r.data), height: h, width: w, mirroring: meta.mirror, tileset: theme, heightLevels: meta.levels, oceanLevels: meta.ocean, numPlayers: 8, numResources: 20, wallMagnetism: meta.magnet });
        call('run_height_ocean', { heightLevels: meta.levels, oceanLevels: meta.ocean, wallMagnetism: meta.magnet, seed: seed % 100000 });
        call('place_resource_random', { mirroring: meta.mirror, numResources: 20 });
        call('place_cc_random', {});
        return call('run_finalize', { blueprintXml: bp });
      }
    });
  }

  let failures = 0, totalBefore = 0, totalAfter = 0;
  for (const c of cases) {
    try {
      const r = c.run();
      const snap = r.snapshot, tmx0 = Uint8Array.from(r.tmx_bytes);
      const before = badPlacements(tmx0, snap);
      const fin = await M.finalTerrainFromTmx(tmx0);
      if (!fin) { console.log(`  ! ${c.label}: 无法解析 Ground 图层`); failures++; continue; }
      if (!M.applyFinalTerrain(snap, fin)) { console.log(`  ! ${c.label}: 成图地形尺寸不匹配`); failures++; continue; }
      const rep = await M.repairGroundPlacements(snap, tmx0);
      const tmx1 = rep.tmx;
      const after = badPlacements(tmx1, snap);
      totalBefore += before.cc.length + before.res.length;
      totalAfter += after.cc.length + after.res.length;
      const groundSame = layerNamesMatch(tmx0, tmx1, 'Ground', after.rows, after.cols);
      // Units 图层里的指挥中心必须与快照逐点对应
      const xml = Buffer.from(tmx1).toString('utf8');
      const units = layer('Units', xml, after.rows, after.cols);
      const ccMap = M.buildCcMap(M.tmxHeadXml(xml));
      const back = units ? M.readSpawnSlots(units, after.cols, ccMap) : { list: [] };
      const ccOk = !!units && back.list.length === snap.cc_positions.length
        && snap.cc_positions.every((p, i) => { const x = back.list.find(y => y.team === i); return x && x.p[0] === p[0] && x.p[1] === p[1]; });
      const ok = after.cc.length === 0 && after.res.length === 0 && groundSame && ccOk;
      if (!ok) failures++;
      console.log(`${ok ? '  ✓' : '  ✗'} ${c.label}: 修复前 出生点${before.cc.length}/矿点${before.res.length} 落在水/岩浆 → 修复后 出生点${after.cc.length}/矿点${after.res.length}` +
        ` | 迁移 cc${rep.movedCc} res${rep.movedRes} 移除 cc${rep.droppedCc} res${rep.droppedRes}` +
        ` | Ground不变=${groundSame} Units一致=${ccOk}`);
    } catch (e) { failures++; console.log(`  ✗ ${c.label}: 异常 ${e.message}`); }
  }
  console.log(`\n合计：修复前不合格落点 ${totalBefore}，修复后 ${totalAfter}，失败 ${failures} 项`);
  if (failures || totalAfter) process.exit(1);
  console.log('placement-ground-test: PASSED');
})();
