#!/usr/bin/env node
/*
 * 3.34.0：出生点 / 矿点不得落在水面或岩浆上 —— WASM 引擎 + app.js 落点体检的端到端回归。
 * 3.35.0：补充两条断言 —— ① 修复前没有不合格落点时，体检不得迁移任何落点（防止把墙边 / 分层高地上的合法点误判）；
 *          ② 合成注入：把出生点 / 资源点强行挪到水域格，体检必须把它们迁回陆地并同步 Units / Items 图层。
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
  'spawnCellValid', 'resourceCellValid', 'isWallBlocking', 'TILE_HEIGHT', 'NEAR_RES_DEFAULTS', 'NEAR_RES_SEP', 'NEAR_RES_SPAWN_SEP'];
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
const exportsList = ['finalTerrainFromTmx', 'applyFinalTerrain', 'repairGroundPlacements', 'groundFootprintOk', 'nearestValidCell',
  'spawnCellValid', 'resourceCellValid', 'dimsOf', 'terrainMatrix', 'getMatrix', 'readLayerByName', 'TILE_HEIGHT', 'patchTmxUnits', 'syncUnitsMatrix', 'buildCcMap', 'readSpawnSlots', 'tmxHeadXml',
  'resourcePoolGids', 'patchTmxItems', 'patchTmxItemsRemove', 'NEAR_RES_SEP'];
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
      // 3.35.0：修复前没有不合格落点时，体检不得迁移 / 移除任何落点（避免把合法落点误判成落在水/岩浆）
      const touched = rep.movedCc + rep.droppedCc + rep.movedRes + rep.droppedRes;
      const noFalseMove = (before.cc.length + before.res.length > 0) || touched === 0;
      const ok = after.cc.length === 0 && after.res.length === 0 && groundSame && ccOk && noFalseMove;
      if (!ok) failures++;
      console.log(`${ok ? '  ✓' : '  ✗'} ${c.label}: 修复前 出生点${before.cc.length}/矿点${before.res.length} 落在水/岩浆 → 修复后 出生点${after.cc.length}/矿点${after.res.length}` +
        ` | 迁移 cc${rep.movedCc} res${rep.movedRes} 移除 cc${rep.droppedCc} res${rep.droppedRes}` +
        ` | Ground不变=${groundSame} Units一致=${ccOk} 无误迁移=${noFalseMove}`);
    } catch (e) { failures++; console.log(`  ✗ ${c.label}: 异常 ${e.message}`); }
  }

  /* ---------- 4. 3.35.0 合成注入：真正落在水域的落点必须被体检迁回陆地 ---------- */
  try {
    const r = call('quick_generate', { blueprintXml: bp, width: 140, height: 140, numPlayers: 6, numResources: 16, heightLevels: 7, oceanLevels: 3, mirroring: 'vertical', tileset: 1 });
    const snap = r.snapshot, tmx0 = Uint8Array.from(r.tmx_bytes);
    const fin = await M.finalTerrainFromTmx(tmx0);
    if (!fin || !M.applyFinalTerrain(snap, fin)) throw new Error('无法还原成图地形');
    const { rows, cols, h } = groundHeight(tmx0);
    const natural = badPlacements(tmx0, snap); // 3.36.0：引擎偶尔（约几十张里 1 个）自己就会留下不合格落点，断言要把它们算进去
    const pool = M.resourcePoolGids(Buffer.from(tmx0).toString('utf8'));
    if (!pool) throw new Error('TMX 缺少 res_pool 瓦片');
    const isWater = (r2, c2) => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (h[(r2 + dr) * cols + c2 + dc] <= 0) return true; return false; };
    const sep = Math.max(3, Math.min(rows, cols) * 0.04);
    const ccOkTarget = (r2, c2) => M.spawnCellValid(snap, r2, c2) && M.groundFootprintOk(snap, r2, c2, 1) && snap.cc_positions.every(q => Math.hypot(q[0] - r2, q[1] - c2) >= sep);
    let wc = null;
    for (let r2 = 4; r2 < rows - 4 && !wc; r2++) for (let c2 = 4; c2 < cols - 4 && !wc; c2++) {
      if (isWater(r2, c2) && M.nearestValidCell(snap, r2, c2, 14, ccOkTarget)) wc = [r2, c2];
    }
    if (!wc) throw new Error('找不到可用于合成测试的水域格');
    // 把 1 号出生点挪到水域格（快照 + TMX 同步）
    const ccExtra = natural.cc.filter(p => p !== snap.cc_positions[0]).length, resExtra = natural.res.length;
    snap.cc_positions[0] = [wc[0], wc[1]];
    const pu = await M.patchTmxUnits(tmx0, snap.cc_positions, snap);
    let tmx1 = pu.tmx;
    // 再注入 1 个落在水域的资源点（快照位置 / items_matrix / Items 图层同步）
    const resOkTarget = (r2, c2) => M.groundFootprintOk(snap, r2, c2, 1) && M.resourceCellValid(snap, r2, c2, { edgeMargin: 1 })
      && snap.resource_positions.every(q => Math.hypot(q[0] - r2, q[1] - c2) >= M.NEAR_RES_SEP)
      && snap.cc_positions.every(q => Math.max(Math.abs(q[0] - r2), Math.abs(q[1] - c2)) > 4);
    let wr = null;
    for (let r2 = 4; r2 < rows - 4 && !wr; r2++) for (let c2 = 4; c2 < cols - 4 && !wr; c2++) {
      if (!isWater(r2, c2)) continue;
      const save = snap.resource_positions;
      snap.resource_positions = save.concat([[r2, c2]]);
      const t = M.nearestValidCell(snap, r2, c2, 8, resOkTarget);
      snap.resource_positions = save;
      if (t) wr = [r2, c2];
    }
    if (wr) {
      snap.resource_positions = snap.resource_positions.concat([wr]);
      const im = snap.matrices.items_matrix;
      if (im?.data) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) im.data[(wr[0] + dr) * cols + wr[1] + dc] = pool[dr + 1][dc + 1];
      const pi = await M.patchTmxItems(tmx1, [wr]); if (pi.changed) tmx1 = pi.tmx;
    }
    const beforeSyn = badPlacements(tmx1, snap);
    const resBefore = snap.resource_positions.length;
    const rep = await M.repairGroundPlacements(snap, tmx1);
    const afterSyn = badPlacements(rep.tmx, snap);
    const groundSame = layerNamesMatch(tmx1, rep.tmx, 'Ground', rows, cols);
    const xml = Buffer.from(rep.tmx).toString('utf8');
    const units = layer('Units', xml, rows, cols);
    const ccMap = M.buildCcMap(M.tmxHeadXml(xml));
    const back = units ? M.readSpawnSlots(units, cols, ccMap) : { list: [] };
    const ccMatch = back.list.length === snap.cc_positions.length && snap.cc_positions.every((p, i) => { const x = back.list.find(y => y.team === i); return x && x.p[0] === p[0] && x.p[1] === p[1]; });
    let poolOk = true;
    if (wr) {
      const movedRes = rep.movedRes === 1 + resExtra && snap.resource_positions.length === resBefore && (snap.resource_positions[resBefore - 1][0] !== wr[0] || snap.resource_positions[resBefore - 1][1] !== wr[1]);
      if (movedRes) {
        const items = layer('Items', xml, rows, cols), q = snap.resource_positions[resBefore - 1], poolGids = new Set(pool.flat());
        let full = true, stale = false;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (items[(q[0] + dr) * cols + q[1] + dc] !== pool[dr + 1][dc + 1]) full = false;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (poolGids.has(items[(wr[0] + dr) * cols + wr[1] + dc] & 0x1fffffff)) stale = true;
        poolOk = full && !stale;
      } else poolOk = false;
    }
    const synOk = rep.movedCc === 1 + ccExtra && rep.droppedCc === 0 && (wr ? rep.movedRes === 1 + resExtra && rep.droppedRes === 0 : true)
      && beforeSyn.cc.length === 1 + ccExtra && beforeSyn.res.length === (wr ? 1 : 0) + resExtra
      && afterSyn.cc.length === 0 && afterSyn.res.length === 0 && groundSame && ccMatch && poolOk;
    if (!synOk) failures++;
    console.log(`${synOk ? '  ✓' : '  ✗'} 合成注入：出生点移到水域 ${wc} → 迁移 cc${rep.movedCc}（新位置 ${JSON.stringify(snap.cc_positions[snap.cc_positions.length - 1])}）` +
      `${wr ? ` | 资源点移到水域 ${wr} → 迁移 res${rep.movedRes}` : ' | 未找到可注入资源点水域格'}` +
      ` | 修复前不合格 ${beforeSyn.cc.length + beforeSyn.res.length} → 修复后 ${afterSyn.cc.length + afterSyn.res.length}` +
      ` | Ground不变=${groundSame} Units一致=${ccMatch} Items一致=${poolOk}`);
  } catch (e) { failures++; console.log(`  ✗ 合成注入异常: ${e.message}`); }

  /* ---------- 5. 3.37.0 镜像轨道不重叠：对称轴两侧相邻格不能组成重叠的 3×3 资源池 / 指挥中心 ---------- */
  try {
    let pairs = 0, badRes = 0, badCc = 0, badRead = 0;
    for (let t = 0; t < 20; t++) {
      const mirror = ['vertical', 'horizontal', 'both', 'diagonal1', 'diagonal2'][t % 5];
      const r = call('quick_generate', { blueprintXml: bp, width: 120, height: 120, numPlayers: 6, numResources: 16, heightLevels: 7, oceanLevels: 3, mirroring: mirror, tileset: 1 });
      const s = r.snapshot, res = s.resource_positions, cc = s.cc_positions;
      for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) { pairs++; if (Math.max(Math.abs(res[i][0] - res[j][0]), Math.abs(res[i][1] - res[j][1])) < 3) badRes++; }
      for (let i = 0; i < cc.length; i++) for (let j = i + 1; j < cc.length; j++) if (Math.max(Math.abs(cc[i][0] - cc[j][0]), Math.abs(cc[i][1] - cc[j][1])) < 3) badCc++;
      // TMX 读回：资源池中心瓦片数量必须与快照资源点数一致（重叠时后写的池会覆盖前一个池的中心）
      const xml = Buffer.from(r.tmx_bytes).toString('utf8'), pool = M.resourcePoolGids(xml), it = layer('Items', xml, 120, 120);
      if (!pool || !it) { badRead++; continue; }
      let centers = 0; for (let i = 0; i < it.length; i++) if ((it[i] & 0x1fffffff) === pool[1][1]) centers++;
      if (centers !== res.length) badRead++;
    }
    const ok5 = pairs > 0 && badRes === 0 && badCc === 0 && badRead === 0;
    if (!ok5) failures++;
    console.log(`${ok5 ? '  ✓' : '  ✗'} 镜像轨道不重叠（20 组 × 5 种对称）：资源对 ${pairs} 重叠 ${badRes} / 指挥中心重叠 ${badCc} / TMX 读回不一致 ${badRead}`);
  } catch (e) { failures++; console.log(`  ✗ 镜像轨道检查异常: ${e.message}`); }

  /* ---------- 6. 3.37.0 引擎侧根治旧墙残留：重新完成从「只含资源池」的图层开始 ---------- */
  try {
    const r0 = call('quick_generate', { blueprintXml: bp, width: 120, height: 120, numPlayers: 4, numResources: 10, heightLevels: 7, oceanLevels: 3, mirroring: 'none', tileset: 1 });
    const snap0 = r0.snapshot, hm = snap0.matrices.height_map.data, cols = 120;
    const it0 = layer('Items', Buffer.from(r0.tmx_bytes).toString('utf8'), 120, 120);
    // 找一段 12 格连续陆地，且附近没有资源池
    let pts = null;
    for (let r = 20; r < 100 && !pts; r++) {
      let run = [];
      for (let c = 20; c < 100; c++) {
        const free = hm[r * cols + c] > 0 && !snap0.resource_positions.some(p => Math.abs(p[0] - r) <= 2 && Math.abs(p[1] - c) <= 2);
        if (free) run.push([r, c]); else { if (run.length >= 12) { pts = run.slice(0, 12); break; } run = []; }
      }
      if (!pts && run.length >= 12) pts = run.slice(0, 12);
    }
    if (!pts) throw new Error('找不到 12 格连续陆地');
    // 画笔大小 2：单格宽的直线会被引擎的墙体清理规则整条去掉（is_wall_isolated_pattern），不会留下墙瓦片
    call('draw_brush_walls', { points: pts, value: 1, brush_size: 2 });
    const rf = call('run_finalize', { blueprintXml: bp });
    const it1 = layer('Items', Buffer.from(rf.tmx_bytes).toString('utf8'), 120, 120);
    let wallCells = 0; for (let i = 0; i < it1.length; i++) if (it1[i] !== it0[i]) wallCells++;
    call('clear_brush_walls');
    const rc = call('run_finalize', { blueprintXml: bp });
    const it2 = layer('Items', Buffer.from(rc.tmx_bytes).toString('utf8'), 120, 120);
    let diff = 0; for (let i = 0; i < it2.length; i++) if (it2[i] !== it0[i]) diff++;
    const ok6a = wallCells > 0 && diff === 0 && rc.snapshot.resource_positions.length === snap0.resource_positions.length;
    // 墙体压住资源点：资源点必须从快照 / 图层里移除
    const r3 = call('quick_generate', { blueprintXml: bp, width: 120, height: 120, numPlayers: 4, numResources: 10, heightLevels: 7, oceanLevels: 3, mirroring: 'none', tileset: 1 });
    const victim = r3.snapshot.resource_positions[0];
    call('draw_brush_walls', { points: [[victim[0], victim[1]]], value: 1, brush_size: 2 });
    const r3f = call('run_finalize', { blueprintXml: bp });
    const dropped = !r3f.snapshot.resource_positions.some(p => p[0] === victim[0] && p[1] === victim[1]) && r3f.snapshot.resource_positions.length === r3.snapshot.resource_positions.length - 1;
    const ok6 = ok6a && dropped;
    if (!ok6) failures++;
    console.log(`${ok6 ? '  ✓' : '  ✗'} 引擎侧旧墙清理：画墙后新增瓦片 ${wallCells} → 清空并重新完成后与原始 Items 差异 ${diff}，资源 ${snap0.resource_positions.length}→${rc.snapshot.resource_positions.length}；墙体压住资源点后已移除=${dropped}`);
  } catch (e) { failures++; console.log(`  ✗ 引擎侧旧墙清理异常: ${e.message}`); }

  console.log(`\n合计：修复前不合格落点 ${totalBefore}，修复后 ${totalAfter}，失败 ${failures} 项`);
  if (failures || totalAfter) process.exit(1);
  console.log('placement-ground-test: PASSED');
})();
