/**
 * TMX MapForge Offline · 跨平台静态冒烟测试（3.17.0 起，3.24.0 更新形态模板锚点，3.25.0 增加比例参照物锚点，3.26.0 增加多语言 / 新主题 / 对比 / 画廊锚点）
 * 检查本地资产可服务、关键 UI / 版本锚点存在、资源可读取、路径穿越被拒绝。
 * 不依赖 Chrome / Playwright；不等价于真实浏览器或真机交互测试。
 * 用法：node tools/smoke-test.mjs
 */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, relative, isAbsolute, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(HERE, '..');
const ROOT = resolve(PROJECT_ROOT, 'app', 'src', 'main', 'assets');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.tmx': 'application/xml', '.wasm': 'application/wasm',
  '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    let p;
    try { p = decodeURIComponent(url.pathname).replace(/^[/\\]+/, ''); }
    catch { res.writeHead(400); res.end('bad path'); return; }
    if (!p || p === '.') p = 'index.html';
    const file = resolve(ROOT, p);
    const rel = relative(ROOT, file);
    if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch (e) {
    res.writeHead(500); res.end(String(e?.message || e));
  }
});

await new Promise((resolveListen, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolveListen);
});
const base = `http://127.0.0.1:${server.address().port}`;
let failed = 0;
function check(name, ok) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} : ${name}`);
  if (!ok) failed++;
}
try {
  const [htmlRes, appRes, cssRes, workerRes, shapeWorkerRes, tsRes, wasmRes, traversalRes] = await Promise.all([
    fetch(`${base}/index.html`), fetch(`${base}/app.js`), fetch(`${base}/style.css`),
    fetch(`${base}/worker.js`), fetch(`${base}/shape-worker.js`), fetch(`${base}/terrain-shapes.js`),
    fetch(`${base}/wasm-pkg/rust_map_gen_bg.wasm`),
    fetch(`${base}/%2e%2e%2fAndroidManifest.xml`)
  ]);
  const [html, app, css, worker, shapeWorker, ts] = await Promise.all([
    htmlRes.text(), appRes.text(), cssRes.text(), workerRes.text(), shapeWorkerRes.text(), tsRes.text()
  ]);
  check('首页通过本地 HTTP 正常提供', htmlRes.status === 200 && html.includes('<html'));
  check('前端版本为 v3.40.0 / 项目格式 3400', app.includes("const APP_VERSION = '3.40.0'") && app.includes('const PROJECT_FORMAT = 3400'));
  check('3.40.0 Worker / PC 桥接标注已同步', worker.includes('3.40.0 版本同步') && (await readFile(resolve(ROOT, 'desktop-bridge.js'), 'utf8')).includes('当前 3.40.0'));
  check('3.40.0 修复锚点（未完成地图不改 TMX / 丢弃前确认 / 换图途中的草稿 / 历史索引 / 视图不重置 / 输入法）',
    ['if (mapUnfinished()) return null;\n  const owner = S.snapshot;', 'async function confirmDropEdits()', 'let heldDraft = null;', 'if (idx.length !== n0)', 'if (fit || first) fitView(); else scheduleRender();', 'const imeKey = e => e.isComposing'].every(k => app.includes(k)));
  check('3.40.0 新功能锚点（分步编辑进度 / 引擎重连 / 多边形顶点拖动 / 光标样式 / 回归章节）', await (async () => {
    const testSrc = await readFile(resolve(PROJECT_ROOT, 'tools/browser-tests/run.py'), 'utf8');
    return ['const PROGRESS_V = 1;', 'async function replaySteps(', 'async function ensureEngineSteps()', 'function movePolygonVertex('].every(k => app.includes(k)) && css.includes('#map.on-vertex') && testSrc.includes('async def sec26(b, base):');
  })());
  check('3.39.0 修复锚点（直改模式删除按对称下拉框取镜像组 / 有地图即收起草稿卡片 / 二维码编码失败提示）', await (async () => {
    const testSrc = await readFile(resolve(PROJECT_ROOT, 'tools/browser-tests/run.py'), 'utf8');
    return ['const direct = resDirect(), mode = direct ? $(\'mirror\').value : (S.snapshot.meta?.mirroring || \'none\');',
      'hideDraftCard(); // 3.39.0：画布上已经有地图了',
      'try { d = recipeData(); code = encodeRecipe(d); q = QRLite.encode(code); n = q.size + 8; sum = recipeSummary(d); }',
      'catch (e) { toast(\'无法生成二维码：\' + (e?.message || e), \'warn\', 4200); return; }',
      'showDraftCard, hideDraftCard, HistoryStore'].every(k => app.includes(k)) && testSrc.includes('async def sec24(b, base):');
  })());
  check('3.38.0 修复锚点（随机组登记 / 草稿抢救 / 换图前备份 / 微调加锁 / 空白输入 / 单指网格笔画 / 视图方案按图层匹配）',
    ["if (action === 'quick_generate' || action === 'place_resource_random') S.randomResourceKeys", 'async function rescueDraft()', 'async function stashCurrent(', 'pick.engineSeq === Engine.seq',
      'const lastValid = new Map();', 'function commitGridStroke()', 'const matchedViewPreset', 'finally { busy(false); S.locked = false; }', 'await polySyncChain;'].every(k => app.includes(k)));
  check('3.38.0 新功能锚点（资源点直改 TMX 与撤销 / 二维码先于 app.js 加载 / 坐标跳转 / 标尺 / 草稿卡片 / 显影）', await (async () => {
    const qr = await readFile(resolve(ROOT, 'qr.js'), 'utf8');
    return qr.includes('root.QRLite') && html.indexOf('src="qr.js"') > 0 && html.indexOf('src="qr.js"') < html.indexOf('src="app.js"')
      && ['async function patchResources(', 'async function stepResource(', 'function resPlaceIssue(', 'async function showRecipeQr()', 'function cmdkJumps(', 'const gridSteps', 'function showDraftCard(', 'function drawTide('].every(k => app.includes(k))
      && ['id="recipeQr"', 'id="draftCard"', '<button type="button" id="coord"'].every(k => html.includes(k)) && css.includes('.draft-card{') && css.includes('.qr-svg{');
  })());
  check('3.36.0 实景贴图渲染器：脚本先于 app.js 加载、五份蓝图的瓦片集都有内嵌贴图、图层 / 样式 / 命令齐全', await (async () => {
    const tv = await readFile(resolve(ROOT, 'tile-view.js'), 'utf8');
    const bpOk = await Promise.all([1, 2, 3, 4, 5].map(async i => {
      const t = await readFile(resolve(ROOT, `blueprints/generator_blueprint${i}.tmx`), 'utf8');
      return (t.match(/<tileset\b/g) || []).length === (t.match(/"embedded_png"/g) || []).length;
    }));
    return bpOk.every(Boolean) && html.indexOf('tile-view.js') > 0 && html.indexOf('tile-view.js') < html.indexOf('src="app.js"')
      && ['readTilesets', 'loadTilesets', 'class Scene', 'coverage()'].every(k => tv.includes(k))
      && ['id="layerTiles"', 'id="tilesBtn"', 'id="linkToggle"', 'data-vp="real"', 'value="tiles"'].every(k => html.includes(k))
      && ['async function ensureTiles', 'function setTilesLayer', 'async function exportTilesImage', "id: 'tilespng'"].every(k => app.includes(k));
  })());
  check('3.37.0 引擎旧墙清理 + 镜像轨道不重叠 + PC 跟随系统 + 实景刷新 / 补位间距 / 镜像批量参数', await (async () => {
    const rs1 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/algorithms/placement.rs'), 'utf8');
    const rs2 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/pipeline.rs'), 'utf8');
    const desktopRs = await readFile(resolve(PROJECT_ROOT, 'desktop/src/main.rs'), 'utf8');
    const bridge = await readFile(resolve(ROOT, 'desktop-bridge.js'), 'utf8');
    const wasm = await readFile(resolve(ROOT, 'wasm-pkg/rust_map_gen_bg.wasm'));
    return ['fn overlaps_any(p: (usize, usize), selected: &[(usize, usize)], min_cheb: usize) -> bool', 'fn orbit_ok(orbit: &[(usize, usize)], min_cheb: usize) -> bool',
        'if orbit_ok(&orbit, 3) {', 'if !orbit_ok(orbit, 3) { continue; }', 'if !used.contains(&p) && !overlaps_any(p, &selected, 3) {'].every(k => rs1.includes(k))
      && ['let mut items_matrix = Matrix::zeros(h, w);', 'if r >= h || c >= w || footprint_hits_wall(state, r, c, 1) {', 'place_resource_pull(&mut items_matrix, r, c);'].every(k => rs2.includes(k))
      && desktopRs.includes('fn set_window_theme(window: WebviewWindow, light: Option<bool>)') && desktopRs.includes('window.set_theme(light.map(|l| if l { Theme::Light } else { Theme::Dark }))')
      && bridge.includes('window.__tmxFollowSystem ? null : !!lightIcons')
      && ['window.__tmxFollowSystem = choice === \'system\';', 'mirrored: whole, mirroring: mode || \'none\'', 'Math.hypot(q[0] - r, q[1] - c) >= sep', 'if (S.layers.tiles) scheduleRender();'].every(k => app.includes(k))
      && wasm.length > 570000;
  })());
  check('3.36.0 缺陷修复锚点（旧墙残留 / 清空可撤销 / 资源读回 / 编号与队伍保持 / 混战路线 / 图层刷新）',
    ['async function finalizeOnEngine', 'function wallStateSig', 'async function stepBrush', 'function rehomeSpawns', 'function carryTeams', 'function manualTeam', 'async function syncSpawnsToEngine', 'const centers = Uint8Array.from(itemsRaw', 'taken.every(', 'if (!terrTimer) terrTimer', 'if (!routeTimer)', 'if (!symTimer)', '(a?.ffa && a.n >= 2)', 'function stopViewAnim'].every(k => app.includes(k))
    && !app.includes("await run('run_finalize', { blueprintXml: await blueprint() }, '正在重新生成 TMX…')"));
  check('3.34.0 成图地形真值与落点体检（水面 / 岩浆上的出生点与矿点修复）', await (async () => {
    const rs1 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/algorithms/placement.rs'), 'utf8');
    const rs2 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/pipeline.rs'), 'utf8');
    return ['async function finalTerrainFromTmx', 'function applyFinalTerrain', 'function groundFootprintOk',
      'async function patchTmxItemsRemove', 'async function repairGroundPlacements',
      'const fin = await finalTerrainFromTmx(S.lastTmx)', 'await repairGroundPlacements(s, S.lastTmx)',
      'async function patchTmxUnits(tmx, positions, snap = S.snapshot)'].every(k => app.includes(k))
      && rs1.includes('pub(crate) fn footprint_all_land(height_map: &Matrix, r: usize, c: usize) -> bool')
      && rs1.includes('height_map: &Matrix,')
      && rs2.includes('state.height_map = Some(height_map.clone())')
      && existsSync(resolve(PROJECT_ROOT, 'tools/placement-ground-test.js'));
  })());
  check('3.35.0 引擎语法修复 + WASM 重编译 + 确定性平滑 + 手动放置 3×3 校验 + 落点体检不误迁', await (async () => {
    const rs1 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/algorithms/placement.rs'), 'utf8');
    const rs2 = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/pipeline.rs'), 'utf8');
    const testSrc = await readFile(resolve(PROJECT_ROOT, 'tools/placement-ground-test.js'), 'utf8');
    const wasm = await readFile(resolve(ROOT, 'wasm-pkg/rust_map_gen_bg.wasm'));
    return !rs1.includes('let rr = r as isize + dr, cc = c as isize + dc;')
      && rs1.includes('if !footprint_all_land(height_map, r, c) {')
      && !rs2.includes('placement_protected')
      && rs2.includes('if !footprint_all_land(&height_map, row, col) {')
      && rs2.includes('state.height_map = Some(height_map.clone())')
      && wasm.length > 560000
      && ['const badRes = res.filter(p => !groundFootprintOk(s, p[0], p[1], 1));', 'const badCc = cc.filter(p => !groundFootprintOk(s, p[0], p[1], 1));',
        'Math.max(Math.abs(q[0] - r), Math.abs(q[1] - c)) > 4', 'if (pool && badRes.length) {', 'const noFalseMove = (before.cc.length + before.res.length > 0) || touched === 0;'].every(k => app.includes(k) || testSrc.includes(k))
      && !app.includes('function resTerrainValid');
  })());
  check('近家资源每出生点个数 2～20 连续可调（HTML 上限 / 偏好 / 配方码 / UI 事件一致）', await (async () => {
    return html.includes('<input id="nearResCount" type="number" value="2" min="2" max="20" inputmode="numeric">')
      && !html.includes('<select id="nearResCount">')
      && ['const NEAR_RES_PER_SPAWN_MIN = 2, NEAR_RES_PER_SPAWN_MAX = 20;',
        'clamp(Number(s.nearRes.perSpawn) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX)',
        'clamp(n.perSpawn | 0 || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX)',
        'd.near.perSpawn <= NEAR_RES_PER_SPAWN_MAX',
        "S.nearRes.perSpawn = clamp(Math.round(Number($('nearResCount').value)) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX)",
        "perSpawn: clamp(Number(d.near.perSpawn) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX)"].every(k => app.includes(k))
      && existsSync(resolve(PROJECT_ROOT, 'tools/near-res-tests/test_recipe_per_spawn.js'))
      && (await readFile(resolve(PROJECT_ROOT, 'tools/near-res-tests/run_all.js'), 'utf8')).includes("'test_recipe_per_spawn.js'");
  })());
  check('3.33.0 网格编辑器修复与完善（间隙落笔 / 预览增量更新 / 拖出清残留 / 形态模式 inert / 方格无障碍多语言）', await (async () => {
    const i18nSrc = await readFile(resolve(ROOT, 'i18n.js'), 'utf8');
    return ['function gridUpdatePreview()', 'S.gridPreviewCls', 'const next = new Set();', 'gridBody.inert = on', '按网格几何反推最近的格子', "if (e.pointerType !== 'touch') gridSetHover(gridCellFromPoint(e.clientX, e.clientY));"].every(k => app.includes(k))
      && css.includes('#gridSec.dimmed .grid-editor-controls') && css.includes('#gridSec.dimmed .grid-brush-label')
      && i18nSrc.includes('海岸线方格 (\\d+),(\\d+)：陆地');
  })());
  check('3.33.0 .gitignore 排除本地截图与隐私 / 签名文件', await (async () => {
    const gi = await readFile(resolve(PROJECT_ROOT, '.gitignore'), 'utf8');
    return ['.screenshots/', 'signing/', '*.jks', 'keystore.properties', 'local.properties'].every(k => gi.includes(k));
  })());
  check('3.32.0 起始建造者：5 份蓝图均含 starting_builders 瓦片集（firstgid 351 / 50 格），Rust 输出与 JS 写回均维护同队建造者', await (async () => {
    const bpOk = await Promise.all([1, 2, 3, 4, 5].map(async i => {
      const t = await readFile(resolve(ROOT, `blueprints/generator_blueprint${i}.tmx`), 'utf8');
      return t.includes('<tileset firstgid="351" name="starting_builders"') && t.includes('tilecount="50"') && (t.match(/<property name="unit" value="builder" \/>/g) || []).length === 50;
    }));
    const rs = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/algorithms/tmx.rs'), 'utf8');
    return bpOk.every(Boolean) && rs.includes('const BUILDER_FIRST_GID: i32 = 351') && rs.includes('add_starting_builders(&mut units_matrix, height_map, &items_matrix)') && rs.includes('fn command_center_team(gid: i32)') && rs.includes('fn find_builder_position(')
      && ['function buildBuilderMap', 'function findBuilderCell', 'const bm = buildBuilderMap(tmxHeadXml(xml))'].every(k => app.includes(k));
  })());
  check('3.31.0 可调海岸线网格编辑器（5–30 尺寸 / 画笔橡皮 / 悬停预览 / 撤销重做 / 格心采样缩放 / 配方码 v5）',
    ['const GRID_MIN = 5, GRID_MAX = 30', 'function gridFootprint', 'function gridPointerDown', 'function gridResize', 'const sample = i => Math.min(oldSize - 1, Math.floor((i + 0.5) * oldSize / size))', 'function gridUndo', 'function gridRedo', 'function gridClear', 'function syncGridUI', "u8(wide ? RECIPE_VERSION : (RECIPE_SHAPES_V4.includes(String(d.shape)) ? 4 : 3))", 'if (ver >= 5) {'].every(k => app.includes(k))
    && ['id="gridSize"', 'id="gridBrush"', 'id="gridErase"', 'id="gridBrushSize"', 'id="gridUndo"', 'id="gridRedo"', 'id="gridClear"'].every(k => html.includes(k))
    && ['--grid-size', '.cell.preview', '.cell.preview-erase', '.grid.compact'].every(k => css.includes(k)));
  check('3.31.0 引擎细分次数按种子网格尺寸计算（upscale_passes 替代固定表）', await (async () => {
    const rs = await readFile(resolve(PROJECT_ROOT, 'original-rust-map-gen/src/pipeline.rs'), 'utf8');
    return rs.includes('fn upscale_passes(seed_dimension: usize, min_dimension: usize)') && rs.includes('let num_upscales = upscale_passes(seed_dimension, min_dimension)') && !rs.includes('const UPSCALES:');
  })());
  const [gradleConfig, cargoConfig, cargoLock, tauriConfig] = await Promise.all([
    readFile(resolve(PROJECT_ROOT, 'app/build.gradle.kts'), 'utf8'),
    readFile(resolve(PROJECT_ROOT, 'desktop/Cargo.toml'), 'utf8'),
    readFile(resolve(PROJECT_ROOT, 'desktop/Cargo.lock'), 'utf8'),
    readFile(resolve(PROJECT_ROOT, 'desktop/tauri.conf.json'), 'utf8')
  ]);
  check('Android / Web / PC 的版本号一致', gradleConfig.includes('versionCode = 54') && gradleConfig.includes('versionName = "3.40.0-offline"') && cargoConfig.includes('version = "3.40.0"') && cargoLock.includes('name = "tmx-mapforge-desktop"\nversion = "3.40.0"') && tauriConfig.includes('"version": "3.40.0"'));
  const saveBlockStart = app.indexOf('async function saveProject(silent = false)');
  const saveBlockEnd = app.indexOf('let autoSaveTimer', saveBlockStart);
  const saveBlock = saveBlockStart >= 0 && saveBlockEnd > saveBlockStart ? app.slice(saveBlockStart, saveBlockEnd) : '';
  check('3.30.0 自动保存独立状态 / 失败可导出备份 / 恢复入口不被覆盖', html.includes('id="saveStatus"') && app.includes('function setSaveStatus') && app.includes("label: '导出备份'") && app.includes('草稿已自动保存') && css.includes('.save-status[data-state="error"]') && !!saveBlock && !saveBlock.includes("$('projectInfo').textContent") && app.includes('成功恢复后移除一次性「立即恢复」入口'));
  check('3.30.0 未处理脚本错误与异步拒绝有节流提示，且保留诊断上下文', app.includes("window.addEventListener('error'") && app.includes("window.addEventListener('unhandledrejection'") && app.includes('const runtimeDiagnostics ='));
  check('3.28.0 主题切换不使用整页 View Transition / 涟漪遮罩，连点由单计时器收尾', app.includes('let themeTransitionTimer = 0, themeTransitionToken = 0') && app.includes('let themeCycleTimer = 0, themeVisualInitialized = false') && app.includes('function applyThemeAnimated') && app.includes('renderMapImmediately()') && !app.includes('document.startViewTransition') && !app.includes('function themeWash') && css.includes('html.theme-switching body') && !css.includes('::view-transition-new(root)') && !css.includes('.theme-wash{'));
  // 3.26.0
  const i18nRes = await fetch(base + '/i18n.js'); const i18n = await i18nRes.text();
  // 3.27.0
  check('3.27.0 新增 4 套形态（模板定义 / 缩略图 / 配方码末尾追加 / 版本 4 只用于新形态）', ['atoll', 'delta', 'highland', 'wetland'].every(id => ts.includes(`id: '${id}'`) && ts.includes(`case '${id}':`) && existsSync(resolve(ROOT, 'shapes', id + '.png'))) && app.includes("'two_sides', 'atoll', 'delta', 'highland', 'wetland']") && app.includes('RECIPE_SHAPES_V4.includes(String(d.shape)) ? 4 : 3') && ts.includes('meta.fordCap'));
  check('3.27.0 新增 6 套主题（静态 3 + 动态 3）且有色板 / 深色按钮文字 / 暂停处理', ['ink', 'steel', 'mint', 'snow', 'neon', 'wheat'].every(t => css.includes(`body[data-theme="${t}"]`) && css.includes(`.tm-sw[data-sw="${t}"]`) && app.includes(`id: '${t}'`)) && css.includes('body:is([data-theme="snow"],[data-theme="neon"]) .primary') && css.includes('body.fx-off[data-fx="neon"] .fx-c::after{opacity:0!important}'));
  check('3.27.0 形态总览 / 种子收藏 / 新角标锚点', ['async function showShapeOverview', 'function toggleSeedFav', "id: 'overview'", 'e.stopPropagation(); select(tiles[i])'].every(k => app.includes(k)) && html.includes('id="shapeOverview"') && ['.ov-grid', '.fav-row', '.new-dot'].every(k => css.includes(k)) && i18n.includes('"形态总览"'));
  // 3.25.0：陆地比例按参照物调节（山湖 ↔ 中央湖、火山 ↔ 周围陆地、两岸 ↔ 中央水道），沿岸骨架随水体缩放
  check('3.26.0 多语言脚本可加载、在 app.js 之前引入、9 种语言', i18nRes.status === 200 && html.indexOf('src="i18n.js"') > 0 && html.indexOf('src="i18n.js"') < html.indexOf('src="app.js"') && ['zh-CN', 'zh-TW', "'en'", "'fr'", "'de'", "'ja'", "'ko'", "'ru'", "'es'"].every(k => i18n.includes(k)) && i18n.includes('MutationObserver'));
  check('3.26.0 逻辑不读取被翻译的界面文字（状态用 statusRaw）', app.includes('let statusRaw') && !app.includes("test($('status').textContent)"));
  check('3.26.0 新增 6 套主题（静态 3 + 动态 3）且有色板与暂停处理', ['sand', 'graphite', 'field', 'storm', 'firefly', 'sky'].every(t => css.includes(`body[data-theme="${t}"]`) && css.includes(`.tm-sw[data-sw="${t}"]`) && app.includes(`id: '${t}'`)) && css.includes('body.fx-off[data-fx="storm"] .fx-b{opacity:0!important}'));
  check('3.26.0 新旧对比 / 种子画廊 / 主题过渡 / 导入名称修复锚点', ['function showCompare', 'function stageCompare', 'function commitCompare', 'function showSeedGallery', 'function applyThemeAnimated', 'function releaseImportedName'].every(k => app.includes(k)) && ['id="cmpBtn"', 'id="shapeGallery"'].every(k => html.includes(k)) && ['.cmp-stage', '.gal-grid'].every(k => css.includes(k)) && app.includes('function applyThemeAnimated') && css.includes("最多支持 100 个"));
  check('3.25.0 模板定义比例参照物 / 沿岸骨架 / 熔岩流反函数', ["ref: '中央湖'", "ref: '火山（岩浆）'", "ref: '中央水道'", 'const RING = {', 'function radBlend', 'const flowInv = R =>', "hole = shape === 'volcano' ? T.LAVA : T.WATER"].every(k => ts.includes(k)));
  check('3.25.0 界面显示比例参照 / 配方码格式版本 3 并识别重做模板的旧码', html.includes('id="shapeLandRef"') && app.includes("$('shapeLandRef').textContent") && /const RECIPE_VERSION = [345]/.test(app) && app.includes('RECIPE_SHAPES_V3.includes(d.shape)'));
  // 3.24.1：全量审查修复锚点
  check('3.24.1 形态种子按生成器规则折叠 / 配方码格式版本 2 且识别旧版形态码', app.includes('TerrainShapes.normSeed(v)') && app.includes('RECIPE_VERSION : (RECIPE_SHAPES_V4.includes') && app.includes('(b[0] < 2 ||'));
  check('3.24.1 模板场与比例无关并缓存 / 参数 NaN 防护 / 对角对称步长', ts.includes('const FIELD_CACHE_MAX = 160000') && !ts.includes('waterFrac') && ts.includes('const unit = (v, def)') && ts.includes('const cellQ = cellMin / (fr.E * fr.E)'));
  check('3.24.1 陆地比例滑块说明语义', html.includes('只改变陆地的多少'));
  check('3.21.0 陆地占比全路径为 10～90', [
    "shapeState.land = clamp(+s.land, 10, 90)",
    "shapeState.land = clamp(Number($('shapeLand').value) || 50, 10, 90)",
    "shapeState.land = clamp(+p.shape.land, 10, 90)",
    "shapeState.land = clamp(+q.land, 10, 90)",
    'clamp(Math.round(Number(d.land) || 50), 10, 90)',
    'd.land >= 10 && d.land <= 90',
    '10 + Math.floor(Math.random() * 81)'
  ].every(k => app.includes(k)) && html.includes('id="shapeLand" type="range" min="10" max="90"'));
  // 3.24.0：模板层重写 —— 比例无关的陆地优先级场 + 精确选格；旧的 50% 基准图形态学缩放已移除。
  check('3.24.0 模板场 / 精确选格锚点存在', ['function templateFields', 'function setupTemplate', 'function selectLand', 'function categoriesFromFields', 'function frameOf', 'function mazeWallDist', 'function prepareShape', 'function finishShape', "const API = { VERSION: '1.4'"].every(k => ts.includes(k)));
  // 预览 ↔ 实际地图一致性：快速轮廓先出图、精确校准与生成同源、生成后卡片显示当前地图缩略图
  check('预览与生成同源（精确校准 / 当前地图缩略图 / 生成复用缓存）',
    ['function thumbFromBuild', "action === 'exact'", "action === 'preview'", 'thumb: { width: t.width'].every(k => ts.includes(k) || shapeWorker.includes(k)) &&
    ['function runExactPreview', 'const ShapeExactWorker = makeShapeRpc()', 'function makeThumb', 'queueShapePreview(0, { current: true })', 'shapeState.exactCache', 'ShapeExactWorker.reset()', 'function shapeKey'].every(k => app.includes(k)));
  check('3.24.0 生成流程：模板场只算一次、比例只驱动选格', ts.includes('const pr = prepareShape(o)') && ts.includes('const r = finishShape(pr, goal)') && ts.includes('const targetN = Math.round(clamp01(targetLand) * n)'));
  check('3.24.0 旧的基准图形态学缩放已移除', !['function adjustLandRatio', 'function heightMap', 'land: 0.5, shape: meta.id', 'protectedWater.fill(0)'].some(k => ts.includes(k)));
  check('3.24.0 双河 / 两岸不自动搭浅滩（结构水域贯通）', /id: 'river'[^\n]*bridge: false/.test(ts) && /id: 'two_sides'[^\n]*bridge: false/.test(ts));
  // 3.20.0：第十八轮审查修复 + 新功能
  check('3.20.0 修复锚点存在（未完成地图不写回出生点 / 导出补完或载入 / 载荷不混存 / 槽位可扩展判断 / FFA 全新布局从正上方编号）', ['function mapUnfinished', 'if (mapUnfinished()) return;', 'function finishRemainingSteps', "delete p.spawnPositions", 'function ccExtendableCap', '{ fresh: true }'].every(k => app.includes(k)));
  check('3.20.0 新功能锚点与控件存在（公平度微调 / 落点热力 / 对称修复）', ['function tuneFairness', 'function optimizeSpawnLayout', 'function mirrorGroups', 'function analyzeSpots', 'function repairSpawnSymmetry'].every(k => app.includes(k)) && ['id="spawnTune"', 'id="layerSpots"'].every(k => html.includes(k)) && ['.chip-spots', '.tune-btn', '.gauge-pop'].every(k => css.includes(k)));
  // 3.19.0：第十七轮审查修复 + 100 人 / 新预设 / FFA + 新功能
  check('3.19.0 修复锚点存在（半成品地图回滚 / 配方码以地图生成参数为准 / 引擎槽位上限）', ['function restoreAfterAbort', 'function recipeFrom', 'S.mapRecipe = recipeFrom(p, S.mapShape)', 'const ENGINE_MAX_CC = 50', 'function extendCcTileset'].every(k => app.includes(k)));
  check('3.19.0 出生点上限 100、预设去掉 25V25、新增 30V30 / 40V40 / 50V50 / FFA', app.includes('const MAX_SPAWN_POINTS = 100') && /id="players"[^>]*max="100"/.test(html) && !html.includes('value="25v25"') && ['30v30', '40v40', '50v50', 'ffa'].every(v => html.includes(`value="${v}"`)) && app.includes("'50v50': 100"));
  check('3.19.0 FFA 逻辑锚点存在（顺时针槽位 / FFA 公平度 / FFA 接敌 / 每人一色）', ['function orderClockwise', 'function ffaFairness', 'function rushAnalysisFFA', 'function teamColor', 'function onTeamModeChange'].every(k => app.includes(k)));
  check('3.19.0 新功能锚点与控件存在（对称检查 / 出生点巡视 / 玩家对比 / 涟漪）', ['function analyzeSymmetry', 'function tourSpawn', 'function playersHtml', 'function bindRipples', 'function flyViewTo'].every(k => app.includes(k)) && ['id="layerSymmetry"', 'id="tourBtn"', 'id="spawnCard"'].every(k => html.includes(k)) && ['.spawn-card', '.chip-sym', '.doc-players', '.ripple-box', 'body.ffa'].every(k => css.includes(k)));
  check('3.19.0 配方码预设表只在末尾追加（旧码可解）', app.includes("const RECIPE_PRESETS = ['1v1', '2v2', '3v3', '4v4', '5v5', '10v10', '20v20', '25v25', 'free', '30v30', '40v40', '50v50', 'ffa']"));
  check('3.18.0 修复锚点存在（图层 aria 同步 / 队伍号枚举上限钳制）', app.includes('function syncLayerAria') && app.includes('Math.min(MAX_SPAWN_POINTS - 1'));
  check('3.18.0 无障碍状态存在（图层 role="switch" / 标签页 aria-selected）', html.includes('role="switch"') && html.includes('aria-selected="true"'));
  check('3.17.0 新功能锚点存在（配方码 / 体检徽章 / 放大镜 / 专注模式 / 视图截图 / 生成取消还原）', ['function encodeRecipe', 'function decodeRecipe', 'function runHealthBadge', 'function drawLoupe', 'function setFocusMode', 'function saveViewShot', 'function restoreEditorState', 'function themeGridMove'].every(k => app.includes(k)));
  check('3.17.0 新控件存在', ['id="recipeCopy"', 'id="recipePaste"', 'id="healthBadge"', 'id="loupe"', 'id="focusBtn"', 'id="focusExit"', 'id="shotBtn"'].every(k => html.includes(k)));
  check('3.17.0 近家资源距离输入框上限与代码一致（120 / 160）', /id="nearResMin"[^>]*max="120"/.test(html) && /id="nearResMax"[^>]*max="160"/.test(html));
  check('样式包含 3.17.0 新组件且专注模式列宽只在桌面布局生效', css.includes('.health-badge') && css.includes('.loupe') && css.includes('.focus-pill') && /@media\(min-width:901px\)\{\s*body\.focus-mode main\{grid-template-columns:0 1fr\}/.test(css));
  check('3.16.0 主题模块存在（选择面板 / 昼夜流转 / 旧版下标迁移）', app.includes('function openThemeMenu') && app.includes('THEME_CYCLE') && app.includes('LEGACY_THEME_ORDER'));
  check('3.16.0 主题面板与动态背景图层存在', html.includes('id="themeMenu"') && html.includes('class="theme-fx"'));
  check('样式包含 5 套动态主题且有「减少动态效果」处理', ['aurora','ember','nebula','tide','sakura'].every(t => css.includes(`body[data-theme="${t}"]`)) && css.includes('body.fx-off'));
  check('3.15.0 新逻辑锚点存在（命令面板 / 地形剖面 / 起名 / Toast 撤销校验）', app.includes('function openCmdk') && app.includes('function measureProfile') && app.includes('function rollMapName') && app.includes('function spawnUndoAction'));
  check('3.15.0 新控件与图标存在', html.includes('id="cmdk"') && html.includes('id="measureProfile"') && html.includes('id="nameDice"') && html.includes('icons/icon-192.png'));
  check('样式包含 3.15.0 新增模块', css.includes('.cmdk-card') && css.includes('.measure-profile') && css.includes('.name-dice'));
  check('地图体检控件存在', html.includes('id="mapDoctor"'));
  check('惊喜生成控件存在', html.includes('id="surprise"'));
  check('历史快照控件存在', html.includes('id="histOpen"'));
  check('样式包含减少动态效果支持', css.includes('prefers-reduced-motion: reduce'));
  check('测距按钮 / 密度提示 / 抽屉关闭条存在', html.includes('id="measureBtn"') && html.includes('id="densityHint"') && html.includes('id="drawerClose"'));
  check('3.14.0 新逻辑锚点存在（mutateTmx / 候选导出 / 分享）', app.includes('async function mutateTmx') && app.includes('exportCandidatesZip') && app.includes('function shareAction'));
  check('样式包含 3.14.0 新增模块', css.includes('.map-panel.no-map .minimap-wrap') && css.includes('.density-hint') && css.includes('.hist-pin'));
  check('Worker 脚本可加载', workerRes.status === 200 && worker.length > 100);
  check('形态 Worker 脚本可加载', shapeWorkerRes.status === 200 && shapeWorker.length > 100);
  check('WASM 资源可加载且 MIME 正确', wasmRes.status === 200 && wasmRes.headers.get('content-type')?.includes('application/wasm'));
  check('路径穿越请求被拒绝', traversalRes.status === 403);
} catch (e) {
  check(`测试执行无异常（${e?.message || e}）`, false);
} finally {
  await new Promise(resolveClose => server.close(resolveClose));
}
console.log(failed === 0 ? '\nSTATIC SMOKE TEST PASSED' : `\nSTATIC SMOKE TEST FAILED (${failed})`);
process.exitCode = failed === 0 ? 0 : 1;
