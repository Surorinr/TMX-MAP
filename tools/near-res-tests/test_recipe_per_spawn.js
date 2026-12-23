#!/usr/bin/env node
/*
 * 「每个出生点」近家资源个数由 2/3/4 三档放宽为 2～20 连续可调后的配方码往返回归。
 * 与 extract.js 同思路：按顶层语句从 app.js 原样切出配方码编解码函数及依赖，保证测的是实际打包进 APK / exe 的那份代码。
 * 覆盖：2、3、4（旧码）、5、10、20（新上限）、越界值钳制、开关组合、码长与 CRC 不变。
 */
const fs = require('fs');
const path = require('path');
const APP_JS = path.join(__dirname, '../../app/src/main/assets/app.js');
const src = fs.readFileSync(APP_JS, 'utf8');
const lines = src.split('\n');
const starts = [];
for (let i = 0; i < lines.length; i++) if (/^(async function |function |const |let )\S/.test(lines[i])) starts.push(i);
starts.push(lines.length);
const chunks = {};
for (let k = 0; k < starts.length - 1; k++) {
  const line = lines[starts[k]];
  let m = line.match(/^(?:async function|function)\s+([A-Za-z0-9_$]+)\s*\(/);
  if (!m) m = line.match(/^(?:const|let)\s+([A-Za-z0-9_$]+)\s*=/);
  if (m && !(m[1] in chunks)) chunks[m[1]] = [starts[k], starts[k + 1]];
}
// 同行声明的第二个常量（GRID_MAX / NEAR_RES_PER_SPAWN_MAX）会随整行切片一起带入
const needed = ['clamp', 'CRC_TABLE', 'isValidGrid', 'bytesToBase64', 'base64ToBytes', 'crc32', 'normalizeGrid', 'DEFAULT_GRID',
  'GRID_MIN', 'RECIPE_LEN', 'RECIPE_VERSION', 'RECIPE_SHAPES_V4', 'RECIPE_SHAPES', 'RECIPE_MIRRORS', 'RECIPE_ROUGH',
  'RECIPE_PRESETS', 'RECIPE_SYM', 'RECIPE_SLOT', 'RECIPE_RE', 'MAX_MAP_DIMENSION', 'MAX_SPAWN_POINTS', 'MAX_RESOURCES',
  'NEAR_RES_DEFAULTS', 'NEAR_RES_PER_SPAWN_MIN', 'toB64Url', 'encodeRecipe', 'decodeRecipe'];
const missing = needed.filter(n => !(n in chunks));
if (missing.length) { console.error('test_recipe_per_spawn: app.js 缺少顶层语句:', missing); process.exit(1); }
const code = needed.map(n => lines.slice(...chunks[n]).join('\n')).join('\n\n');
const mod = { exports: {} };
new Function('module', 'exports', code + '\nmodule.exports = { encodeRecipe, decodeRecipe, RECIPE_LEN };')(mod, mod.exports);
const { encodeRecipe, decodeRecipe, RECIPE_LEN } = mod.exports;

let failures = 0;
function check(name, ok, detail) {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}: ${name}${detail ? ' — ' + detail : ''}`);
}
const grid = Array.from({ length: 5 }, () => Array(5).fill(1));
const base = { w: 120, h: 120, ts: 1, mirror: 'vertical', hl: 7, ol: 3, pl: 10, rs: 12, grid,
  shape: 'classic', land: 50, rough: 'normal', seed: 0, preset: 'ffa', sym: 'balanced', slot: 'alternate',
  near: { enabled: true, perSpawn: 2, min: 10, max: 20 } };
// 29 字节 + 2 字节 CRC → Base64URL 39 字符，加前缀共 44 字符；放宽上限不应改变码长
const codeOf = d => encodeRecipe({ ...base, near: { ...base.near, ...d } });
for (const [v, expect] of [[2, 2], [3, 3], [4, 4], [5, 5], [10, 10], [20, 20], [21, 20], [1, 2], [0, 2], ['abc', 2]]) {
  const c = codeOf({ perSpawn: v });
  const r = decodeRecipe(c);
  check(`perSpawn=${JSON.stringify(v)} → ${expect}`, !!r.data && r.data.near.perSpawn === expect && c.length === 44 && c.startsWith('TMX1-'),
    r.error || `解码 ${r.data?.near.perSpawn}，码长 ${c.length}`);
}
for (const enabled of [true, false]) {
  const r = decodeRecipe(codeOf({ perSpawn: 20, enabled }));
  check(`perSpawn=20 且 enabled=${enabled}`, !!r.data && r.data.near.enabled === enabled && r.data.near.perSpawn === 20,
    r.error || JSON.stringify(r.data?.near));
}
// 旧版配方码（本环境没有旧版二进制，用同一编码器写 2/3/4 并按旧版规则校验字段）仍应可读
for (const v of [2, 3, 4]) {
  const r = decodeRecipe(codeOf({ perSpawn: v }));
  check(`旧版取值 ${v} 兼容`, !!r.data && r.data.near.perSpawn === v, r.error || 'ok');
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nRECIPE PER SPAWN TESTS PASSED');
process.exit(failures ? 1 : 0);
