#!/usr/bin/env python3
"""
TMX MapForge Offline · 真实浏览器回归测试（3.14.0 新增，3.15.0 扩充第 9 节，3.16.0 扩充第 10 节：动态主题，
3.17.0 扩充第 11 节：第十五轮审查修复 + 配方码 / 实时体检徽章 / 触屏放大镜 / 专注模式 / 视图截图；3.28.0 扩充第 16 节主题快速连切回归；
3.31.0 扩充第 17 节可调海岸线网格编辑器；3.32.0 扩充第 18 节起始建造者；3.33.0 扩充第 19 节网格编辑器修复 / 多语言 / 手机布局 / 50+ 人边界；
3.35.0 扩充第 20 节 WASM 引擎重编译 / 落点体检不误迁合法落点 / 同种子地形确定性；
3.36.0 扩充第 21 节 旧墙残留 / 清空可撤销 / 资源读回 / 编号与队伍保持 / 实景贴图 / 镜像联动等；
3.37.0 扩充第 22 节 补位间距 / 镜像批量参数 / PC 跟随系统标记；
3.38.0 扩充第 23 节 资源点编辑与撤销 / 换图前备份 / 草稿保护 / 坐标跳转与标尺 / 二维码等；
3.39.0 扩充第 24 节 导入地图资源点镜像删除一致性 / 草稿卡片收起 / 二维码错误提示；
3.40.0 扩充第 25 节 审查修复（跨地图 TMX 污染 / 未写入 TMX 的编辑被静默丢弃 / 历史索引 / 换图途中保存草稿 / 视图被重置等）、第 26 节 分步编辑进度 / 多边形顶点拖动）

用 Playwright + Chromium 加载 assets 目录里的真实前端，点击真实按钮、跑真实的 WASM 引擎，
断言 3.14.0 修复的缺陷与新增功能。与 tools/smoke-test.mjs（只检查静态资源）互补。

依赖：pip install playwright；优先自动使用系统 Chromium，找不到时使用 Playwright 管理的 Chromium（可通过 CHROMIUM_EXECUTABLE 指定路径）
用法：python3 tools/browser-tests/run.py          （自动在随机端口起一个静态服务器，不需要手动启动）
      ONLY=11 python3 tools/browser-tests/run.py （3.17.0：只跑第 11 节，调试新用例时省时间）
退出码：全部通过为 0，否则为 1。
说明：这是桌面 Chromium 测试，不等价于 Android WebView / Tauri WebView 真机测试。
"""
import asyncio, http.server, socketserver, threading, sys, os, json, zipfile, tempfile, shutil
from functools import partial
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'app', 'src', 'main', 'assets'))
FAILED = []

def check(name, ok, extra=''):
    print(('ok   : ' if ok else 'FAIL : ') + name + (f'  [{extra}]' if extra and not ok else ''))
    if not ok: FAILED.append(name)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.js': 'text/javascript'}

def serve():
    srv = socketserver.TCPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

MOCK_ANDROID = """
window.__shareCalls=[];window.AndroidBridge={_list:[],_n:0,sessions:{},
 resetShareList(){this._list=[];window.__shareCalls.push('reset')},canShare(){return this._list.length>0},
 shareSaved(){window.__shareCalls.push('share:'+this._list.length);return this._list.length>0},
 beginSave(n){const id='s'+(++this._n);this.sessions[id]=n;return id},appendChunk(){return true},
 finishSave(id){const n=this.sessions[id];this._list.push(n);return 'ok:'+n+'|downloads'},setKeepScreenOn(){},setSystemBars(){}};
"""

async def new_page(browser, url, mock=False, w=1366, h=860, touch=False):
    ctx = await browser.new_context(viewport={'width': w, 'height': h}, accept_downloads=True, has_touch=touch, locale='zh-CN')  # 3.26.0：界面会按系统语言自动选择，测试固定简体中文
    if mock: await ctx.add_init_script(MOCK_ANDROID)
    pg = await ctx.new_page()
    pg.errors = []
    pg.on('pageerror', lambda e: pg.errors.append(str(e)))
    pg.on('console', lambda m: pg.errors.append(m.text) if m.type == 'error' else None)
    await pg.goto(url)
    await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000)
    await pg.wait_for_timeout(400)
    return pg

async def settle(pg, t=120000):
    try: await pg.wait_for_function("!document.getElementById('busy').hidden", timeout=2500)
    except Exception: pass
    await pg.wait_for_function("document.getElementById('busy').hidden && !window.__tmx.S.locked", timeout=t)
    await pg.wait_for_timeout(250)

async def gen(pg, js=False, **kw):
    await pg.evaluate("""(a)=>{const set=(id,v)=>{if(v==null)return;const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
      set('width',a.w);set('height',a.w);set('players',a.players);set('mirror',a.mirror);set('resources',a.res)}""", kw)
    if js: await pg.evaluate("document.getElementById('generate').click()")  # 手机：按钮在关闭的抽屉里，点不到
    else: await pg.click('#generate')
    await pg.wait_for_timeout(350)
    if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
        await pg.click('#modal .modal-actions button:last-child')  # 「重新生成地图？」确认框：备份并重新生成
    await settle(pg)

async def layout_stable(pg, sel='#map', t=3000):
    """等元素尺寸连续 3 帧不变（专注模式等布局过渡结束），不用固定等待时间"""
    await pg.wait_for_function("""(sel)=>{const e=document.querySelector(sel);const r=e.getBoundingClientRect();const k=r.width+'x'+r.height;
      window.__ls=window.__ls||{k:'',n:0};if(window.__ls.k===k)window.__ls.n++;else window.__ls={k,n:0};return window.__ls.n>=3}""", arg=sel, timeout=t, polling='raf')
    await pg.evaluate("window.__ls=null")

async def sec11(b, base):
    # —— 11. 3.17.0：第十五轮审查修复 + 新功能 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    await gen(pg, w=140, players=10, mirror='vertical', res=12)
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    # 11a 连续两次删除同一序号的玩家：两条提示各自独立，最新一条的「撤销」可用
    r = await pg.evaluate("""(()=>{const T=window.__tmx;const n0=T.currentSpawns().length;T.removeSpawnIndex(0);T.removeSpawnIndex(0);
      const ts=[...document.querySelectorAll('#toastBox .toast')].filter(t=>/已删除玩家 1/.test(t.textContent));
      const n1=T.currentSpawns().length;ts[ts.length-1]?.querySelector('.toast-act')?.click();return [n0,n1,T.currentSpawns().length,ts.length]})()""")
    check('11a 连续删除同一序号玩家：两条「撤销」提示不合并，最新一步可从提示条撤销（修复）', r[3] == 2 and r[2] == r[1] + 1, str(r))
    # 11b 取消生成：队伍分配 / 撤销记录 / 近家资源标记原样保留
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    before = await pg.evaluate("""(()=>{const T=window.__tmx,S=T.S;const k=T.currentSpawns()[0];S.teamOverrides.set(k[0]+','+k[1],'B');T.S.__snap=S.snapshot;
      return {hist:S.history.length,sh:S.spawnHistory.length,team:S.teamOverrides.size,near:S.nearResKeys.size,spawns:JSON.stringify(T.currentSpawns())}})()""")
    await pg.evaluate("(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',700);s('height',700)})()")  # 700² < LARGE_MAP_AREA：走 quick_generate 单步路径
    await pg.click('#generate'); await pg.wait_for_timeout(300)
    if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
        await pg.click('#modal .modal-actions button:last-child')
    await pg.wait_for_function("!document.getElementById('busy').hidden", timeout=10000)
    await pg.wait_for_timeout(200)
    await pg.click('#busyCancel')
    await pg.wait_for_function("document.getElementById('busy').hidden && !window.__tmx.S.locked", timeout=30000)
    after = await pg.evaluate("""(()=>{const T=window.__tmx,S=T.S;return {hist:S.history.length,sh:S.spawnHistory.length,team:S.teamOverrides.size,near:S.nearResKeys.size,
      spawns:JSON.stringify(T.currentSpawns()),same:S.snapshot===S.__snap}})()""")
    check('11b 取消生成后：队伍分配 / 撤销记录 / 近家资源标记 / 出生点原样保留（修复）', after['same'] and all(after[k] == before[k] for k in before), f'{before} → {after}')
    await pg.evaluate("(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',140);s('height',140)})()")
    await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000)
    # 11c 测距模式下右键出生点：只清除测量，不删除出生点
    await pg.evaluate("window.__tmx.fitView ? 0 : 0"); await pg.keyboard.press('f'); await pg.wait_for_timeout(700)
    sp = await pg.evaluate("window.__tmx.currentSpawns()")
    pos = await pg.evaluate(f"(()=>{{const S=window.__tmx.S,cv=document.getElementById('map').getBoundingClientRect();return [cv.left+S.view.x+({sp[0][1]}+.5)*S.view.zoom,cv.top+S.view.y+({sp[0][0]}+.5)*S.view.zoom]}})()")
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    await pg.evaluate("window.__tmx.setMeasure(true)")
    await pg.mouse.click(*pos); await pg.wait_for_timeout(100)
    had = await pg.evaluate("!!window.__tmx.measure.a")
    await pg.mouse.click(*pos, button='right'); await pg.wait_for_timeout(250)
    r = await pg.evaluate("[window.__tmx.currentSpawns().length, !!window.__tmx.measure.a, window.__tmx.measure.on]")
    check('11c 测距模式下右键出生点：清除测量而不是删除出生点（修复）', had and r == [len(sp), False, True], f'{had} {r}')
    # 11d 恢复默认 / 新建项目后测距模式退出
    await pg.mouse.click(*pos); await pg.wait_for_timeout(80)
    await pg.evaluate("window.__tmx.resetAll({keepParams:true})"); await pg.wait_for_timeout(200)
    r = await pg.evaluate("[window.__tmx.measure.on, !!window.__tmx.measure.a, document.getElementById('measureBtn').classList.contains('active'), document.getElementById('mapPanel').classList.contains('measuring')]")
    check('11d 清空地图后测距模式自动退出（按钮 / 十字光标 / 测量点都复位）（修复）', r == [False, False, False, False], str(r))
    # 11e 历史面板：删除的二次确认点「取消」后回到列表
    await gen(pg, w=100, players=4, mirror='vertical')
    await pg.evaluate("void window.__tmx.showHistory()"); await pg.wait_for_timeout(700)  # 不等待返回的 Promise（它要等对话框关闭）
    await pg.click('.hist-row:first-child .hist-del'); await pg.wait_for_timeout(350)
    t1 = await pg.inner_text('#modalTitle')
    await pg.click('#modal .modal-actions button:first-child'); await pg.wait_for_timeout(700)
    t2 = await pg.evaluate("[document.getElementById('modalTitle').textContent, document.getElementById('modal').classList.contains('show'), document.querySelectorAll('.hist-row').length]")
    check('11e 历史面板：删除确认点「取消」后回到历史列表，而不是整个面板消失（修复）', t1 == '删除历史快照' and t2[0] == '版本历史' and t2[1] and t2[2] >= 1, f'{t1} {t2}')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    # 11f 主题面板上下键按真实网格移动
    await pg.click('#themeToggle'); await pg.wait_for_timeout(400)
    r = await pg.evaluate("""(()=>{const m=document.getElementById('themeMenu'),g=[...m.querySelectorAll('.tm-grid')].map(x=>[...x.querySelectorAll('[data-theme-id]')]);
      const press=(el,k)=>{el.focus();el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));return document.activeElement.dataset.themeId};
      // 3.26.0：分组数量改为 6 / 8 / 2，按网格几何断言（与具体数量无关）：跨组保持同一列，目标列不存在时取最后一个
      const id=(gi,i)=>g[gi][i].dataset.themeId, L0=g[0].length, L1=g[1].length, last0=Math.floor((L0-1)/3)*3, last1=Math.floor((L1-1)/3)*3;
      return [press(g[0][last0+1],'ArrowDown'), id(1,1), press(g[1][2],'ArrowUp'), id(0,Math.min(last0+2,L0-1)), press(g[1][last1],'ArrowDown'), id(2,0), press(g[2][1],'ArrowUp'), id(1,Math.min(last1+1,L1-1)), press(g[1][1],'ArrowDown'), id(1,4)]})()""")
    check('11f 主题面板 ↑↓：跨组保持同一列、组内移动一行（3.26.0 起按网格几何断言）', r[0] == r[1] and r[2] == r[3] and r[4] == r[5] and r[6] == r[7] and r[8] == r[9], str(r))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    # 11g 焦点在方向菜单里时，字母快捷键不作用到画布
    # 桌面浏览器没有屏幕方向桥接，菜单默认隐藏：这里直接显示菜单并把焦点放进去（只验证键盘守卫）
    await pg.evaluate("(()=>{document.querySelector('.orient-wrap').removeAttribute('hidden');const m=document.getElementById('orientMenu');m.hidden=false;m.classList.add('show');m.querySelector('[data-orient]').focus()})()")
    t0 = await pg.evaluate("window.__tmx.S.layers.territory")
    await pg.keyboard.press('t'); await pg.wait_for_timeout(150)
    r = await pg.evaluate("[window.__tmx.S.layers.territory, !!document.activeElement.closest('#orientMenu')]")
    check('11g 焦点在屏幕方向菜单里时按 T 不切换领地图层（修复）', r[0] == t0 and r[1], str(r))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('.orient-wrap').setAttribute('hidden','')")
    # 11h 关闭自动保存后，已排队的保存不再写入
    r = await pg.evaluate("""(async()=>{const T=window.__tmx;document.getElementById('projectInfo').textContent='MARK';
      T.removeSpawnIndex(0);document.getElementById('autoSaveToggle').click();await new Promise(r=>setTimeout(r,2100));
      const txt=document.getElementById('projectInfo').textContent;document.getElementById('autoSaveToggle').click();return [txt,T.S.autoSave]})()""")
    check('11h 关闭自动保存后，排队中的那次保存不再写入（修复）', r[0] == 'MARK' and r[1], str(r))
    # 11i 近家资源距离输入框上限与代码一致
    r = await pg.evaluate("[document.getElementById('nearResMin').max, document.getElementById('nearResMax').max]")
    check('11i 近家资源距离输入框上限 = 代码限制 120 / 160（修复）', r == ['120', '160'], str(r))
    # 11j 配方码：往返一致、校验防篡改、夹在聊天文字里可识别
    r = await pg.evaluate("""(()=>{const T=window.__tmx;const d=T.recipeData(),c=T.encodeRecipe(d),x=T.decodeRecipe('来试试这张图 '+c+' 很好玩');
      const bad=c.slice(0,-3)+(c.slice(-3,-2)==='A'?'B':'A')+c.slice(-2);const y=T.decodeRecipe(bad),z=T.decodeRecipe('TMX1-abc');
      const xd={...x.data};delete xd.legacyShape;delete xd.legacyFrom; // 3.24.1 起解码结果带旧码标记（3.26.0：当前码只有 legacyShape=false）
      return {len:c.length,same:JSON.stringify(xd)===JSON.stringify({...d,grid:d.grid.map(r=>r.map(Number))}),noLegacy:x.data.legacyShape===false&&!('legacyFrom' in x.data),bad:!!y.error,trunc:!!z.error,code:x.code===c}})()""")
    check('11j 配方码：往返一致 / 夹在聊天文字里可识别 / 改动一个字符即校验失败 / 当前码不带旧版标记', r['same'] and r['noLegacy'] and r['bad'] and r['trunc'] and r['code'] and r['len'] <= 50, str(r))
    # 11k 配方码：形态模式下对方套用后生成的地形完全一致
    await pg.evaluate("(()=>{const T=window.__tmx;T.selectShape('island');document.getElementById('shapeSeed').value='24680'})()")
    await gen(pg, w=120, players=4, mirror='vertical')
    h1 = await pg.evaluate("(()=>{const m=window.__tmx.getMatrix('height_map');return JSON.stringify(m).length+':'+JSON.stringify(m).split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,0)})()")
    code = await pg.evaluate("window.__tmx.encodeRecipe()")
    await pg.evaluate("(()=>{const T=window.__tmx;T.selectShape('classic');document.getElementById('shapeSeed').value='';const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',200);s('height',200);s('players',8);s('tileset',2)})()")
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    await pg.evaluate(f"void window.__tmx.pasteRecipe({json.dumps('分享配方：' + code)})"); await pg.wait_for_timeout(400)
    pv = await pg.inner_text('#recipePreview')
    await pg.click('#modal .modal-actions button:last-child')
    await pg.wait_for_timeout(300)
    if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
        await pg.click('#modal .modal-actions button:last-child')
    await settle(pg)
    h2 = await pg.evaluate("(()=>{const m=window.__tmx.getMatrix('height_map');return JSON.stringify(m).length+':'+JSON.stringify(m).split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,0)})()")
    w2 = await pg.evaluate("[+document.getElementById('width').value, window.__tmx.shapeState.id, window.__tmx.currentSpawns().length]")
    check('11k 配方码「套用并生成」：参数还原，形态模式下地形与原图完全一致', pv.startswith('✓') and w2 == [120, 'island', 4] and h1 == h2, f'{pv} {w2} {h1} {h2}')
    # 11l 实时体检徽章：自动出现、分数与体检一致，点击打开体检
    await pg.wait_for_function("!document.getElementById('healthBadge').hidden && window.__tmx.health.score!=null", timeout=8000)
    await pg.wait_for_timeout(600)
    r = await pg.evaluate("[window.__tmx.health.score, window.__tmx.analyzeMap().score, +document.querySelector('#healthBadge .hb-num').textContent]")
    # 3.40.0：徽章 0.9 秒防抖后等浏览器空闲（最多再等 1.5 秒）才计算，固定等 2.2 秒在慢机器上会偶发失败；改为等它真正刷新
    sig = await pg.evaluate("window.__tmx.health.sig"); await pg.evaluate("window.__tmx.removeSpawnIndex(0)")
    await pg.wait_for_function("s=>window.__tmx.health.sig!==''&&window.__tmx.health.sig!==s", arg=sig, timeout=8000); await pg.wait_for_timeout(150)
    r2 = await pg.evaluate("[window.__tmx.health.score, window.__tmx.analyzeMap().score, document.querySelector('#healthBadge .hb-delta').textContent]")
    await pg.click('#healthBadge')
    # 3.26.0：体检弹窗异步打开，负载高时 500ms 内可能还没出现 —— 等它真正显示，避免 Esc 早于弹窗导致后续用例被遮挡
    await pg.wait_for_function("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')", timeout=15000)
    t = await pg.inner_text('#modalTitle')
    ok_delta = (r2[0] == r[0] and r2[2] == '') or (r2[0] != r[0] and r2[2] == ('▲' if r2[0] > r[0] else '▼') + str(abs(r2[0] - r[0])))
    check('11l 实时体检徽章：自动评分与体检一致，编辑后自动刷新并显示涨跌，点击打开体检', r[0] == r[1] == r[2] and r2[0] == r2[1] and ok_delta and t == '地图体检', f'{r} {r2} {t}')
    await pg.keyboard.press('Escape')
    await pg.wait_for_function("document.getElementById('modal').hidden", timeout=5000)
    # 11m 当前视图截图：下载 PNG
    async with pg.expect_download() as dl: await pg.click('#shotBtn')
    d = await dl.value; path = os.path.join(tempfile.gettempdir(), 'view_shot.png'); await d.save_as(path)
    sig = open(path, 'rb').read(8)
    check('11m 当前视图截图：保存为 PNG（文件名含 _view_）', sig == bytes([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) and '_view_' in d.suggested_filename, d.suggested_filename)
    # 11n 专注模式：Z 进入 → 画布铺满窗口；Esc 退出 → 恢复侧栏
    await pg.keyboard.press('z'); await layout_stable(pg)
    r = await pg.evaluate("(()=>{const m=document.getElementById('map').getBoundingClientRect(),t=document.querySelector('.topbar').getBoundingClientRect();return [document.body.classList.contains('focus-mode'),Math.round(m.width),Math.round(m.height),innerWidth,innerHeight,Math.round(t.bottom)]})()")
    check('11n 专注模式（Z）：侧栏与顶栏收起，画布铺满窗口', r[0] and r[1] >= r[3] - 2 and r[2] >= r[4] - 2 and r[5] <= 1, str(r))
    await pg.keyboard.press('Escape'); await layout_stable(pg)
    r = await pg.evaluate("[document.body.classList.contains('focus-mode'), Math.round(document.getElementById('sidebar').getBoundingClientRect().width)]")
    check('11n Esc 退出专注模式，侧栏恢复', not r[0] and r[1] >= 300, str(r))
    # 11o 命令面板能找到新命令
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(250)
    await pg.fill('#cmdkInput', 'pfm'); await pg.wait_for_timeout(150)
    items = await pg.evaluate("[...document.querySelectorAll('.cmdk-item .cmdk-t')].map(e=>e.textContent)")
    await pg.keyboard.press('Escape')
    check('11o 命令面板：拼音首字母 pfm 找到「复制配方码」「使用配方码」', any('复制配方码' in x for x in items) and any('使用配方码' in x for x in items), str(items[:4]))
    check('3.17.0 桌面测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

    # 11p 手机：触屏放大镜 + 专注模式不再整屏空白
    pg = await new_page(b, base, w=360, h=740, touch=True)
    await pg.evaluate("document.getElementById('animToggle').click()")
    await gen(pg, js=True, w=100, players=4, mirror='vertical')
    await pg.wait_for_timeout(800)
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    sp = await pg.evaluate("window.__tmx.currentSpawns()")
    r = await pg.evaluate(f"""(async()=>{{const S=window.__tmx.S,cv=document.getElementById('map'),R=cv.getBoundingClientRect();
      const x=R.left+S.view.x+({sp[0][1]}+.5)*S.view.zoom,y=R.top+S.view.y+({sp[0][0]}+.5)*S.view.zoom;
      const ev=(t,dx)=>cv.dispatchEvent(new PointerEvent(t,{{pointerId:7,pointerType:'touch',isPrimary:true,clientX:x+dx,clientY:y,bubbles:true,button:0,buttons:t==='pointerup'?0:1}}));
      const fr=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      ev('pointerdown',0);await fr();ev('pointermove',12);await fr();ev('pointermove',24);await fr();await new Promise(r=>setTimeout(r,260));
      const L=document.getElementById('loupe'),lr=L.getBoundingClientRect(),px=L.getContext('2d').getImageData(L.width/2|0,4,1,1).data;
      const out={{on:window.__tmx.loupe.on,shown:L.classList.contains('show')&&!L.hidden,above:(lr.bottom<y)||(L.classList.contains('below')&&lr.top>y),alpha:px[3]}};
      ev('pointerup',24);await new Promise(r=>setTimeout(r,300));out.off=!window.__tmx.loupe.on&&L.hidden;return out}})()""")
    check('11p 手机：拖动出生点时在手指上方显示放大镜，抬起后消失', r['on'] and r['shown'] and r['above'] and r['alpha'] == 255 and r['off'], str(r))
    await pg.evaluate("window.__tmx.setFocusMode(true)"); await layout_stable(pg)
    r = await pg.evaluate("""(()=>{const c=document.getElementById('map'),R=c.getBoundingClientRect(),S=window.__tmx.S;const [rows,cols]=window.__tmx.dims();
      const x=Math.round((S.view.x+cols/2*S.view.zoom)*c.width/R.width),y=Math.round((S.view.y+rows/2*S.view.zoom)*c.height/R.height);
      const p=c.getContext('2d').getImageData(x,y,1,1).data;return [Math.round(R.width),Math.round(R.height),innerWidth,innerHeight,p[3],getComputedStyle(document.getElementById('focusExit')).display]})()""")
    check('11p 手机专注模式：画布铺满整屏且地图正常绘制（修复首版整屏空白），显示「退出专注」胶囊', r[0] == r[2] and r[1] >= r[3] - 2 and r[4] == 255 and r[5] != 'none', str(r))
    await pg.tap('#focusExit'); await layout_stable(pg)
    check('11p 点「退出专注」胶囊恢复正常布局', not await pg.evaluate("document.body.classList.contains('focus-mode')"))
    check('3.17.0 手机测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec12(b, base):
    # —— 12. 3.19.0：第十七轮审查修复 + 100 人 / 新预设 / 自由混战 + 对称检查 / 巡视 / 玩家对比 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    T = "window.__tmx"
    # 12a 多步生成（大地图 4 步）中途取消：整张回滚到生成前的地图，导出的 TMX 不被「0 个出生点」覆盖
    await gen(pg, w=120, players=4, mirror='vertical', res=8)
    # 3.40.0：先写回出生点再读长度。生成前的备份会写回一次，约 2% 的地图写回后压缩长度会变几个字节，旧写法因此偶发失败
    await pg.evaluate(f"{T}.syncTmxUnits()")
    before = await pg.evaluate(f"[{T}.S.snapshot.meta.width, {T}.S.lastTmx.length, {T}.currentSpawns().map(p=>p.join(',')).join(';')]")
    await pg.evaluate("(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',800);s('height',800)})()")
    await pg.evaluate("document.getElementById('generate').click()")
    await pg.wait_for_timeout(300)
    if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
        await pg.click('#modal .modal-actions button:last-child')
    await pg.wait_for_function("document.getElementById('busyStage').textContent==='2/4'", timeout=90000)
    await pg.evaluate("document.getElementById('busyCancel').click()")
    await settle(pg)
    after = await pg.evaluate(f"[{T}.S.snapshot.meta.width, {T}.S.lastTmx.length, {T}.currentSpawns().map(p=>p.join(',')).join(';'), {T}.S.snapshotEpoch === {T}.S.engineEpoch, document.getElementById('export').disabled]")
    check('大地图分步生成第 2 步取消：画布与出生点回滚到生成前的地图（修复：半成品 + 旧 TMX 错配）', after[0] == before[0] and after[1] == before[1] and after[2] == before[2], f'{before} → {after}')
    check('回滚后旧地图不再被当作引擎可分步编辑（引擎状态已变）、导出仍可用', after[3] is False and after[4] is False, str(after))
    await pg.evaluate(f"{T}.syncTmxUnits()"); await pg.wait_for_timeout(400)
    rb = await pg.evaluate(f"(async()=>{{const t=await {T}.parseTmx({T}.S.lastTmx);return t.positions.length}})()")
    check('回滚后导出的 TMX 仍有原来的 4 个出生点', rb == 4, str(rb))
    sc = await pg.evaluate(f"(()=>{{const r={T}.analyzeSymmetry();return [r.mode, r.counts.land + r.counts.wall, r.spawnsOff.length]}})()")
    check('对称检查无误报：引擎生成的 Y 轴对称地图不标出任何成片差异（平滑造成的细边被开运算滤掉）', sc == ['vertical', 0, 0], str(sc))
    # 12b 配方码以「地图生成时的参数」为准：生成后改宽度，配方码不变
    rc1 = await pg.evaluate(f"{T}.encodeRecipe({T}.recipeData())")
    await pg.evaluate("(()=>{const e=document.getElementById('width');e.value=200;e.dispatchEvent(new Event('change',{bubbles:true}))})()")
    rc2 = await pg.evaluate(f"[{T}.encodeRecipe({T}.recipeData()), {T}.decodeRecipe({T}.encodeRecipe({T}.recipeData())).data.w]")
    check('生成后改界面宽度：配方码仍是这张地图的（修复：混用地图 / 界面参数）', rc1 == rc2[0] and rc2[1] == 120, f'{rc2[1]}')
    pj = await pg.evaluate(f"(()=>{{const c={T}.mapRecipeCode();return !!c && c===\"{rc1}\"}})()")
    check('项目载荷中带有当前地图的配方码', pj)
    # 12c 新预设与出生点上限
    opts = await pg.evaluate("[...document.getElementById('gamePreset').options].map(o=>o.value)")
    check('预设：去掉 25V25，新增 30V30 / 40V40 / 50V50 / 自由混战', '25v25' not in opts and all(v in opts for v in ['30v30','40v40','50v50','ffa']), str(opts))
    await pg.select_option('#gamePreset', '50v50'); await pg.wait_for_timeout(200)
    check('选 50V50 → 出生点数量 100', await pg.evaluate("document.getElementById('players').value") == '100')
    old = await pg.evaluate(f"(()=>{{const d={T}.recipeData();d.preset='25v25';d.pl=50;const c={T}.encodeRecipe(d);{T}.applyRecipe({T}.decodeRecipe(c).data);return [document.getElementById('gamePreset').value, document.getElementById('players').value]}})()")
    check('旧配方码里的 25V25 套用后落到「自由配置」、人数 50（下拉框不空白）', old == ['free', '50'], str(old))
    # 12d 100 人地图：引擎布 50 个，JS 补齐；导出时自动补 51～100 号指挥中心瓦片，读回校验通过
    await gen(pg, w=700, players=100, mirror='vertical', res=60)
    n100 = await pg.evaluate(f"{T}.currentSpawns().length")
    check('100 人地图：出生点放满 100 个（超出引擎 50 槽位的部分由 JS 补齐）', n100 == 100, str(n100))
    await pg.evaluate(f"{T}.syncTmxUnits()"); await pg.wait_for_function(f"!{T}.S.unitsDirty", timeout=60000); await pg.wait_for_timeout(600)
    v = await pg.evaluate(f"(async()=>{{const t=await {T}.parseTmx({T}.S.lastTmx);const cc={T}.ccMapFor({T}.S.lastTmx);const sp={T}.currentSpawns();return [cc.capacity, t.positions.length, t.positions.every((p,i)=>p[0]===sp[i][0]&&p[1]===sp[i][1]), {T}.S.slotVerified]}})()")
    check('导出 TMX：指挥中心槽位扩展到 100，100 个出生点按 team 0～99 写入且读回顺序一致', v == [100, 100, True, True], str(v))
    ex = await pg.evaluate(f"(()=>{{const x=new TextDecoder().decode({T}.S.lastTmx.subarray(0,400000));const m=x.match(/<tileset\\b[^>]*name=\"50pCommandCenter_ext1\"[^>]*>/);return m?m[0]:''}})()")
    check('扩展瓦片集追加在末尾（firstgid 不与已有瓦片冲突）', 'firstgid="' in ex and int(ex.split('firstgid="')[1].split('"')[0]) > 335, ex[:120])
    # 12e 自由混战（FFA）
    await pg.select_option('#gamePreset', 'ffa'); await pg.wait_for_timeout(150)
    await gen(pg, w=200, players=8, mirror='both', res=16)
    f = await pg.evaluate(f"""(()=>{{const sp={T}.currentSpawns(),[R,C]={T}.dims();const ang=p=>{{let a=Math.atan2(p[1]-(C-1)/2,-(p[0]-(R-1)/2));return a<0?a+2*Math.PI:a}};
      const a=sp.map(ang);let wraps=0;for(let i=1;i<a.length;i++)if(a[i]<a[i-1]-1e-9)wraps++;
      const am={T}.analyzeMap();return [sp.length, document.body.classList.contains('ffa'), wraps, am.ffa, am.rush.list.every((r,i)=>Number.isFinite(r.d)&&r.enemy>=0&&r.enemy!==i), Number.isFinite(am.score), !!am.ffaStats]}})()""")
    check('FFA：8 人、body.ffa、槽位绕中心顺时针（至多一次回绕）', f[0] == 8 and f[1] and f[2] <= 1, str(f))
    check('FFA 体检：每人都有最近对手（不是自己）且得分有效', f[3] and f[4] and f[5] and f[6], str(f))
    fair = await pg.evaluate("document.getElementById('fairnessReport').textContent")
    check('FFA 公平度报告按混战口径（最近对手间距）', '自由混战' in fair and '最近对手' in fair, fair[:60])
    tsel = await pg.evaluate("getComputedStyle(document.querySelector('.spawn-row .spawn-team')).display")
    check('FFA 下队伍下拉框隐藏', tsel == 'none', tsel)
    await pg.keyboard.press('d'); await pg.wait_for_timeout(700)
    rows = await pg.evaluate("[document.querySelectorAll('#modalBody .doc-players .pr').length, /最近对手/.test(document.getElementById('modalBody').textContent)]")
    check('FFA 体检弹窗：玩家对比表 8 行 + 「最近对手」结论', rows == [8, True], str(rows))
    await pg.click('#modalBody .doc-players .pr:nth-child(4)'); await pg.wait_for_timeout(700)
    card = await pg.evaluate("[!document.getElementById('spawnCard').hidden, document.getElementById('spawnCard').textContent.includes('玩家 3'), window.__tmx.S.selectedSpawn]")
    check('点击玩家对比第 3 行：飞到玩家 3 并弹出玩家卡片', card == [True, True, 2], str(card))
    # 切回两队对抗：槽位按 A/B 重排，可撤销
    await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape')
    await pg.select_option('#gamePreset', '4v4'); await pg.wait_for_timeout(300)
    back = await pg.evaluate(f"[document.body.classList.contains('ffa'), {T}.analyzeMap().ffa, {T}.S.spawnHistory.length>0]")
    check('切回 4V4：退出 FFA、体检恢复两队口径、重排可撤销', back == [False, False, True], str(back))
    # 12f 对称检查：XY 对称地图移动一个出生点 → 标出无镜像点
    sy0 = await pg.evaluate(f"(()=>{{const r={T}.analyzeSymmetry();return [r.mode, r.spawnsOff.length]}})()")
    check('对称检查：XY 双轴地图识别为 both，出生点全部有镜像', sy0 == ['both', 0], str(sy0))
    # 直接改写一个出生点坐标（只把它沿列方向挪 5 格，不动它的镜像点）
    await pg.evaluate(f"(()=>{{const sp={T}.currentSpawns(),[R,C]={T}.dims();sp[0]=[sp[0][0],Math.min(C-3,sp[0][1]+5)];{T}.S.snapshot.cc_positions=sp;{T}.S.spawnAuthority=sp.map(p=>[...p]);}})()")
    sy1 = await pg.evaluate(f"(()=>{{const r={T}.analyzeSymmetry();return r.spawnsOff.length}})()")
    check('对称检查：单边移动一个出生点后被标为「无镜像点」', sy1 >= 1, str(sy1))
    await pg.keyboard.press('y'); await pg.wait_for_timeout(500)
    syl = await pg.evaluate("[document.getElementById('layerSymmetry').getAttribute('aria-checked'), document.getElementById('mapPanel').classList.contains('sym-on')]")
    check('Y 键打开对称图层（aria-checked 同步、图例出现）', syl == ['true', True], str(syl))
    # 12g 出生点巡视：. 下一个 / , 上一个 / Esc 关闭
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
    await pg.evaluate(f"{T}.S.selectedSpawn=-1")
    await pg.keyboard.press('.'); await pg.wait_for_timeout(650)
    t1 = await pg.evaluate(f"[{T}.S.selectedSpawn, !document.getElementById('spawnCard').hidden]")
    await pg.keyboard.press('.'); await pg.wait_for_timeout(650)
    t2 = await pg.evaluate(f"{T}.S.selectedSpawn")
    await pg.keyboard.press(','); await pg.keyboard.press(','); await pg.wait_for_timeout(650)
    t3 = await pg.evaluate(f"[{T}.S.selectedSpawn, {T}.currentSpawns().length]")
    check('巡视：「.」玩家 1 → 玩家 2，「,」×2 回绕到最后一位', t1 == [0, True] and t2 == 1 and t3[0] == t3[1] - 1, f'{t1} {t2} {t3}')
    await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(350)
    check('Esc 收起玩家卡片', await pg.evaluate("document.getElementById('spawnCard').hidden"))
    # 12h 涟漪与 CC 瓦片集扩展单元测试
    await pg.dispatch_event('#layerGrid', 'pointerdown', {'clientX': 10, 'clientY': 10, 'button': 0})
    check('按下图层开关出现涟漪', await pg.evaluate("!!document.querySelector('#layerGrid .ripple-box i')"))
    u = await pg.evaluate(f"""(()=>{{const tsx='<?xml version=\"1.0\"?><map width=\"4\" height=\"4\"><tileset firstgid=\"1\" name=\"a\" tilecount=\"100\"/><tileset firstgid=\"101\" name=\"50pCommandCenter\" columns=\"5\" tilecount=\"50\">'+
      Array.from({{length:50}},(_,i)=>`<tile id=\"${{i}}\"><properties><property name=\"team\" value=\"${{i}}\" /><property name=\"unit\" value=\"commandCenter\" /></properties></tile>`).join('')+'</tileset><layer name=\"Units\"></layer></map>';
      const r={T}.extendCcTileset(tsx,100);const cc={T}.buildCcMap(r.xml);return [r.added, cc.capacity, cc.gidForTeam(99) > 150, {T}.extendCcTileset(r.xml,100).added]}})()""")
    check('extendCcTileset：补 50 个槽位 → 容量 100、新 GID 在原有之后、已足够时不重复追加', u == [50, 100, True, 0], str(u))
    check('3.19.0 测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()
    # 12i 无旧地图时取消形态分步生成：回到空白画布（不留半成品）
    pg = await new_page(b, base); await pg.click('#animToggle')
    await pg.evaluate(f"{T}.selectShape('island', false)")
    await pg.evaluate("(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',400);s('height',400)})()")
    await pg.evaluate("document.getElementById('generate').click()")
    await pg.wait_for_function("['3/5','4/5'].includes(document.getElementById('busyStage').textContent)", timeout=90000)
    await pg.evaluate("document.getElementById('busyCancel').click()"); await settle(pg)
    em = await pg.evaluate(f"[{T}.S.snapshot === null, !document.getElementById('emptyState').classList.contains('hide'), document.getElementById('export').disabled]")
    check('无旧地图时取消形态生成（第 3/4 步）：回到空白画布、导出不可用', em == [True, True, True], str(em))
    check('12i 无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec13(b, base):
    # —— 13. 3.20.0：第十八轮审查修复 + 公平度微调 / 落点热力 / 对称修复 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    T = "window.__tmx"
    # 13a 分步模式在完整地图之后重跑「海岸线」：写回出生点 / 项目载荷都不能污染上一张地图的 TMX
    await gen(pg, w=120, players=6, mirror='vertical', res=10)
    await pg.evaluate("document.querySelector('[data-act=run_coastline]').click()"); await settle(pg)
    await pg.evaluate(f"{T}.syncTmxUnits()"); await pg.wait_for_timeout(500)
    st = await pg.evaluate(f"(async()=>{{const t=await {T}.parseTmx({T}.S.lastTmx);const p={T}.projectPayload();return [{T}.mapUnfinished(), t.positions.length, p.spawnPositions===undefined, p.unfinished===true]}})()")
    check('未完成地图：写回出生点不再抹掉上一张地图 TMX 的出生点（修复）', st[0] and st[1] == 6, str(st))
    check('未完成地图：项目载荷只保存上一张地图的 TMX，不混入画布上的出生点（修复）', st[2] and st[3], str(st))
    await pg.evaluate("document.getElementById('export').click()"); await pg.wait_for_timeout(700)
    btns = await pg.evaluate("[document.getElementById('modalTitle')?.textContent||'', [...document.querySelectorAll('#modal .modal-actions button')].map(b=>b.textContent)]")
    check('导出未完成地图：对话框说明「尚未完成」并提供「补完」与「载入上一张」', '载入上一张完整地图' in btns[1] and '补完剩余步骤并导出' in btns[1], str(btns))
    await pg.click("#modal .modal-actions button:has-text('补完剩余步骤并导出')"); await settle(pg, 240000); await pg.wait_for_timeout(1500)
    fin = await pg.evaluate(f"(async()=>{{const t=await {T}.parseTmx({T}.S.lastTmx);return [{T}.S.snapshot.meta.completed_step, t.positions.length===({T}.currentSpawns().length), t.positions.length>0, {T}.mapUnfinished()]}})()")
    check('「补完剩余步骤并导出」：地图完成、TMX 与画布出生点一致', fin == [5, True, True, False], str(fin))
    await pg.evaluate("document.querySelector('[data-act=run_coastline]').click()"); await settle(pg)
    await pg.evaluate("document.getElementById('export').click()"); await pg.wait_for_timeout(700)
    await pg.click("#modal .modal-actions button:has-text('载入上一张完整地图')"); await settle(pg); await pg.wait_for_timeout(1500)
    rl = await pg.evaluate(f"[{T}.S.source, {T}.currentSpawns().length>0, {T}.mapUnfinished()]")
    check('「载入上一张完整地图」：画布换回完整地图（出生点来自 TMX 本身）', rl == ['import', True, False], str(rl))
    # 13b 60 人：列表不再误报「不会写入」
    await pg.select_option('#gamePreset', '30v30'); await gen(pg, w=500, mirror='vertical'); await pg.wait_for_timeout(1500)
    oc = await pg.evaluate(f"[{T}.currentSpawns().length, document.querySelectorAll('.spawn-row.over-cap').length, [...document.querySelectorAll('.spawn-row small')].some(x=>x.textContent.includes('不会写入'))]")
    check('60 人地图：第 51 号之后不再误显示「超出槽位，不会写入」（修复）', oc[0] == 60 and oc[1] == 0 and not oc[2], str(oc))
    # 13c FFA 新生成：玩家 1 在正上方（12 点钟方向最近）
    await pg.select_option('#gamePreset', 'ffa'); await gen(pg, w=220, players=8, mirror='both', res=16)
    up = await pg.evaluate(f"""(()=>{{const sp={T}.currentSpawns(),[R,C]={T}.dims();const ang=p=>{{let a=Math.atan2(p[1]-(C-1)/2,-(p[0]-(R-1)/2));return a<0?a+2*Math.PI:a}};
      const a=sp.map(ang);return a[0]===Math.min(...a)&&a.every((x,i)=>i===0||x>=a[i-1]-1e-9)}})()""")
    check('FFA 新生成：玩家 1 是正上方顺时针第一个，编号单调顺时针（修复）', up)
    # 13d 公平度一键微调：把布局向中心挤压后微调。局部搜索的提升幅度取决于地形，所以断言「从不变差、始终对称、
    #     3 张图里至少一张提升 ≥5 分」，而不是要求每张图都大幅提升
    squeeze = f"""(()=>{{const t={T};const sp=t.currentSpawns(),[R,C]=t.dims();const out=sp.map(q=>[Math.round(R/2+(q[0]-R/2)*0.3),Math.round(C/2+(q[1]-C/2)*0.3)]);
      t.S.snapshot.cc_positions=out;t.S.spawnAuthority=out.map(p=>[...p]);t.S.unitsDirty=true;}})()"""
    results, never_worse, sym_ok = [], True, True
    for attempt in range(3):
        if attempt: await gen(pg, w=220, players=8, mirror='both', res=16)
        await pg.evaluate(squeeze)
        f0 = await pg.evaluate(f"{T}.spawnFairness().score")
        if attempt == 0:
            await pg.evaluate("document.activeElement?.blur()")  # 焦点在下拉框里时快捷键会被（有意）忽略
            await pg.keyboard.press('o'); await pg.wait_for_timeout(1500)
        else:
            await pg.evaluate(f"{T}.tuneFairness()"); await pg.wait_for_timeout(300)
        f1 = await pg.evaluate(f"[{T}.spawnFairness().score, {T}.analyzeSymmetry().spawnsOff.length, {T}.currentSpawns().length]")
        results.append((f0, f1[0])); never_worse &= f1[0] >= f0; sym_ok &= f1[1] == 0 and f1[2] == 8
        if f1[0] >= f0 + 5: break
    check('一键微调（O）：从不让公平度变差、FFA XY 对称严格保持', never_worse and sym_ok, str(results))
    check('一键微调：挤压后的布局至少有一张图提升 ≥ 5 分', any(b2 >= a2 + 5 for a2, b2 in results), str(results))
    await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(300)
    check('一键微调可撤销', await pg.evaluate(f"{T}.spawnFairness().score") == results[-1][0])
    await pg.select_option('#gamePreset', '5v5'); await gen(pg, w=200, players=10, mirror='vertical', res=20)
    nr = await pg.evaluate(f"""(()=>{{const t={T},res=t.S.snapshot.resource_positions||[],m=t.S.nearRes;const cnt=q=>res.filter(x=>{{const d=Math.hypot(q[0]-x[0],q[1]-x[1]);return d>=m.min-0.5&&d<=m.max+0.5}}).length;
      const before=t.currentSpawns().map(cnt);const r=t.optimizeSpawnLayout(t.currentSpawns(),{{seed:7}});const after=r.list.map(cnt);
      return after.every((v,i)=>v>=Math.min(m.perSpawn,before[i]))}})()""")
    check('微调保持近家资源保证（每个出生点近家范围内的资源点不减少）', nr)
    # 13e 落点热力
    await pg.evaluate("document.activeElement?.blur()")
    await pg.keyboard.press('k'); await pg.wait_for_timeout(600)
    sp = await pg.evaluate(f"(()=>{{const r={T}.analyzeSpots();const[R,C]={T}.dims();return [!!r.best, r.best&&Math.min(r.best[0],r.best[1],R-1-r.best[0],C-1-r.best[1])>2, document.getElementById('layerSpots').getAttribute('aria-checked'), document.getElementById('mapPanel').classList.contains('spots-on')]}})()")
    check('落点热力（K）：给出合法的最佳落点，图层与图例同步', sp == [True, True, 'true', True], str(sp))
    n0 = await pg.evaluate(f"{T}.currentSpawns().length")
    await pg.click("#toastBox button:has-text('在此放置')"); await pg.wait_for_timeout(600)
    n1 = await pg.evaluate(f"[{T}.currentSpawns().length, {T}.analyzeSymmetry().spawnsOff.length]")
    check('「在此放置」：按对称设置放下出生点及其镜像', n1[0] == n0 + 2 and n1[1] == 0, f'{n0} → {n1}')
    await pg.keyboard.press('k')
    # 13f 对称修复
    await pg.evaluate(f"{T}.removeSpawnIndex(3)"); await pg.wait_for_timeout(300)
    r0 = await pg.evaluate(f"{T}.analyzeSymmetry().spawnsOff.length")
    await pg.evaluate(f"{T}.repairSpawnSymmetry()"); await pg.wait_for_timeout(300)
    r1 = await pg.evaluate(f"{T}.analyzeSymmetry().spawnsOff.length")
    check('对称修复：删掉一个出生点后一键补回镜像', r0 >= 1 and r1 == 0, f'{r0} → {r1}')
    check('3.20.0 测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()


async def sec14(b, base):
    # —— 14. 3.26.0：第二十轮审查修复 + 新旧对比 + 形态种子画廊 + 6 套新主题 ——
    pg = await new_page(b, base)
    # 14a 出生点列表空状态文案与上限一致
    r = await pg.evaluate("getComputedStyle(document.getElementById('spawnList'),'::before').content")
    check('14a 出生点列表空状态写「最多支持 100 个」（与 MAX_SPAWN_POINTS 一致）（修复）', '100' in r and '50 个' not in r, r)
    await pg.click('#animToggle')
    await gen(pg, w=100, players=4, mirror='vertical')
    sp1 = await pg.evaluate("JSON.stringify(window.__tmx.currentSpawns())")
    # 14b 导入的 TMX 名称：重新生成后改回自动命名；用户改过的名称保持
    async with pg.expect_download() as dl: await pg.evaluate("document.getElementById('export').click()")
    d = await dl.value; path = os.path.join(tempfile.gettempdir(), 'imported_name.tmx'); await d.save_as(path)
    await settle(pg)
    await pg.set_input_files('#tmxFile', path); await pg.wait_for_timeout(800)
    for _ in range(3):
        if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
            await pg.click('#modal .modal-actions button:last-child'); await pg.wait_for_timeout(400)
    await settle(pg)
    n1 = await pg.evaluate("document.getElementById('mapName').value")
    await gen(pg, w=100, players=4)
    n2 = await pg.evaluate("document.getElementById('mapName').value")
    check('14b 导入 TMX 后重新生成：名称改回自动命名，不再沿用导入文件名（修复）', n1 == 'imported_name' and n2 == '', f'{n1!r} {n2!r}')
    await pg.set_input_files('#tmxFile', path); await pg.wait_for_timeout(800)
    for _ in range(3):
        if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
            await pg.click('#modal .modal-actions button:last-child'); await pg.wait_for_timeout(400)
    await settle(pg)
    await pg.fill('#mapName', '我的决战图'); await pg.dispatch_event('#mapName', 'change')
    await gen(pg, w=100, players=4)
    check('14c 用户改过的地图名称在重新生成后保持不变', await pg.evaluate("document.getElementById('mapName').value") == '我的决战图')
    await pg.fill('#mapName', ''); await pg.dispatch_event('#mapName', 'change')
    # 14d 新旧对比：生成两次后可对比；表格 7 行；换回上一张 = 找回第一张，且对比方向对调
    # 地图指纹用「出生点 + 资源点集合」：同参数两次生成的出生点坐标可能恰好相同；资源点读回 TMX 后顺序不同，按集合比较
    await gen(pg, w=100, players=4); spA = await pg.evaluate("JSON.stringify([window.__tmx.currentSpawns(), (window.__tmx.S.snapshot.resource_positions||[]).map(String).sort()])")
    await gen(pg, w=100, players=4); spB = await pg.evaluate("JSON.stringify([window.__tmx.currentSpawns(), (window.__tmx.S.snapshot.resource_positions||[]).map(String).sort()])")
    en = await pg.evaluate("!document.getElementById('cmpBtn').disabled")
    await pg.keyboard.press('x')
    await pg.wait_for_function("document.getElementById('modalTitle').textContent==='新旧对比' && document.getElementById('modal').classList.contains('show')", timeout=8000)
    rows = await pg.evaluate("document.querySelectorAll('.cmp-table tbody tr').length")
    # 拖动分界线：点在舞台 25% 处，--x 跟随
    box = await pg.query_selector('#cmpStage'); bb = await box.bounding_box()
    await pg.mouse.click(bb['x'] + bb['width'] * 0.25, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(150)
    xv = await pg.evaluate("parseFloat(document.getElementById('cmpStage').style.getPropertyValue('--x'))")
    await pg.click('#modal .modal-actions button:nth-child(2)'); await pg.wait_for_timeout(500); await settle(pg)
    spC = await pg.evaluate("JSON.stringify([window.__tmx.currentSpawns(), (window.__tmx.S.snapshot.resource_positions||[]).map(String).sort()])")
    prevAfter = await pg.evaluate("window.__tmx.cmp.prev && window.__tmx.cmp.prev.spawns")
    check('14d 新旧对比：两次生成后按 X 打开、7 项指标、拖动分界线、「换回上一张」找回前一张', en and rows == 7 and 20 <= xv <= 30 and spC == spA and spC != spB and prevAfter == 4, f'{en} {rows} {xv} A={spC == spA} B={spC != spB} prev={prevAfter}')
    # 14e 替换失败时摘要不提交（不会拿当前地图和它自己对比）
    r = await pg.evaluate("""(async()=>{const T=window.__tmx;const before=T.cmp.prev;let threw=false;
      try{await T.loadTmxBytes(new TextEncoder().encode('<not-a-map/>'),'bad.tmx')}catch{threw=true}
      return [threw, T.cmp.prev===before]})()""")
    check('14e 导入失败：对比摘要不被替换（pending 只在替换成功后提交）', r == [True, True], str(r))
    # 14f 种子画廊：经典模式下提示而不打开
    await pg.evaluate("window.__tmx.selectShape('classic')")
    await pg.keyboard.press('g'); await pg.wait_for_timeout(400)
    check('14f 经典模式下按 G：提示先选形态，不打开画廊', await pg.evaluate("document.getElementById('modal').hidden || document.getElementById('modalTitle').textContent.indexOf('种子画廊')<0"))
    # 14g 种子画廊：6 张全部算完、第一张是当前种子；选第 4 张「固定此种子」；再「用它生成」后地图种子一致
    await pg.evaluate("(()=>{const T=window.__tmx;T.selectShape('island');document.getElementById('shapeSeed').value='13579'})()")
    await pg.keyboard.press('g')
    await pg.wait_for_function("document.querySelectorAll('.gal-tile.ready').length===6", timeout=30000)
    first = await pg.evaluate("document.querySelector('.gal-tile').dataset.seed")
    tiles = await pg.query_selector_all('.gal-tile'); seed4 = await tiles[3].get_attribute('data-seed')
    await tiles[3].click(); await pg.click('#modal .modal-actions button:nth-child(2)'); await pg.wait_for_timeout(400)
    fixed = await pg.evaluate("document.getElementById('shapeSeed').value")
    await pg.keyboard.press('g')
    await pg.wait_for_function("document.querySelectorAll('.gal-tile.ready').length>=1", timeout=30000)
    old = await pg.evaluate("document.querySelector('.gal-tile').dataset.seed")
    await pg.click('#galReroll'); await pg.wait_for_function("document.querySelectorAll('.gal-tile.ready').length===6", timeout=30000)
    seeds = await pg.evaluate("[...document.querySelectorAll('.gal-tile')].map(t=>t.dataset.seed)")
    tiles = await pg.query_selector_all('.gal-tile'); seed6 = await tiles[5].get_attribute('data-seed')
    await tiles[5].click(); await pg.click('#modal .modal-actions button:last-child'); await pg.wait_for_timeout(400)
    if await pg.evaluate("!document.getElementById('modal').hidden && document.getElementById('modal').classList.contains('show')"):
        await pg.click('#modal .modal-actions button:last-child')
    await settle(pg)
    ms = await pg.evaluate("String(window.__tmx.S.mapShape && window.__tmx.S.mapShape.seed)")
    check('14g 种子画廊：首张为当前种子、固定种子、换一批保留已选并换新 5 个、「用它生成」种子一致', first == '13579' and fixed == seed4 and old == seed4 and seeds[0] == seed4 and len(set(seeds)) == 6 and ms == seed6, f'{first} {fixed}/{seed4} {seeds} {ms}/{seed6}')
    # 14h 6 套新主题：data-theme / 色调 / 动态图层正确；亮强调色主题的主按钮用深色文字；雷暴暂停时闪电层不可见
    # 按钮文字色有 0.18s 过渡：每套主题等过渡结束再读
    await pg.add_style_tag(content='*,*::before,*::after{transition:none!important}')  # 只验证层叠结果，排除颜色过渡的中间值
    r = await pg.evaluate("""(async()=>{const T=window.__tmx,out={};for(const id of ['sand','graphite','field','storm','firefly','sky']){T.applyTheme(id,false);await new Promise(r=>setTimeout(r,60));
      const b=document.body;out[id]=[b.dataset.tone,b.dataset.fx||'',getComputedStyle(b).colorScheme,getComputedStyle(document.getElementById('generate')).color]}return out})()""")
    ok = (r['sand'][:3] == ['light', '', 'light'] and r['graphite'][:3] == ['dark', '', 'dark'] and r['field'][:3] == ['dark', '', 'dark']
          and r['storm'][:2] == ['dark', 'storm'] and r['firefly'][:2] == ['dark', 'firefly'] and r['sky'][:3] == ['light', 'sky', 'light']
          and r['graphite'][3] == 'rgb(42, 23, 0)' and r['field'][3] == 'rgb(20, 32, 6)' and r['storm'][3] == 'rgb(11, 16, 48)' and r['firefly'][3] == 'rgb(19, 36, 10)' and r['sky'][3] == 'rgb(255, 255, 255)')
    check('14h 新主题：砂岩 / 石墨 / 战地（静态）与雷暴 / 萤林 / 晴空（动态）的色调、动态图层、主按钮文字色', ok, str(r))
    r = await pg.evaluate("""(()=>{const T=window.__tmx;T.applyTheme('storm',false);T.setFxEnabled(false);const o=getComputedStyle(document.querySelector('.fx-b')).opacity;T.setFxEnabled(true);return o})()""")
    check('14i 雷暴：关闭动态背景时闪电层强制不可见（不会停在亮屏那一帧）', r == '0', r)
    # 14j 主题面板点选：圆形揭示过渡结束后清理状态、主题已切换并保存
    await pg.evaluate("window.__tmx.openThemeMenu()"); await pg.wait_for_timeout(400)
    await pg.click('#themeMenu [data-theme-id="firefly"]'); await pg.wait_for_timeout(1500)
    r = await pg.evaluate("[document.body.dataset.theme, localStorage.getItem('tmx_theme'), document.documentElement.classList.contains('vt-theme')]")
    check('14j 主题面板选「萤林」：圆形揭示过渡结束、主题生效并保存', r == ['firefly', 'firefly', False], str(r))
    await pg.keyboard.press('Escape')
    check('14z 第 14 节无页面错误', not pg.errors, str(pg.errors[:3]))


async def sec15(b, base):
    # —— 15. 3.26.0：界面多语言（简 / 繁 / EN / FR / DE / 日 / 한 / RU / ES） ——
    pg = await new_page(b, base)
    TXT = "document.body.innerText"
    zh0 = await pg.evaluate(TXT)
    st = await pg.evaluate("[window.I18N.lang, document.documentElement.lang, document.getElementById('generate').innerText.trim()]")
    check('15a 中文系统默认简体中文', st == ['zh-CN', 'zh-CN', '生成地图'], str(st))
    # 15b 菜单：9 种语言、选英文后菜单关闭并保存
    await pg.click('#langToggle'); await pg.wait_for_timeout(350)
    n = await pg.evaluate("document.querySelectorAll('#langMenu [data-lang]').length")
    await pg.click('#langMenu [data-lang="en"]'); await pg.wait_for_timeout(400)
    r = await pg.evaluate("[window.I18N.lang, document.documentElement.lang, localStorage.getItem('tmx_lang'), document.getElementById('langMenu').classList.contains('show'), document.getElementById('generate').innerText.trim(), document.title, document.querySelector('#langToggle .lang-badge').textContent]")
    check('15b 语言菜单列出 9 种语言；选 English 后界面 / 标题 / 角标切换并保存，菜单关闭', n == 9 and r[0] == 'en' and r[1] == 'en' and r[2] == 'en' and not r[3] and r[4] == 'Generate map' and r[5].startswith('Rusted Warfare') and r[6] == 'EN', f'{n} {r}')
    # 15c 切换语言后功能照常：生成地图、动态状态与提示被翻译、命令面板标题被翻译
    await pg.click('#animToggle')
    await gen(pg, w=100, players=4)
    r = await pg.evaluate("[document.getElementById('status').textContent, document.getElementById('stats').textContent]")
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(300)
    await pg.fill('#cmdkInput', 'compare'); await pg.wait_for_timeout(200)
    ck = await pg.evaluate("document.querySelector('#cmdkList .cmdk-item')?.innerText || ''")
    await pg.keyboard.press('Escape')
    check('15c 英文界面：生成正常，状态 / 统计 / 命令面板为英文', r[0].startswith('Map generated') and 'spawns' in r[1] and 'resources' in r[1] and 'Compare' in ck, f'{r} {ck!r}')
    # 15d 繁體中文：词组 + 逐字转换（导出→匯出、默认→預設、地图→地圖）
    await pg.evaluate("window.I18N.set('zh-TW')"); await pg.wait_for_timeout(300)
    tw = await pg.evaluate(TXT)
    check('15d 繁體中文：整页简体字转为繁体（地圖 / 匯出 / 預設），html lang = zh-Hant', '生成地圖' in tw and '匯出' in tw and '預設' in tw and '地图' not in tw and await pg.evaluate("document.documentElement.lang") == 'zh-Hant')
    # 15e 其余 6 种语言都能切换且主按钮已翻译；切回简体中文后文字与原文一致
    labels = {}
    for L in ['fr', 'de', 'ja', 'ko', 'ru', 'es']:
        await pg.evaluate(f"window.I18N.set('{L}')"); await pg.wait_for_timeout(150)
        labels[L] = await pg.evaluate("document.getElementById('generate').innerText.trim()")
    ok = labels == {'fr': 'Générer la carte', 'de': 'Karte generieren', 'ja': 'マップ生成', 'ko': '맵 생성', 'ru': 'Создать карту', 'es': 'Generar mapa'}
    await pg.evaluate("window.I18N.set('zh-CN')"); await pg.wait_for_timeout(300)
    gen_zh = await pg.evaluate("document.getElementById('generate').innerText.trim()")
    check('15e 法 / 德 / 日 / 韩 / 俄 / 西均可切换，切回简体中文后还原原文', ok and gen_zh == '生成地图' and (await pg.evaluate("document.title")).startswith('铁锈战争'), str(labels))
    # 15f 持久化：重新加载后保持所选语言；Esc 关闭语言菜单
    await pg.evaluate("window.I18N.set('ko')")
    await pg.reload(); await pg.wait_for_function("window.I18N && document.getElementById('runtime').textContent.length > 0", timeout=30000)
    await pg.wait_for_timeout(600)
    kl = await pg.evaluate("[window.I18N.lang, document.getElementById('generate').innerText.trim()]")
    await pg.click('#langToggle'); await pg.wait_for_timeout(300)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    closed = not await pg.evaluate("document.getElementById('langMenu').classList.contains('show')")
    check('15f 重新加载后保持韩语；Esc 关闭语言菜单', kl == ['ko', '맵 생성'] and closed, str(kl))
    await pg.evaluate("window.I18N.set('zh-CN')")
    check('15g 第 15 节无页面错误', not pg.errors, str(pg.errors[:3]))
    # 15h 首次启动按系统语言自动选择（日语系统 → 日本語；未保存过选择）
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, locale='ja-JP')
    jp = await ctx.new_page(); await jp.goto(base)
    await jp.wait_for_function("window.I18N && document.getElementById('generate')", timeout=30000); await jp.wait_for_timeout(500)
    r = await jp.evaluate("[window.I18N.lang, document.getElementById('generate').innerText.trim()]")
    check('15h 首次启动按系统语言自动选择（ja-JP → 日本語）', r == ['ja', 'マップ生成'], str(r))
    await ctx.close()

async def sec16(b, base):
    # —— 16. 3.27.0：4 套新地形形态 / 形态总览 / 种子收藏 / 配方码版本 4 / 6 套新主题 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    # 16a 形态网格：16 格（经典 + 15 套），新形态带「新」角标，缩略图可加载
    r = await pg.evaluate("""(async()=>{const t=[...document.querySelectorAll('#shapeGrid .shape-tile')];
      const nw=t.filter(x=>x.querySelector('.new-dot')).map(x=>x.dataset.shape);
      const imgs=[...document.querySelectorAll('#shapeGrid img')];await Promise.all(imgs.map(i=>i.decode().catch(()=>0)));
      return [t.length,nw.join(','),imgs.every(i=>i.naturalWidth===96)]})()""")
    check('16a 形态网格 16 格；环礁 / 三角洲 / 高原要塞 / 沼泽带「新」角标，缩略图可加载', r == [16, 'atoll,delta,highland,wetland', True], str(r))
    # 16b 四套新形态逐一生成：套用推荐对称，出生点齐全、TMX 生成、状态显示形态名
    res = []
    for sid, lab in [('atoll', '环礁'), ('delta', '三角洲'), ('highland', '高原要塞'), ('wetland', '沼泽')]:
        await pg.evaluate(f"window.__tmx.selectShape('{sid}', true)"); await pg.wait_for_timeout(300)
        await gen(pg, w=140, players=8)
        res.append(await pg.evaluate(f"[document.getElementById('mirror').value, window.__tmx.currentSpawns().length, !!window.__tmx.S.lastTmx, /「{lab}」地图生成完成/.test(document.getElementById('status').textContent)]"))
    check('16b 环礁 / 三角洲 / 高原要塞 / 沼泽：推荐对称 + 8 个出生点 + TMX + 状态文字', res == [['both', 8, True, True], ['vertical', 8, True, True], ['both', 8, True, True], ['vertical', 8, True, True]], str(res))
    # 16c 配方码：新形态写格式版本 4、旧形态仍写版本 3；往返一致
    r = await pg.evaluate("""(()=>{const T=window.__tmx;const d=T.recipeData();const c4=T.encodeRecipe(d);const back=T.decodeRecipe(c4);
      const c3=T.encodeRecipe({...d,shape:'island'});const v=c=>atob(c.slice(5).replace(/-/g,'+').replace(/_/g,'/')+'=').charCodeAt(0);
      return [d.shape,v(c4),v(c3),back.data&&back.data.shape,!!back.data&&!back.data.legacyShape]})()""")
    check('16c 配方码：新形态 → 版本 4、旧形态 → 版本 3；解码还原形态且不带旧版标记', r == ['wetland', 4, 3, 'wetland', True], str(r))
    # 16d 形态总览：列出 15 套，逐张出图；点选「三角洲」→「选用此形态」后形态切换、推荐对称套用
    await pg.keyboard.press('Shift+G')
    await pg.wait_for_function("document.querySelectorAll('#ovGrid .gal-tile.ready').length === 15", timeout=60000)
    n = await pg.evaluate("[document.querySelectorAll('#ovGrid .gal-tile').length, document.querySelector('#ovGrid .gal-tile.on')?.dataset.shape]")
    await pg.click('#ovGrid [data-shape="delta"]')
    await pg.click('#modal .modal-actions button:nth-child(2)'); await pg.wait_for_timeout(400)
    r = await pg.evaluate("[window.__tmx.shapeState.id, document.getElementById('mirror').value, document.getElementById('modal').classList.contains('show')]")
    check('16d 形态总览（Shift+G）：15 张预览全部出图、当前形态预选；选用三角洲后切换并套用推荐对称', n == [15, 'wetland'] and r == ['delta', 'vertical', False], f'{n} {r}')
    # 16e 形态总览里按 Enter = 选用（不会连带触发「选用并生成」）
    await pg.evaluate("void window.__tmx.showShapeOverview()"); await pg.wait_for_selector('#ovGrid [data-shape="atoll"]')  # 不返回 Promise：否则 evaluate 会一直等到弹窗关闭
    await pg.wait_for_timeout(300)
    foc = await pg.evaluate("document.activeElement?.dataset?.shape || ''")
    await pg.focus('#ovGrid [data-shape="atoll"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(600)
    r = await pg.evaluate("[window.__tmx.shapeState.id, !document.getElementById('busy').hidden || window.__tmx.S.locked]")
    check('16e 形态总览：打开后焦点在当前形态上；Enter 只选用、不开始生成', foc == 'delta' and r == ['atoll', False], f'{foc} {r}')
    # 16e2 种子画廊（3.26.0 功能的修复）：方向键移动焦点即选中，Enter 用焦点所在的种子生成
    await pg.keyboard.press('g'); await pg.wait_for_timeout(500)
    await pg.focus('#galGrid .gal-tile'); await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(100)
    want = await pg.evaluate("[Number(document.activeElement.dataset.seed), Number(document.querySelector('#galGrid .gal-tile.on').dataset.seed)]")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    check('16e2 种子画廊：方向键移动焦点即选中该种子（修复：旧版 Enter 生成的是之前点过的种子）', want[0] == want[1], str(want))
    # 16f 种子收藏：收藏 → 星标 + 收藏夹出现；重开画廊后仍在；移除后收藏夹隐藏
    await pg.keyboard.press('g'); await pg.wait_for_timeout(500)
    seed = await pg.evaluate("Number(document.querySelector('#galGrid .gal-tile.on').dataset.seed)")
    await pg.click('#galStar'); await pg.wait_for_timeout(200)
    r1 = await pg.evaluate("[document.getElementById('galStar').classList.contains('on'), [...document.querySelectorAll('#galFavs [data-fav]')].map(x=>+x.dataset.fav), JSON.parse(localStorage.getItem('tmx_seed_fav_v1')||'{}').atoll]")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    await pg.keyboard.press('g'); await pg.wait_for_timeout(500)
    r2 = await pg.evaluate("[...document.querySelectorAll('#galFavs [data-fav]')].map(x=>+x.dataset.fav)")
    await pg.click(f'#galFavs [data-unfav="{seed}"]'); await pg.wait_for_timeout(200)
    r3 = await pg.evaluate("[document.getElementById('galFavs').hidden, document.getElementById('galStar').classList.contains('on'), localStorage.getItem('tmx_seed_fav_v1')]")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    check('16f 种子收藏：星标 / 收藏夹 / 本机保存，重开画廊仍在，移除后收藏夹隐藏', r1 == [True, [seed], [seed]] and r2 == [seed] and r3 == [True, False, '{}'], f'{r1} {r2} {r3}')
    # 16g 6 套新主题：色调 / 动态图层 / 亮强调色主按钮用深色文字
    await pg.add_style_tag(content='*,*::before,*::after{transition:none!important}')  # 按钮文字色有 0.18s 过渡：只验证层叠结果
    out = []
    for tid, tone, fx in [('ink', 'light', False), ('steel', 'dark', False), ('mint', 'light', False), ('snow', 'dark', True), ('neon', 'dark', True), ('wheat', 'light', True)]:
        await pg.evaluate(f"window.__tmx.applyTheme('{tid}', false, false)"); await pg.wait_for_timeout(120)
        out.append(await pg.evaluate("""(()=>{const b=document.body,fxv=getComputedStyle(document.querySelector('.theme-fx')).display;
          const p=getComputedStyle(document.getElementById('generate')).color;return [b.dataset.tone,!!b.dataset.fx,fxv!=='none',p]})()"""))
    ok = all(o[0] == t[1] and o[1] == t[2] and o[2] == t[2] for o, t in zip(out, [('ink', 'light', False), ('steel', 'dark', False), ('mint', 'light', False), ('snow', 'dark', True), ('neon', 'dark', True), ('wheat', 'light', True)]))
    dark_ink = out[3][3] != 'rgb(255, 255, 255)' and out[4][3] != 'rgb(255, 255, 255)'
    check('16g 新主题 水墨 / 钢铁 / 薄荷 / 雪夜 / 霓虹 / 麦浪：色调与动态图层正确，雪夜 / 霓虹主按钮用深色文字', ok and dark_ink, str(out))
    # 16h 主题面板：22 个选项，经典 9 / 动态 11 / 自动 2；关闭动态背景时霓虹扫描线不可见
    await pg.click('#themeToggle'); await pg.wait_for_timeout(350)
    g = await pg.evaluate("[...document.querySelectorAll('#themeMenu .tm-grid')].map(x=>x.querySelectorAll('[data-theme-id]').length)")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
    await pg.evaluate("window.__tmx.applyTheme('neon', false, false); window.__tmx.setFxEnabled(false)"); await pg.wait_for_timeout(150)
    sc = await pg.evaluate("getComputedStyle(document.querySelector('.theme-fx .fx-c'),'::after').opacity")
    await pg.evaluate("window.__tmx.setFxEnabled(true)")
    check('16h 主题面板分组 9 / 11 / 2；暂停动态背景时霓虹扫描线强制不可见', g == [9, 11, 2] and sc == '0', f'{g} {sc}')
    # 16h2 快速连续切换：不调用全页快照 API；最后一次选择生效且过渡状态最终可清理。
    rapid = await pg.evaluate("""(async()=>{let vtCalls=0;const native=document.startViewTransition;
      document.startViewTransition=()=>{vtCalls++;throw new Error('ViewTransition should not be used for theme switching')};
      try { const T=window.__tmx; T.applyThemeAnimated('ink',document.querySelector('[data-theme-id=ink]')); T.applyThemeAnimated('neon',document.querySelector('[data-theme-id=neon]')); T.applyThemeAnimated('wheat',document.querySelector('[data-theme-id=wheat]')); }
      finally { if(native) document.startViewTransition=native; else delete document.startViewTransition; }
      await new Promise(r=>setTimeout(r,320));
      return [document.body.dataset.theme,localStorage.getItem('tmx_theme'),document.documentElement.classList.contains('theme-switching'),document.documentElement.classList.contains('vt-theme'),document.querySelector('.theme-wash')!==null,vtCalls]})()""")
    check('16h2 快速连切主题不启用整页快照 / 无残留遮罩或过渡标记 / 最后选择生效', rapid == ['wheat','wheat',False,False,False,0], str(rapid))
    # 16i 英文界面：新形态 / 新主题 / 新按钮被翻译
    await pg.evaluate("window.I18N.set('en')"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("[document.querySelector('#shapeGrid [data-shape=\"wetland\"] .shape-name').textContent, document.getElementById('shapeOverview').innerText.trim()]")
    await pg.evaluate("window.I18N.set('zh-CN')"); await pg.wait_for_timeout(200)
    check('16i 英文界面：新形态名称与「形态总览」按钮被翻译', r == ['Wetland', 'Shape overview'], str(r))
    check('16 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec17(b, base):
    # —— 17. 3.31.0：可调海岸线网格编辑器（移植上游 GridEditor）+ 引擎细分次数修复 + 配方码 v5 ——
    pg = await new_page(b, base)
    await pg.wait_for_function("!document.getElementById('splash')", timeout=15000)
    await pg.wait_for_timeout(300)
    if await pg.evaluate("document.getElementById('animToggle').classList.contains('on')"): await pg.click('#animToggle')
    await pg.locator('#gridSec').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
    async def cell_box(i):
        await pg.locator('#gridSec').scroll_into_view_if_needed(); await pg.wait_for_timeout(120)
        return await pg.locator('#grid .cell').nth(i).bounding_box()
    async def set_size(v):
        await pg.evaluate("(v)=>{const e=document.getElementById('gridSize');e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}))}", v)
        await pg.wait_for_timeout(150)
    # 17a 默认 5×5 + 悬停预览
    n = await pg.evaluate("document.querySelectorAll('#grid .cell').length")
    check('17a 默认网格仍为 5×5（25 格）', n == 25 and await pg.evaluate("document.getElementById('gridSize').value") == '5', str(n))
    box = await cell_box(0); cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    await pg.mouse.move(cx, cy); await pg.wait_for_timeout(120)
    check('17b 悬停显示画笔落点预览', 'preview' in await pg.evaluate("document.querySelector('#grid .cell').className"))
    # 17b 画笔点击水域 → 按 Y 轴对称涂成陆地 → 撤销 / 重做
    before = await pg.evaluate("JSON.stringify(window.__tmx.S.grid)")
    b1 = await cell_box(1)
    await pg.mouse.click(b1['x'] + b1['width'] / 2, b1['y'] + b1['height'] / 2); await pg.wait_for_timeout(120)
    g = await pg.evaluate("window.__tmx.S.grid")
    check('17c 画笔点击水域方格并按 Y 轴对称涂成陆地', g[0][1] == 1 and g[0][3] == 1, json.dumps(g))
    await pg.click('#gridUndo'); await pg.wait_for_timeout(120)
    check('17d 撤销还原网格', await pg.evaluate("JSON.stringify(window.__tmx.S.grid)") == before)
    await pg.click('#gridRedo'); await pg.wait_for_timeout(120)
    g = await pg.evaluate("window.__tmx.S.grid")
    check('17e 重做恢复修改', g[0][1] == 1 and g[0][3] == 1, json.dumps(g))
    await pg.click('#gridUndo'); await pg.wait_for_timeout(100)
    # 17f 尺寸 5→10：格心采样扩为 2×2 块；10→9→10 不漂移
    await set_size(10)
    g10 = await pg.evaluate("window.__tmx.S.grid")
    check('17f 尺寸 5→10：100 格且按格心采样扩为 2×2 块', len(g10) == 10 and g10[0][:4] == [1, 1, 0, 0] and g10[2][:6] == [1, 1, 1, 1, 0, 0], str(g10[:3]))
    check('17g 大网格切换紧凑样式（隐藏 ✓/✕ 字形）', await pg.evaluate("document.getElementById('grid').classList.contains('compact')"))
    await set_size(9); await set_size(10)
    check('17h 10→9→10 格心采样不漂移', await pg.evaluate("window.__tmx.S.grid") == g10)
    # 17i 拖动绘制（一笔 = 一步撤销）+ 清空
    await set_size(5); await pg.click('#gridClear'); await pg.wait_for_timeout(120)
    check('17i 清空后全为水域', await pg.evaluate("window.__tmx.S.grid.flat().every(v=>v===0)"))
    c0 = await cell_box(0); c4 = await cell_box(4)
    await pg.mouse.move(c0['x'] + c0['width'] / 2, c0['y'] + c0['height'] / 2); await pg.mouse.down()
    await pg.mouse.move(c4['x'] + c4['width'] / 2, c4['y'] + c4['height'] / 2, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(120)
    check('17j 拖动绘制连续涂满一行', all(v == 1 for v in await pg.evaluate("window.__tmx.S.grid[0]")))
    await pg.click('#gridUndo'); await pg.wait_for_timeout(100)
    check('17k 一次拖动只占一步撤销（整行一次还原）', await pg.evaluate("window.__tmx.S.grid.flat().every(v=>v===0)"))
    # 17l 橡皮 + 预览色 + 随机模板对称
    await pg.click('#gridRedo'); await pg.wait_for_timeout(100)
    await pg.click('#gridErase'); await pg.wait_for_timeout(80)
    await pg.mouse.move(c0['x'] + c0['width'] / 2, c0['y'] + c0['height'] / 2); await pg.wait_for_timeout(80)
    check('17l 橡皮悬停预览使用擦除配色', 'preview-erase' in await pg.evaluate("document.querySelector('#grid .cell').className"))
    await pg.mouse.click(c0['x'] + c0['width'] / 2, c0['y'] + c0['height'] / 2); await pg.wait_for_timeout(120)
    ge = await pg.evaluate("window.__tmx.S.grid")
    check('17m 橡皮点击擦除（含镜像）', ge[0][0] == 0 and ge[0][4] == 0, str(ge[0]))
    await pg.click('#gridBrush'); await pg.click('#gridRandom'); await pg.wait_for_timeout(150)
    sym = await pg.evaluate("(()=>{const g=window.__tmx.S.grid;const n=g.length;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(g[r][c]!==g[r][n-1-c])return false;return g.flat().some(v=>v)})()")
    check('17n 随机模板按当前对称模式联动', sym)
    # 17o 配方码：5×5 保持旧版 29 字节（含 TMX1- 共 44 字符），12×12 写版本 5 并网格无损往返
    rc = await pg.evaluate("""()=>{const T=window.__tmx;
      const d5=T.recipeData(); d5.grid=[[1,0,1,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,1,0,1]];
      const c5=T.encodeRecipe(d5), r5=T.decodeRecipe(c5);
      const g12=Array.from({length:12},(_,r)=>Array.from({length:12},(_,c)=>((r*5+c*3)%7<3?1:0)));
      const d12={...d5, grid:g12};
      const c12=T.encodeRecipe(d12), r12=T.decodeRecipe(c12);
      const b=c12.slice(5).replace(/-/g,'+').replace(/_/g,'/');
      return {c5len:c5.length, r5ok:JSON.stringify(r5.data?.grid)===JSON.stringify(d5.grid), c12len:c12.length,
        ver12:atob(b+'='.repeat((4-b.length%4)%4)).charCodeAt(0), r12ok:JSON.stringify(r12.data?.grid)===JSON.stringify(g12), err:r12.error||r5.error||null};}""")
    check('17o 配方码：5×5 保持旧版 29 字节 / 44 字符（含 TMX1-）', rc['c5len'] == 44 and rc['r5ok'] and not rc['err'], str(rc))
    check('17p 配方码：12×12 使用版本 5 且网格无损往返', rc['ver12'] == 5 and rc['r12ok'] and rc['c12len'] > 44, str(rc))
    # 17q 项目载荷携带可变尺寸网格；10×10 网格真实生成地图
    await set_size(10)
    pj = await pg.evaluate("(()=>{const p=window.__tmx.projectPayload();return [p.grid.length,p.grid[0].length,p.params.grid.length]})()")
    check('17q 项目载荷 / 参数携带可变尺寸网格', pj == [10, 10, 10], str(pj))
    await pg.evaluate("""()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',100);s('height',100);s('players',4);s('resources',8);s('mirror','vertical')}""")
    await pg.evaluate("document.getElementById('generate').click()")
    await pg.wait_for_function("!window.__tmx.S.locked && window.__tmx.S.snapshot && window.__tmx.S.lastTmx", timeout=60000)
    st = await pg.evaluate("[window.__tmx.S.snapshot.meta.width, window.__tmx.S.snapshot.meta.height, window.__tmx.S.lastTmx.length, window.__tmx.S.snapshot.cc_positions.length]")
    check('17r 10×10 网格真实生成地图成功', st[0] == 100 and st[1] == 100 and st[2] > 1000 and st[3] == 4, str(st))
    check('3.31.0 网格编辑器测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec18(b, base):
    # —— 18. 3.32.0：起始建造者（移植上游 cf837daa / 7cb6f532）——
    pg = await new_page(b, base)
    if await pg.evaluate("document.getElementById('animToggle').classList.contains('on')"): await pg.click('#animToggle')
    await gen(pg, w=120, players=10, mirror='vertical', res=12)
    UNITS_JS = """async()=>{const T=window.__tmx; const xml=new TextDecoder().decode(T.S.lastTmx);
      const m=xml.match(/<layer[^>]*name="Units"[^>]*>\\s*<data([^>]*)>([\\s\\S]*?)<\\/data>/);
      let raw=Uint8Array.from(atob(m[2].trim()),c=>c.charCodeAt(0));
      if(/compression="gzip"/.test(m[1])) raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const u=new Uint32Array(raw.buffer), cc=[], bd=[], bdIdx=[];
      for(let i=0;i<u.length;i++){const g=u[i]&0x1fffffff; if(g>=101&&g<=150)cc.push(g); if(g>=351&&g<=400){bd.push(g); bdIdx.push(i);}}
      const team=g=>{const s=g-101; const b=Math.floor(s/10)*10,o=s%10; return b+(o<5?o*2:(o-5)*2+1);};
      return {cc:cc.map(team).sort((a,b)=>a-b), bd:bd.map(g=>g-351).sort((a,b)=>a-b), bdIdx:bdIdx.sort((a,b)=>a-b), hasTs:/name="starting_builders"/.test(xml)};}"""
    r = await pg.evaluate(UNITS_JS)
    check('18a 导出 TMX 含 starting_builders 瓦片集，每个指挥中心配一个同队建造者', r['hasTs'] and r['cc'] == list(range(10)) and r['bd'] == list(range(10)), str(r))
    # 18a2 写回后再次同步应幂等：建造者位置不变，且 patchTmxUnits 报告 changed=false（不会无谓重压缩 TMX）
    await pg.evaluate("window.__tmx.S.unitsDirty = true; window.__tmx.syncTmxUnits()"); await pg.wait_for_timeout(400)
    r_sync1 = await pg.evaluate(UNITS_JS)
    await pg.evaluate("window.__tmx.S.unitsDirty = true; window.__tmx.syncTmxUnits()"); await pg.wait_for_timeout(400)
    r_sync2 = await pg.evaluate(UNITS_JS)
    idem = await pg.evaluate("(async()=>{const T=window.__tmx;const r=await T.patchTmxUnits(T.S.lastTmx,T.currentSpawns());return r.changed})()")
    check('18a2 写回后再次同步幂等（建造者不变，patchTmxUnits changed=false）', r_sync2['bdIdx'] == r_sync1['bdIdx'] and r_sync2['bd'] == list(range(10)) and idem is False, f"{r_sync1['bdIdx']} -> {r_sync2['bdIdx']} changed={idem}")
    # 18b 导入解析不把建造者误判为出生点 / 缺口 / 重复
    pt = await pg.evaluate("(async()=>{const T=window.__tmx;const t=await T.parseTmx(T.S.lastTmx);return [t.positions.length,t.slots.gaps.length,t.slots.dups.length,t.slots.unknown]})()")
    check('18b 导入解析：建造者不会被误判为出生点', pt == [10, 0, 0, 0], str(pt))
    # 18c 删除出生点后写回 Units：建造者保留
    r2 = await pg.evaluate("""(async()=>{const T=window.__tmx; T.removeSpawnIndex(0); await T.syncTmxUnits(); await new Promise(r=>setTimeout(r,400));
      const xml=new TextDecoder().decode(T.S.lastTmx);
      const m=xml.match(/<layer[^>]*name="Units"[^>]*>\\s*<data([^>]*)>([\\s\\S]*?)<\\/data>/);
      let raw=Uint8Array.from(atob(m[2].trim()),c=>c.charCodeAt(0));
      if(/compression="gzip"/.test(m[1])) raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const u=new Uint32Array(raw.buffer); let cc=0,bd=0; for(const v of u){const g=v&0x1fffffff; if(g>=101&&g<=150)cc++; if(g>=351&&g<=400)bd++;}
      return [cc,bd,T.currentSpawns().length]})()""")
    check('18c 删除出生点后写回 Units：建造者随槽位重建（9 个，team 0–8）', r2 == [9, 9, 9], str(r2))
    # 18d 地形形态模板生成同样带建造者（形态流程由 JS 布点，写回 Units 时补上建造者）
    await pg.evaluate("window.__tmx.selectShape('island', false)")
    await gen(pg, w=100, players=4, mirror='vertical', res=8)
    await pg.evaluate("window.__tmx.syncTmxUnits()"); await pg.wait_for_timeout(400)
    r3 = await pg.evaluate(UNITS_JS)
    check('18d 地形形态模板生成的地图同样带起始建造者', r3['hasTs'] and r3['cc'] == [0, 1, 2, 3] and r3['bd'] == [0, 1, 2, 3], str(r3))
    # 18e 纯形状（无镜像）与 20 人局：建造者与槽位一一对应
    await pg.evaluate("window.__tmx.selectShape('classic', false)")
    await gen(pg, w=120, players=20, mirror='vertical', res=12)
    r4 = await pg.evaluate(UNITS_JS)
    check('18e 20 人局：20 个指挥中心各配同队建造者（team 0–19）', r4['cc'] == list(range(20)) and r4['bd'] == list(range(20)), str(r4))
    check('3.32.0 起始建造者测试无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec19(b, base):
    # —— 19. 3.33.0：网格编辑器修复 / 可访问性与多语言 / 手机布局 / 50+ 人建造者边界 ——
    pg = await new_page(b, base)
    await pg.wait_for_function("!document.getElementById('splash')", timeout=15000)
    await pg.wait_for_timeout(300)
    if await pg.evaluate("document.getElementById('animToggle').classList.contains('on')"): await pg.click('#animToggle')
    await pg.locator('#gridSec').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
    # 19a 方格间隙按下也能落笔（按网格几何反推最近格）
    await pg.click('#gridClear'); await pg.wait_for_timeout(100)
    b0 = await pg.locator('#grid .cell').nth(0).bounding_box()
    b1 = await pg.locator('#grid .cell').nth(1).bounding_box()
    await pg.mouse.click((b0['x'] + b0['width'] + b1['x']) / 2, b0['y'] + b0['height'] / 2); await pg.wait_for_timeout(120)
    g = await pg.evaluate("window.__tmx.S.grid")
    check('19a 点在两格间隙也能落笔（几何反推最近格 + 镜像）', any(v == 1 for row in g for v in row), str(g[0]))
    # 19b 拖出网格外松开不残留落点预览
    await pg.click('#gridClear'); await pg.wait_for_timeout(100)
    c0 = await pg.locator('#grid .cell').nth(0).bounding_box()
    await pg.mouse.move(c0['x'] + c0['width'] / 2, c0['y'] + c0['height'] / 2); await pg.mouse.down()
    await pg.mouse.move(c0['x'] - 120, c0['y'] - 120, steps=4); await pg.mouse.up(); await pg.wait_for_timeout(150)
    nprev = await pg.evaluate("document.querySelectorAll('#grid .cell.preview,#grid .cell.preview-erase').length")
    check('19b 拖出网格外松开后不残留落点预览', nprev == 0, str(nprev))
    # 19c 预览增量更新（旧格清除 / 新格高亮 / 切换橡皮颜色）
    await pg.evaluate("()=>{const e=document.getElementById('gridSize');e.value='10';e.dispatchEvent(new Event('change',{bubbles:true}))}")
    await pg.wait_for_timeout(150); await pg.locator('#gridSec').scroll_into_view_if_needed(); await pg.wait_for_timeout(120)
    c5 = await pg.locator('#grid .cell').nth(12).bounding_box(); c6 = await pg.locator('#grid .cell').nth(77).bounding_box()
    await pg.mouse.move(c5['x'] + c5['width'] / 2, c5['y'] + c5['height'] / 2); await pg.wait_for_timeout(100)
    p1 = await pg.evaluate("[...document.querySelectorAll('#grid .cell.preview')].map(x=>x.dataset.r+','+x.dataset.c)")
    await pg.mouse.move(c6['x'] + c6['width'] / 2, c6['y'] + c6['height'] / 2); await pg.wait_for_timeout(100)
    p2 = await pg.evaluate("[...document.querySelectorAll('#grid .cell.preview')].map(x=>x.dataset.r+','+x.dataset.c)")
    await pg.evaluate("document.getElementById('gridErase').click()"); await pg.wait_for_timeout(100)
    pe = await pg.evaluate("[...document.querySelectorAll('#grid .cell.preview-erase')].map(x=>x.dataset.r+','+x.dataset.c)")
    await pg.evaluate("document.getElementById('gridBrush').click()"); await pg.wait_for_timeout(100)
    check('19c 悬停预览增量更新（旧格清除 / 新格高亮 / 橡皮换色）', p1 == ['1,2', '1,7'] and p2 == ['7,2', '7,7'] and pe == ['7,2', '7,7'], f'{p1} {p2} {pe}')
    # 19d 地形形态模式下网格编辑区整体禁用（dimmed + inert + pointer-events none）
    await pg.evaluate("window.__tmx.selectShape('island', false)"); await pg.wait_for_timeout(200)
    r = await pg.evaluate("(()=>{const body=document.querySelector('#gridSec .card-body > div');const ctl=document.querySelector('#gridSec .grid-editor-controls');return [document.getElementById('gridSec').classList.contains('dimmed'), body.inert===true, getComputedStyle(ctl).pointerEvents]})()")
    check('19d 地形形态模式下网格编辑区整体禁用（dimmed + inert + pointer-events none）', r == [True, True, 'none'], str(r))
    await pg.evaluate("window.__tmx.selectShape('classic', false)"); await pg.wait_for_timeout(200)
    r2 = await pg.evaluate("(()=>{const body=document.querySelector('#gridSec .card-body > div');return [document.getElementById('gridSec').classList.contains('dimmed'), body.inert===true]})()")
    check('19e 切回经典后网格编辑区恢复可用', r2 == [False, False], str(r2))
    # 19f 英文界面：网格控件 / 提示 / 方格无障碍标签均已翻译
    await pg.evaluate("window.I18N.set('en')"); await pg.wait_for_timeout(400)
    r3 = await pg.evaluate("(()=>{const cell=document.querySelector('#grid .cell');const hint=document.querySelector('#gridSec .hint');const sz=document.getElementById('gridSize');return [cell.getAttribute('aria-label'), hint.textContent.trim().slice(0,40), sz.getAttribute('aria-label'), document.querySelector('#gridSec .grid-size-field span').textContent]})()")
    check('19f 英文界面：网格控件 / 提示 / 方格无障碍标签均已翻译', r3[0] in ('Coastline cell 1,1: land', 'Coastline cell 1,1: water') and 'Click or drag' in r3[1] and r3[2] == 'Grid size (5 to 30)' and r3[3] == 'Grid size', str(r3))
    await pg.evaluate("window.I18N.set('zh-CN')"); await pg.wait_for_timeout(300)
    # 19g 60 人边界：扩展指挥中心瓦片集（firstgid 401）且只为 0–49 号槽位放建造者
    await pg.click('#gridDefault'); await pg.wait_for_timeout(100)
    await gen(pg, w=140, players=4, mirror='vertical', res=8)
    r4 = await pg.evaluate("""(async()=>{const T=window.__tmx; const hm=T.S.snapshot.matrices.height_map, rows=hm.shape[0], cols=hm.shape[1], data=hm.data;
      const im=T.S.snapshot.matrices.items_matrix?.data; const pos=[];
      for(let r=6;r<rows-6 && pos.length<60;r+=6) for(let c=6;c<cols-6 && pos.length<60;c+=6){const i=r*cols+c; if(data[i]>0 && (!im||im[i]===0) && !pos.some(p=>Math.max(Math.abs(p[0]-r),Math.abs(p[1]-c))<6)) pos.push([r,c]);}
      if(pos.length<60) return {skip:pos.length};
      const out=await T.patchTmxUnits(T.S.lastTmx, pos); const xml=new TextDecoder().decode(out.tmx);
      const m=xml.match(/<layer[^>]*name="Units"[^>]*>\\s*<data([^>]*)>([\\s\\S]*?)<\\/data>/);
      let raw=Uint8Array.from(atob(m[2].trim()),c=>c.charCodeAt(0));
      if(/compression="gzip"/.test(m[1])) raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const u=new Uint32Array(raw.buffer); let cc=0,bd=0; for(const v of u){const g=v&0x1fffffff; if((g>=101&&g<=150)||(g>=401&&g<=450))cc++; if(g>=351&&g<=400)bd++;}
      const ext=xml.match(/<tileset[^>]*firstgid="(\\d+)"[^>]*name="50pCommandCenter_ext1"/);
      return {n:pos.length, cc, bd, ext: ext?Number(ext[1]):0, changed:out.changed};})()""")
    check('19g 60 人边界：补 _ext 瓦片集（firstgid 401）、60 个指挥中心、仅 team 0–49 有建造者', r4.get('cc') == 60 and 45 <= r4.get('bd', 0) <= 50 and r4.get('ext') == 401, str(r4))
    check('3.33.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()
    # 19h 360px 手机侧栏：网格编辑器控件不溢出
    ctx = await b.new_context(viewport={'width': 360, 'height': 740}, locale='zh-CN', has_touch=True)
    mp = await ctx.new_page(); await mp.goto(base)
    await mp.wait_for_function("window.__tmx && window.__tmx.S", timeout=20000)
    await mp.wait_for_function("!document.getElementById('splash')", timeout=15000)
    await mp.click('#menuBtn'); await mp.wait_for_timeout(500)
    await mp.locator('#gridSec').scroll_into_view_if_needed(); await mp.wait_for_timeout(300)
    r5 = await mp.evaluate("""(()=>{const sec=document.getElementById('gridSec');const body=sec.querySelector('.card-body > div');const ctl=sec.querySelector('.grid-editor-controls');const grid=document.getElementById('grid');
      return {secOver: sec.scrollWidth - sec.clientWidth, bodyOver: body.scrollWidth - body.clientWidth, ctlRight: ctl.getBoundingClientRect().right, bodyRight: body.getBoundingClientRect().right, gridW: grid.getBoundingClientRect().width}})()""")
    check('19h 360px 手机侧栏：网格编辑器控件不溢出', r5['secOver'] <= 1 and r5['bodyOver'] <= 1 and r5['ctlRight'] <= r5['bodyRight'] + 1 and r5['gridW'] > 100, str(r5))
    await ctx.close()

async def sec20(b, base):
    # —— 20. 3.35.0：WASM 引擎重编译 + 落点体检精确化（不误迁合法落点 / 同种子地形确定性） ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    # 20a 形态模板（山湖 / 迷宫 / 火山：含分层高地、坡道、岩浆）固定形态种子连续生成两次：
    #     不得弹出「落在水面/岩浆上」的误迁提示、8 个出生点齐全、全部出生点 / 资源点 3×3 在最终 Ground 上都是陆地；
    #     同形态 + 同种子两次生成的成图地形（快照 height_map）逐格一致（3.35.0 移除随落点随机的平滑保护掩码后恢复确定性）
    res = []
    for sid in ('mountain_lake', 'labyrinth', 'volcano'):
        await pg.evaluate(f"window.__tmx.selectShape('{sid}', true)"); await pg.wait_for_timeout(200)
        await pg.evaluate("document.getElementById('shapeSeed').value='12345'")
        await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
        await gen(pg, w=120, players=8)
        r = await pg.evaluate("""(async()=>{const T=window.__tmx,S=T.S;const toasts=[...document.querySelectorAll('#toastBox .toast')].map(t=>t.textContent);
          const fin=await T.finalTerrainFromTmx(S.lastTmx);const s=S.snapshot;const ok=fin&&T.applyFinalTerrain(s,fin);
          const bad=(s.cc_positions||[]).filter(p=>!T.groundFootprintOk(s,p[0],p[1],1)).length+(s.resource_positions||[]).filter(p=>!T.groundFootprintOk(s,p[0],p[1],1)).length;
          return {toast:toasts.filter(t=>/水面|岩浆/.test(t)).length,n:s.cc_positions.length,res:s.resource_positions.length,bad,ok:!!ok,h:JSON.stringify(T.getMatrix('height_map').data)}})()""")
        await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
        await gen(pg, w=120, players=8)
        r2 = await pg.evaluate("JSON.stringify(window.__tmx.getMatrix('height_map').data)")
        res.append((sid, r['toast'], r['n'], r['res'] > 0, r['bad'], r['h'] == r2))
    check('20a 形态模板（山湖 / 迷宫 / 火山）固定种子生成：无误迁提示、8 出生点齐全、落点全在陆地、同种子地形逐格一致',
          all(t == 0 and n == 8 and has_res and bad == 0 and same for _, t, n, has_res, bad, same in res), str(res))
    # 20b 经典生成：快照 height_map 与导出 TMX 的 Ground 图层逐格一致（成图地形真值），所有落点 3×3 均为陆地
    await pg.evaluate("window.__tmx.selectShape('classic'); document.getElementById('shapeSeed').value=''")
    await gen(pg, w=140, players=6, mirror='vertical', res=14)
    r = await pg.evaluate("""(async()=>{const T=window.__tmx,S=T.S;const fin=await T.finalTerrainFromTmx(S.lastTmx);const hm=T.getMatrix('height_map');
      let diff=0;if(fin&&hm&&hm.data)for(let i=0;i<hm.data.length;i++)if((hm.data[i]>0)!==(fin.height[i]>0))diff++;
      const s=S.snapshot;const bad=(s.cc_positions||[]).filter(p=>!T.groundFootprintOk(s,p[0],p[1],1)).length+(s.resource_positions||[]).filter(p=>!T.groundFootprintOk(s,p[0],p[1],1)).length;
      return {diff,bad,n:s.cc_positions.length}})()""")
    check('20b 经典生成：快照地形与导出 TMX Ground 逐格一致，所有出生点 / 资源点 3×3 均为陆地', r['diff'] == 0 and r['bad'] == 0 and r['n'] == 6, str(r))
    check('3.35.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec21(b, base):
    # —— 21. 3.36.0：旧墙残留 / 清空可撤销 / 资源池重叠与读回 / 编号与队伍保持 / 图层刷新 / 实景贴图 / 镜像联动等 ——
    SETV = "(o)=>{for(const [k,v] of Object.entries(o)){const e=document.getElementById(k);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}"
    CLEAR = "document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())"
    pg = await new_page(b, base); await pg.click('#animToggle')
    await pg.evaluate("""()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms)); window.__sl=sl;
      window.__idle=async()=>{await sl(60);for(let i=0;i<4000&&(__tmx.S.locked||!document.getElementById('busy').hidden);i++)await sl(25);await sl(40)};
      window.__act=async a=>{document.querySelector(`[data-act=${a}]`).click();await window.__idle()};
      window.__wall=()=>Array.from(__tmx.getMatrix('wall_matrix')?.data||[]).filter(Boolean).length;
      window.__cliffs=async()=>(await __tmx.tmxTerrainMasks(__tmx.S.lastTmx)).nCliff;
      window.__toasts=()=>[...document.querySelectorAll('#toastBox .toast')].map(t=>t.textContent)}""")
    pt = "(q)=>{const S=__tmx.S,r=document.getElementById('map').getBoundingClientRect();return [r.left+S.view.x+(q[1]+.5)*S.view.zoom,r.top+S.view.y+(q[0]+.5)*S.view.zoom]}"
    async def stroke(r0, c0, c1):
        a = await pg.evaluate(pt, [r0, c0]); z = await pg.evaluate(pt, [r0, c1])
        await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*z, steps=8); await pg.mouse.up(); await pg.evaluate("window.__idle()")

    # 21a 近家资源：跨出生点不重叠；TMX 读回数量与坐标完全一致
    res = []
    for ps, w, n in ((6, 120, 10), (10, 160, 10)):
        await pg.evaluate(SETV, {'nearResCount': ps}); await gen(pg, w=w, players=n, mirror='vertical', res=12)
        res.append(await pg.evaluate("""async()=>{const p=__tmx.S.snapshot.resource_positions;let mn=99;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)mn=Math.min(mn,Math.max(Math.abs(p[i][0]-p[j][0]),Math.abs(p[i][1]-p[j][1])));
          const b=(await __tmx.parseTmx(__tmx.S.lastTmx)).resources.map(String),a=p.map(String);return [mn,a.length,b.length,a.filter(x=>b.includes(x)).length]}"""))
    check('21a 近家资源池互不重叠（中心 Chebyshev ≥ 3），TMX 读回的资源点数量与坐标完全一致（修复）', all(m >= 3 and n == k == s for m, n, k, s in res), str(res))
    await pg.evaluate(SETV, {'nearResCount': 2})

    # 21b / 21c 墙体：全陆地图上画两笔 → 完成 → 清空 → 撤销 / 重做 → 清空后重新完成不残留旧墙
    await pg.evaluate("()=>{__tmx.selectShape('classic');document.getElementById('gridClear').click();document.getElementById('gridInvert').click()}")
    await gen(pg, w=100, players=4, mirror='none', res=8)
    await pg.click('#wizardTab'); await pg.wait_for_timeout(700); await pg.keyboard.press('b')
    free = await pg.evaluate("""()=>{const T=__tmx,h=T.getMatrix('height_map').data,p=[...T.currentSpawns(),...T.S.snapshot.resource_positions],out=[];for(let r=14;r<86&&out.length<2;r++){let ok=true;for(let c=28;c<62&&ok;c++)if(h[r*100+c]<=0)ok=false;if(ok&&!p.some(q=>Math.abs(q[0]-r)<=6&&q[1]>20&&q[1]<70)){out.push(r);r+=10}}return out}""")
    n0 = await pg.evaluate("window.__cliffs()"); await pg.evaluate(CLEAR); await pg.wait_for_timeout(100)  # 提示条会挡住画布顶部，先清掉
    for r0 in free: await stroke(r0, 32, 56)
    w2 = await pg.evaluate("window.__wall()")
    await pg.evaluate("window.__act('run_finalize')"); n1 = await pg.evaluate("window.__cliffs()"); rs0 = await pg.evaluate("__tmx.S.snapshot.resource_positions.length")
    await pg.evaluate("document.querySelector('[data-act=clear_brush_walls]').click()"); await pg.wait_for_timeout(300)
    await pg.click('#modal .modal-actions button:last-child'); await pg.evaluate("window.__idle()")
    w0 = await pg.evaluate("window.__wall()")
    await pg.evaluate("__tmx.globalUndo().then(()=>window.__idle())"); wu = await pg.evaluate("window.__wall()")
    await pg.evaluate("__tmx.globalUndo().then(()=>window.__idle())"); wu1 = await pg.evaluate("window.__wall()")
    await pg.evaluate("__tmx.globalRedo().then(()=>window.__idle())"); await pg.evaluate("__tmx.globalRedo().then(()=>window.__idle())"); wr = await pg.evaluate("window.__wall()")
    check('21b 清空墙体可以撤销：恢复全部笔触、之后仍能逐笔撤销，重做回到清空状态（修复）', len(free) == 2 and w2 > 0 and w0 == 0 and wu == w2 and 0 < wu1 < w2 and wr == 0, f'free={free} 画={w2} 清空={w0} 撤销={wu} 再撤销={wu1} 重做={wr}')
    await pg.evaluate("window.__act('run_finalize')"); n2 = await pg.evaluate("window.__cliffs()"); rs1 = await pg.evaluate("__tmx.S.snapshot.resource_positions.length")
    check('21c 擦掉墙体后重新完成：导出的 TMX 不再残留旧墙瓦片，资源点不丢失（修复）', n0 == 0 and n1 > 40 and n2 == 0 and rs1 >= rs0 - 1, f'生成={n0} 有墙={n1} 清空后={n2} 资源 {rs0}→{rs1}')

    # 21d 重新完成时以界面上的出生点为准：引擎侧旧出生点即使不合法也不能覆盖用户编辑
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S;T.removeSpawnIndex(1);await window.__sl(50);const want=T.currentSpawns().map(String),E=T.Engine,call=E.call;
      E.call=async function(a,...x){const r=await call.call(E,a,...x);if(a==='run_finalize')r.snapshot.cc_positions=[[0,0],[0,99],[99,0],[99,99]];return r};
      try{await window.__act('run_finalize')}finally{E.call=call}return [want,T.currentSpawns().map(String)]}""")
    check('21d 重新完成地图不会用引擎的旧出生点覆盖用户增删过的出生点（修复）', r[0] == r[1] and len(r[0]) == 3, str(r))

    # 21e 先放出生点再随机资源：编号不变、资源与出生点保持距离；手动资源点靠近出生点时提示
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,out=[];document.getElementById('players').value=10;document.getElementById('resources').value=30;document.getElementById('mirror').value='vertical';
      for(const id of ['players','resources','mirror'])document.getElementById(id).dispatchEvent(new Event('change',{bubbles:true}));
      for(let k=0;k<5;k++){await window.__act('run_coastline');await window.__act('run_height_ocean');document.getElementById('ccRandom').click();await window.__idle();const a=T.currentSpawns().map(String);document.getElementById('resRandom').click();await window.__idle();
        const b=T.currentSpawns().map(String),sp=T.currentSpawns();const d=Math.min(...S.snapshot.resource_positions.map(q=>Math.min(...sp.map(p=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))))));out.push([a.length,a.filter((q,i)=>b[i]!==q).length,d,S.snapshot.resource_positions.length])}
      document.querySelectorAll('#toastBox .toast').forEach(t=>t.remove());const n=S.snapshot.resource_positions.length,p=T.currentSpawns()[0];await T.placeResourceAt({row:p[0]+3,col:p[1]});await window.__idle();
      return {out,manual:[S.snapshot.resource_positions.length===n,window.__toasts().some(t=>/4 格以外/.test(t))]}}""")
    check('21e 分步编辑：随机资源避让已放置的出生点、玩家编号不变；手动资源点太近时拒绝（修复）', all(n == 10 and ch == 0 and d > 4 and rs > 0 for n, ch, d, rs in r['out']) and all(r['manual']), str(r))

    # 21f 随机资源点可以只删一个（连同镜像点）
    await pg.evaluate(CLEAR)
    await pg.evaluate("()=>{const q=__tmx.S.snapshot.resource_positions[0];window.__n=__tmx.S.snapshot.resource_positions.length;window.__q=q;__tmx.removeResourceAt({row:q[0],col:q[1]})}")
    await pg.wait_for_function("!document.getElementById('modal').hidden && document.getElementById('modalTitle').textContent==='删除随机资源点'", timeout=5000); await pg.wait_for_timeout(250)
    await pg.click('#modal .modal-actions button:last-child'); await pg.evaluate("window.__idle()")
    r = await pg.evaluate("()=>{const p=__tmx.S.snapshot.resource_positions.map(String);return [window.__n,p.length,p.includes(String(window.__q)),__tmx.S.randomResourceKeys.size]}")
    check('21f 随机资源点可以只删点中的那个（连同镜像点），其余保留', 1 <= r[0] - r[1] <= 2 and not r[2] and r[3] == 0, str(r))

    # 21g 多边形：Backspace / Ctrl+Z 退回顶点，Enter 闭合
    await pg.evaluate("()=>{__tmx.S.hillMode==='polygon'||document.getElementById('polygonMode').click()}"); await pg.evaluate("window.__idle()")
    r = await pg.evaluate("()=>{const T=__tmx;for(const [a,b] of [[30,30],[30,50],[50,50],[50,30],[60,20]])T.polygonClickAt({row:a,col:b});return T.S.drawingPolygon.vertices.length}")
    await pg.keyboard.press('Backspace'); v1 = await pg.evaluate("__tmx.S.drawingPolygon.vertices.length")
    await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(60); v2 = await pg.evaluate("__tmx.S.drawingPolygon.vertices.length")
    await pg.keyboard.press('Enter'); await pg.evaluate("window.__idle()")
    r2 = await pg.evaluate("[__tmx.S.drawingPolygon===null,__tmx.S.polygons.length,__tmx.S.polygons[0]?.vertices.length]")
    check('21g 画多边形：Backspace / Ctrl+Z 退回一个顶点，Enter 闭合', [r, v1, v2] == [5, 4, 3] and r2 == [True, 1, 3], f'{r},{v1},{v2} {r2}')

    # 21h 自由混战：路线可见；拖动后切回两队，队伍只有 A / B
    await pg.click('#quickTab'); await pg.evaluate("__tmx.selectShape('continent')"); await gen(pg, w=160, players=8, mirror='vertical', res=12)
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,set=v=>{const e=document.getElementById('gamePreset');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('ffa');await window.__sl(200);
      document.querySelectorAll('#toastBox .toast').forEach(t=>t.remove());T.setRoutesLayer(true);await window.__sl(500);const routes=T.routeCache.routes.length,warn=window.__toasts().filter(t=>/两支队伍/.test(t)).length;T.setRoutesLayer(false);
      let moved=false;const p=T.currentSpawns()[2];for(let d=3;d<20&&!moved;d++)for(const [a,b] of [[d,0],[-d,0],[0,d],[0,-d]])if(T.spawnCellValid(S.snapshot,p[0]+a,p[1]+b)){moved=T.moveSpawn(2,{row:p[0]+a,col:p[1]+b});if(moved)break}
      set('4v4');await window.__sl(250);const a=T.analyzeMap();return {routes,warn,moved,teams:a.teams.join(''),share:a.terr.share,sel:[...document.querySelectorAll('.spawn-team')].every(s=>s.value)}}""")
    check('21h 自由混战：接敌路线正常显示；移动出生点后切回两队对抗，队伍与领地统计正常（修复）', r['routes'] == 8 and r['warn'] == 0 and r['moved'] and set(r['teams']) == {'A', 'B'} and sorted(r['share']) == ['A', 'B'] and r['sel'], str(r))

    # 21i 一键微调保留手动改过的队伍
    r = await pg.evaluate("""async()=>{const T=__tmx;const s=document.querySelector('.spawn-team');s.value='B';s.dispatchEvent(new Event('change'));await window.__sl(120);const a=T.analyzeMap().teams.join(''),p=T.currentSpawns().map(String);await T.tuneFairness();const q=T.currentSpawns().map(String);return [a,T.analyzeMap().teams.join(''),p.filter((x,i)=>x!==q[i]).length]}""")
    check('21i 一键微调只改位置：手动调整过的队伍保持不变（修复）', r[0] == r[1] and r[0].count('A') != r[0].count('B'), str(r))

    # 21j 选中出生点时，领地 / 路线 / 对称图层仍会及时刷新
    await gen(pg, w=160, players=8, mirror='vertical', res=12); await pg.wait_for_timeout(700)
    r = await pg.evaluate("""async()=>{const T=__tmx;T.selectSpawn(3);T.setRoutesLayer(true);T.setTerritoryLayer(true);await window.__sl(900);const c=T.routeCache;const p=T.currentSpawns()[3];
      let ok=false;for(let d=2;d<20&&!ok;d++)for(const [a,b] of [[d,0],[-d,0],[0,d],[0,-d]])if(T.spawnCellValid(T.S.snapshot,p[0]+a,p[1]+b)){ok=T.moveSpawn(3,{row:p[0]+a,col:p[1]+b});if(ok)break}
      const t=performance.now();while(T.routeCache===c&&performance.now()-t<4000)await window.__sl(20);const dt=performance.now()-t;T.setRoutesLayer(false);T.setTerritoryLayer(false);T.selectSpawn(-1);return [ok,Math.round(dt)]}""")
    check('21j 选中出生点（画布持续重绘）时移动出生点，路线图层在 1 秒内刷新（修复）', r[0] and r[1] < 1000, str(r))

    # 21k 视图动画让位给滚轮
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,m=document.getElementById('map'),b=m.getBoundingClientRect();T.flyViewTo(0,0,8);await window.__sl(120);for(let i=0;i<6;i++)m.dispatchEvent(new WheelEvent('wheel',{deltaY:120,clientX:b.left+200,clientY:b.top+200,cancelable:true,bubbles:true}));const z=S.view.zoom;await window.__sl(700);return [z,S.view.zoom]}""")
    check('21k 飞行动画途中滚轮缩放立即接管，不会被动画弹回（修复）', abs(r[0] - r[1]) < 1e-6, str(r))
    await pg.keyboard.press('f'); await pg.wait_for_timeout(500)

    # 21l 镜像联动 + 方向键微调
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S;let i=-1,mv=null;const p=T.currentSpawns();
      for(let k=0;k<p.length&&!mv;k++){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const to=[p[k][0]+a,p[k][1]+b],m=T.mirrorMates(k,to);if(m.length===1&&[to,m[0].to].every(q=>T.spawnCellValid(S.snapshot,q[0],q[1]))){i=k;mv=[a,b];break}}}
      if(!mv)return null;document.getElementById('linkToggle').click();T.selectSpawn(i);window.__i=i;window.__mate=T.mirrorMates(i,p[i])[0].i;window.__p=p;window.__h=S.spawnHistory.length;return {mv,on:S.linkMirror}}""")
    if r:
        key = {(1, 0): 'ArrowDown', (-1, 0): 'ArrowUp', (0, 1): 'ArrowRight', (0, -1): 'ArrowLeft'}[tuple(r['mv'])]
        await pg.keyboard.press(key); await pg.keyboard.press(key)
        r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,p=window.__p,q=T.currentSpawns(),i=window.__i,j=window.__mate,W=160;const moved=q.map((x,k)=>String(x)!==String(p[k])?k:-1).filter(k=>k>=0).sort((a,b)=>a-b);
          const sym=q[i][0]===q[j][0]&&q[i][1]+q[j][1]===(p[i][1]+p[j][1]);const steps=S.spawnHistory.length-window.__h;await T.globalUndo();const back=T.currentSpawns().map(String).join()===p.map(String).join();document.getElementById('linkToggle').click();return {moved,want:[i,j].sort((a,b)=>a-b),sym,steps,back,off:!S.linkMirror}}""")
    check('21l 镜像联动：方向键微调时对称玩家同步移动，连续微调合并成一步撤销', bool(r) and r['moved'] == r['want'] and r['sym'] and r['steps'] == 1 and r['back'] and r['off'], str(r))

    # 21m 实景贴图：与 TMX 一致、开关、改动地形后自动退回、出生点改动不重画地形、偏好持久
    await pg.keyboard.press('Escape'); await pg.keyboard.press('j')
    await pg.wait_for_function("__tmx.tileScene.shown", timeout=8000); await pg.wait_for_timeout(400)
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,sc=T.tileScene.scene,fin=await T.finalTerrainFromTmx(S.lastTmx);
      const n=sc.chunks.size,cv=document.getElementById('map'),px=cv.getContext('2d').getImageData(cv.width>>1,cv.height>>1,60,60).data,set=new Set();for(let i=0;i<px.length;i+=4)set.add(px[i]<<16|px[i+1]<<8|px[i+2]);
      const p=T.currentSpawns()[0];T.removeSpawnIndex(0);await T.syncTmxUnits();await window.__sl(600);const kept=sc===T.tileScene.scene&&sc.chunks.size>=n&&T.tileScene.tmx===S.lastTmx&&T.tileScene.shown;await T.globalUndo();
      S.tmxDirty=true;T.renderMap();const off=T.tileScene.shown;S.tmxDirty=false;T.renderMap();
      return {cov:sc.coverage(),dims:[sc.rows,sc.cols,fin.rows,fin.cols],chunks:n,colors:set.size,kept,offWhenDirty:off===false,active:document.getElementById('layerTiles').classList.contains('active')}}""")
    check('21m 实景贴图：贴图齐全、颜色丰富，增删出生点只更新图标不重画地形，TMX 过期时自动退回色块', r['cov'] == 1 and r['dims'][:2] == r['dims'][2:] and r['chunks'] > 0 and r['colors'] > 60 and r['kept'] and r['offWhenDirty'] and r['active'], str(r))
    await pg.wait_for_timeout(500)
    r = await pg.evaluate("""async()=>{const T=__tmx;const a=await T.buildMapPngInfo('tiles'),b=await T.buildMapPngInfo('full');const pref=JSON.parse(localStorage.getItem('rmtool_prefs_v2'));return {t:[a.width,a.height,a.size],f:b.size,pref:pref.tiles}}""")
    async with pg.expect_download(timeout=60000) as dl: await pg.evaluate("__tmx.exportTilesImage()")
    path = os.path.join(tempfile.mkdtemp(), 'tiles.png'); await (await dl.value).save_as(path)
    head = open(path, 'rb').read(24); dim = (int.from_bytes(head[16:20], 'big'), int.from_bytes(head[20:24], 'big'))
    check('21n 实景小地图（≤500px / 512KB）与实景大图（160 格 × 20 像素 = 3200）导出，开关写入偏好', r['t'][0] <= 500 and r['t'][2] <= 512 * 1024 and r['t'][2] != r['f'] and r['pref'] is True and dim == (3200, 3200), f'{r} {dim}')
    await pg.evaluate("window.__idle()"); await pg.keyboard.press('j'); await pg.wait_for_timeout(150)

    # 21o 择优候选包：建造者按候选自己的地形落点
    r = await pg.evaluate(r"""async()=>{const T=__tmx,S=T.S;const bp=await (await fetch('./blueprints/generator_blueprint5.tmx')).text();const g=[[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1]];
      const r=await T.Engine.call('quick_generate',{grid:g,width:160,height:160,mirroring:'vertical',tileset:5,heightLevels:7,oceanLevels:3,numPlayers:8,numResources:10,blueprintXml:bp});const c=T.buildCandidate(r,0),tmx=await T.candidateTmx(c),fin=await T.finalTerrainFromTmx(tmx);
      const x=new TextDecoder().decode(tmx),m=/<layer[^>]*name="Units"[^>]*>\s*(?:<properties>[\s\S]*?<\/properties>\s*)?<data[^>]*>([\s\S]*?)<\/data>/.exec(x)[1].trim();const raw=Uint8Array.from(atob(m),q=>q.charCodeAt(0));
      const buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),u=new Uint32Array(buf);let n=0,wet=0;u.forEach((v,i)=>{if(v>=351&&v<401){n++;if(fin.height[i]<=0)wet++}});return [n,wet]}""")
    check('21o 择优候选包：起始建造者全部落在候选地图自己的陆地上（修复）', r[0] == 8 and r[1] == 0, str(r))

    # 21p 配方码：种子留空时不再误报参数改过；混战摘要不写成 NvN
    await pg.evaluate("()=>{__tmx.selectShape('island');document.getElementById('shapeSeed').value=''}"); await gen(pg, w=120, players=6, mirror='vertical', res=8); await pg.evaluate(CLEAR)
    r = await pg.evaluate("""async()=>{await __tmx.copyRecipe();await window.__sl(200);const a=[...window.__toasts(),document.getElementById('modalBody').textContent].join('|');return a}""")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{const e=document.getElementById('gamePreset');e.value='ffa';e.dispatchEvent(new Event('change',{bubbles:true}))}")
    nm = await pg.evaluate("__tmx.rollMapName()")
    check('21p 种子留空时复制配方码不再误报「参数改过」；混战地图名写成「N人混战」（修复）', '尚未生成' not in r and '混战' in nm and 'v' not in nm, f'{r[:160]} / {nm}')
    await pg.evaluate("()=>{const e=document.getElementById('gamePreset');e.value='3v3';e.dispatchEvent(new Event('change',{bubbles:true}))}")

    # 21q 涟漪只有一层；数据库连接被系统关闭后自动重连
    r = await pg.evaluate("""async()=>{const b=document.getElementById('generate'),r=b.getBoundingClientRect();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+20,clientY:r.top+10,button:0}));const n=b.querySelectorAll('.ripple,.ripple-box i').length;
      const P=__tmx.ProjectStore;await P.put('__t',1);P.db.close();let ok=false;try{await P.put('__t',2);ok=(await P.get('__t'))===2;await P.del('__t')}catch{}return [n,ok]}""")
    check('21q 按钮只有一层涟漪；IndexedDB 连接失效后自动重连，保存不再持续失败（修复）', r == [1, True], str(r))

    # 21r 新建项目：排队的自动保存不会把空草稿写回来
    await pg.evaluate("()=>{__tmx.removeSpawnIndex(0);document.getElementById('projectNew').click()}"); await pg.wait_for_timeout(300)
    await pg.click('#modal .modal-actions button:last-child'); await pg.wait_for_timeout(2600)
    r = await pg.evaluate("async()=>[(await __tmx.ProjectStore.get('current'))==null,document.getElementById('saveStatus').hidden,__tmx.cmp.prev]")
    check('21r 新建项目后草稿保持清空，不会被排队的自动保存写回（修复）', r == [True, True, None], str(r))
    check('3.36.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

    # 21u 混战海报：显示混战指标、不含 A / B 与 undefined；21v 队内地盘悬殊时体检给出提示
    pg = await new_page(b, base); await pg.click('#animToggle'); await pg.evaluate("__tmx.selectShape('continent')")
    await gen(pg, w=160, players=8, mirror='both', res=12)
    r = await pg.evaluate("""async()=>{const T=__tmx,sl=ms=>new Promise(r=>setTimeout(r,ms)),P=CanvasRenderingContext2D.prototype,ft=P.fillText;
      const grab=()=>{const out=[];P.fillText=function(t,...a){out.push(String(t));return ft.call(this,t,...a)};try{const c=T.buildPoster();return {out,size:[c.width,c.height]}}finally{P.fillText=ft}};
      const team=grab();const e=document.getElementById('gamePreset');e.value='ffa';e.dispatchEvent(new Event('change',{bubbles:true}));await sl(200);const ffa=grab();
      e.value='4v4';e.dispatchEvent(new Event('change',{bubbles:true}));await sl(200);
      const a=T.analyzeMap(),n=a.n,own=a.terr.owned;const fake={...a,terr:{...a.terr,counts:a.terr.counts.map((v,i)=>i===2||i===3?own*0.02:own*0.96/(n-2))}};const even={...a,terr:{...a.terr,counts:a.terr.counts.map(()=>own/n)}};
      const hit=v=>T.doctorVerdicts(v).filter(x=>/地盘明显偏小/.test(x.title)).map(x=>[x.title,x.level,x.spawn]);
      return {team:team.out.join('|'),ffa:ffa.out.join('|'),size:ffa.size,fake:hit(fake),even:hit(even)}}""")
    bad = [w for w in ('undefined', 'NaN', 'null') if w in r['ffa'] + r['team']]
    check('21u 分享海报：两队显示 A / B 指标，混战显示领地均衡 / 最近对手，且没有空值（修复）', '领地 A / B' in r['team'] and '领地均衡' in r['ffa'] and '最近对手' in r['ffa'] and 'A / B' not in r['ffa'] and not bad and r['size'][0] == 1080, f"{bad} {r['ffa'][:300]}")
    check('21v 体检：同队内地盘悬殊时提示并可定位，地盘均匀时不提示', r['fake'] == [['2 位玩家的地盘明显偏小', 'warn', 2]] and r['even'] == [], f"{r['fake']} {r['even']}")
    check('21u / 21v 过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

    # 21t 英文界面：新增的图层、开关、视图方案都有译文
    pg = await new_page(b, base); await pg.evaluate("()=>window.I18N.set('en')"); await pg.wait_for_timeout(300)
    r = await pg.evaluate("()=>{const t=q=>document.querySelector(q);const l=[t('#layerTiles').textContent,t('#linkToggle').textContent,t('#tilesBtn').title,t('#layerTiles').title,t('.vpr-label').textContent,...[...document.querySelectorAll('.vpr-btn')].flatMap(b=>[b.textContent,b.title]),t('#mapPngStyle option[value=tiles]').textContent];return l.filter(x=>/[\\u4e00-\\u9fff]/.test(x))}")
    check('21t 英文界面：实景 / 镜像联动 / 视图方案等文案全部有译文', r == [], str(r))
    await pg.context.close()

    # 21s 手机宽度：实景按钮可点、控件不超出画布
    pg = await new_page(b, base, w=390, h=844, touch=True); await pg.evaluate("()=>{__tmx.S.animate=false}")
    await gen(pg, js=True, w=120, players=6, mirror='vertical', res=8); await pg.wait_for_timeout(800); await pg.tap('#tilesBtn')
    await pg.wait_for_function("__tmx.tileScene.shown", timeout=8000)
    r = await pg.evaluate("()=>{const a=document.querySelector('.map-controls').getBoundingClientRect(),p=document.getElementById('mapPanel').getBoundingClientRect();return [a.right<=p.right,a.bottom<=p.bottom,document.documentElement.scrollWidth<=innerWidth]}")
    check('21s 手机宽度：实景按钮可用，工具条不越界、页面不横向滚动', all(r) and not pg.errors, f'{r} {pg.errors[:2]}')
    await pg.context.close()

async def sec22(b, base):
    # —— 22. 3.37.0：补位间距 / 镜像批量参数 / PC 跟随系统标记 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    # 22a 补位出生点与其它出生点保持真实距离（sep 是线性距离；旧版误与平方距离 dist2 比较，实际只要求 √sep）
    r = await pg.evaluate("""()=>{const T=__tmx,S=T.S;const keep=new Map(S.teamOverrides);
      const rows=160,cols=160,data=new Int32Array(rows*cols).fill(1);for(let r=19;r<=21;r++)for(let c=19;c<=21;c++)data[r*cols+c]=0;
      const s={meta:{height:rows,width:cols,mirroring:'none',hill_drawing_mode:'brush'},matrices:{height_map:{shape:[rows,cols],data}}};
      const out=T.rehomeSpawns(s,[[20,20],[17,22]]);S.teamOverrides=keep;
      const d=out.length===2?Math.hypot(out[0][0]-out[1][0],out[0][1]-out[1][1]):0;
      return {n:out.length,first:out[0],second:out[1],ok:out.length===2&&T.spawnCellValid(s,out[0][0],out[0][1])&&d>=6.4-1e-6,d:Math.round(d*100)/100}}""")
    check('22a 补位出生点与其它出生点保持 sep 距离（修复：旧版把线性距离与平方距离比较）', r['ok'], str(r))
    # 22b 镜像批量放置显式携带镜像模式；镜像点位于对称轴相邻格时不整组镜像（拆成逐个放置）
    r = await pg.evaluate("""()=>{const T=__tmx;const jobs=T.mirrorBatches([[10,10],[10,109],[10,59],[10,60]],'vertical',120,120);
      return {modes:jobs.map(j=>j.mirroring),whole:jobs.map(j=>j.mirrored),n:jobs.length}}""")
    check('22b 镜像批量放置每项都带镜像模式，轴两侧相邻格不整组镜像', r['modes'] == ['vertical'] * 3 and r['whole'] == [True, False, False], str(r))
    # 22c PC 版「跟随系统」标记：选跟随系统置 true，选具体主题 / 昼夜流转置 false
    r = await pg.evaluate("""()=>{const T=__tmx;T.applyTheme('system',true);const a=window.__tmxFollowSystem;T.applyTheme('dark',true);const b=window.__tmxFollowSystem;T.applyTheme('cycle',true);const c=window.__tmxFollowSystem;T.applyTheme('dark',true);return [a,b,c]}""")
    check('22c 主题选「跟随系统」时通知桥接解除窗口主题固定，具体主题 / 昼夜流转固定为对应深浅色', r == [True, False, False], str(r))
    check('3.37.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec23(b, base):
    # —— 23. 3.38.0：资源点编辑重写 / 数据保护 / 其余修复与新功能 ——
    CLEAR = "document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())"
    TOASTS = "[...document.querySelectorAll('#toastBox .toast')].map(t=>t.textContent)"
    IDLE = "document.getElementById('busy').hidden && !window.__tmx.S.locked"
    async def idle(pg, ms=120):
        await pg.wait_for_timeout(ms); await pg.wait_for_function(IDLE, timeout=60000); await pg.wait_for_timeout(60)
    async def feed(pg, js_file, inp='tmxFile'):
        await pg.evaluate("async ([src,id])=>{const f=await (0,eval)(src)();const dt=new DataTransfer();dt.items.add(f);const i=document.getElementById(id);i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))}", [js_file, inp]); await settle(pg)
    CUR = "async()=>new File([window.__tmx.S.lastTmx],'foo.tmx')"
    # 画布与 TMX 里的资源点是否逐个一致
    SAME = """async()=>{const T=__tmx,t=await T.parseTmx(T.S.lastTmx),k=a=>a.map(String).sort().join(';');return k(t.resources)===k(T.S.snapshot.resource_positions)}"""
    RES = "__tmx.S.snapshot.resource_positions.length"
    # 找一个本体与镜像位置都能放资源点的格子
    SPOT = """()=>{const T=__tmx,S=T.S,[R,C]=T.dims(),d=T.resDirect();for(let r=6;r<R-6;r++)for(let c=6;c<C/2-8;c++)if([0,1].every(k=>!T.resPlaceIssue(S.snapshot,r,k?C-1-c:c,true))&&T.resourceCellValid(S.snapshot,r,c)&&T.resourceCellValid(S.snapshot,r,C-1-c))return {row:r,col:c};return null}"""

    pg = await new_page(b, base); await pg.click('#animToggle'); await pg.evaluate("__tmx.S.nearRes.enabled=false")
    # 23a 快速生成 / 形态生成的地图：右键删一个资源点先询问，只删点中的一组，并可撤销（旧版不加提示删光全部）
    for shape in ('classic', 'island'):
        await pg.evaluate("s=>{__tmx.selectShape(s)}", shape); await gen(pg, w=120, players=4, mirror='vertical', res=16); await pg.evaluate(CLEAR)
        n0 = await pg.evaluate(RES)
        await pg.evaluate("()=>{const q=__tmx.S.snapshot.resource_positions[0];__tmx.removeResourceAt({row:q[0],col:q[1]})}")
        await pg.wait_for_function("document.getElementById('modal').classList.contains('show')", timeout=5000); await pg.wait_for_timeout(200)
        await pg.click('#modal .modal-actions button:last-child'); await idle(pg)
        n1 = await pg.evaluate(RES); await pg.evaluate("__tmx.globalUndo()"); await idle(pg); n2 = await pg.evaluate(RES)
        check(f'23a {shape}：删一个随机资源点只减少这一组，Ctrl+Z 放回（旧版 {n0} 个全部删光）', 0 < n0 - n1 <= 2 and n2 == n0, f'{n0}→{n1}→{n2}')
    # 23b 已有资源点上再点：拒绝，不再叠放
    await pg.evaluate("__tmx.selectShape('classic')"); await gen(pg, w=120, players=2, mirror='vertical', res=0); await pg.evaluate(CLEAR)
    p = await pg.evaluate(SPOT)
    await pg.evaluate("p=>__tmx.placeResourceAt(p)", p); await idle(pg); a = await pg.evaluate(RES)
    await pg.evaluate("p=>__tmx.placeResourceAt(p)", p); await pg.evaluate("p=>__tmx.placeResourceAt({row:p.row+1,col:p.col+1})", p); await idle(pg); c = await pg.evaluate(RES)
    check('23b 在已有资源点上 / 旁边再点：提示重叠，不再叠出第二个（旧版 2→4→6）', a == 2 and c == 2 and any('与已有资源点重叠' in t for t in await pg.evaluate(TOASTS)), f'{a} {c}')
    # 23c 引擎路径：放置进全局撤销；重做后再完成地图，TMX 与画布一致
    h = await pg.evaluate("[__tmx.S.history.at(-1), document.getElementById('undoGlobal').title, document.getElementById('undoGlobal').dataset.n]")
    await pg.evaluate("__tmx.globalUndo()"); await idle(pg); u = await pg.evaluate(RES); await pg.evaluate("__tmx.globalRedo()"); await idle(pg); r = await pg.evaluate(RES)
    await pg.evaluate("document.querySelector('[data-act=run_finalize]')?.click()"); await settle(pg)
    check('23c 放置资源点进入撤销栈（按钮写明撤销什么、几步），撤销 / 重做 / 重新完成后 TMX 一致', h[0] == 'resource' and '资源点' in h[1] and h[2] == '1' and [u, r] == [0, 2] and await pg.evaluate(SAME), f'{h} {u} {r}')
    # 23d 清空资源点：近家资源不再立刻补回，撤销后全部恢复
    await pg.evaluate("__tmx.S.nearRes.enabled=true"); await gen(pg, w=140, players=6, mirror='vertical', res=10); await pg.evaluate(CLEAR)
    n0, k0 = await pg.evaluate(f"[{RES}, __tmx.S.nearResKeys.size]")
    await pg.evaluate("document.querySelector('[data-act=clear_resource]').click()"); await pg.wait_for_timeout(350); await pg.click('#modal .modal-actions button:last-child'); await idle(pg)
    n1 = await pg.evaluate(RES); await pg.evaluate("__tmx.globalUndo()"); await idle(pg); n2, k2 = await pg.evaluate(f"[{RES}, __tmx.S.nearResKeys.size]")
    check('23d 清空资源点连近家资源一起清掉且可撤销恢复', k0 > 0 and n1 == 0 and n2 == n0 and k2 == k0, f'{n0}/{k0} → {n1} → {n2}/{k2}')

    # 23e 导入 TMX：当前地图先备份；对比图与「换回上一张」指向同一张
    await gen(pg, w=120, players=4, mirror='vertical', res=10); await pg.evaluate("window.__a=__tmx.currentSpawns().map(String).join(';');window.__tmxA=__tmx.S.lastTmx.slice()")
    await gen(pg, w=100, players=2, mirror='vertical', res=6); sB = await pg.evaluate("__tmx.currentSpawns().map(String).join(';')"); await pg.evaluate(CLEAR)
    await feed(pg, "async()=>new File([window.__tmxA],'foo.tmx')")
    act = await pg.evaluate("[...document.querySelectorAll('.toast-act')].map(x=>x.textContent)"); dA = await pg.evaluate("__tmx.dims()")
    await pg.evaluate("__tmx.restorePrevious()"); await idle(pg, 300); sB2 = await pg.evaluate("__tmx.currentSpawns().map(String).join(';')")
    check('23e 导入 TMX 前自动备份当前地图，提示条可直接找回（旧版直接丢失）', dA == [120, 120] and '找回上一张' in act and sB2 == sB, f'{dA} {act} {sB2 == sB}')
    # 23f 导入的地图增删资源点：直接写进 TMX，镜像联动、撤销 / 重做、读回一致
    await feed(pg, "async()=>new File([window.__tmxA],'foo.tmx')"); await pg.evaluate(CLEAR)
    d = await pg.evaluate("[__tmx.S.source,__tmx.resDirect()]"); n0 = await pg.evaluate(RES); p = await pg.evaluate(SPOT)
    await pg.evaluate("p=>__tmx.placeResourceAt(p)", p); await idle(pg); n1 = await pg.evaluate(RES); ok1 = await pg.evaluate(SAME)
    await pg.evaluate("p=>__tmx.removeResourceAt(p)", p); await idle(pg); n2 = await pg.evaluate(RES); ok2 = await pg.evaluate(SAME)
    seq = []
    for f in ('globalUndo', 'globalUndo', 'globalRedo', 'globalRedo'):
        await pg.evaluate(f"__tmx.{f}()"); await idle(pg); seq.append(await pg.evaluate(RES)); seq.append(await pg.evaluate(SAME))
    check('23f 导入的地图可增删资源点（含镜像），撤销 / 重做每一步 TMX 都与画布一致', d == ['import', True] and n1 == n0 + 2 and n2 == n0 and ok1 and ok2 and seq == [n1, True, n0, True, n1, True, n0, True], f'{d} {n0} {n1} {n2} {ok1} {ok2} {seq}')
    # 23g 新资源点压到起始建造者时，导出前重新给建造者找位置；槽位校验仍通过
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,u=async()=>{const xml=new TextDecoder().decode(S.lastTmx);return xml};
      const t=await T.parseTmx(S.lastTmx);const v=await T.verifySpawnMapping(S.lastTmx,T.currentSpawns());return [v.ok,t.positions.length]}""")
    check('23g 资源点直改后出生点槽位读回仍全部一致', r == [True, 4], str(r))
    # 23h 损坏的项目文件：地图与左侧参数都不变
    before = await pg.evaluate("[document.getElementById('width').value,document.getElementById('players').value,document.getElementById('mapName').value,__tmx.dims().join()]")
    await feed(pg, "async()=>new File([JSON.stringify({params:{width:333,height:333,numPlayers:9},mapName:'坏的',tmx:btoa('not a tmx')})],'x.json',{type:'application/json'})")
    after = await pg.evaluate("[document.getElementById('width').value,document.getElementById('players').value,document.getElementById('mapName').value,__tmx.dims().join()]")
    check('23h 项目文件里的 TMX 损坏：地图与参数都保持原样', before == after, f'{before} → {after}')
    check('23（一）无页面错误', not [e for e in pg.errors if 'Failed to load' not in e], str(pg.errors[:3])); await pg.context.close()

    pg = await new_page(b, base); await pg.click('#animToggle')
    # 23i 惊喜生成：先确认后改参数
    await gen(pg, w=120, players=6, mirror='vertical', res=10); await pg.evaluate("__tmx.removeSpawnIndex(0)")
    P = "['width','tileset','mirror','players','resources','heightLevels','oceanLevels'].map(i=>document.getElementById(i).value).join()+document.getElementById('shapeTag').textContent"
    a = await pg.evaluate(P); await pg.click('#surprise'); await pg.wait_for_timeout(450); shown = await pg.evaluate("document.getElementById('modal').classList.contains('show')")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); check('23i 惊喜生成点「取消」后参数保持不变', shown and await pg.evaluate(P) == a, a)
    # 23j 空白输入
    await pg.fill('#width', '200'); await pg.press('#width', 'Tab'); await pg.fill('#width', ''); await pg.press('#width', 'Tab'); w = await pg.input_value('#width')
    await pg.fill('#players', '8'); await pg.press('#players', 'Tab'); await pg.fill('#players', ''); mid = await pg.evaluate("document.getElementById('gamePreset').value"); await pg.press('#players', 'Tab')
    check('23j 清空输入框再离开：恢复原来的值，预设不跳变（旧版变成 40 / 0）', [w, mid, await pg.input_value('#players')] == ['200', '4v4', '8'], f'{w} {mid}')
    # 23k 网格双指
    r = await pg.evaluate("""()=>{const S=__tmx.S,g=document.getElementById('grid');document.getElementById('mirror').value='none';g.scrollIntoView();
      const ev=(t,id,r,k)=>{const b=g.children[r*S.grid.length+k].getBoundingClientRect();g.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:b.x+b.width/2,clientY:b.y+b.height/2,bubbles:true,button:0}))};
      const k=JSON.stringify,a=k(S.grid),u=S.gridUndo.length,off=S.grid[0].findIndex(v=>!v);ev('pointerdown',1,0,off);ev('pointerdown',2,0,0);ev('pointerup',2,0,0);ev('pointerup',1,0,off);
      const b=k(S.grid),n=S.gridUndo.length-u;document.getElementById('gridUndo').click();return [a!==b,n,k(S.grid)===a]}""")
    check('23k 画网格时第二根手指碰到：这一笔仍能撤销', r == [True, 1, True], str(r))
    # 23l 微调期间不能再改出生点
    await gen(pg, w=200, players=30, mirror='vertical', res=10); await pg.evaluate("document.activeElement?.blur?.()"); n = await pg.evaluate("__tmx.currentSpawns().length")
    await pg.keyboard.press('o'); await pg.wait_for_timeout(40); mid = await pg.evaluate("(()=>{const l=__tmx.S.locked;__tmx.removeSpawnIndex(0);return [l,__tmx.currentSpawns().length]})()"); await idle(pg, 300)
    check('23l 公平度微调期间锁定编辑，删除不会在算完后「复活」', mid == [True, n] and await pg.evaluate("__tmx.currentSpawns().length") == n, str(mid))
    # 23m 视图方案高亮跟随真实图层
    act = "document.querySelector('#viewPresetRow .vpr-btn.active')?.dataset.vp||''"
    s = [await pg.evaluate(act)]
    await pg.evaluate("document.querySelector('#viewPresetRow .vpr-btn[data-vp=tactic]').click()"); await pg.wait_for_timeout(60); s.append(await pg.evaluate(act))
    await pg.evaluate("document.getElementById('layerRoutes').click()"); await pg.wait_for_timeout(60); s.append(await pg.evaluate(act))
    await pg.evaluate("document.getElementById('layerTerritory').click()"); await pg.wait_for_timeout(60); s.append(await pg.evaluate(act))
    check('23m 视图方案高亮按当前图层匹配，手动改图层后不再停在旧方案', s == ['edit', 'tactic', '', 'edit'], str(s))
    # 23n 自适应网格：低倍缩放也看得到；格距规则
    r = await pg.evaluate("""()=>{const T=__tmx,cv=document.getElementById('map'),px=()=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)|0;return h};
      T.S.selectedSpawn=-1;T.S.view.zoom=2;T.renderMap?.();const a=px();T.S.layers.grid=true;T.renderMap?.();const b=px();T.S.layers.grid=false;
      const g=[0.3,1.5,2,4,8,20,40].map(z=>[z,T.gridSteps(z)]);return [a!==b,g.every(([z,s])=>s.minor*z>=8-1e-9||s.minor===s.major||s.minor===1),g.every(([z,s])=>s.major*z>=56&&s.major%s.minor===0)]}""")
    check('23n 网格在 2 倍缩放下可见，主线间隔不小于 56 像素且能被细线整除', r == [True, True, True], str(r))
    # 23o 命令面板跳转 + 坐标牌
    await pg.evaluate("__tmx.fitView&&__tmx.fitView()"); await pg.click('#coord'); await pg.wait_for_timeout(200); await pg.keyboard.type('40 150'); t = await pg.inner_text('.cmdk-item.active .cmdk-t')
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1000)
    r = await pg.evaluate("(()=>{const S=__tmx.S,m=document.getElementById('map').getBoundingClientRect();return [Math.floor((m.height/2-S.view.y)/S.view.zoom)+1,Math.floor((m.width/2-S.view.x)/S.view.zoom)+1]})()")
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(200); await pg.keyboard.type('p7'); t2 = await pg.inner_text('.cmdk-item.active .cmdk-t'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); sel = await pg.evaluate("__tmx.S.selectedSpawn")
    bad = await pg.evaluate("__tmx.cmdkJumps('999 1')[0].c.bad")
    check('23o 坐标牌 / 命令面板：输入「40 150」跳到该格，「p7」选中玩家 7，越界给出提示', t == '跳到坐标 40, 150' and r == [40, 150] and t2 == '跳到玩家 7' and sel == 6 and bad is True, f'{t} {r} {t2} {sel} {bad}')
    # 23p 英文界面下按屏幕上的英文标题搜索
    await pg.evaluate("I18N.set('en')"); await pg.wait_for_timeout(200); title = await pg.evaluate("I18N.t('地图体检')"); await pg.keyboard.press('Control+k'); await pg.wait_for_function("document.activeElement?.id==='cmdkInput'"); await pg.keyboard.type(title)
    r = await pg.inner_text('.cmdk-item.active .cmdk-t'); await pg.keyboard.press('Escape'); await pg.evaluate("I18N.set('zh-CN')"); await pg.wait_for_timeout(150)
    check('23p 英文界面下可用英文标题搜索命令', r.lower() == title.lower() and title != '地图体检', f'{title} / {r}')
    await pg.evaluate("I18N.set('en')"); await pg.evaluate("__tmx.removeSpawnIndex(0)"); await pg.wait_for_timeout(250)
    r = await pg.evaluate("[document.getElementById('undoGlobal').title, document.getElementById('recipeQr').title, document.getElementById('coord').title].filter(s=>/[\\u4e00-\\u9fff]/.test(s))"); await pg.evaluate("I18N.set('zh-CN')"); await pg.wait_for_timeout(150)
    check('23p2 英文界面：撤销说明 / 二维码 / 坐标牌的提示均已翻译', r == [], str(r))
    # 23q 二维码弹窗与海报
    await pg.click('#recipeQr'); await pg.wait_for_timeout(500)
    r = await pg.evaluate("[document.querySelector('.qr-svg')?.viewBox.baseVal.width, document.querySelector('#modal .recipe-code').value.startsWith('TMX1-')]"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
    check('23q 配方码二维码弹窗：点阵与配方码同时给出', r[0] >= 29 and r[1], str(r))
    # 23r 恢复默认：形态 / 陆地 / 种子 / 近家资源一起恢复
    await pg.evaluate("()=>{const T=__tmx;T.selectShape('volcano',true);document.getElementById('shapeSeed').value='77';T.S.nearRes={enabled:false,perSpawn:5,min:6,max:9}}"); await pg.evaluate("__tmx.resetAll()"); await pg.wait_for_timeout(300)
    r = await pg.evaluate("[document.getElementById('shapeTag').textContent,document.getElementById('shapeSeed').value,JSON.stringify(__tmx.S.nearRes),document.getElementById('nearResCount').value]")
    check('23r 恢复默认同时重置地形形态、种子与近家资源', r == ['经典', '', '{"enabled":true,"perSpawn":2,"min":10,"max":20}', '2'], str(r))
    check('23（二）无页面错误', not pg.errors, str(pg.errors[:3])); await pg.context.close()

    # 23z 六处小修复：多边形空撤销 / 完成前等多边形同步 / 补完步骤用界面参数 / 三指缩放 / 删最近的一个 / 对称修复后预设同步
    pg = await new_page(b, base); await pg.click('#animToggle'); await gen(pg, w=120, players=6, mirror='vertical', res=10); await pg.evaluate(CLEAR)
    r = await pg.evaluate("""()=>{const S=__tmx.S,h=S.history.length;S.drawingPolygon={id:99,vertices:[[10,10],[10,20]],edgeGaps:[],closed:false};document.querySelector('[data-act=clear_all_polygons]').click();return h}"""); await idle(pg)
    e = await pg.evaluate("[__tmx.S.drawingPolygon, __tmx.S.history.length, __tmx.S.polyUndo.length]")
    check('23z1 只画了一半的多边形点「清空」：直接丢弃，不留下按了没反应的撤销记录', e == [None, r, 0], f'{r} {e}')
    r = await pg.evaluate("""()=>{const cv=document.getElementById('map'),b=cv.getBoundingClientRect(),S=__tmx.S;const ev=(t,id,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:id===11,clientX:b.x+x,clientY:b.y+y,bubbles:true,button:0}));
      ev('pointerdown',11,100,300);ev('pointerdown',12,400,300);ev('pointerdown',13,420,560);ev('pointermove',11,101,300);ev('pointerup',11,101,300);const a={...S.view};ev('pointermove',12,401,300);const z={...S.view};ev('pointerup',12,401,300);ev('pointerup',13,420,560);
      return [Math.abs(z.zoom/a.zoom-1)<0.02,Math.hypot(z.x-a.x,z.y-a.y)<12]}""")
    check('23z2 三指抬起一指后继续双指操作，画面不跳', r == [True, True], str(r))
    await pg.evaluate("()=>{const e=document.getElementById('players');e.value=5;e.dispatchEvent(new Event('change',{bubbles:true}));__tmx.removeSpawnIndex(0)}"); p0 = await pg.evaluate("document.getElementById('gamePreset').value"); await pg.evaluate("__tmx.repairSpawnSymmetry()"); await idle(pg)
    r = await pg.evaluate("[document.getElementById('players').value, document.getElementById('gamePreset').value]"); check('23z3 对称修复补齐出生点后，人数与对战预设一起更新', p0 == 'free' and r == ['6', '3v3'], f'{p0} {r}')
    await pg.evaluate("()=>{const S=__tmx.S;S.hillMode='brush'}"); await pg.click('#wizardTab'); await pg.wait_for_timeout(200); await pg.click('#polygonMode'); await idle(pg)
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,E=T.Engine,o=E.call.bind(E),log=[];E.call=(a,...r)=>{log.push(a);return o(a,...r)};
      S.polygons=[{id:1,vertices:[[40,40],[40,60],[60,60],[60,40]],edgeGaps:[false,false,false,false],closed:true}];
      const g=i=>{S.selectedPolygonId=1;S.selectedEdgeIndex=i;document.getElementById('toggleGap').click()};g(0);g(1);document.querySelector('[data-act=run_finalize]').click();
      await new Promise(r=>setTimeout(r,300));while(S.locked)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,300));E.call=o;return [log.lastIndexOf('update_polygons'),log.indexOf('run_finalize'),S.tmxDirty]}""")
    check('23z4 刚改完多边形就点「完成」：先同步多边形再完成，TMX 不会缺最后一笔', 0 <= r[0] < r[1] and r[2] is False, str(r))
    await gen(pg, w=100, players=4, mirror='vertical', res=6); await pg.evaluate("document.querySelector('[data-act=run_coastline]').click()"); await settle(pg)
    await pg.evaluate("""()=>{const E=__tmx.Engine,o=E.call.bind(E);window.__log=[];E.call=(a,p,...r)=>{window.__log.push([a,p&&p.wallMagnetism,p&&p.seed]);return o(a,p,...r)};const m=document.getElementById('wallMagnetism');m.value=40;m.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('seed').value='5'}""")
    await pg.evaluate("document.getElementById('export').click()"); await pg.wait_for_function("document.getElementById('modalTitle').textContent==='地图尚未完成'", timeout=8000); await pg.wait_for_timeout(250); await pg.click('#modal .modal-actions button:last-child'); await settle(pg)
    r = await pg.evaluate("window.__log.find(x=>x[0]==='run_height_ocean')"); check('23z5 「补完剩余步骤」沿用界面上的墙体吸附强度与随机种子', r == ['run_height_ocean', 40, 5], str(r))
    await pg.evaluate("window.__tmxA=__tmx.S.lastTmx.slice()"); await feed(pg, "async()=>new File([window.__tmxA],'foo.tmx')")
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,[R,C]=T.dims(),ok=(r,c)=>!T.resPlaceIssue(S.snapshot,r,c,true);for(let r=4;r<R-4;r++)for(let c=4;c<C/2-8;c++)if(ok(r,c)&&ok(r,c+3)){const A=[r,c],B=[r,c+3];await T.patchResources([A,B],[],new Set([String(B)]));await T.removeResourceAt({row:r,col:c});const k=S.snapshot.resource_positions.map(String);return [k.includes(String(A)),k.includes(String(B))]}return null}"""); await idle(pg)
    check('23z6 两个资源点相邻时删的是点中的那个，不会误删旁边的近家资源', r == [False, True], str(r))
    check('23（三）无页面错误', not pg.errors, str(pg.errors[:3])); await pg.context.close()

    # 23s 重跑海岸线：备份原图；没有手动编辑时反复点不询问，画过墙再点会询问
    pg = await new_page(b, base); await pg.click('#animToggle'); await gen(pg, w=100, players=4, mirror='vertical', res=6); await pg.evaluate("__tmx.removeSpawnIndex(0)"); s0 = await pg.evaluate("__tmx.currentSpawns().map(String).join(';')"); await pg.evaluate(CLEAR)
    coast = "document.querySelector('[data-act=run_coastline]').click()"; shown = "document.getElementById('modal').classList.contains('show')"
    await pg.evaluate(coast); await settle(pg); m1 = await pg.evaluate(shown); act = await pg.evaluate("[...document.querySelectorAll('.toast-act')].map(x=>x.textContent)")
    # 3.40.0：找回的是完整的原图；动过手的未完成地图连同分步进度自动备份，不再打断询问，可以一键找回继续画
    await pg.evaluate("__tmx.restorePrevious()"); await idle(pg, 300); s1 = await pg.evaluate("__tmx.currentSpawns().map(String).join(';')")
    await pg.evaluate(coast); await settle(pg); await pg.evaluate(coast); await settle(pg); m2 = await pg.evaluate(shown)
    await pg.evaluate("__tmx.S.brushOps.push({m:'vertical',stroke:{points:[[5,5]],value:1,brush_size:1}})"); await pg.evaluate(coast); await settle(pg); m3 = await pg.evaluate(shown); n3 = await pg.evaluate("__tmx.S.brushOps.length")
    await pg.evaluate("__tmx.restorePrevious()"); await idle(pg, 300); n4 = await pg.evaluate("[__tmx.S.brushOps.length,__tmx.mapUnfinished(),__tmx.canReplay()]")
    check('23s 重跑「① 海岸线」：完整地图先备份可找回；反复试形状不打扰；画过墙的未完成地图自动备份并可找回继续编辑', [m1, m2, m3] == [False, False, False] and '找回上一张' in act and s0 == s1 and n3 == 0 and n4 == [1, True, True], f'{m1} {m2} {m3} {act} {s0 == s1} {n3} {n4}')
    # 23t 择优：最后一张之后引擎又动过，则不允许分步编辑
    await gen(pg, w=80, players=2, mirror='vertical', res=4); await pg.evaluate("""()=>{const E=__tmx.Engine,o=E.call.bind(E);let n=0;window.__restore=()=>{E.call=o};
      E.call=async(a,...r)=>{if(a==='quick_generate'&&++n>=4){await o('clear_resource');throw new Error('模拟：最后一张生成失败')}return o(a,...r)}}""")
    await pg.click('#bestOf'); await pg.wait_for_function("document.getElementById('modalTitle').textContent.startsWith('择优生成')&&document.getElementById('modal').classList.contains('show')", timeout=60000); await pg.wait_for_timeout(200)
    r = await pg.evaluate("()=>{const c=[...document.querySelectorAll('.cand')];window.__restore();c.sort((a,b)=>b.dataset.i-a.dataset.i)[0].click();return [c.length,Number(c[0].dataset.i)]}")  # 选生成顺序上的最后一张成功候选
    await pg.click('#modal .modal-actions button:last-child'); await idle(pg, 300)
    e = await pg.evaluate("[__tmx.S.snapshotEpoch===__tmx.S.engineEpoch, __tmx.resDirect(), __tmx.S.randomResourceKeys.size]")
    check('23t 择优：之后又有一张失败、引擎状态已不是所选地图时，采用后不再允许引擎分步编辑（资源点仍可直改）', r == [3, 2] and e == [False, True, 4], f'{r} {e}')
    # 23u 显影：开着动画时导入地图触发，约 1 秒后结束；减少动态效果时不触发
    await pg.click('#animToggle'); on = await pg.evaluate("(()=>{__tmx.startTide(__tmx.S.snapshot);const a=!!__tmx.tideState();return a})()"); await pg.evaluate("__tmx.startTide(__tmx.S.snapshot);window.dispatchEvent(new Event('resize'))"); await pg.wait_for_timeout(1700); off = await pg.evaluate("!!__tmx.tideState()")
    await pg.emulate_media(reduced_motion='reduce'); calm = await pg.evaluate("(()=>{__tmx.startTide(__tmx.S.snapshot);return !!__tmx.tideState()})()")
    check('23u 地形显影播放后自动结束；系统要求减少动态效果时不播放', [on, off, calm] == [True, False, False], f'{on} {off} {calm}'); await pg.context.close()

    # 23v 草稿保护：没点恢复就生成新图，旧草稿转存到版本历史；草稿卡片可直接恢复
    ctx = await b.new_context(viewport={'width': 1366, 'height': 860}, locale='zh-CN'); pg = await ctx.new_page()
    async def load():
        await pg.goto(base); await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000); await pg.wait_for_timeout(700)
    await load(); await pg.click('#animToggle'); await gen(pg, w=100, players=4, mirror='vertical', res=6)
    await pg.evaluate("()=>{const e=document.getElementById('mapName');e.value='手工图';e.dispatchEvent(new Event('input',{bubbles:true}));__tmx.removeSpawnIndex(0)}"); await pg.wait_for_timeout(2300)
    await load(); card = await pg.evaluate("[!document.getElementById('draftCard').hidden,document.getElementById('draftName').textContent,!document.getElementById('draftThumb').hidden]")
    await gen(pg, w=120, players=6, mirror='vertical', res=6); await pg.wait_for_timeout(2600)
    r = await pg.evaluate("async()=>{const l=await __tmx.HistoryStore.list(),e=l.find(x=>x.label==='未恢复的草稿');const p=e&&await __tmx.HistoryStore.get(e.id);return [!!e,e?.name,p?.spawnPositions?.length,p?.params?.width]}")
    check('23v 没恢复的草稿不会被新地图的自动保存盖掉，已转存到版本历史', card == [True, '手工图', True] and r == [True, '手工图', 3, 100], f'{card} {r}')
    await load(); await pg.click('#draftCard'); await settle(pg)
    r = await pg.evaluate("[__tmx.dims().join(),document.getElementById('emptyState').classList.contains('hide'),document.getElementById('draftCard').hidden]"); check('23w 点草稿卡片直接恢复上次的地图', r == ['120,120', True, True], str(r))
    await pg.evaluate("__tmx.S.autoSave&&0"); n = await pg.evaluate("async()=>(await __tmx.HistoryStore.list()).filter(x=>x.label==='未恢复的草稿').length"); await pg.wait_for_timeout(2300)
    check('23x 已恢复过的草稿不重复转存', n == 1 and await pg.evaluate("async()=>(await __tmx.HistoryStore.list()).filter(x=>x.label==='未恢复的草稿').length") == 1, str(n)); await ctx.close()

    # 23y 手机布局：配方码一行与草稿卡片不溢出
    m = await new_page(b, base, w=360, h=740, touch=True)
    r = await m.evaluate("()=>{const q=s=>document.querySelector(s).getBoundingClientRect();document.getElementById('menuBtn').click();const a=document.querySelector('.recipe-row');return [document.documentElement.scrollWidth<=360,[...a.children].every(x=>x.getBoundingClientRect().right<=a.getBoundingClientRect().right+1)]}")
    check('23y 360px 手机：配方码一行（含二维码按钮）不溢出', r == [True, True], str(r)); await m.context.close()

async def sec24(b, base):
    # —— 24. 3.39.0：导入地图资源点镜像删除一致性 / 草稿卡片收起 / 二维码错误提示 ——
    pg = await new_page(b, base); await pg.click('#animToggle'); await pg.evaluate("__tmx.S.nearRes.enabled=false")
    SAME = """async()=>{const T=__tmx,t=await T.parseTmx(T.S.lastTmx),k=a=>a.map(String).sort().join(';');return k(t.resources)===k(T.S.snapshot.resource_positions)}"""
    RES = "__tmx.S.snapshot.resource_positions.length"
    SPOT = """()=>{const T=__tmx,S=T.S,[R,C]=T.dims();for(let r=6;r<R-6;r++)for(let c=6;c<C/2-8;c++)if([0,1].every(k=>!T.resPlaceIssue(S.snapshot,r,k?C-1-c:c,true))&&T.resourceCellValid(S.snapshot,r,c)&&T.resourceCellValid(S.snapshot,r,C-1-c))return {row:r,col:c};return null}"""
    # 24a 导入地图对称检测为 none（下拉框仍是 vertical）时：放置按镜像加 2 个，删除也删掉这 2 个，撤销 / 重做数量一致
    await gen(pg, w=120, players=4, mirror='vertical', res=10)
    await pg.evaluate("window.__tmxA=__tmx.S.lastTmx.slice()")
    await pg.evaluate("async()=>{const f=new File([window.__tmxA],'foo.tmx');const dt=new DataTransfer();dt.items.add(f);const i=document.getElementById('tmxFile');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))}"); await settle(pg)
    n0 = await pg.evaluate(RES); p = await pg.evaluate(SPOT)
    # 模拟对称检测判为 none：只改快照 meta，下拉框保持 vertical（3.38 中 23f 偶发失败的状态）
    await pg.evaluate("()=>{__tmx.S.snapshot.meta.mirroring='none';document.getElementById('mirror').value='vertical'}")
    await pg.evaluate("p=>__tmx.placeResourceAt(p)", p); await settle(pg); n1 = await pg.evaluate(RES)
    await pg.evaluate("p=>__tmx.removeResourceAt(p)", p); await settle(pg); n2 = await pg.evaluate(RES); ok2 = await pg.evaluate(SAME)
    seq = []
    for f in ('globalUndo', 'globalUndo', 'globalRedo', 'globalRedo'):
        await pg.evaluate(f"__tmx.{f}()"); await settle(pg); seq.append(await pg.evaluate(RES)); seq.append(await pg.evaluate(SAME))
    check('24a 导入地图 meta=none 而下拉框=vertical：镜像放置 2 个、删除也删 2 个，撤销 / 重做每步 TMX 与画布一致',
          n1 == n0 + 2 and n2 == n0 and ok2 and seq == [n1, True, n0, True, n1, True, n0, True], f'{n0} {n1} {n2} {ok2} {seq}')
    # 24b 有地图后草稿卡片收起：生成地图后不再残留，清空画布后也不会以旧草稿信息重新出现
    await pg.evaluate("__tmx.showDraftCard({mapName:'旧草稿',params:{width:80,height:80},spawnPositions:[[1,1]],savedAt:Date.now(),thumb:''})")
    vis0 = await pg.evaluate("!document.getElementById('draftCard').hidden")
    await pg.evaluate("__tmx.resetAll({keepParams:true})")
    await gen(pg, w=120, players=4, mirror='vertical', res=6)
    h1 = await pg.evaluate("document.getElementById('draftCard').hidden")
    await pg.evaluate("__tmx.resetAll({keepParams:true})"); await pg.wait_for_timeout(150)
    h2 = await pg.evaluate("[document.getElementById('draftCard').hidden, document.getElementById('emptyState').classList.contains('hide')]")
    check('24b 生成地图后草稿卡片自动收起，之后清空画布也不会重新冒出旧草稿卡片', vis0 and h1 and h2 == [True, False], f'{vis0} {h1} {h2}')
    # 24c 二维码编码失败时给出提示而不是未捕获异常；正常时弹出含 SVG 的二维码弹窗
    r = await pg.evaluate("""async()=>{const T=__tmx,box=document.getElementById('toastBox'),o=QRLite.encode;let errs=[];const on=e=>errs.push(e);window.addEventListener('unhandledrejection',on);
      QRLite.encode=()=>{throw new Error('内容太长，无法生成二维码')};await T.showRecipeQr();await new Promise(r=>setTimeout(r,80));
      const msg=[...box.querySelectorAll('.toast')].map(t=>t.textContent).join('|');QRLite.encode=o;window.removeEventListener('unhandledrejection',on);
      document.querySelectorAll('#toastBox .toast').forEach(t=>t.remove());
      void T.showRecipeQr();await new Promise(r=>setTimeout(r,180));const m=document.getElementById('modal');const svg=!!m.querySelector('.qr-svg');
      if(m.classList.contains('show')){const b=[...m.querySelectorAll('.modal-actions button')].find(x=>/关闭|取消/.test(x.textContent));b&&b.click()}
      return {msg:msg.includes('无法生成二维码'),svg,errs:errs.length}}""")
    check('24c 二维码：编码失败时提示「无法生成二维码」且无未捕获异常；正常时弹窗含二维码 SVG', r['msg'] and r['svg'] and r['errs'] == 0, str(r))
    check('3.39.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()

async def sec25(b, base):
    # —— 25. 3.40.0：阶段审查修复（每一项都先在 3.39.0 上复现过）——
    pg = await new_page(b, base); await pg.click('#animToggle')
    IMPORT = """async()=>{const f=new File([window.__A],'foo.tmx');const dt=new DataTransfer();dt.items.add(f);const i=document.getElementById('tmxFile');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))}"""
    TITLE = "()=>{const m=document.getElementById('modal');return !m.hidden&&m.classList.contains('show')?document.getElementById('modalTitle').textContent:''}"
    REDRAWS = """async()=>{let n=0;const P=CanvasRenderingContext2D.prototype,o=P.clearRect;P.clearRect=function(...a){if(this.canvas.id==='minimap')n++;return o.apply(this,a)};await new Promise(r=>setTimeout(r,1500));P.clearRect=o;return n}"""
    async def stroke(dx=40):
        await pg.evaluate("document.querySelector('#toolPalette [data-tool=brush]').click()")
        x, y = await pg.evaluate("()=>{const r=document.getElementById('map').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
        await pg.mouse.move(x - dx, y); await pg.mouse.down(); await pg.mouse.move(x + dx, y, steps=6); await pg.mouse.up(); await settle(pg)
    async def act(name): await pg.evaluate("a=>document.querySelector(`[data-act=${a}]`).click()", name); await settle(pg)

    # 25a 对称检查图层：换成不对称的地图后不再画旧对称轴，也不会持续重绘
    await gen(pg, w=100, players=4, mirror='vertical', res=6)
    await pg.evaluate("__tmx.setSymmetryLayer(true,{quiet:true})"); await pg.wait_for_timeout(700)
    await gen(pg, w=100, players=4, mirror='none', res=6); await pg.wait_for_timeout(1200)
    r = await pg.evaluate("""async()=>{const P=CanvasRenderingContext2D.prototype,o=P.setLineDash;let n=0;P.setLineDash=function(a){if(a.length===2&&a[0]===10&&a[1]===7)n++;return o.call(this,a)};__tmx.renderMap();P.setLineDash=o;return n}""")
    n = await pg.evaluate(REDRAWS); await pg.evaluate("__tmx.setSymmetryLayer(false,{quiet:true})")
    check('25a 对称检查：新地图不对称时不残留旧对称轴，画布不空转重绘', r == 0 and n <= 2, f'axis={r} redraws={n}')

    # 25b 导入地图不能画出「只在画布上」的多边形
    await pg.evaluate("async()=>{await __tmx.syncTmxUnits();window.__A=__tmx.S.lastTmx.slice()}"); await pg.evaluate(IMPORT); await settle(pg)
    r = await pg.evaluate("""()=>{const T=__tmx,S=T.S;T.setMode('wizard');document.querySelector('#toolPalette [data-tool=polygon]').click();
      for(const [row,col] of [[20,20],[20,50],[50,50],[50,20],[20,20]])T.polygonClickAt({row,col});return [S.polygons.length,!!S.drawingPolygon,S.history.length]}""")
    check('25b 导入地图点多边形：给出说明，不留下导出文件里没有的图形和空撤销记录', r == [0, False, 0], str(r))

    # 25c 手动补齐近家资源：一步撤销 / 重做；写回后没有单位压在资源池上
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,wait=()=>new Promise(r=>setTimeout(r,900)),N=()=>S.snapshot.resource_positions.length,F=async()=>(await T.parseTmx(S.lastTmx)).resources.length;
      const old=S.nearRes;S.nearRes={enabled:true,perSpawn:10,min:4,max:12};const n0=N();document.getElementById('nearResFill').click();await wait();const n1=N(),h=S.history.slice();
      await T.syncTmxUnits();const xml=new DOMParser().parseFromString(new TextDecoder().decode(S.lastTmx),'text/xml'),W=Number(xml.documentElement.getAttribute('width'));
      const e=[...xml.querySelectorAll('layer')].find(l=>l.getAttribute('name')==='Units').querySelector('data'),raw=Uint8Array.from(atob(e.textContent.trim()),c=>c.charCodeAt(0));
      const u=new Uint32Array(await new Response(new Response(raw).body.pipeThrough(new DecompressionStream(e.getAttribute('compression')==='zlib'?'deflate':'gzip'))).arrayBuffer());
      let hit=0;for(const [r,c] of S.snapshot.resource_positions)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(u[(r+a)*W+c+b])hit++;
      const f1=await F();await T.globalUndo();await wait();const n2=N(),f2=await F();await T.globalRedo();await wait();const n3=N(),f3=await F();await T.globalUndo();await wait();S.nearRes=old;return {n0,n1,h,hit,f1,n2,f2,n3,f3}}""")
    check('25c 手动补齐近家资源：可撤销 / 重做且 TMX 同步，建造者不压在资源池上',
          r['n1'] > r['n0'] and r['h'] == ['resource'] and r['hit'] == 0 and r['f1'] == r['n1'] == r['n3'] == r['f3'] and r['n2'] == r['n0'] == r['f2'], str(r))

    # 25d 未完成的地图上补近家资源，不改动上一张完整地图的 TMX
    await gen(pg, w=120, players=4, mirror='vertical', res=6); await pg.evaluate("async()=>{await __tmx.syncTmxUnits();window.__A=__tmx.S.lastTmx.slice()}")
    await pg.evaluate("__tmx.setMode('wizard')")
    for a in ('run_coastline', 'run_height_ocean'): await act(a)
    await pg.click('#ccRandom'); await settle(pg)
    n0 = await pg.evaluate("__tmx.S.snapshot.resource_positions.length")
    await pg.evaluate("document.getElementById('nearResFill').click()"); await pg.wait_for_timeout(900)
    r = await pg.evaluate("()=>{const S=__tmx.S,A=window.__A;return [__tmx.mapUnfinished(),S.lastTmx.length===A.length&&S.lastTmx.every((v,i)=>v===A[i]),S.snapshot.resource_positions.length]}")
    await pg.evaluate("__tmx.globalUndo()"); await pg.wait_for_timeout(500); n2 = await pg.evaluate("__tmx.S.snapshot.resource_positions.length")
    check('25d 未完成的地图补近家资源：上一张完整地图的 TMX 逐字节不变，画布上的点可撤销', r[0] and r[1] and r[2] > n0 and n2 == n0, f'{n0} {r} {n2}')

    # 25e 未写进 TMX、又没有步骤记录的手动编辑（快速生成的经典地图上画墙）：导入 / 历史恢复 / 择优之前先确认，取消后编辑原样保留；没有手动编辑时不打扰
    await pg.evaluate("__tmx.setMode('quick')"); await gen(pg, w=120, players=4, mirror='vertical', res=6); await pg.evaluate("__tmx.setMode('wizard')"); await pg.wait_for_timeout(400)
    await stroke(); titles = []
    ST = "[__tmx.S.brushOps.length,__tmx.S.source,__tmx.S.snapshotEpoch===__tmx.S.engineEpoch]"
    s0 = await pg.evaluate(ST)
    hid = await pg.evaluate("async()=>(await __tmx.HistoryStore.list())[0]?.id")
    for js in (IMPORT, "()=>{void __tmx.generateBestOf()}", "()=>{void __tmx.restorePrevious()}"):
        await pg.evaluate(js); await pg.wait_for_timeout(450); titles.append(await pg.evaluate(TITLE)); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    s1 = await pg.evaluate(ST)
    await pg.evaluate("()=>{void __tmx.showHistory()}"); await pg.wait_for_timeout(400); await pg.click('.hist-restore'); await pg.wait_for_timeout(500); titles.append(await pg.evaluate(TITLE))
    await pg.click('#modal .modal-actions button.danger'); await settle(pg); s2 = await pg.evaluate(ST)
    await pg.evaluate(IMPORT); await pg.wait_for_timeout(400); quiet = await pg.evaluate(TITLE); await settle(pg)
    check('25e 未写进 TMX 的编辑：导入 / 择优 / 找回 / 历史恢复都先确认，取消不丢编辑，确认后正常替换，无编辑时不打扰',
          bool(hid) and titles == ['放弃当前地图的改动？'] * 4 and s0 == s1 == [1, 'engine', True] and s2[1] == 'import' and quiet == '', f'{titles} {s0} {s1} {s2} {quiet!r}')

    # 25f 历史索引：写满后不留空条目；读取失败不覆盖原有索引
    r = await pg.evaluate("""async()=>{const T=__tmx,H=T.HistoryStore,P=T.ProjectStore,mk=(id,i)=>({id,at:i,name:id,payload:{tmx:new Uint8Array(10)}}),ids=async()=>(await H.list()).map(e=>e.id);
      await H.clear();for(let i=0;i<9;i++)await H.add(mk('h'+i,i));const put=P.put;P.put=function(k,v){return String(k).startsWith('tmx_history_p_')?Promise.reject(new DOMException('q','QuotaExceededError')):put.call(P,k,v)};
      let e1='';try{await H.add(mk('new',99))}catch(e){e1=e.name}P.put=put;const left=await ids();let dead=0;for(const id of left)if(!(await H.get(id)))dead++;
      const get=P.get;let once=true;P.get=function(k){if(once&&k==='tmx_history_idx_v2'){once=false;return Promise.reject(new DOMException('x','UnknownError'))}return get.call(P,k)};let e2='';try{await H.add(mk('n2',100))}catch(e){e2=e.name}P.get=get;
      const after=await ids();await H.add(mk('n3',101));const ok=(await ids())[0]==='n3';await H.clear();return {e1,left:left.length,dead,e2,same:after.join()===left.join(),ok}}""")
    check('25f 版本历史：空间不足时索引与载荷一致，读取失败不会用空索引覆盖', r == {'e1': 'QuotaExceededError', 'left': 3, 'dead': 0, 'e2': 'UnknownError', 'same': True, 'ok': True}, str(r))

    # 25g 生成途中切后台：草稿保留手动队伍与配方码；生成结束后的保存是新地图
    await pg.evaluate("__tmx.setMode('quick')"); await gen(pg, w=120, players=6, mirror='vertical', res=6)
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,D=()=>T.ProjectStore.get('current'),tick=ms=>new Promise(r=>setTimeout(r,ms));const e=document.querySelector('.spawn-team');e.value=e.value==='A'?'B':'A';e.onchange();
      await T.saveProject(true);const a=await D();document.getElementById('generate').click();await tick(300);[...document.querySelectorAll('#modal .modal-actions button')].pop().click();
      for(let i=0;i<400&&S.teamOverrides.size;i++)await tick(2);const locked=S.locked;await window.__onAppPause();const b=await D();
      for(let i=0;i<400&&S.locked;i++)await tick(50);await T.saveProject(true);const c=await D();return {locked,a:a.teamOverrides.length,b:b.teamOverrides?.length,recipe:!!b.recipe&&b.recipe===a.recipe,fresh:c.recipe!==undefined&&c.teamOverrides.length===0&&c.tmx.length===S.lastTmx.length}}""")
    check('25g 生成途中切后台：草稿保留手动队伍与配方码，生成完成后保存的是新地图', r == {'locked': True, 'a': 1, 'b': 1, 'recipe': True, 'fresh': True}, str(r)); await settle(pg)

    # 25h 笔画绕出地图再进来不连成墙；贴边抖动不留缺口
    await pg.evaluate("__tmx.resetAll({keepParams:true})"); await pg.evaluate("__tmx.setMode('wizard')")
    await pg.evaluate("()=>{for(const [i,v] of [['width',60],['height',60],['mirror','none']]){const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}")
    await act('run_coastline'); await pg.evaluate("document.querySelector('#toolPalette [data-tool=brush]').click()")
    ox, oy = await pg.evaluate("()=>{const v=__tmx.S.view,r=document.getElementById('map').getBoundingClientRect();v.zoom=6;v.x=(r.width-360)/2;v.y=(r.height-360)/2;v.fitted=false;__tmx.renderMap();return [r.left+v.x,r.top+v.y]}")
    at = lambda c, r: (ox + (c + .5) * 6, oy + (r + .5) * 6)
    WALLS = "([a,b,c,d])=>{const m=__tmx.getMatrix('wall_matrix',__tmx.S.snapshot);let n=0;for(let r=a;r<=b;r++){let hit=0;for(let q=c;q<=d;q++)if(m.data[r*60+q]===1)hit=1;n+=hit}return n}"
    # 回归加固：25g 的「对比上一张」提示条会在画布上方停留 5 秒且可点击（pointer-events:auto），
    # 落笔点正好在它下面时 pointerdown 会被提示条吃掉、画不出墙（本机曾因此偶发失败）。先清掉残留提示条。
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    await pg.mouse.move(*at(5, 3)); await pg.mouse.down()
    for c, r_, st in ((2, 3, 3), (-6, 3, 4), (-6, 55, 6), (5, 55, 6)): await pg.mouse.move(*at(c, r_), steps=st)
    await pg.mouse.up(); await settle(pg); far = await pg.evaluate(WALLS, [8, 50, 0, 6])
    await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
    await pg.mouse.move(*at(56, 10)); await pg.mouse.down()
    for c, r_ in ((58, 14), (58, 16), (61, 17), (58, 18), (57, 24)): await pg.mouse.move(*at(c, r_), steps=2)
    await pg.mouse.up(); await settle(pg); near = await pg.evaluate(WALLS, [10, 24, 53, 59])
    check('25h 画笔绕出地图再进来不会凭空多出一道墙，贴边抖动仍保持连续', far == 0 and near == 15, f'far={far} near={near}')

    # 25o 放大后做分步编辑（画墙 / 撤销 / 重做 / 重算高度），视图保持不动；重新生成仍会适应画布
    VIEW = "()=>{const v=__tmx.S.view;return [v.zoom,v.x,v.y,v.fitted]}"
    await pg.evaluate("()=>{const v=__tmx.S.view;v.zoom=14;v.x=-120;v.y=-90;v.fitted=false;__tmx.renderMap()}"); v0 = await pg.evaluate(VIEW)
    await stroke(); v1 = await pg.evaluate(VIEW)
    for f in ('globalUndo', 'globalRedo'): await pg.evaluate(f"__tmx.{f}()"); await settle(pg)
    await act('run_height_ocean'); v2 = await pg.evaluate(VIEW)
    await pg.evaluate("__tmx.setMode('quick')"); await gen(pg, w=100, players=4, mirror='vertical', res=6); v3 = await pg.evaluate(VIEW)
    check('25o 放大后画墙 / 撤销 / 重做 / 重算高度都不改变视图，新地图仍自动适应画布', v0 == v1 == v2 and v3[3] is True, f'{v0} {v1} {v2} {v3}')

    # 25i 输入法组字中的回车不执行命令、不提交弹窗；组字结束后的回车照常
    r = await pg.evaluate("""async()=>{const T=__tmx,tick=ms=>new Promise(r=>setTimeout(r,ms)),key=(el,c)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:c,keyCode:c?229:13,bubbles:true,cancelable:true}));
      T.openCmdk();await tick(150);const i=document.getElementById('cmdkInput');i.value='wangge';i.dispatchEvent(new Event('input'));const g=T.S.layers.grid;key(i,true);await tick(300);const a=T.S.layers.grid===g&&!document.getElementById('cmdk').hidden;key(i,false);await tick(400);const b=T.S.layers.grid!==g;T.S.layers.grid=g;
      let got=null;T.uiChoice('改名','<input id="promptInput">',[{key:'cancel',label:'取消'},{key:'ok',label:'确定',primary:true}]).then(k=>got=k);await tick(150);const p=document.getElementById('promptInput');key(p,true);await tick(80);const c=got;key(p,false);await tick(80);return {a,b,c,d:got}}""")
    check('25i 输入法组字中的回车不会误执行命令 / 误提交弹窗', r == {'a': True, 'b': True, 'c': None, 'd': 'ok'}, str(r)); await pg.wait_for_timeout(300)

    # 25j 文件名截断不切开表情；配方码紧跟英文也能识别，改动仍被校验拒绝
    r = await pg.evaluate("""async()=>{const T=__tmx,n=document.getElementById('mapName');const o=window.DesktopBridge;await T.loadTmxBytes(window.__A.slice(),'x.tmx');n.value='a'.repeat(79)+'😀尾';let names=[],err='';
      window.DesktopBridge={saveFile:async(b,name)=>{names.push(encodeURIComponent(name));return {ok:true,name,path:'/x',desktop:true}},reveal(){},savedToast(){}};try{await T.exportPair()}catch(e){err=e.message}window.DesktopBridge=o;n.value='';
      const c=T.encodeRecipe(),w=T.encodeRecipe({...T.recipeData(),grid:Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>(i+j)%2))}),d=x=>T.decodeRecipe(x);
      return {files:names.length,err,adj:!!d('试试'+c+'-by-Tom').data,wide:d(w+'_v2').data?.grid.length,same:d(c+'xyz').code===c,bad:!!d(c.slice(0,20)+(c[20]==='A'?'B':'A')+c.slice(21)+'-by').error,short:!!d(c.slice(0,-1)).error}}""")
    check('25j 长文件名不切开表情符号；配方码后紧跟字母仍可识别且校验有效', r == {'files': 2, 'err': '', 'adj': True, 'wide': 9, 'same': True, 'bad': True, 'short': True}, str(r))

    # 25k 形态总览按各形态的推荐主题着色
    r = await pg.evaluate("""async()=>{const T=__tmx,W=T.ShapeWorker,o=W.call,seen=[];W.call=function(a,p,f){seen.push(p.theme===TerrainShapes.SHAPE_MAP.get(p.shape).theme);return o.call(this,a,p,f)};T.shapeState.auto=true;void T.showShapeOverview();await new Promise(r=>setTimeout(r,1500));W.call=o;return seen}""")
    check('25k 形态总览：预览带上推荐主题，配色与选用后一致', len(r) > 1 and all(r), str(r))
    # 25l 弹窗内 Tab 循环，不跑到背后的页面
    inside = []
    for k in ['Tab'] * 6 + ['Shift+Tab'] * 8:
        await pg.keyboard.press(k); inside.append(await pg.evaluate("!!document.activeElement.closest('#modal')"))
    check('25l 弹窗打开时 Tab / Shift+Tab 只在弹窗内循环', all(inside), str(inside))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    check('25 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
    await pg.context.close()
    # 25m 减少动态效果：只点了测距起点时画布不再持续重绘；25n 英文界面下新确认框已翻译
    ctx = await b.new_context(viewport={'width': 1366, 'height': 860}, reduced_motion='reduce', locale='en-US'); pg = await ctx.new_page()
    await pg.goto(base); await pg.wait_for_function("!!window.__tmx && __tmx.Engine.seq>0 && !document.getElementById('splash')?.offsetParent", timeout=30000); await pg.wait_for_timeout(800)
    await gen(pg, w=100, players=4, mirror='vertical', res=6); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const T=__tmx;T.setMeasure(true,{quiet:true});T.measure.a={r:40,c:40,label:''};T.renderMap()}"); n = await pg.evaluate(REDRAWS)
    check('25m 减少动态效果：测距起点静态显示，画布不空转', n <= 1, str(n))
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S;window.__A=S.lastTmx.slice();T.setMeasure(false,{quiet:true});S.tmxDirty=true;S.brushOps=[{stroke:{}}];void T.restorePrevious;void T.generateBestOf();await new Promise(r=>setTimeout(r,500));const t=document.getElementById('modalTitle').textContent+document.getElementById('modalBody').textContent+[...document.querySelectorAll('#modal .modal-actions button')].map(b=>b.textContent).join();return [document.documentElement.lang,/[\u4e00-\u9fff]/.test(t),t]}""")
    check('25n 英文界面：新增确认框完整翻译', r[0].startswith('en') and not r[1] and r[2].startswith('Discard changes to the current map?'), str(r))
    await ctx.close()

async def sec26(b, base):
    # —— 26. 3.40.0：分步编辑进度（保存 / 恢复 / 引擎重连）与多边形顶点拖动 ——
    pg = await new_page(b, base); await pg.click('#animToggle')
    # 地形 / 墙体 / 步骤 / 资源点 / 出生点 / 笔触数 / 能否继续编辑；两次相同 = 恢复得一模一样
    SIG = """()=>{const T=__tmx,S=T.S,s=S.snapshot,M=k=>T.matrixSig(T.getMatrix(k,s));return JSON.stringify([M('height_map')||M('coastline_height_map'),M('wall_matrix'),s.meta.completed_step,(s.resource_positions||[]).map(String).sort(),T.currentSpawns(),S.brushOps.length,S.polygons,S.source,S.snapshotEpoch===S.engineEpoch,T.canReplay()])}"""
    TRIP = """async()=>{const T=__tmx,p=T.projectPayload();T.S.locked=true;try{await T.resetAll({keepParams:true});await T.restoreProject(p,'x')}finally{T.S.locked=false;document.getElementById('busy').hidden=true}}"""
    async def act(name): await pg.evaluate("a=>document.querySelector(`[data-act=${a}]`).click()", name); await settle(pg)
    async def click(i): await pg.evaluate("i=>document.getElementById(i).click()", i); await settle(pg)
    async def stroke(dy=0):
        await pg.evaluate("document.querySelector('#toolPalette [data-tool=brush]').click()")
        x, y = await pg.evaluate("()=>{const r=document.getElementById('map').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
        await pg.mouse.move(x - 60, y + dy); await pg.mouse.down(); await pg.mouse.move(x + 50, y + dy + 20, steps=6); await pg.mouse.up(); await settle(pg)
    async def same():
        # 已完成的地图恢复时直接打开 TMX（快），点「恢复分步编辑」才重放；未完成的地图打开时就重放
        a = await pg.evaluate(SIG); await pg.evaluate(TRIP); st = json.loads(a); fast = await pg.evaluate("[__tmx.S.source,__tmx.canReplay()]")
        want = ['import', True] if st[2] == 5 and not await pg.evaluate("__tmx.S.tmxDirty") else ['engine', True]
        if fast[0] == 'import': await pg.evaluate("__tmx.reviveSteps()"); await settle(pg)
        return fast == want and a == await pg.evaluate(SIG)
    async def size(w, h): await pg.evaluate("a=>{for(const [i,v] of [['width',a[0]],['height',a[1]],['players',4],['resources',8],['mirror','vertical']]){const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}", [w, h])

    # 26a 画笔流程逐步往返（含墙体吸附、完成后又改、再次完成）
    await size(120, 100); await pg.evaluate("__tmx.setMode('wizard')"); res = []
    await act('run_coastline'); res.append(await same())
    await stroke(); await stroke(30); res.append(await same())
    await pg.evaluate("document.getElementById('wallMagnetism').value=50"); await act('run_height_ocean'); await stroke(-40); res.append(await same())
    await click('resRandom'); await click('ccRandom'); res.append(await same())
    await act('run_finalize'); res.append(await same())
    await stroke(60); res.append(await same())
    await act('run_finalize'); res.append(await same())
    check('26a 画笔流程：从海岸线到再次完成，每一步保存后恢复都逐格一致且能继续编辑', all(res) and len(res) == 7, str(res))
    # 26b 恢复后接着改：撤销恢复前画的笔触、再画、重新完成，导出的 TMX 有新墙
    await pg.evaluate("__tmx.globalUndo()"); await settle(pg); n1 = await pg.evaluate("__tmx.S.brushOps.length"); await stroke(-70); await act('run_finalize')
    r = await pg.evaluate("async()=>{const T=__tmx,S=T.S,m=T.getMatrix('wall_matrix',S.snapshot);let w=0;for(const v of m.data)if(v===1)w++;const mk=await T.tmxTerrainMasks(S.lastTmx);return [S.brushOps.length,S.tmxDirty,w>0,mk.nCliff>0]}")
    check('26b 恢复后可以继续撤销旧笔触、画新墙并重新完成，墙体写进 TMX', n1 == 3 and r == [4, False, True, True], f'{n1} {r}')
    # 26c 多边形流程（带缺口）+ 近家资源 + 手动队伍
    await size(120, 120); await act('run_coastline'); await pg.evaluate("document.querySelector('#toolPalette [data-tool=polygon]').click()"); await settle(pg)
    c = await pg.evaluate("()=>{const T=__tmx,m=T.getMatrix('coastline_height_map',T.S.snapshot),W=120;for(let r=20;r<70;r++)for(let c=8;c<30;c++){let ok=true;for(let a=0;a<26&&ok;a+=5)for(let b=0;b<22;b+=5)if(m.data[(r+a)*W+c+b]<=0){ok=false;break}if(ok)return [r,c]}return [40,15]}")
    await pg.evaluate("async([r,c])=>{const T=__tmx;for(const [a,b] of [[0,0],[0,22],[26,22],[26,0],[0,0]])T.polygonClickAt({row:r+a,col:c+b});T.S.selectedPolygonId=T.S.polygons[0].id;T.S.selectedEdgeIndex=1;document.getElementById('toggleGap').click()}", c); await pg.wait_for_timeout(700)
    await act('run_height_ocean'); await click('resRandom'); await click('ccRandom'); await act('run_finalize')
    await pg.evaluate("()=>{const e=document.querySelector('.spawn-team');e.value=e.value==='A'?'B':'A';e.onchange()}"); ex = "[[...__tmx.S.teamOverrides],[...__tmx.S.nearResKeys].sort()]"
    e0 = await pg.evaluate(ex); ok = await same(); e1 = await pg.evaluate(ex)
    check('26c 多边形流程：分层、缺口、近家资源标记与手动队伍恢复一致', ok and e0 == e1 and len(e0[0]) == 1 and len(e0[1]) > 0 and await pg.evaluate("__tmx.S.polygons[0].edgeGaps[1]") is True, f'{ok} {e0} {e1}')

    # 26d 顶点拖动：真实鼠标拖一个顶点 → 地形同步、一步撤销 / 重做；没拖动仍是选择；重合与越界
    await pg.evaluate("document.querySelector('#toolPalette [data-tool=polygon]').click()"); await settle(pg)
    XY = "i=>{const v=__tmx.S.view,q=__tmx.S.polygons[0].vertices[i],r=document.getElementById('map').getBoundingClientRect();return [r.left+v.x+(q[1]+.5)*v.zoom,r.top+v.y+(q[0]+.5)*v.zoom,v.zoom]}"
    async def drag(i, dc, dr, release=True):
        x, y, z = await pg.evaluate(XY, i); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dc * z / 2, y + dr * z / 2, steps=3); await pg.mouse.move(x + dc * z, y + dr * z, steps=3)
        if release: await pg.mouse.up(); await pg.wait_for_timeout(700)
    P0 = "__tmx.S.polygons[0].vertices"; W0 = "__tmx.matrixSig(__tmx.getMatrix('wall_matrix',__tmx.S.snapshot))"
    v0, w0, h0, view0 = await pg.evaluate(P0), await pg.evaluate(W0), await pg.evaluate("__tmx.S.history.length"), await pg.evaluate("[__tmx.S.view.x,__tmx.S.view.y]")
    x, y, _ = await pg.evaluate(XY, 2); await pg.mouse.move(x, y); await pg.wait_for_timeout(120); hot = await pg.evaluate("document.getElementById('map').classList.contains('on-vertex')")
    await drag(2, 6, 5); v1, w1, h1 = await pg.evaluate(P0), await pg.evaluate(W0), await pg.evaluate("__tmx.S.history.length")
    await pg.evaluate("__tmx.globalUndo()"); await pg.wait_for_timeout(600); v2, w2 = await pg.evaluate(P0), await pg.evaluate(W0)
    await pg.evaluate("__tmx.globalRedo()"); await pg.wait_for_timeout(600); v3, w3 = await pg.evaluate(P0), await pg.evaluate(W0)
    check('26d 拖动多边形顶点：只动这一个点，地形同步更新，算一步撤销 / 重做，画布不跟着平移', hot and v1[2] == [v0[2][0] + 5, v0[2][1] + 6] and [v1[0], v1[1], v1[3]] == [v0[0], v0[1], v0[3]] and w1 != w0 and h1 == h0 + 1 and (v2, w2) == (v0, w0) and (v3, w3) == (v1, w1) and view0 == await pg.evaluate("[__tmx.S.view.x,__tmx.S.view.y]"), f'{hot} {v0} {v1} {h0} {h1}')
    h2 = await pg.evaluate("__tmx.S.history.length"); x, y, _ = await pg.evaluate(XY, 0); await pg.evaluate("__tmx.S.selectedPolygonId=null"); await pg.mouse.click(x, y); await pg.wait_for_timeout(150); picked = await pg.evaluate("__tmx.S.selectedPolygonId!=null")
    r = await pg.evaluate("()=>{const T=__tmx,p=T.S.polygons[0],[a,b]=p.vertices;const dup=T.movePolygonVertex({id:p.id,i:0},{row:b[0],col:b[1]});const nop=T.movePolygonVertex({id:p.id,i:0},{row:a[0],col:a[1]});return [dup,nop,T.S.history.length]}")
    await drag(0, -400, 0); edge = (await pg.evaluate(P0))[0]
    check('26e 顶点上单击仍是选中；拖到另一个顶点上会拒绝且不留撤销记录；拖出地图停在边缘', picked and r == [False, False, h2] and edge == [v3[0][0], 0], f'{picked} {r} {h2} {edge}')
    # 26f 正在画的多边形也能拖顶点，拖动后仍可闭合；导入的地图拖不动并说明原因
    r = await pg.evaluate("async()=>{const T=__tmx,S=T.S;document.querySelector('[data-act=clear_all_polygons]').click();await new Promise(r=>setTimeout(r,700));for(const [row,col] of [[30,20],[30,40],[50,40]])T.polygonClickAt({row,col});const h=S.history.length,m=T.movePolygonVertex({id:S.drawingPolygon.id,i:1},{row:28,col:44});const mid=[S.drawingPolygon.vertices[1],S.history.length===h];T.polygonClickAt({row:30,col:20});await new Promise(r=>setTimeout(r,500));return [m,mid,S.polygons.length,S.polygons[0]?.vertices[1]]}")
    check('26f 绘制途中可以拖动已点下的顶点，之后照常闭合', r == [True, [[28, 44], True], 1, [28, 44]], str(r))

    # 26g 地形形态 / 超大地图：流水线生成的地图恢复后也能继续改地形；经典快速生成照旧按 TMX 载入
    await pg.evaluate("__tmx.setMode('quick')"); await pg.evaluate("__tmx.selectShape('volcano',true)"); await gen(pg, w=140, players=4, mirror='vertical', res=8); a = await same(); hills = await pg.evaluate("__tmx.S.snapshot.meta.hill_drawing_mode")
    await pg.evaluate("__tmx.selectShape('classic')"); await gen(pg, w=100, players=4, mirror='vertical', res=6); q = await pg.evaluate("[__tmx.canReplay(),__tmx.projectPayload().progress]"); await pg.evaluate(TRIP); src = await pg.evaluate("__tmx.S.source")
    check('26g 地形形态地图恢复一致并保留高地；经典快速生成没有步骤记录，仍按 TMX 载入', a and hills == 'polygon' and q == [False, None] and src == 'import', f'{a} {hills} {q} {src}')

    # 26n 成品地图恢复后先改出生点和资源点，再恢复分步编辑：这些改动与撤销记录都保留，再存一次仍带步骤
    await pg.evaluate("__tmx.setMode('wizard')"); await size(100, 100); await pg.evaluate("document.getElementById('wallMagnetism').value=0"); await act('run_coastline'); await stroke(); await act('run_height_ocean'); await click('resRandom'); await click('ccRandom'); await act('run_finalize'); await pg.evaluate(TRIP)
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,k=()=>JSON.stringify([T.currentSpawns(),S.snapshot.resource_positions.map(String).sort()]);T.removeSpawnIndex(0);const q=S.snapshot.resource_positions[0];await T.removeResourceAt({row:q[0],col:q[1]});await new Promise(r=>setTimeout(r,500));const a=k(),p=T.projectPayload().progress;
      document.querySelector('[data-act=run_finalize]').click();await new Promise(r=>setTimeout(r,250));const ask=[...document.querySelectorAll('#toastBox .toast-act')].some(x=>x.textContent==='恢复分步编辑');await T.reviveSteps();const same=a===k();const h=S.history.slice();await T.globalUndo();await new Promise(r=>setTimeout(r,900));await T.globalUndo();
      return [ask,same,h,!!p&&p.spawns.length===T.currentSpawns().length-1,S.source,T.currentSpawns().length]}"""); await settle(pg)
    check('26n 成品恢复后先改出生点 / 资源点再恢复分步编辑：改动与撤销记录保留，点「完成」会引导恢复', r[0] and r[1] and r[2] == ['brush', 'spawn', 'resource'] and r[3] and r[4] == 'engine' and r[5] == 4, str(r))

    # 26h 引擎被占用 / 重启后重连：编辑被拦下并给出「恢复分步编辑」，点一下即可继续；撤销记录不丢
    await pg.evaluate("__tmx.setMode('wizard')"); await size(100, 100); await pg.evaluate("document.getElementById('wallMagnetism').value=0"); await act('run_coastline'); await stroke(); await act('run_height_ocean'); await stroke(25)
    s0 = await pg.evaluate(SIG); await pg.evaluate("__tmx.Engine.restart('cancel')"); await pg.wait_for_timeout(900)
    await pg.evaluate("__tmx.globalUndo()"); await pg.wait_for_timeout(300); k = await pg.evaluate("[__tmx.S.brushOps.length,__tmx.S.history.filter(x=>x==='brush').length,document.querySelectorAll('#toastBox .toast-act').length]")
    await pg.evaluate("__tmx.globalUndo()"); await pg.wait_for_timeout(200); one = await pg.evaluate("[...document.querySelectorAll('#toastBox .toast-act')].filter(x=>x.textContent==='恢复分步编辑').length")
    await pg.evaluate("[...document.querySelectorAll('#toastBox .toast-act')].find(x=>x.textContent==='恢复分步编辑').click()"); await settle(pg); s1 = await pg.evaluate(SIG)
    await pg.evaluate("__tmx.globalUndo()"); await settle(pg); k2 = await pg.evaluate("__tmx.S.brushOps.length")
    check('26h 引擎重启后：提示恢复分步编辑且不重复堆叠，恢复后画布不变、撤销可继续', k[:2] == [2, 2] and k[2] >= 1 and one == 1 and s0 == s1 and k2 == 1, f'{k} {one} {s0 == s1} {k2}')
    # 26i 引擎失效的未完成地图直接导出：先重连再补完
    await pg.evaluate("__tmx.Engine.restart('cancel')"); await pg.wait_for_timeout(900)
    async with pg.expect_download() as dl:
        await pg.evaluate("()=>{__tmx.S.lastTmx=__tmx.S.lastTmx||new Uint8Array(1);void __tmx.exportPair()}"); await pg.wait_for_timeout(400); await pg.click('#modal .modal-actions button:last-child')
    name = (await dl.value).suggested_filename; await settle(pg)
    r = await pg.evaluate("async()=>{const T=__tmx,t=await T.parseTmx(T.S.lastTmx);return [T.mapUnfinished(),t.rows,t.positions.length>0]}")
    check('26i 引擎失效的未完成地图：导出时自动恢复并补完剩余步骤', name.endswith('.tmx') and r == [False, 100, True], f'{name} {r}')

    # 26j 项目文件往返（底稿压缩成文本）、损坏的进度退回成品地图、没有成品时明确报错且画布不变
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,o=window.DesktopBridge;let text='';window.DesktopBridge={saveFile:async(b,n)=>{text=new TextDecoder().decode(b);return {ok:true,name:n,path:'x',desktop:true}},reveal(){},savedToast(){}};await T.exportProject();window.DesktopBridge=o;window.__J=text;const p=JSON.parse(text);
      return [typeof p.progress.base,text.length,p.version]}""")
    LOAD = "async t=>{const f=new File([t],'p.json',{type:'application/json'}),d=new DataTransfer();d.items.add(f);const i=document.getElementById('tmxFile');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))}"
    a = await pg.evaluate(SIG); await pg.evaluate("__tmx.resetAll({keepParams:true})"); await pg.evaluate(LOAD, await pg.evaluate("window.__J")); await settle(pg); await pg.evaluate("__tmx.reviveSteps()"); await settle(pg); b1 = await pg.evaluate(SIG)
    bad = await pg.evaluate("()=>{const p=JSON.parse(window.__J);p.progress.ops=[{m:'vertical',stroke:{points:[[9999,1]],value:1,brush_size:3}}];return JSON.stringify(p)}"); await pg.evaluate(LOAD, bad); await settle(pg); f1 = await pg.evaluate("[__tmx.S.source,__tmx.dims().join()]")
    bad = await pg.evaluate("()=>{const p=JSON.parse(window.__J);p.tmx=null;p.progress.base='AAAA';return JSON.stringify(p)}"); c0 = await pg.evaluate(SIG); await pg.evaluate(LOAD, bad); await settle(pg)
    f2 = await pg.evaluate("[...document.querySelectorAll('#toastBox .toast span')].map(x=>x.textContent).some(t=>/项目导入失败：分步编辑进度已损坏/.test(t))")
    check('26j 项目文件：导出再导入一致；进度损坏时退回成品地图；没有成品时报错且画布不变', r[0] == 'string' and r[2] == 3400 and a == b1 and f1 == ['import', '100,100'] and f2 and c0 == await pg.evaluate(SIG), f'{r} {a == b1} {f1} {f2}')

    # 26k 恢复途中取消：原来的地图与参数不变，之后仍可重连
    await act('run_coastline'); await stroke(); s0 = await pg.evaluate(SIG)
    r = await pg.evaluate("""async()=>{const T=__tmx,E=T.Engine,o=E.call;const p=JSON.parse(window.__J);p.params.width=140;let n=0;E.call=function(...a){if(++n===3)document.getElementById('busyCancel').click();return o.apply(this,a)};
      T.S.locked=true;let err='';try{await T.restoreProject({...p,tmx:null},'x')}catch(e){err=e.message}finally{T.S.locked=false;E.call=o;document.getElementById('busy').hidden=true}return [err,document.getElementById('width').value]}""")
    await pg.wait_for_timeout(700); s1 = await pg.evaluate(SIG); await pg.evaluate("__tmx.reviveSteps()"); await settle(pg)
    check('26k 恢复途中取消：画布与参数保持原样，可再次恢复编辑', r == ['操作已取消', '100'] and json.loads(s0)[:8] == json.loads(s1)[:8] and s0 == await pg.evaluate(SIG), f'{r} {s0 == s1}')
    check('26 测试过程无页面错误', not pg.errors, str(pg.errors[:3])); await pg.context.close()

    # 26l 从没完成过任何地图：分步画到一半关掉，重开后草稿卡片出现，点开接着画
    ctx = await b.new_context(viewport={'width': 1366, 'height': 860}, locale='zh-CN'); pg = await ctx.new_page(); pg.errors = []; pg.on('pageerror', lambda e: pg.errors.append(str(e)))
    async def load(): await pg.goto(base); await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000); await pg.wait_for_timeout(700)
    await load(); await pg.click('#animToggle'); await pg.evaluate("__tmx.setMode('wizard')"); await size(100, 100); await act('run_coastline'); await stroke(); s0 = await pg.evaluate(SIG); await pg.wait_for_timeout(2400); st = await pg.inner_text('#saveStatus')
    await load(); card = await pg.evaluate("!document.getElementById('draftCard').hidden"); await pg.click('#draftCard'); await settle(pg); s1 = await pg.evaluate(SIG); await stroke(20); n = await pg.evaluate("__tmx.S.brushOps.length")
    check('26l 分步画到一半关掉重开：草稿卡片出现，恢复后一致并能接着画', card and s0 == s1 and n == 2 and '含分步编辑进度' in st and not pg.errors, f'{card} {s0 == s1} {n} {st} {pg.errors[:2]}'); await ctx.close()

    # 26m 触屏拖动顶点（合成 touch 指针）：出现放大镜，长按计时不误触发
    pg = await new_page(b, base, w=390, h=780, touch=True); await pg.evaluate("__tmx.S.animate=false"); await pg.evaluate("__tmx.setMode('wizard')"); await size(80, 80); await act('run_coastline')
    r = await pg.evaluate("""async()=>{const T=__tmx,S=T.S,c=document.getElementById('map'),tick=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#toolPalette [data-tool=polygon]').click();await tick(300);for(const [row,col] of [[20,20],[20,50],[50,50],[50,20],[20,20]])T.polygonClickAt({row,col});await tick(600);
      const R=c.getBoundingClientRect(),v=S.view,at=(r,k)=>({clientX:R.left+v.x+(k+.5)*v.zoom,clientY:R.top+v.y+(r+.5)*v.zoom}),ev=(t,p)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',isPrimary:true,button:0,buttons:1,bubbles:true,cancelable:true,...p}));
      ev('pointerdown',at(50,50));for(let i=1;i<=6;i++){ev('pointermove',at(50+i,50+i));await tick(20)}const lens=!document.getElementById('loupe').hidden;await tick(620);ev('pointerup',at(56,56));await tick(500);return [lens,S.polygons.length,S.polygons[0].vertices[2]]}""")
    check('26m 触屏：拖动顶点时出现放大镜，按住不放也不会触发长按操作', r == [True, 1, [56, 56]] and not pg.errors, f'{r} {pg.errors[:2]}'); await pg.context.close()

async def main():
    srv = serve(); base = f'http://127.0.0.1:{srv.server_address[1]}/index.html?debug'
    async with async_playwright() as p:
        # Prefer an explicitly configured executable, then the system Chromium; fall back to Playwright's managed browser.
        browser_exe = os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or shutil.which('chromium-browser') or shutil.which('google-chrome')
        launch_opts = {'args': ['--no-sandbox']}
        if browser_exe: launch_opts['executable_path'] = browser_exe
        b = await p.chromium.launch(**launch_opts)
        if os.environ.get('ONLY') == '26':
            await sec26(b, base); await b.close(); srv.shutdown()
            print('SECTION 26 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '25':
            await sec25(b, base); await b.close(); srv.shutdown()
            print('SECTION 25 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '24':
            await sec24(b, base); await b.close(); srv.shutdown()
            print('SECTION 24 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '23':
            await sec23(b, base); await b.close(); srv.shutdown()
            print('SECTION 23 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '22':
            await sec22(b, base); await b.close(); srv.shutdown()
            print('SECTION 22 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '21':
            await sec21(b, base); await b.close(); srv.shutdown()
            print('SECTION 21 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '20':
            await sec20(b, base); await b.close(); srv.shutdown()
            print('SECTION 20 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '19':
            await sec19(b, base); await b.close(); srv.shutdown()
            print('SECTION 19 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '18':
            await sec18(b, base); await b.close(); srv.shutdown()
            print('SECTION 18 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '17':
            await sec17(b, base); await b.close(); srv.shutdown()
            print('SECTION 17 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '16':
            await sec16(b, base); await b.close(); srv.shutdown()
            print('SECTION 16 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '15':
            await sec15(b, base); await b.close(); srv.shutdown()
            print('SECTION 15 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '14':
            await sec14(b, base); await b.close(); srv.shutdown()
            print('SECTION 14 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        if os.environ.get('ONLY') == '13':
            await sec13(b, base); await b.close(); srv.shutdown()
            print('\nALL BROWSER TESTS PASSED' if not FAILED else f'\nBROWSER TESTS FAILED ({len(FAILED)}): {FAILED}'); sys.exit(0 if not FAILED else 1)
        if os.environ.get('ONLY') == '12':
            await sec12(b, base); await b.close(); srv.shutdown()
            print('\nALL BROWSER TESTS PASSED' if not FAILED else f'\nBROWSER TESTS FAILED ({len(FAILED)}): {FAILED}'); sys.exit(0 if not FAILED else 1)
        if os.environ.get('ONLY') == '11':
            await sec11(b, base); await b.close(); srv.shutdown()
            print('\nSECTION 11 PASSED' if not FAILED else f'\nSECTION 11 FAILED ({len(FAILED)}): {FAILED}')
            sys.exit(0 if not FAILED else 1)

        # —— 1. 启动 / 空状态 ——
        pg = await new_page(b, base)
        check('启动无页面错误', not pg.errors, str(pg.errors[:2]))
        vis = await pg.evaluate("getComputedStyle(document.getElementById('minimapWrap')).visibility")
        check('空状态下小地图隐藏（修复：白色方框）', vis == 'hidden')
        await pg.click('#animToggle')

        # —— 2. 输入约束 / 密度提示 ——
        v = await pg.evaluate("""()=>{const e=document.getElementById('width');e.value='-5';e.dispatchEvent(new Event('change',{bubbles:true}));const a=e.value;
          const f=document.getElementById('players');f.value='999';f.dispatchEvent(new Event('change',{bubbles:true}));return [a,f.value]}""")
        check('change 事件即约束越界输入（修复；3.19.0 上限改为 100）', v == ['40', '100'], str(v))
        await pg.evaluate("""()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('width',60);s('height',60);s('players',10)}""")
        lv = await pg.evaluate("document.getElementById('densityHint').dataset.level")
        check('小图多人 → 密度提示为「过于拥挤」', lv == 'bad', lv)
        await pg.evaluate("document.querySelector('.dh-apply').click()")
        wh = await pg.evaluate("[+document.getElementById('width').value, +document.getElementById('height').value]")
        check('一键套用推荐尺寸后密度回到合理区间', 200 <= wh[0] <= 260, str(wh))

        # —— 3. nearResKeys 不再跨地图累积 ——
        await gen(pg, w=140, players=6, mirror='vertical', res=12)
        for _ in range(4): await gen(pg, w=140, players=6, mirror='vertical', res=12)
        n = await pg.evaluate("window.__tmx.S.nearResKeys.size")
        check('连续生成 5 次后 nearResKeys ≤ 出生点数 × 每点个数（修复：状态泄漏）', n <= 12, str(n))
        ok = await pg.evaluate("""()=>{const have=new Set(window.__tmx.S.snapshot.resource_positions.map(p=>p[0]+','+p[1]));return [...window.__tmx.S.nearResKeys].every(k=>have.has(k))}""")
        check('nearResKeys 中的每个键都对应当前地图上真实存在的资源点', ok)
        check('生成过程无页面错误', not pg.errors, str(pg.errors[:2]))
        mv = await pg.evaluate("getComputedStyle(document.getElementById('minimapWrap')).visibility")
        check('有地图后小地图可见', mv == 'visible')

        # —— 3b. TMX 写回竞态：补丁计算期间基底被替换，必须在新基底上重做 ——
        cas = await pg.evaluate("""(async()=>{const T=window.__tmx;const orig=T.S.lastTmx;let calls=0;const other=new Uint8Array([9,9,9]);
          const r=await T.mutateTmx(async src=>{calls++;if(calls===1)T.S.lastTmx=other;return {tmx:Uint8Array.from([...src,1]),changed:true}});
          const out={calls,len:T.S.lastTmx.length,tail:[...T.S.lastTmx]};T.S.lastTmx=orig;return out})()""")
        check('mutateTmx：基底被并发替换时重做而不是覆盖（修复：写回竞态）', cas['calls'] == 2 and cas['tail'] == [9, 9, 9, 1], str(cas))

        # —— 4. 测距 ——
        sp = await pg.evaluate("window.__tmx.currentSpawns()")
        async def xy(r, c):
            return await pg.evaluate(f"(()=>{{const S=window.__tmx.S,cv=document.getElementById('map').getBoundingClientRect();return [cv.left+S.view.x+({c}+.5)*S.view.zoom,cv.top+S.view.y+({r}+.5)*S.view.zoom]}})()")
        await pg.wait_for_timeout(900)  # 等生成后的自适应缩放动画结束，坐标才稳定
        await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")  # 刚生成完的提示条会盖在画布上拦截点击
        await pg.click('#measureBtn')
        await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
        await pg.mouse.click(*(await xy(sp[0][0] + 1, sp[0][1] + 1))); await pg.wait_for_timeout(150)
        await pg.mouse.click(*(await xy(sp[1][0], sp[1][1] - 1))); await pg.wait_for_timeout(400)
        st = await pg.inner_text('#status')
        check('测距：点两个出生点 → 状态栏给出玩家名 + 直线 + 步行距离', '玩家 1 → 玩家 2' in st and '直线' in st and '步行' in st, st + ' | ' + str(await pg.evaluate('JSON.stringify(window.__tmx.measure)')))
        before = await pg.evaluate("JSON.stringify(window.__tmx.currentSpawns())")
        await pg.mouse.move(*(await xy(*sp[0]))); await pg.mouse.down(); await pg.mouse.move(*(await xy(sp[0][0] + 8, sp[0][1])), steps=4); await pg.mouse.up()
        check('测距模式下拖动不会误移动出生点', before == await pg.evaluate("JSON.stringify(window.__tmx.currentSpawns())"))
        await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape')
        check('Esc 两次退出测距', not await pg.evaluate("document.getElementById('measureBtn').classList.contains('active')"))

        # —— 5. 历史：收藏 + 淘汰 + 迁移 ——
        for _ in range(2): await gen(pg, w=100, players=4, mirror='vertical')
        await pg.click('#histOpen'); await pg.wait_for_timeout(800)
        await pg.click('.hist-row:nth-child(2) .hist-pin'); await pg.wait_for_timeout(300)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        for _ in range(12): await gen(pg, w=80, players=2, mirror='vertical')
        await pg.wait_for_timeout(600)
        r = await pg.evaluate("(async()=>{const l=await window.__tmx.HistoryStore.list();return {n:l.length,pin:l.filter(e=>e.pinned).length}})()")
        check('超过上限后：收藏版本保留、未收藏版本被淘汰（≤10）', r['pin'] == 1 and r['n'] == 11, str(r))
        # 旧格式迁移
        mig = await pg.evaluate("""(async()=>{const P=window.__tmx.HistoryStore;await P.clear(false);
           const db=await new Promise(res=>{const q=indexedDB.open('tmx_mapforge',1);q.onsuccess=()=>res(q.result)});
           // 模拟从 3.13.0 升级：新格式索引键根本不存在，只有旧的单键数组
           await new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').delete('tmx_history_idx_v2');t.oncomplete=r});
           const legacy=[{id:'old1',at:Date.now(),name:'旧版地图',w:10,h:10,players:2,thumb:'',label:'旧',payload:{params:{},tmx:new Uint8Array([1,2,3])}}];
           await new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(legacy,'tmx_history_v1');t.oncomplete=r});
           const l=await P.list();const g=await P.get('old1');return {n:l.length,name:l[0]?.name,payloadOk:!!g&&g.tmx.length===3}})()""")
        check('3.11.0 旧格式历史自动迁移到新格式', mig['n'] == 1 and mig['name'] == '旧版地图' and mig['payloadOk'], str(mig))
        await pg.context.close()

        # —— 6. 择优候选导出 ——
        pg = await new_page(b, base); await pg.click('#animToggle')
        await gen(pg, w=100, players=4, mirror='vertical')
        keep = await pg.evaluate("JSON.stringify(window.__tmx.currentSpawns())")
        await pg.click('#bestOf')
        await pg.wait_for_function("document.getElementById('candExport')", timeout=120000); await pg.wait_for_timeout(800)
        async with pg.expect_download() as dl: await pg.click('#candExport')
        d = await dl.value; path = os.path.join(tempfile.gettempdir(), 'cands_test.zip'); await d.save_as(path)
        z = zipfile.ZipFile(path); names = z.namelist()
        check('候选 ZIP 完整有效（TMX + 小地图 + 说明）', z.testzip() is None and sum(n.endswith('.tmx') for n in names) == sum(n.endswith('_map.png') for n in names) >= 2 and '候选说明.txt' in names, str(names))
        check('导出候选不影响当前画布', keep == await pg.evaluate("JSON.stringify(window.__tmx.currentSpawns())"))
        await pg.context.close()

        # —— 7. Android 分享链路（模拟桥接） ——
        pg = await new_page(b, base, mock=True); await pg.click('#animToggle')
        await gen(pg, w=100, players=4, mirror='vertical')
        await pg.click('#export'); await pg.wait_for_timeout(2500)
        has = await pg.evaluate("!![...document.querySelectorAll('.toast-act')].find(b=>b.textContent==='分享')")
        check('Android：导出完成提示里出现「分享」按钮', has)
        await pg.evaluate("[...document.querySelectorAll('.toast-act')].find(b=>b.textContent==='分享').click()")
        calls = await pg.evaluate("window.__shareCalls")
        check('点击「分享」→ 先 reset 批次、再对 TMX + 小地图 2 个文件调用 shareSaved', calls[-1] == 'share:2' and 'reset' in calls, str(calls))
        await pg.context.close()

        # —— 8. 手机视口：抽屉关闭条 ——
        pg = await new_page(b, base, w=412, h=860, touch=True)
        await pg.click('#menuBtn'); await pg.wait_for_timeout(500)
        await pg.click('#drawerClose'); await pg.wait_for_timeout(500)
        check('手机抽屉可用顶部「×」关闭', not await pg.evaluate("document.getElementById('sidebar').classList.contains('open')"))
        await pg.context.close()
        # —— 9. 3.15.0：缺陷修复 + 新功能 ——
        pg = await new_page(b, base); await pg.click('#animToggle')
        await gen(pg, w=160, players=10, mirror='vertical', res=12)
        # 9a Toast「撤销」只撤销它对应的那一步
        r = await pg.evaluate("""(async()=>{const T=window.__tmx;const n0=T.currentSpawns().length;
          T.removeSpawnIndex(3);const t1=[...document.querySelectorAll('#toastBox .toast')].pop();
          T.removeSpawnIndex(0);const n2=T.currentSpawns().length;
          t1.querySelector('.toast-act').click();const n3=T.currentSpawns().length;
          const t2=[...document.querySelectorAll('#toastBox .toast')].filter(t=>/已删除玩家/.test(t.textContent)).pop();
          t2.querySelector('.toast-act').click();const n4=T.currentSpawns().length;return [n0,n2,n3,n4]})()""")
        check('Toast「撤销」不再撤错步骤：旧提示失效、最新提示仍可撤销（修复）', r == [10, 8, 8, 9], str(r))
        # 9b 处理中不允许改出生点
        r = await pg.evaluate("(()=>{const T=window.__tmx;const n=T.currentSpawns().length;T.S.locked=true;T.removeSpawnIndex(0);const m=T.currentSpawns().length;T.S.locked=false;return [n,m]})()")
        check('处理中（S.locked）删除出生点被拒绝（修复）', r[0] == r[1], str(r))
        # 9c mutateTmx 绑定快照：换图后放弃补丁
        r = await pg.evaluate("""(async()=>{const T=window.__tmx;const tmx=T.S.lastTmx,snap=T.S.snapshot;
          const out=await T.mutateTmx(async src=>{T.S.snapshot={...snap};return {tmx:new Uint8Array([7]),changed:true}});
          const same=T.S.lastTmx===tmx;T.S.snapshot=snap;return {out:out===null,same}})()""")
        check('mutateTmx：补丁期间换了地图 → 放弃，不写到新地图上（修复）', r['out'] and r['same'], str(r))
        # 9d 近家资源点撤销只还原自己
        r = await pg.evaluate("""(async()=>{const T=window.__tmx,S=T.S;const keys=[...S.nearResKeys];if(keys.length<2)return {skip:keys.length};
          const P=k=>k.split(',').map(Number);const [a,b]=[P(keys[0]),P(keys[1])];
          await T.removeNearSpawnResourceAt(a);const ta=[...document.querySelectorAll('#toastBox .toast')].pop();
          await T.removeNearSpawnResourceAt(b);
          ta.querySelector('.toast-act').click();await new Promise(r=>setTimeout(r,800));
          const has=k=>S.snapshot.resource_positions.some(q=>q[0]+','+q[1]===k);
          const t=await T.parseTmx(S.lastTmx);const inTmx=k=>t.resources.some(q=>Math.abs(q[0]-P(k)[0])<=1&&Math.abs(q[1]-P(k)[1])<=1);
          return {a:has(keys[0]),b:has(keys[1]),ka:S.nearResKeys.has(keys[0]),kb:S.nearResKeys.has(keys[1]),ta:inTmx(keys[0]),tb:inTmx(keys[1])}})()""")
        check('近家资源点撤销只还原被撤销的那一个（画布 / 键 / TMX 一致）（修复）', r.get('a') and not r.get('b') and r.get('ka') and not r.get('kb') and r.get('ta') and not r.get('tb'), str(r))
        # 9e 引擎连续崩溃后可手动重启
        await pg.evaluate("(()=>{const E=window.__tmx.Engine;E.restarts=[1,2,3,4].map(()=>Date.now());E.restart('crash')})()")
        await pg.wait_for_timeout(300)
        lv = await pg.evaluate("document.getElementById('runtimePill').dataset.level")
        await pg.click('#runtimePill')
        await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000)
        await gen(pg, w=100, players=4, mirror='vertical')
        check('引擎连续崩溃后：状态胶囊变红，点击即可重启并继续生成（修复）', lv == 'err' and await pg.evaluate("window.__tmx.currentSpawns().length") == 4, lv)
        # 9f 命令面板
        await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(300)
        opened = await pg.evaluate("!document.getElementById('cmdk').hidden")
        await pg.keyboard.type('dc'); await pg.wait_for_timeout(150)
        first = await pg.evaluate("document.querySelector('.cmdk-item .cmdk-t').textContent")
        await pg.fill('#cmdkInput', '测距'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
        check('命令面板：Ctrl+K 打开、拼音首字母 dc → 导出、回车执行「测距」', opened and first.startswith('导出') and await pg.evaluate("window.__tmx.measure.on"), f'{opened} {first}')
        # 9g 地形剖面
        sp = await pg.evaluate("window.__tmx.currentSpawns()")
        async def xy(r, c):
            return await pg.evaluate(f"(()=>{{const S=window.__tmx.S,cv=document.getElementById('map').getBoundingClientRect();return [cv.left+S.view.x+({c}+.5)*S.view.zoom,cv.top+S.view.y+({r}+.5)*S.view.zoom]}})()")
        await pg.evaluate("document.querySelectorAll('#toastBox .toast').forEach(t => t.remove())")
        await pg.mouse.click(*(await xy(*sp[0]))); await pg.wait_for_timeout(150)
        await pg.mouse.click(*(await xy(*sp[1]))); await pg.wait_for_timeout(500)
        pf = await pg.evaluate("[document.getElementById('measureProfile').classList.contains('show'), document.querySelector('#measureProfile .mp-facts')?.textContent||'']")
        check('测距完成后显示地形剖面（海拔 / 水域 / 墙体 / 爬升）', pf[0] and '海拔' in pf[1], str(pf))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check('Esc 清除测量后剖面随之隐藏', not await pg.evaluate("document.getElementById('measureProfile').classList.contains('show')"))
        await pg.keyboard.press('Escape')
        # 9h 随机起名
        await pg.click('#nameDice')
        nm = await pg.input_value('#mapName')
        check('随机起名：生成「主题+地形·人数」格式的名字', '·' in nm and len(nm) >= 4, nm)
        check('3.15.0 测试过程无页面错误', not pg.errors, str(pg.errors[:3]))
        await pg.context.close()

        # —— 10. 3.16.0 动态主题 ——
        # 10a 旧版下标存储迁移：3.15.0 保存的 '1' = 青岚
        ctx = await b.new_context(viewport={'width': 1280, 'height': 760}, locale='zh-CN')
        await ctx.add_init_script("if(!sessionStorage.getItem('__seeded')){localStorage.setItem('tmx_theme','1');sessionStorage.setItem('__seeded','1')}")
        pg = await ctx.new_page(); pg.errors = []
        pg.on('pageerror', lambda e: pg.errors.append(str(e)))
        await pg.goto(base)
        await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000)
        check('旧版主题下标迁移：tmx_theme=1 → 青岚', await pg.evaluate("document.body.dataset.theme") == 'teal')
        # 10b 面板：打开、选择动态主题后保持打开、存储为 id、data-fx / 画布透明
        await pg.click('#themeToggle'); await pg.wait_for_timeout(400)
        n_items = await pg.evaluate("document.querySelectorAll('#themeMenu [data-theme-id]').length")
        await pg.click('#themeMenu [data-theme-id="aurora"]'); await pg.wait_for_timeout(500)
        st = await pg.evaluate("""(()=>{const c=document.getElementById('map'),x=c.getContext('2d').getImageData(2,2,1,1).data;
          return {open:document.getElementById('themeMenu').classList.contains('show'),theme:document.body.dataset.theme,fx:document.body.dataset.fx,
          saved:localStorage.getItem('tmx_theme'),alpha:x[3],fxShown:getComputedStyle(document.querySelector('.theme-fx')).display}})()""")
        check('主题面板列出 22 个选项（20 套主题 + 跟随系统 + 昼夜流转；3.26.0 / 3.27.0 各新增 6 套）', n_items == 22, str(n_items))
        check('选「极光」：面板保持打开、存储为 id、显示动态图层、画布空白处透明', st['open'] and st['theme'] == 'aurora' and st['fx'] == 'aurora' and st['saved'] == 'aurora' and st['alpha'] == 0 and st['fxShown'] == 'block', str(st))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check('Esc 关闭主题面板', not await pg.evaluate("document.getElementById('themeMenu').classList.contains('show')"))
        await pg.evaluate("window.__tmx.applyTheme('dark', true)"); await pg.wait_for_timeout(200)
        a2 = await pg.evaluate("(()=>{const c=document.getElementById('map');return c.getContext('2d').getImageData(2,2,1,1).data[3]})()")
        check('静态主题下画布仍铺满不透明底色（行为与旧版一致）', a2 == 255, str(a2))
        # 10c 樱雾为亮色调：复用亮色覆盖规则
        await pg.evaluate("window.__tmx.applyTheme('sakura', true)")
        check('樱雾：data-tone=light，color-scheme 为 light', await pg.evaluate("document.body.dataset.tone==='light' && getComputedStyle(document.body).colorScheme==='light'"))
        # 10d 昼夜流转时间表与跟随系统
        cyc = await pg.evaluate("[0,4,5,6,7,12,16,17,18,19,22,23].map(h=>window.__tmx.resolveTheme('cycle',new Date(2026,0,1,h)))")
        check('昼夜流转（3.26.0）：深夜星云 / 清晨樱雾 / 上午晴空 / 午后亮白 / 傍晚熔岩 / 入夜萤林 / 夜晚极光', cyc == ['nebula','nebula','sakura','sakura','sky','light','light','ember','ember','firefly','aurora','nebula'], str(cyc))
        await pg.evaluate("window.__tmx.applyTheme('system', true)")
        sysv = await pg.evaluate("[localStorage.getItem('tmx_theme'), document.body.dataset.theme]")
        check('选「跟随系统」= 删除存储项（之后随系统深浅色变化）', sysv[0] is None and sysv[1] in ('dark', 'light'), str(sysv))
        # 10e 动态背景开关持久化 + 重新加载后保持
        await pg.evaluate("window.__tmx.applyTheme('ember', true); window.__tmx.setFxEnabled(false)")
        await pg.reload(); await pg.wait_for_function("/本地运行/.test(document.getElementById('runtime').textContent)", timeout=30000)
        rl = await pg.evaluate("[document.body.dataset.theme, document.body.classList.contains('fx-off'), getComputedStyle(document.querySelector('.fx-a')).animationPlayState]")
        check('重新加载后：主题「熔岩」与「动态背景：暂停」均保持', rl == ['ember', True, 'paused'], str(rl))
        # 10f 命令面板里能直接选主题
        await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(250)
        await pg.fill('#cmdkInput', '星云'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        check('命令面板：搜索「星云」回车即切换', await pg.evaluate("document.body.dataset.theme") == 'nebula')
        check('3.16.0 主题测试无页面错误', not pg.errors, str(pg.errors[:3]))
        await ctx.close()
        # 10g 手机宽度：面板完整落在屏幕内
        pg = await new_page(b, base, w=360, h=740, touch=True)
        await pg.tap('#themeToggle'); await pg.wait_for_timeout(450)
        rc = await pg.evaluate("(()=>{const r=document.getElementById('themeMenu').getBoundingClientRect();return [r.left,r.right,r.bottom,innerWidth,innerHeight]})()")
        check('手机 360px：主题面板完整显示在屏幕内', rc[0] >= 0 and rc[1] <= rc[3] and rc[2] <= rc[4], str(rc))
        await pg.context.close()
        if os.environ.get('ONLY') == '1':  # 3.36.0：只跑第 1～10 节（写在 main 里的那部分）
            await b.close(); srv.shutdown()
            print('SECTION 1-10 ' + ('PASSED' if not FAILED else f'FAILED ({len(FAILED)}): {FAILED}')); sys.exit(1 if FAILED else 0)
        await sec11(b, base)
        await sec12(b, base)
        await sec13(b, base)
        await sec14(b, base)
        await sec15(b, base)
        await sec16(b, base)
        await sec17(b, base)
        await sec18(b, base)
        await sec19(b, base)
        await sec20(b, base)
        await sec21(b, base)
        await sec22(b, base)
        await sec23(b, base)
        await sec24(b, base)
        await sec25(b, base)
        await sec26(b, base)
        await b.close()
    srv.shutdown()
    print('\nALL BROWSER TESTS PASSED' if not FAILED else f'\nBROWSER TESTS FAILED ({len(FAILED)}): {FAILED}')
    sys.exit(0 if not FAILED else 1)

if __name__ == '__main__':
    asyncio.run(main())
