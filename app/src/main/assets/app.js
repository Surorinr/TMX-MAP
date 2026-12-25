/*
 * 铁锈战争地图生成器 · TMX MapForge Offline
 * 版本 3.40.0 —— 新增「分步编辑进度」：画到一半的地图关掉、换图、引擎重启后都能接着改地形（步骤随草稿 / 备份 / 历史 / 项目文件保存）；
 *              多边形顶点可直接拖动；修复未完成的地图补近家资源会改坏上一张地图的 TMX、没写进 TMX 的编辑被静默丢弃、版本历史索引损坏、
 *              生成途中切后台草稿丢队伍、放大后每次编辑视图都弹回整图等 13 项（详见 README「本次变更」与 CHANGELOG）。
 * 版本 3.39.0 —— 修复导入地图资源点删除与放置的镜像模式不一致（对称轴检测为 none 时镜像放置的点只能删掉一半）、
 *              生成 / 导入新地图后草稿卡片仍残留并在清空画布后重新出现、配方码二维码生成失败时没有提示；
 *              跨平台版本滚动并重新编译验证 WASM / APK / PC。
 * 版本 3.38.0 —— 修复右键删一个资源点误删全部、未恢复的草稿与导入前的地图被覆盖、微调期间删掉的出生点复活、资源点可重叠放置等；
 *              导入 / 恢复 / 择优采用的地图可直接增删资源点，资源点操作进入全局撤销；新增配方码二维码（qr.js）、自适应网格与坐标标尺、
 *              坐标 / 玩家跳转、草稿卡片、潮水退去的地形显影；引擎与原生层未改动。
 * 版本 3.37.0 —— 引擎侧根治旧墙残留（完成地图从只含资源池的图层重建、墙体压住的资源点移除）与镜像轨道重叠
 *              （对称轴两侧相邻格不再生成重叠的资源池 / 指挥中心）；PC 版「跟随系统」标题栏跟随系统深浅色；
 *              修复出生点写回后实景贴图不刷新、镜像批量放置漏传镜像模式、补位出生点间距判定单位错误；跨平台版本滚动。
 * 版本 3.36.0 —— 新增实景贴图（tile-view.js：用 TMX 自带贴图显示游戏内画面，可导出大图）、镜像联动移动、方向键微调、多边形逐点撤销、
 *              随机资源点单独删除；修复重新完成后旧墙瓦片残留、清空墙体无法撤销、近家资源池重叠与 TMX 读回丢点、
 *              出生点编号 / 队伍被打乱、自由混战路线不可用、图层延迟刷新等缺陷；跨平台版本滚动。
 * 版本 3.35.0 —— 修复 3.34.0 引擎源码语法错误并重新编译 WASM（3×3 陆地硬约束真正生效）；
 *              移除随落点随机的平滑保护掩码（恢复配方码地形可复现性）；手动放置补 3×3 陆地校验；
 *              落点体检只迁移真正压在水/岩浆上的落点，不再误迁墙边 / 分层高地上的合法落点；跨平台版本滚动。
 * 版本 3.34.0 —— 修复出生点 / 矿点建在水面或火山岩浆上：以最终 Ground 图层为成图地形真值，
 *              生成收口处统一做落点体检并就近重安置；引擎侧补 3×3 陆地硬约束，跨平台版本滚动。
 * 版本 3.30.0 —— 自动保存失败可见化与备份快捷入口；隔离保存状态与草稿恢复入口，避免自动保存覆盖「立即恢复」链接；
 *              增加未处理脚本错误 / 异步拒绝的节流提示，保留控制台诊断；跨平台版本滚动。
 * 上一版 3.28.0：第二十二轮——修复主题切换闪帧 / 快速连点过渡竞态、合并重复画布重绘；保留 3.27.0 的地形与配方兼容性。
 * 版本 3.27.0：新增 4 套衍生地形形态（环礁 / 三角洲 / 高原要塞 / 沼泽，配方码格式版本 4 仅用于新形态）、
 *              「形态总览」（Shift+G）、种子收藏、6 套新主题（水墨 / 钢铁 / 薄荷 · 雪夜 / 霓虹 / 麦浪）、形态卡片新角标与动效。
 * 版本 3.26.0 —— 第二十轮审查：修复导入后新地图沿用导入文件名、配方码旧版标记误报、出生点上限文案；新增「新旧对比」
 *              （X）、「形态种子画廊」（G）、主题圆形揭示过渡、6 套新主题（砂岩 / 石墨 / 战地 · 雷暴 / 萤林 / 晴空）、
 *              9 种界面语言（i18n.js：简 / 繁 / EN / FR / DE / 日 / 한 / RU / ES）。
 * 版本 3.25.0 —— 地形形态的「陆地比例」按参照物调节：山湖 = 陆地 ↔ 中央湖（陆地少湖大，四周一圈陆地，环形山沿湖岸）、
 *              火山 = 周围陆地 ↔ 火山（非陆地全为岩浆，火口与熔岩流随比例缩放，火山锥沿火口）、两岸狭路 = 两岸 ↔ 中央水道
 *              （两岸延伸到图边，中间渡口始终相通）；群岛海峡与外缘海同步收放（高比例仍有贯通海峡、贴边岛不被切半）；
 *              沙漠绿洲湖 / 大陆内陆湖随比例缩放；界面显示每个模板的比例参照物；配方码格式版本 3。
 * 版本 3.24.1 —— 全量审查：形态种子按生成器规则折叠（大数种子的配方码可还原同一张图）、配方码写入格式版本 2 并识别旧版形态码、
 *              模板场与陆地比例完全无关并缓存（拖动比例滑块只重新选格）、迷宫 / 山湖响应「山地」档位、对角对称下河道 / 水道宽度修正、
 *              小地图岛屿外缘海带收窄、build 参数 NaN 防护、连通块标记提速；PC 版 open_path 限定在导出目录内。
 * 版本 3.24.0 —— 重写 11 套地形形态模板：每个模板定义与比例无关的「陆地优先级场」，陆地占比只决定取哪一条嵌套等值线
 *              （按格数精确命中目标、陆地随比例单调扩张），模板骨架 / 山脉 / 纹理不随比例变化；各模板形态按名字重新设计
 *              （迷宫为真正的迷宫墙、火山为火山锥 + 火口 + 对称熔岩流、两岸为居中水道 + 渡口等），方向性模板随对称方式定向。
 * 版本 3.23.2 —— 修复结构性水域在比例缩放时被填平：双河 / 两岸的河道与中央水道改为与高度场同一条中心线、
 *              任何陆地占比下都贯通（不再加浅滩、不再在空间不足时清空保护水域），双河三块陆地永不连通；
 *              群岛 / 迷宫增加水域中轴骨架保护，高陆地档位的水面变成贯穿陆地的海峡 / 走廊而不是外框；
 *              迷宫海岸改为岩岸并收窄沙滩带，避免密集水道把整片陆地涂成沙。
 * 版本 3.23.1 —— 修复 3.23.0 形态学比例缩放在不同陆地占比下的质量问题：去掉岛屿 / 群岛的人工环形水道（「双海岸」与
 *              沙地成片），边界同距格改用低频相干噪声整块取舍（海岸线不再被打成噪点 / 锯齿），新增连续沙滩环与按
 *              噪声分位校准的低地材质调色板（消除整片同色平原），火山海岸维持径向判定、内部水量归零。
 * 版本 3.23.0 —— 以 50% 标准模板为锚点，用有符号距离场对陆地边界等距膨胀 / 腐蚀，比例不再触发整张高度场重新取等高线。
 * 版本 3.22.1 —— 历史版本：高度场单调平移对齐原生海平面，山湖缩放同心湖面半径、火山按岩浆场分位数取阈值；
 *              此方案在极端比例下仍可能切换模板等高线，已由 3.23.0 的模板基准形态学调整取代。
 * 版本 3.22.0 —— 陆地占比对所有模板真正生效：海平面按目标水面比例取高度分位数校准、修正降序 smooth 被当成硬阶跃、
 *              并对碎岛清理等后处理造成的偏差做反馈重算（实测平均偏差 0.85%，最差 3.1%）。
 * 版本 3.21.0 —— 陆地占比统一支持 10～90（形态滑杆、偏好读取、项目 / 配方码载入与导出校验全部对齐）。
 * 版本 3.20.0 —— 第十八轮全局审查：修复「分步模式在完整地图之后重跑海岸线 / 高度步骤，导出、保存项目、自动保存会把未完成地图的
 *              出生点（通常 0 个）写进上一张地图的 TMX」、项目 / 草稿 / 历史快照把上一张地图的 TMX 与未完成地图的出生点存在一起、
 *              60 人以上地图第 51 号之后误显示「不会写入」、FFA 新生成时玩家 1 不在正上方、FFA 仍画 A/B 对位连线；
 *              新增「公平度一键微调」（O，保持对称与近家资源）、「落点热力」图层（K）、「对称修复：补齐镜像出生点」（详见 README）。
 * 版本 3.19.0 —— 第十七轮全局审查：修复「大地图 / 形态多步生成中途取消后，半成品地图与旧 TMX 错配（导出会抹掉旧地图的出生点）」、
 *              「配方码混用地图参数与界面参数」、「择优候选全部失败时引擎状态标记未更新」、Android 文件选择器回调被完成两次（3.18.0 回归）、
 *              Android 导出文件夹遇到瞬时写入错误即被永久遗忘、PC 版 JSON 兜底分支截断字节等；
 *              出生点上限 50 → 100（51～100 号指挥中心瓦片导出时自动补进 TMX）；预设去掉 25V25，新增 30V30 / 40V40 / 50V50 与
 *              「自由混战（FFA）」——顺时针槽位、每人一色、FFA 公平度与体检（最近对手 / 领地均衡）；
 *              新增「对称检查」图层（Y）、「出生点巡视」+ 玩家卡片（, / .）、体检「玩家对比」表、配方码写入 ZIP 说明与项目文件、
 *              按钮涟漪与图层开关动效（详见 README）。
 * 版本 3.18.0 —— 第十六轮全局审查：生成海岸线 / 图片导入失败丢编辑状态、畸形 TMX 队伍号致主线程卡死、Android 文件选择器回调与
 *              持久授权泄漏、图层与标签页 aria 状态（详见 README）。
 * 版本 3.17.0 —— 第十五轮全局审查：修复取消 / 失败的生成清空当前地图的队伍 / 撤销记录 / 近家资源标记、Toast 去重吞掉新的「撤销」、
 *              测距模式右键误删出生点、恢复默认 / 新建项目后测距模式残留、历史面板二次确认取消后整个面板消失、主题面板上下键跨组落错列、
 *              方向菜单里按字母键误触画布快捷键、关闭自动保存后排队中的保存仍写入、近家资源距离输入框上限与代码不一致；
 *              新增「配方码」（整套参数 + 形态种子编成短码，带校验，可夹在聊天文字里粘贴）、「实时体检徽章」（编辑后空闲时自动评分，
 *              ▲/▼ 显示涨跌）、「触屏放大镜」（拖动出生点 / 测距 / 画墙时在手指上方放大落点）、「专注模式」（Z，画布铺满）、
 *              「当前视图截图」（含已开启的图层与水印）；配套动效全部遵循「减少动态效果」（详见 README）。
 * 版本 3.16.0 —— 新增 5 套动态主题（极光 / 熔岩 / 星云 / 深潮 / 樱雾，画布区动态背景 + 顶栏流光，纯 CSS 合成器动画）与
 *              2 个自动主题（跟随系统 / 昼夜流转：按本机时间在 5 套主题间切换）；主题按钮改为选择面板（色板预览、方向键导航、
 *              「动态背景」开关）；主题存储从下标改为 id（兼容旧版）；亮色覆盖规则改为按色调 data-tone 匹配（详见 README）。
 * 版本 3.15.0 —— 新图标；第十四轮全局审查：修复 Toast「撤销」撤错步骤（总是撤销最新一步）、近家资源点删除补丁在换图后被重做到新地图、
 *              近家资源点撤销时连带复活其他已删除的点、生成 / 引擎处理中仍可删除 / 拖动 / 改队伍出生点、连续崩溃后引擎永久停用只能重启 App、
 *              安卓返回键一次就丢掉测量结果；新增「命令面板」（Ctrl+K，拼音首字母搜索）、「测距地形剖面」、「随机地图起名」、
 *              「复制小地图图片」；UI 动效打磨（详见 README）。
 * 版本 3.14.0 —— 第十三轮全局审查（首次使用真实浏览器 Chromium 动态测试）：修复近家资源点键（nearResKeys）跨地图累积导致的误路由、
 *              近家资源点新增 / 删除与自动保存之间的 TMX 写回竞态、历史快照整数组读改写（并发丢记录 / 大地图写入量巨大）、
 *              空状态小地图白框、长弹窗按钮被挤出视口、数字输入框只在失焦时约束、手机抽屉没有关闭入口；
 *              新增「测距工具」（直线 + 步行距离 + 绕路比例）、「历史收藏 / 重命名」、「导出全部候选 ZIP」、「地图密度提示」、
 *              「Android 导出后一键分享」；UI 动效打磨（详见 README）。
 * 版本 3.13.0 —— 第十二轮全局审查：动效可访问性（prefers-reduced-motion）、触屏粘滞 hover、冒烟测试改为静态 HTTP 测试（详见 README）。
 *              （3.15.0 更正：此前这里误抄了 3.11.0 的说明。）
 * 版本 3.10.0 —— 修复「屏幕方向锁定不能持久化」（核心）：方向模式改由原生层持久化并在 Activity 创建时立即恢复，
 *              顶栏方向按钮升级为「自动旋转 / 锁定竖屏 / 锁定横屏 / 锁定当前方向」菜单；
 *              第九轮全局审查：偏好防抖写入在切后台 / 关闭窗口时丢失、忙碌遮罩每次进度更新都跨线程切换屏幕常亮、
 *              旋转屏幕后（未适应画布时）视图中心漂移、横屏手机（宽 > 900px、高 ≤ 500px）落入桌面布局导致侧栏挤压画布；
 *              UI 动效升级（顶栏毛玻璃、方向菜单弹出、按钮按压反馈、卡片悬停、焦点环、横屏紧凑布局等，详见 README）。
 * 版本 3.9.0 —— 新增「近家资源点」：无论地图多大、出生点多少、是否对称/怎么对称，生成/完成地图后自动在每个
 *              出生点周边 10～20 格直线距离内补足 ≥2 个可用资源点（陆路可达、不压墙/悬崖、严格对称镜像，
 *              数量/距离范围可调，支持导入地图手动补齐、单点删除撤销、画布近家圈图层）；
 *              第八轮全局审查：修复 analysisSig() 缓存签名漏算资源点（体检/领地/接敌路线在资源点变化后不刷新）、
 *              Android 自定义导出文件夹授权失效时提示位置与实际落点不符的竞态、itemTileInfo() 解析内嵌瓦片集时
 *              被自闭合 <tile> 标签误导致资源池瓦片 GID 识别错位（详见 README）。
 * 版本 3.8.0 —— 新增「地形形态」：移植 11 套形态模板（岛屿 / 半岛 / 群岛 / 双河 / 山湖 / 大陆 / 沙漠 / 雪原 / 火山 / 迷宫 / 两岸狭路），
 *              含对称镜像、浅滩、高地坡道、自动凿通道等可对战化处理与所见即所得预览；Android 新增「另存为 / 导出位置」；
 *              第七轮全局审查（详见 README）。
 * 版本 3.7.0 —— 第六轮审查：修复「TMX 写回竞态（保存与生成并发时新地图被旧 TMX 覆盖）」「Android 10+ 重名改名后 TMX 与
 *              _map.png 不再成对」「局部 / 全局撤销栈上限不同步」「返回键在生成中直接退出」等；
 *              新增「择优生成」（一次生成多张候选并自动体检评分、缩略图对比）、「接敌（Rush）距离分析 + 路线图层」、
 *              「体检精确化」（读取 TMX 悬崖 / 水域瓦片，导入地图也能精确体检并显示悬崖）、「分享海报」导出。
 * 版本 3.6.0 —— 第五轮审查：合并 Android 3.4.x 与 PC 3.5.0 两条分支（找回被丢失的屏幕方向锁定 / 签名配置）；
 *              修复「取消」被当作崩溃导致引擎永久停用、小地图拖动监听泄漏、空格键劫持按钮、输入框内 Ctrl+S 失效等；
 *              新增「地图体检」（出生点连通性 / 领地平衡 / 资源分配 / 地形构成）与领地图层、生成前保护与「找回上一张地图」、
 *              「我的参数方案」。
 * 版本 3.5.0 —— PC 版（Rust + Tauri 2，desktop/）：与 Android 共用本前端；新增 saveFile 的 PC 分支、
 *              关闭前自动保存可等待（__onAppPause 返回 Promise）、导出提示「打开文件夹」。逻辑与布局不变。
 * 版本 3.4.0 —— 小地图 PNG 重写（与预览一致显示出生点编号 / 资源点，≤500×500、≤512KB），PNG 预览与样式选择；
 *              第四轮审查：删除/放置出生点后槽位奇偶错乱、拖动跨中轴队伍改变、多边形同步乱序、导入地图队伍推断等
 * 版本 3.3.0 —— 第三轮全局审查：修复「出生点序号 ↔ 游戏玩家（team）映射错误」（核心），
 *              队伍选择不影响导出槽位、设为玩家 1 打乱全部槽位、导入 TMX 按 GID 排序等问题；
 *              新增槽位映射表 / 导出读回校验 / 镜像对位排序 / 列表重排动画 / 对位连线等
 * 版本 3.2.0 —— 第二轮全局审查：画笔断线 / 自动优化开关失效 / 弹窗竞态 / 手势接续 等修复
 *
 * 架构概览：
 *   Engine     —— Web Worker + Rust/WASM 生成引擎的 RPC 封装；负责崩溃检测、自动重启、取消
 *   S          —— 全局应用状态（快照、出生点权威列表、视图、工具、历史栈……）
 *   Spawn*     —— 出生点完全由 JS 侧管理（放置 / 移动 / 删除 / 撤销 / 智能布局 / 槽位排序）
 *   TMX        —— 解析（导入/恢复）与 Units 图层增量修补（导出）；槽位 ↔ GID 按瓦片 team 属性映射
 *   Render     —— 离屏缓存的地形底图 + 叠加层 + 小地图 + 动画
 *   Pointer    —— 统一手势状态机：平移 / 双指缩放 / 画笔 / 多边形 / 放置 / 拖动出生点 / 长按删除
 *   Project    —— IndexedDB 项目存储（可保存大体积 TMX），兼容旧版 localStorage 草稿
 */
const APP_VERSION = '3.40.0';
const PROJECT_FORMAT = 3400; // 3.40.0：项目载荷新增可选的 progress（分步编辑进度）；旧项目照常读取，旧版 App 会忽略该字段
const $ = id => document.getElementById(id);
const MAX_SPAWN_POINTS = 100; // 3.19.0：50 → 100（51～100 号槽位的指挥中心瓦片在导出时自动补进 TMX，见 extendCcTileset）
const ENGINE_MAX_CC = 50;     // 3.19.0：WASM 引擎与内置蓝图只有 50 个指挥中心槽位；超出部分由 JS 智能布点补齐
const MAX_MAP_DIMENSION = 2000;
const MAX_RESOURCES = 500;
const LARGE_MAP_AREA = 600000;
const CC_GID_BASE = 101;

const DEFAULTS = {
  width: 160, height: 160, tileset: 5, heightLevels: 7, oceanLevels: 3,
  players: 10, resources: 12, mirror: 'vertical', preset: '5v5',
  symmetryStrength: 'balanced', slotOrder: 'alternate'
};
const GRID_MIN = 5, GRID_MAX = 30; // 3.31.0：海岸线种子网格可调范围（移植自上游 GridEditor）
const DEFAULT_GRID = [[1,0,1,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,1,0,1]];
const STEP_NAMES = ['海岸线', '墙体与丘陵', '高度与海洋', '指挥中心', '资源点', '完成'];
const STEP_TOOLS = ['pan', 'brush', 'pan', 'cc', 'resource', 'pan'];
const MIRROR_LABELS = { none: '不对称', horizontal: 'X 轴对称', vertical: 'Y 轴对称', diagonal1: '主对角线对称', diagonal2: '副对角线对称', both: 'XY 双轴对称' };
const SYMMETRY_MODES = new Set(Object.keys(MIRROR_LABELS));
/* 3.19.0：去掉 25V25，新增 30V30 / 40V40 / 50V50；「自由混战（FFA）」不在此表中——它不固定人数，人数沿用「出生点数量」 */
const PRESET_COUNTS = { '1v1': 2, '2v2': 4, '3v3': 6, '4v4': 8, '5v5': 10, '10v10': 20, '20v20': 40, '30v30': 60, '40v40': 80, '50v50': 100 };
const FFA_DEFAULT_PLAYERS = 8;
const TEAM_COLORS = { A: '#4b8aff', B: '#ff6b6b' };
/* ------------------------------------------------------------------ 3.19.0：自由混战（FFA）
 * 铁锈战争地图里的「队伍」其实只是指挥中心瓦片的 team 属性（= 玩家槽位），真正的结盟在游戏大厅里设置。
 * 本工具此前把所有地图都当作 A / B 两队来布局和评估（槽位 A/B 交替、领地 / 资源 / 接敌按两队比较）。
 * FFA 模式下每位玩家各自为战：teamOf() 返回每人独立的队伍号 P0…P99，于是
 *   · 槽位：按「绕地图中心顺时针」编号（玩家 1 在正上方附近，邻座就是相邻编号），不再 A/B 交替；
 *   · 公平度：看「每人到最近对手的距离」是否均匀，而不是两队人数 / 资源是否对等；
 *   · 体检：领地均衡 = 最小领地 / 平均领地，接敌 = 每人到最近对手的行走距离（一次多源 Dijkstra + Voronoi 边界求出，
 *     100 人也只需一次寻路），资源 = 到最近资源点距离的均衡度；
 *   · 颜色：每位玩家一种颜色（黄金角色环，相邻编号色相相差约 137°，100 人也容易区分）。 */
const isFFA = () => $('gamePreset')?.value === 'ffa';
const ffaHue = i => (i * 137.508) % 360;
function ffaRgb(i) {
  const h = ffaHue(i) / 360, s = 0.72, l = i % 2 ? 0.66 : 0.56;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}
const ffaColor = i => { const [r, g, b] = ffaRgb(i); return `rgb(${r},${g},${b})`; };
/** 队伍号 → 颜色：A / B 两队用固定色，FFA 的 P{n} 用每人一色 */
function teamColor(t) { return typeof t === 'string' && t[0] === 'P' ? ffaColor(Number(t.slice(1)) || 0) : (TEAM_COLORS[t] || '#ffffff'); }
const teamLabel = t => typeof t === 'string' && t[0] === 'P' ? '混战' : `${t} 队`;
const PREF_KEY = 'rmtool_prefs_v2';
const THEME_KEY = 'tmx_theme';
const UI_KEY = 'tmx_ui_v31';
const LEGACY_PROJECT_KEY = 'tmx_mapforge_project_v3_3';
/* 3.16.0：主题从 3 套扩充为 8 套具体主题 + 2 个自动主题。
 * tone = 'light' 的主题共用亮色专用的样式覆盖（body[data-tone="light"]）与系统栏深色图标；fx = 带动态背景（见 style.css「3.16.0 · 动态主题」）。
 * 本机存储从「下标」改为「主题 id」；3.15.0 及更早保存的下标 0 / 1 / 2 按 LEGACY_THEME_ORDER 迁移。 */
const THEMES = [
  { id: 'dark', name: '深空', group: '经典', bar: '#0b1220', tone: 'dark', desc: '默认深色，长时间编辑不刺眼' },
  { id: 'teal', name: '青岚', group: '经典', bar: '#071a21', tone: 'dark', desc: '青绿冷色调的深色主题' },
  { id: 'light', name: '亮白', group: '经典', bar: '#f4f7fb', tone: 'light', desc: '强光环境 / 投屏演示更清楚' },
  /* 3.26.0：新增三套静态主题 */
  { id: 'sand', name: '砂岩', group: '经典', bar: '#f8f3ea', tone: 'light', desc: '暖色纸张质感的亮色主题，陶土橙点缀，白天久看不累' },
  { id: 'graphite', name: '石墨', group: '经典', bar: '#141518', tone: 'dark', desc: '中性炭灰 + 琥珀强调色，不偏色，看地图配色最准' },
  { id: 'field', name: '战地', group: '经典', bar: '#12170e', tone: 'dark', desc: '军绿与卡其的深色主题，铁锈战争的战场味道' },
  /* 3.27.0：再新增三套静态主题 */
  { id: 'ink', name: '水墨', group: '经典', bar: '#f7f5ef', tone: 'light', desc: '宣纸底色配朱砂红与墨色，留白多、层次干净的亮色主题' },
  { id: 'steel', name: '钢铁', group: '经典', bar: '#141920', tone: 'dark', desc: '冷灰钢板 + 深绯红强调色，硬朗醒目的深色主题' },
  { id: 'mint', name: '薄荷', group: '经典', bar: '#f3faf6', tone: 'light', desc: '清爽薄荷绿 + 翡翠强调色，低饱和不刺眼的亮色主题' },
  { id: 'aurora', name: '极光', group: '动态', bar: '#08151f', tone: 'dark', fx: true, desc: '星空下缓缓摆动的极光带，星点闪烁' },
  { id: 'ember', name: '熔岩', group: '动态', bar: '#1a0d09', tone: 'dark', fx: true, desc: '底部呼吸的熔岩光晕与不断上升的火星' },
  { id: 'nebula', name: '星云', group: '动态', bar: '#110a22', tone: 'dark', fx: true, desc: '缓慢旋转的紫粉星云，偶尔有流星划过' },
  { id: 'tide', name: '深潮', group: '动态', bar: '#051c27', tone: 'dark', fx: true, desc: '海底交错的光纹、摇曳的光束与上浮气泡' },
  { id: 'sakura', name: '樱雾', group: '动态', bar: '#fffafc', tone: 'light', fx: true, desc: '浅粉薄雾与斜斜飘落的花瓣（亮色）' },
  /* 3.26.0：新增三套动态主题 */
  { id: 'storm', name: '雷暴', group: '动态', bar: '#0d121c', tone: 'dark', fx: true, desc: '翻滚的云团与斜雨，偶尔一道柔和的闪电（不刺眼）' },
  { id: 'firefly', name: '萤林', group: '动态', bar: '#0a1712', tone: 'dark', fx: true, desc: '月下林间薄雾，成群萤火虫游走明灭' },
  { id: 'sky', name: '晴空', group: '动态', bar: '#f3f8fd', tone: 'light', fx: true, desc: '暖阳光晕与远近两层缓缓飘过的白云（亮色）' },
  /* 3.27.0：再新增三套动态主题 */
  { id: 'snow', name: '雪夜', group: '动态', bar: '#0f1620', tone: 'dark', fx: true, desc: '冷月薄雾下远近两层雪花轻轻摇曳飘落，灯火金点缀' },
  { id: 'neon', name: '霓虹', group: '动态', bar: '#100b1c', tone: 'dark', fx: true, desc: '地平线辉光与向前奔流的透视网格，复古霓虹风' },
  { id: 'wheat', name: '麦浪', group: '动态', bar: '#faf5e8', tone: 'light', fx: true, desc: '午后暖阳下起伏的麦浪与上飘的蒲公英（亮色）' }
];
const THEME_AUTO = [
  { id: 'system', name: '跟随系统', group: '自动', desc: '跟随系统深浅色：浅色用「亮白」，深色用「深空」' },
  { id: 'cycle', name: '昼夜流转', group: '自动', desc: '按本机时间自动换：清晨樱雾 · 上午晴空 · 午后亮白 · 傍晚熔岩 · 入夜萤林 · 夜晚极光 · 深夜星云' }
];
const THEME_CHOICES = [...THEMES, ...THEME_AUTO];
const LEGACY_THEME_ORDER = ['dark', 'teal', 'light'];
const THEME_FX_KEY = 'tmx_theme_fx'; // '0' = 关闭动态背景（停在静止画面）
/* 昼夜流转时间表：[起始小时, 主题, 时段名]，按起始小时升序 */
/* 3.26.0：加入晴空（上午）与萤林（入夜），午后仍用静态的亮白 */
const THEME_CYCLE = [[0, 'nebula', '深夜'], [5, 'sakura', '清晨'], [7, 'sky', '上午'], [12, 'light', '午后'], [17, 'ember', '傍晚'], [19, 'firefly', '入夜'], [21, 'aurora', '夜晚'], [23, 'nebula', '深夜']];
/* 引擎侧依赖已有状态的操作：导入地图或引擎重启后不能直接执行 */
const ENGINE_STATEFUL = new Set([
  'run_height_ocean', 'draw_brush_walls', 'undo_brush', 'redo_brush', 'clear_brush_walls',
  'update_polygons', 'place_resource_manual', 'remove_resource_manual', 'place_resource_random',
  'undo_resource', 'clear_resource', 'run_finalize', 'set_hill_drawing_mode'
]);
const NON_MUTATING = new Set(['init', 'get_state_snapshot', 'set_hill_drawing_mode', 'reset_state']);
/* 3.9.0：这些引擎操作各自会返回一份全新的快照，且引擎自身并不知道「近家资源点」的存在（见下方近家资源点模块），
 * 用于在 applyEngineResult 里判断要不要重新静默补齐一次，避免手动资源操作把它们从画布上悄悄冲掉。 */
const RESOURCE_ENGINE_OPS = new Set(['place_resource_random', 'place_resource_manual', 'remove_resource_manual', 'undo_resource', 'clear_resource']);

/* ------------------------------------------------------------------ 全局状态 */
const S = {
  snapshot: null,
  source: null,            // 'engine' | 'import'
  engineEpoch: 0,          // 每次引擎重启 +1
  snapshotEpoch: -1,       // 当前快照来自哪一代引擎
  lastTmx: null,
  tmxDirty: false,         // 生成 TMX 之后地形/资源又被修改
  unitsDirty: false,       // 出生点已修改但尚未写回 TMX（导出时再写，避免频繁 gzip）
  mode: 'quick',
  step: 0,
  tool: 'pan',
  spawnAuthority: null,    // JS 侧出生点权威列表 [[row,col],...]
  teamOverrides: new Map(),// "r,c" -> 'A' | 'B'
  selectedSpawn: -1,
  spawnHistory: [], spawnRedo: [],
  spawnRev: 0,             // 3.15.0：出生点修订号（任何出生点历史变化 +1），用于判断 Toast「撤销」是否仍对应同一步
  history: [], redoHistory: [],
  brushValue: 1, brushSize: 3, brushErasing: false, hillMode: 'brush',
  grid: null, gridUndo: [], gridRedo: [], gridTool: 'brush', gridBrushSize: 1, gridHover: null, gridStroke: null, gridPreview: null, gridPreviewCls: '', // 3.31.0：海岸线网格编辑器状态；3.33.0：预览增量更新记录
  polygons: [], drawingPolygon: null, selectedPolygonId: null, selectedEdgeIndex: null,
  polygonSeq: 1, polyUndo: [], polyRedo: [],
  randomResourceKeys: new Set(),
  brushOps: [], brushRedo: [],
  stepBase: null, stepHeight: null, polyMirror: null, bakes: [], // 3.40.0：重放分步编辑所需的底稿 / 高度参数 / 多边形镜像方式 / 每次完成地图时的墙体，见「分步编辑进度」
  stepSaved: null,         // 3.40.0：成品地图按 TMX 打开时留着的步骤记录，要改地形时才重放
  resUndo: [], resRedo: [],   // 3.38.0：资源点编辑的撤销 / 重做（{ add, remove, near } 增量） // 3.36.0：画笔操作记录（笔触 / 清空），见 stepBrush
  bakedWalls: null,        // 3.36.0：最近一次完成地图时写进引擎 items 图层的墙体状态
  linkMirror: false,       // 3.36.0：移动出生点时联动镜像玩家
  smartPlacement: true, autoSave: true, animate: true,
  orientMode: 'auto',      // 3.10.0：'auto' | 'portrait' | 'landscape'（Android 原生层持久化，网页只做显示与兼容备份）
  orientLegacy: false,     // 3.10.0：3.9.0 及更早版本只保存了 orient=true，首次启动时用于迁移
  layers: { terrain: true, spawns: true, resources: true, walls: true, grid: false, territory: false, routes: false, nearRes: true, symmetry: false, spots: false, tiles: false }, // 3.36.0：tiles = 实景贴图；3.19.0：symmetry = 对称检查图层；3.20.0：spots = 落点热力
  view: { zoom: 1, x: 0, y: 0, fitted: false },
  locked: false,
  fadeStart: 0,
  themeChoice: 'system',   // 3.16.0：用户的选择（具体主题 id，或 'system' / 'cycle'）
  themeId: 'dark',         // 3.16.0：实际生效的主题 id
  slotVerified: null       // 最近一次导出前读回校验结果：true / false / null（未校验或已修改）
};

/* ------------------------------------------------------------------ 通用工具 */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
const keyOf = p => p[0] + ',' + p[1];
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* 3.38.0 修复：Number('') 是 0 而不是 NaN，旧版清空「宽度」再离开输入框会变成下限 40、清空「出生点」会变成 0，默认值从未生效。
 * 现在空白 = 沿用聚焦该输入框时的有效值（聚焦 / 提交时记录，逐字删除的中间值不算），没有记录才用默认值。 */
const lastValid = new Map();
function intOf(id, min, max, dft) {
  const raw = String($(id)?.value ?? '').trim();
  let v = raw === '' ? NaN : Math.round(Number(raw));
  if (!Number.isFinite(v)) v = lastValid.get(id) ?? dft;
  return clamp(v, min, max);
}
function clampInput(id, min, max, dft) {
  const v = intOf(id, min, max, dft);
  if ($(id).value !== String(v)) $(id).value = v;
  lastValid.set(id, v);
  return v;
}
function stamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}
function base64ToBytes(value) {
  const s = String(value || '').replace(/\s+/g, '');
  if (!s) return new Uint8Array(0);
  const normalized = s.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) throw new Error('Base64 数据格式无效');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}
function bytesToBase64(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []);
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  return btoa(binary);
}
async function streamTransform(input, kind, compress) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []);
  const Stream = compress ? globalThis.CompressionStream : globalThis.DecompressionStream;
  if (typeof Stream !== 'function') throw new Error('当前系统 WebView 不支持压缩流（Android：请升级 Android System WebView；PC：请升级 WebView2 / WebKitGTK）');
  // pipeThrough + Response 一次性排空，避免手写 writer 在解压（输出>输入）时背压死锁
  const stream = new Response(bytes).body.pipeThrough(new Stream(kind));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
const gunzip = b => streamTransform(b, 'gzip', false);
const gzip = b => streamTransform(b, 'gzip', true);
const inflateZlib = b => streamTransform(b, 'deflate', false);

/* ------------------------------------------------------------------ UI 基础：Toast */
const TOAST_ICONS = { info: 'ℹ', success: '✓', warn: '!', error: '✕' };
/* 3.2.0：
 *  - 修复：相同消息去重时只做放大提示、不延长寿命，连续触发时提示会“刚放大就消失”；现在会重新计时。
 *  - 新增：opts.action = { label, fn } 在 Toast 内显示操作按钮（如「撤销」「立即恢复」）；点击 Toast 可提前关闭。 */
function dismissToast(t) {
  if (!t || t.classList.contains('leaving')) return;
  clearTimeout(t._timer);
  t.classList.add('leaving'); t.classList.remove('show');
  setTimeout(() => t.remove(), 320);
}
function armToast(t, ms) {
  clearTimeout(t._timer);
  const life = t.querySelector('.toast-life');
  if (life) { life.style.animation = 'none'; void life.offsetWidth; life.style.animation = ''; life.style.animationDuration = ms + 'ms'; }
  t._timer = setTimeout(() => dismissToast(t), ms);
}
function toast(msg, type = 'info', ms = 2800, opts = {}) {
  const box = $('toastBox'); if (!box) return null;
  if (opts.action) ms = Math.max(ms, 5000);
  /* 3.17.0 修复：带操作按钮（如「撤销」）的提示不再参与去重。旧版连续两次删除同一序号的玩家时两条文字相同，
   * 第二条被合并进第一条，但按钮仍绑定第一步的操作，最新一步无法从提示条撤销。 */
  if (!opts.action) for (const t of box.children) {
    if (t.dataset.msg === msg && !t.classList.contains('leaving') && !t.classList.contains('has-action')) {
      t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump');
      armToast(t, ms);
      return t;
    }
  }
  while (box.children.length >= 4) box.firstElementChild.remove();
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.dataset.msg = msg;
  t.innerHTML = `<i class="toast-ico">${TOAST_ICONS[type] || 'ℹ'}</i><span></span><b class="toast-life"></b>`;
  t.querySelector('span').textContent = msg;
  if (opts.action) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'toast-act'; b.textContent = opts.action.label;
    b.onclick = ev => { ev.stopPropagation(); dismissToast(t); try { opts.action.fn(); } catch (e) { console.error(e); } };
    t.appendChild(b);
    t.classList.add('has-action');
  }
  t.addEventListener('click', () => dismissToast(t));
  box.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  armToast(t, ms);
  return t;
}

/* 3.30.0：未处理错误可见化。只记录并提示，不吞掉异常；短时间内重复错误不会刷屏。 */
const runtimeDiagnostics = { last: null, count: 0, lastToastAt: 0, lastFingerprint: '', lastFingerprintAt: 0 };
function reportRuntimeFault(kind, reason, source = '', line = 0) {
  const message = String(reason?.message || reason || '未知错误').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!message || message === 'Script error.') return;
  const now = Date.now(), fingerprint = `${kind}:${message}`;
  if (fingerprint === runtimeDiagnostics.lastFingerprint && now - runtimeDiagnostics.lastFingerprintAt < 15000) runtimeDiagnostics.count++;
  else { runtimeDiagnostics.lastFingerprint = fingerprint; runtimeDiagnostics.lastFingerprintAt = now; runtimeDiagnostics.count = 1; }
  const shortSource = String(source || '').split(/[\\/]/).pop().slice(0, 80);
  runtimeDiagnostics.last = { kind, message, source: shortSource, line: Number(line) || 0, at: now, repeated: runtimeDiagnostics.count };
  console.error(`[TMX MapForge] ${kind}: ${message}`, source ? `${shortSource}${line ? ':' + line : ''}` : '', reason);
  if (document.hidden || now - runtimeDiagnostics.lastToastAt < 7000) return;
  runtimeDiagnostics.lastToastAt = now;
  const where = shortSource ? `（${shortSource}${line ? ':' + line : ''}）` : '';
  toast(`检测到未处理的${kind}：${message}${where}。本次操作可能未完成，请重试；若持续出现，请记录此错误信息。`, 'error', 6200);
}
window.addEventListener('error', event => {
  const message = event?.message || event?.error?.message;
  if (message) reportRuntimeFault('脚本错误', message, event.filename, event.lineno);
});
window.addEventListener('unhandledrejection', event => {
  reportRuntimeFault('异步错误', event?.reason);
});

/* ------------------------------------------------------------------ UI 基础：状态栏 / 运行时 */
/* 3.26.0：界面可切换语言后，#status 的文字会被 i18n.js 翻译；逻辑判断一律用原文 statusRaw，不读界面文字 */
let statusRaw = '';
function setStatus(s) { const el = $('status'); if (statusRaw !== s || !el.textContent) { statusRaw = s; el.textContent = s; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }
function setRuntime(text, level = 'ok') {
  $('runtime').textContent = text;
  $('runtimePill').dataset.level = level;
}

/* ------------------------------------------------------------------ UI 基础：忙碌遮罩 */
let busyToken = 0;
let busyHideTimer = null;
let animSkipHandler = null;
let busyStart = 0, busyClock = null;
function tickBusyClock() {
  const el = $('busyElapsed'); if (!el) return;
  const sec = (performance.now() - busyStart) / 1000;
  el.textContent = sec >= 1 ? `已用时 ${sec.toFixed(1)}s` : '';
}
function busy(on, text = '正在处理…', stage = '', progress = null, opts = {}) {
  const el = $('busy');
  clearTimeout(busyHideTimer);
  if (on) {
    if (el.hidden || !el.classList.contains('show')) {
      el.hidden = false; requestAnimationFrame(() => el.classList.add('show'));
      if (!busyClock) { busyStart = performance.now(); tickBusyClock(); busyClock = setInterval(tickBusyClock, 200); }
    }
    $('busyText').textContent = text;
    $('busyStage').textContent = stage;
    const pb = $('progressBar');
    if (progress == null) { pb.classList.add('indeterminate'); pb.style.width = ''; }
    else { pb.classList.remove('indeterminate'); pb.style.width = clamp(progress, 0, 100) + '%'; }
    $('busySkip').hidden = !opts.skippable;
    $('busyCancel').hidden = opts.cancellable === false || !!opts.skippable;
    busyToken++;
  } else {
    const tk = busyToken;
    el.classList.remove('show');
    busyHideTimer = setTimeout(() => {
      if (tk !== busyToken) return;
      el.hidden = true;
      clearInterval(busyClock); busyClock = null;
      clearBusyThumbs();
      if ($('busyElapsed')) $('busyElapsed').textContent = '';
    }, 220);
  }
  // 3.10.0：只在状态变化时调用原生桥接（旧版每次进度更新都会调用一次，跨线程投递到 UI 线程）
  if (keepScreenOn !== !!on) {
    keepScreenOn = !!on;
    try { window.AndroidBridge?.setKeepScreenOn?.(keepScreenOn); } catch { /* 旧版桥接无此方法 */ }
  }
}
let keepScreenOn = false;

/* ------------------------------------------------------------------ UI 基础：模态对话框（替代 WebView 中不可用的 confirm()） */
/* 3.2.0 修复：旧实现关闭弹窗时用无条件的 200ms 定时器设置 hidden，若在此期间又弹出下一个对话框
 * （如确认后紧接着弹出选择框），新对话框会被这个定时器错误隐藏，Promise 永远不 resolve，界面卡死在锁定状态。
 * 现以 modalToken 区分每次打开，只隐藏属于自己的那一次。 */
let modalResolve = null, modalToken = 0, modalHideTimer = null, modalLastFocus = null;
function uiChoice(title, body, buttons, opts = {}) {
  return new Promise(resolve => {
    if (modalResolve) { const r = modalResolve; modalResolve = null; r(null); }
    modalResolve = resolve;
    modalToken++;
    clearTimeout(modalHideTimer);
    const m = $('modal');
    if (m.hidden) modalLastFocus = document.activeElement;
    m.dataset.tone = opts.tone || (buttons.some(b => b.danger) ? 'danger' : 'info');
    m.querySelector('.modal-card').classList.toggle('wide', !!opts.wide);
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = body;
    const actions = m.querySelector('.modal-actions');
    actions.innerHTML = '';
    buttons.forEach(b => {
      const btn = document.createElement('button');
      btn.textContent = b.label;
      if (b.primary) btn.classList.add('primary-soft');
      if (b.danger) btn.classList.add('danger');
      if (b.className) btn.classList.add(b.className);
      btn.style.setProperty('--d', `${60 + actions.children.length * 40}ms`);
      btn.onclick = () => closeModal(b.key);
      actions.appendChild(btn);
    });
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('show'));
    // 3.6.0 修复：长弹窗（体检 / 槽位映射表 / 小地图预览）在手机上打开后，聚焦主按钮会把弹窗卷到底部，标题和顶部内容被滚出视野
    m.querySelector('.modal-card').scrollTop = 0;
    setTimeout(() => { actions.querySelector('.primary-soft,.danger')?.focus({ preventScroll: true }); m.querySelector('.modal-card').scrollTop = 0; }, 60);
  });
}
function uiConfirm(title, body, okLabel = '确定', danger = false) {
  return uiChoice(title, body, [{ key: 'cancel', label: '取消' }, { key: 'ok', label: okLabel, primary: !danger, danger }], { tone: danger ? 'danger' : 'info' }).then(k => k === 'ok');
}
function closeModal(key = null) {
  const m = $('modal');
  if (m.hidden || !m.classList.contains('show')) return false;
  m.classList.remove('show');
  const tk = modalToken;
  clearTimeout(modalHideTimer);
  // 3.15.0：命令面板已打开时不还原焦点（否则 200ms 后会把焦点从面板搜索框抢走，输入落空）
  modalHideTimer = setTimeout(() => { if (tk === modalToken) { m.hidden = true; if (!cmdk.open) { try { modalLastFocus?.focus?.({ preventScroll: true }); } catch { /* ignore */ } } } }, 200);
  const r = modalResolve; modalResolve = null;
  r?.(key);
  return true;
}
const modalOpen = () => { const m = $('modal'); return !m.hidden && m.classList.contains('show'); };
/** 3.40.0：弹窗打开时 Tab 只在弹窗内循环。弹窗标了 aria-modal，但旧版按一次 Tab 焦点就跑到背后的页面上，键盘用户会误触被盖住的按钮 */
function trapModalTab(e) {
  const list = [...$('modal').querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex="0"]')].filter(x => !x.disabled && x.getClientRects().length);
  if (!list.length) { e.preventDefault(); return; }
  const at = list.indexOf(document.activeElement), edge = e.shiftKey ? 0 : list.length - 1;
  if (at >= 0 && at !== edge) return;
  e.preventDefault(); list[e.shiftKey ? list.length - 1 : 0].focus();
}

/* ------------------------------------------------------------------ 引擎（Web Worker + WASM）管理 */
class EngineError extends Error {
  constructor(msg, { fatal = false, cancelled = false, raw = '' } = {}) {
    super(msg); this.fatal = fatal; this.cancelled = cancelled; this.raw = raw;
  }
}
function translateEngineError(msg) {
  const m = String(msg || '');
  if (/Missing height map/i.test(m)) return '请先完成「③ 高度与海洋」步骤';
  if (/Missing.*coastline|coastline.*missing/i.test(m)) return '请先完成「① 海岸线」步骤';
  if (/Missing blueprintXml/i.test(m)) return '缺少地形模板数据';
  if (/Unknown RPC method/i.test(m)) return '引擎不支持该操作：' + m;
  if (/unreachable|RuntimeError|borrowed/i.test(m)) return '本地引擎内部错误（已自动重启）';
  return m || '本地引擎操作失败';
}
const Engine = {
  worker: null, seq: 0, pending: new Map(), ready: null, restarts: [],
  start() {
    this.worker = new Worker('./worker.js', { type: 'module' });
    this.worker.onmessage = e => this.onMessage(e.data);
    this.worker.onerror = e => {
      e.preventDefault?.();
      console.error('worker error', e.message);
      this.restart('error');
    };
    this.ready = this.raw('init', {});
    return this.ready;
  },
  raw(action, params, transfer) {
    // 3.19.0：引擎只有 50 个指挥中心槽位；多于 50 人时引擎只布 50 个，其余由 JS 智能布点补齐（applySpawnPolicy）
    if (params && Number(params.numPlayers) > ENGINE_MAX_CC) params = { ...params, numPlayers: ENGINE_MAX_CC };
    return new Promise((resolve, reject) => {
      const id = ++this.seq;
      this.pending.set(id, { resolve, reject, action });
      try { this.worker.postMessage({ id, action, params }, transfer || []); }
      catch (err) { this.pending.delete(id); reject(err); }
    });
  },
  onMessage(m) {
    const p = this.pending.get(m?.id);
    if (!p) return;
    this.pending.delete(m.id);
    if (m.ok) { p.resolve(m.result); return; }
    p.reject(new EngineError(translateEngineError(m.error), { fatal: !!m.fatal, raw: m.error }));
    if (m.fatal) this.restart('crash');
  },
  failAll(err) { for (const p of this.pending.values()) p.reject(err); this.pending.clear(); },
  restart(reason) {
    const now = Date.now();
    // 3.6.0 修复：用户点「取消」也会走重启，旧版把它和真正的崩溃一起计入「10 秒内 >4 次即停止自动重启」，
    // 连续取消几次生成后引擎被永久停用，只能重启 App。取消不是崩溃，不再计数。
    this.restarts = this.restarts.filter(t => now - t < 10000);
    if (reason !== 'cancel') this.restarts.push(now);
    try { this.worker?.terminate(); } catch { /* ignore */ }
    this.failAll(new EngineError(reason === 'cancel' ? '操作已取消' : '本地引擎已重启', { fatal: reason !== 'cancel', cancelled: reason === 'cancel' }));
    S.engineEpoch++;
    if (this.restarts.length > 4) {
      /* 3.15.0：旧版在这里永久停用引擎，只能整个重启 App（未导出的地图编辑随之丢失）。现在暂停自动重启，
       * 但提供「重新启动引擎」：提示条按钮 / 点击顶栏红色状态胶囊 / 命令面板均可手动拉起一个全新的 Worker。 */
      setRuntime('引擎已暂停 · 点此重启', 'err');
      toast('本地引擎连续崩溃，已暂停自动重启', 'error', 9000, { action: { label: '重新启动引擎', fn: () => this.manualRestart() } });
      this.ready = Promise.reject(new EngineError('本地引擎不可用，请点击顶栏「点此重启」', { fatal: true }));
      this.ready.catch(() => {});
      return;
    }
    setRuntime('引擎重启中…', 'warn');
    this.start().then(() => setRuntime('本地运行 · 无网络依赖', 'ok'))
      .catch(e => setRuntime('引擎初始化失败：' + e.message, 'err'));
  },
  async call(action, params = {}, transfer) {
    await this.ready;
    return this.raw(action, params, transfer);
  },
  /** 3.15.0：手动重启（清空崩溃计数）。当前地图仍可编辑出生点 / 导出；地形分步编辑需从「① 海岸线」重新开始 */
  manualRestart() {
    if (S.locked) { toast('正在处理中，请稍候…', 'warn'); return; }
    this.restarts = [];
    try { this.worker?.terminate(); } catch { /* ignore */ }
    this.failAll(new EngineError('本地引擎已重启', { fatal: true }));
    S.engineEpoch++;
    setRuntime('引擎重启中…', 'warn');
    this.start().then(() => { setRuntime('本地运行 · 无网络依赖', 'ok'); toast('本地引擎已重新启动', 'success'); })
      .catch(e => { setRuntime('引擎初始化失败 · 点此重试', 'err'); toast('引擎初始化失败：' + e.message, 'error', 5000); });
  }
};

/* ------------------------------------------------------------------ 参数 */
const PARAM_LIMITS = [['width', 40, MAX_MAP_DIMENSION, DEFAULTS.width], ['height', 40, MAX_MAP_DIMENSION, DEFAULTS.height], ['heightLevels', 1, 32, DEFAULTS.heightLevels], ['oceanLevels', 0, 32, DEFAULTS.oceanLevels], ['players', 0, MAX_SPAWN_POINTS, DEFAULTS.players], ['resources', 0, MAX_RESOURCES, DEFAULTS.resources]];
/** 3.14.0：把数字输入框里的越界 / 非法值改回合法值并回显（只在生成等明确动作前调用，不在用户输入途中调用） */
function normalizeParamInputs() { PARAM_LIMITS.forEach(([id, mn, mx, dft]) => clampInput(id, mn, mx, dft)); }
function params() {
  return {
    grid: getGrid(),
    width: intOf('width', 40, MAX_MAP_DIMENSION, DEFAULTS.width),
    height: intOf('height', 40, MAX_MAP_DIMENSION, DEFAULTS.height),
    mirroring: $('mirror').value,
    tileset: intOf('tileset', 1, 5, DEFAULTS.tileset),
    heightLevels: intOf('heightLevels', 1, 32, DEFAULTS.heightLevels),
    oceanLevels: intOf('oceanLevels', 0, 32, DEFAULTS.oceanLevels),
    numPlayers: intOf('players', 0, MAX_SPAWN_POINTS, DEFAULTS.players),
    numResources: intOf('resources', 0, MAX_RESOURCES, DEFAULTS.resources)
  };
}
function effectiveSpawnMode(mode) {
  if ($('symmetryStrength').value === 'soft') return 'none';
  return SYMMETRY_MODES.has(mode) ? mode : 'none';
}
/* ------------------------------------------------------------------ 地图密度提示（3.14.0 新增）
 * 新手最常见的失误是「小图塞太多人」或「大图只有两个人」：前者出生点挤在一起、一开局就接敌，
 * 后者行军半天碰不到对手。这里按「人均面积 = 宽 × 高 ÷ 出生点数」给出判断，并提供一键套用推荐尺寸。
 * 经验值：约 6000 格² / 人时，对战节奏最舒服（1V1 ≈ 110²，5V5 ≈ 250²）。 */
const DENSITY_TARGET = 6000;
function densityInfo(w, h, n) {
  const per = Math.round(w * h / n);
  let level = 'ok', label = '密度适中，对战节奏舒适';
  if (per < 1800) { level = 'bad'; label = '过于拥挤：开局就会接敌'; }
  else if (per < 3200) { level = 'warn'; label = '偏拥挤：前期节奏会很快'; }
  else if (per > 16000) { level = 'info'; label = '很空旷：行军时间长，前期不易接敌'; }
  else if (per > 11000) { level = 'info'; label = '偏空旷：适合喜欢运营的对局'; }
  const k = Math.sqrt(n * DENSITY_TARGET / (w * h));
  const rw = clamp(Math.round(w * k / 10) * 10, 40, MAX_MAP_DIMENSION), rh = clamp(Math.round(h * k / 10) * 10, 40, MAX_MAP_DIMENSION);
  return { per, level, label, rw, rh };
}
function updateDensityHint() {
  const el = $('densityHint'); if (!el) return;
  const n = intOf('players', 0, MAX_SPAWN_POINTS, DEFAULTS.players);
  if (n < 2) { el.hidden = true; return; }
  const w = intOf('width', 40, MAX_MAP_DIMENSION, DEFAULTS.width), h = intOf('height', 40, MAX_MAP_DIMENSION, DEFAULTS.height);
  const d = densityInfo(w, h, n);
  el.hidden = false; el.dataset.level = d.level;
  const off = d.level === 'ok' || (d.rw === w && d.rh === h);
  el.innerHTML = `<i class="dh-dot" aria-hidden="true"></i><span class="dh-text">人均 <b>${d.per.toLocaleString('zh-CN')}</b> 格² · ${d.label}</span>${off ? '' : `<button type="button" class="dh-apply" data-w="${d.rw}" data-h="${d.rh}" title="按每人约 ${DENSITY_TARGET} 格²推算">套用 ${d.rw}×${d.rh}</button>`}`;
}
function updateMirrorHint() {
  const el = $('mirrorHint');
  const m = $('mirror').value, n = intOf('players', 0, MAX_SPAWN_POINTS, 10);
  const w = intOf('width', 40, MAX_MAP_DIMENSION, 160), h = intOf('height', 40, MAX_MAP_DIMENSION, 160);
  let text = '对称只负责空间布局，出生点数量与玩家/队伍完全独立', accent = false;
  if ((m === 'diagonal1' || m === 'diagonal2') && w !== h) { text = `对角线对称需要宽高相等（当前 ${w}×${h}），出生点将退化为不对称布局`; accent = true; }
  else if (m === 'both' && n % 4 !== 0) { text = `XY 双轴：优先四点镜像组；${n} 不是 4 的倍数，余数采用平衡补位`; accent = true; }
  else if (m === 'both') text = 'XY 双轴：按四点镜像组生成，队伍/玩家槽位独立分配';
  else if (m !== 'none' && n % 2 === 1) { text = `${MIRROR_LABELS[m]}：${n} 为奇数，最后 1 个点无法成对，将放在最均衡的位置`; accent = true; }
  el.textContent = text;
  el.classList.toggle('accent-hint', accent);
  updateDensityHint();
}

/* ------------------------------------------------------------------ 海岸线模板（3.31.0：移植上游可调网格编辑器）
 * 模板从固定 5×5 升级为 5–30 可调：支持画笔 / 橡皮拖动绘制、悬停落点预览、撤销 / 重做 / 清空；
 * 尺寸变化按「格心采样」缩放（放大再缩回不会漂移）；对称模式下镜像方格同步联动。
 * 默认仍为 5×5 经典棋盘，旧项目、旧配方码、旧偏好照常读取。 */
const isValidGrid = g => Array.isArray(g) && g.length >= GRID_MIN && g.length <= GRID_MAX && g.every(r => Array.isArray(r) && r.length === g.length);
function normalizeGrid(g) {
  if (!isValidGrid(g)) return DEFAULT_GRID.map(r => [...r]);
  return g.map(r => r.map(v => Number(v) ? 1 : 0));
}
const cloneGrid = g => g.map(r => [...r]);
function getGrid() { return cloneGrid(normalizeGrid(S.grid)); }
function gridMirrorSet(r, c, size = (S.grid || DEFAULT_GRID).length) {
  const m = $('mirror').value, pts = new Set([`${r},${c}`]);
  const add = (y, x) => { if (y >= 0 && x >= 0 && y < size && x < size) pts.add(`${y},${x}`); };
  if (m === 'horizontal' || m === 'both') add(size - 1 - r, c);
  if (m === 'vertical' || m === 'both') add(r, size - 1 - c);
  if (m === 'diagonal1') add(c, r);
  if (m === 'diagonal2') add(size - 1 - c, size - 1 - r);
  if (m === 'both') add(size - 1 - r, size - 1 - c);
  return pts;
}
/** 一次落笔（含镜像与画笔半径）会触及的全部方格；绘制与悬停预览共用同一份足迹，保证所见即所得 */
function gridFootprint(row, col, brushSize = S.gridBrushSize) {
  const size = (S.grid || DEFAULT_GRID).length, cells = new Map();
  const start = -Math.floor(brushSize / 2);
  for (let dr = start; dr < start + brushSize; dr++) for (let dc = start; dc < start + brushSize; dc++) {
    const br = row + dr, bc = col + dc;
    if (br < 0 || bc < 0 || br >= size || bc >= size) continue;
    for (const s of gridMirrorSet(br, bc, size)) cells.set(s, s.split(',').map(Number));
  }
  return [...cells.values()];
}
function renderGrid(g = DEFAULT_GRID, { resetHistory = false } = {}) {
  S.grid = normalizeGrid(g);
  if (resetHistory) { S.gridUndo = []; S.gridRedo = []; }
  S.gridHover = null; S.gridStroke = null; S.gridPreview = null; S.gridPreviewCls = '';
  const size = S.grid.length, box = $('grid');
  box.style.setProperty('--grid-size', size);
  box.classList.toggle('compact', size > 8);
  box.classList.toggle('tiny', size > 16);
  box.innerHTML = '';
  const frag = document.createDocumentFragment();
  S.grid.forEach((r, y) => r.forEach((v, x) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cell ' + (v ? 'on' : 'off');
    if (size <= 12) b.style.setProperty('--d', `${Math.min((y * size + x) * 14, 420)}ms`);
    b.dataset.r = y; b.dataset.c = x;
    b.setAttribute('aria-label', `海岸线方格 ${y + 1},${x + 1}：${v ? '陆地' : '水域'}`);
    b.setAttribute('aria-pressed', v ? 'true' : 'false');
    frag.appendChild(b);
  }));
  box.appendChild(frag);
  syncGridUI();
}
function gridCellEl(y, x) { const size = (S.grid || DEFAULT_GRID).length; return $('grid').children[y * size + x]; }
function setCell(y, x, on, linked) {
  if (S.grid?.[y]) S.grid[y][x] = on ? 1 : 0;
  const b = gridCellEl(y, x);
  if (!b) return;
  b.classList.toggle('on', on); b.classList.toggle('off', !on);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.setAttribute('aria-label', `海岸线方格 ${y + 1},${x + 1}：${on ? '陆地' : '水域'}`);
  if (linked) { b.classList.remove('linked'); void b.offsetWidth; b.classList.add('linked'); }
}
function gridPushUndo() {
  S.gridUndo.push(cloneGrid(normalizeGrid(S.grid)));
  if (S.gridUndo.length > 200) S.gridUndo.shift();
  S.gridRedo = [];
  syncGridUI();
}
function gridUndo() {
  if (!S.gridUndo.length) return;
  S.gridRedo.push(cloneGrid(S.grid));
  renderGrid(S.gridUndo.pop());
  queuePrefs();
}
function gridRedo() {
  if (!S.gridRedo.length) return;
  S.gridUndo.push(cloneGrid(S.grid));
  renderGrid(S.gridRedo.pop());
  queuePrefs();
}
function setGridTool(tool) {
  S.gridTool = tool === 'erase' ? 'erase' : 'brush';
  syncGridUI();
}
function syncGridUI() {
  const g = S.grid || DEFAULT_GRID, size = g.length, maxBrush = Math.min(10, size);
  S.gridBrushSize = clamp(Math.round(Number(S.gridBrushSize) || 1), 1, maxBrush);
  const sizeEl = $('gridSize'); if (sizeEl) sizeEl.value = String(size);
  const bs = $('gridBrushSize'); if (bs) { bs.max = String(maxBrush); bs.value = String(S.gridBrushSize); }
  const bt = $('gridBrushText'); if (bt) bt.textContent = String(S.gridBrushSize);
  const tb = $('gridBrush'), te = $('gridErase');
  if (tb) { const on = S.gridTool !== 'erase'; tb.classList.toggle('active', on); tb.setAttribute('aria-pressed', String(on)); }
  if (te) { const on = S.gridTool === 'erase'; te.classList.toggle('active', on); te.setAttribute('aria-pressed', String(on)); }
  const u = $('gridUndo'), r = $('gridRedo'), c = $('gridClear');
  if (u) u.disabled = !S.gridUndo.length;
  if (r) r.disabled = !S.gridRedo.length;
  if (c) c.disabled = !g.some(row => row.some(v => v));
  gridUpdatePreview();
}
/* 3.33.0：预览改为增量更新——只切换「上一次预览」与「本次预览」的差集，
 * 30×30 网格 + 10 格画笔时每次指针移动最多涉及几百个方格，避免整格重建 classList 造成拖动掉帧。 */
function gridUpdatePreview() {
  const box = $('grid'); if (!box) return;
  const size = (S.grid || DEFAULT_GRID).length;
  const cls = S.gridTool === 'erase' ? 'preview-erase' : 'preview';
  let prev = S.gridPreview || new Set();
  if (S.gridPreviewCls && S.gridPreviewCls !== cls) {
    for (const i of prev) box.children[i]?.classList.remove('preview', 'preview-erase');
    prev = new Set(); S.gridPreview = prev;
  }
  S.gridPreviewCls = cls;
  const next = new Set();
  if (S.gridHover) for (const [y, x] of gridFootprint(S.gridHover.row, S.gridHover.col)) next.add(y * size + x);
  for (const i of prev) if (!next.has(i)) box.children[i]?.classList.remove('preview', 'preview-erase');
  for (const i of next) if (!prev.has(i)) { const el = box.children[i]; if (el) { el.classList.remove('preview', 'preview-erase'); el.classList.add(cls); } }
  S.gridPreview = next;
}
function gridSetHover(cell) {
  if (S.gridHover?.row === cell?.row && S.gridHover?.col === cell?.col) return;
  S.gridHover = cell;
  gridUpdatePreview();
}
function gridPaintAt(row, col) {
  const st = S.gridStroke; if (!st) return;
  const pts = gridFootprint(row, col), linkedSet = new Set(pts.map(([y, x]) => `${y},${x}`));
  let changed = false;
  for (const [y, x] of pts) {
    if (S.grid[y][x] === st.value) continue;
    changed = true;
    setCell(y, x, st.value === 1, linkedSet.size > 1 && !(y === row && x === col));
  }
  if (changed) { st.changed = true; gridUpdatePreview(); }
}
/* 3.33.0：优先取指针下的方格；落在方格间隙或容器边缘时按网格几何反推最近的格子（与上游「按下间隙也能起笔」一致） */
function gridCellFromPoint(x, y) {
  const el = document.elementFromPoint(x, y)?.closest?.('#grid .cell');
  if (el) return { row: Number(el.dataset.r), col: Number(el.dataset.c) };
  const box = $('grid'); if (!box) return null;
  const rect = box.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
  const size = (S.grid || DEFAULT_GRID).length, cs = getComputedStyle(box);
  const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0, padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
  const w = rect.width - padL - padR, h = rect.height - padT - padB;
  if (w <= 0 || h <= 0) return null;
  return { row: clamp(Math.floor((y - rect.top - padT) / h * size), 0, size - 1), col: clamp(Math.floor((x - rect.left - padL) / w * size), 0, size - 1) };
}
function gridPointerDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  /* 3.38.0 修复：绘制途中第二根手指（或手掌）碰到网格会覆盖笔画起点，抬起时按「没有改动」丢弃，这一笔就再也撤销不了。
   * 现在一次只认一根手指；上一笔的抬起事件若丢失（系统手势抢走），先把它收尾再开始新的一笔。 */
  if (S.gridStroke && e.pointerId !== S.gridStroke.id && !e.isPrimary) { e.preventDefault(); return; }
  const cell = gridCellFromPoint(e.clientX, e.clientY); if (!cell) return;
  e.preventDefault();
  if (S.gridStroke) commitGridStroke();
  S.gridStroke = { id: e.pointerId, before: cloneGrid(S.grid), value: S.gridTool === 'erase' ? 0 : 1, changed: false };
  try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
  gridPaintAt(cell.row, cell.col);
}
function gridPointerMove(e) {
  const cell = gridCellFromPoint(e.clientX, e.clientY);
  if (e.pointerType !== 'touch') gridSetHover(cell);
  if (S.gridStroke && S.gridStroke.id === e.pointerId && cell) gridPaintAt(cell.row, cell.col);
}
function gridPointerEnd(e) {
  try { e.currentTarget.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
  const st = S.gridStroke;
  if (!st || st.id !== e.pointerId) return; // 3.38.0：别的手指抬起不结束这一笔
  // 3.33.0：拖到网格外松开时清掉残留的落点预览（指针捕获期间 pointerleave 不会更新悬停格）
  commitGridStroke();
  if (e.pointerType !== 'touch') gridSetHover(gridCellFromPoint(e.clientX, e.clientY));
}
function commitGridStroke() {
  const st = S.gridStroke; S.gridStroke = null;
  if (!st) return;
  if (!st.changed) { syncGridUI(); return; }
  S.gridUndo.push(st.before);
  if (S.gridUndo.length > 200) S.gridUndo.shift();
  S.gridRedo = [];
  syncGridUI();
  queuePrefs();
}
function gridKeyboardToggle(r, c) {
  const size = S.grid.length, on = !S.grid[r]?.[c], pts = gridMirrorSet(r, c, size);
  gridPushUndo();
  for (const s of pts) { const [y, x] = s.split(',').map(Number); setCell(y, x, on, pts.size > 1 && !(y === r && x === c)); }
  gridUpdatePreview(); queuePrefs();
}
function gridClear() {
  if (!S.grid?.some(row => row.some(v => v))) return;
  gridPushUndo();
  renderGrid(S.grid.map(row => row.map(() => 0)));
  queuePrefs();
}
/** 调整网格尺寸：按格心采样（与上游 GridEditor 一致），10 → 9 → 10 能还原同一形状，不会逐次向右下漂移 */
function gridResize(size) {
  size = clamp(Math.round(Number(size) || GRID_MIN), GRID_MIN, GRID_MAX);
  const prev = normalizeGrid(S.grid), oldSize = prev.length;
  if (size === oldSize) { syncGridUI(); return; }
  gridPushUndo();
  const sample = i => Math.min(oldSize - 1, Math.floor((i + 0.5) * oldSize / size));
  const next = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => prev[sample(r)][sample(c)]));
  renderGrid(next);
  queuePrefs();
}
function randomGrid() {
  const size = (S.grid || DEFAULT_GRID).length, g = Array.from({ length: size }, () => Array(size).fill(0));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) g[y][x] = Math.random() < 0.62 ? 1 : 0;
  // 按当前对称模式联动，保证模板本身对称
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const on = g[y][x] === 1;
    for (const s of gridMirrorSet(y, x, size)) { const [yy, xx] = s.split(',').map(Number); if (yy * size + xx > y * size + x) g[yy][xx] = on ? 1 : 0; }
  }
  gridPushUndo();
  renderGrid(g);
  queuePrefs();
}

/* ------------------------------------------------------------------ 矩阵与尺寸 */
function getMatrix(key, s = S.snapshot) { return s?.matrices?.[key] || null; }
function terrainMatrix(s = S.snapshot) { return getMatrix('height_map', s) || getMatrix('coastline_height_map', s); }
function dimsOf(s = S.snapshot) {
  const m = terrainMatrix(s) || getMatrix('id_matrix', s) || getMatrix('wall_matrix', s);
  if (m?.shape) return [m.shape[0], m.shape[1]];
  return [Number(s?.meta?.height) || 0, Number(s?.meta?.width) || 0];
}
const dims = () => dimsOf(S.snapshot);

/* ------------------------------------------------------------------ 出生点：合法性
 * 与 Rust 引擎 add_command_centers / run_place_cc_manual 的判定对齐：
 *   中心 3×3 必须是陆地；半径 2 内不能有墙线（3.8.0 起，见下）/ 资源池；距地图边缘 ≥2 格。
 * 修复：旧实现把多边形模式的「分层深度」也当作墙体（深度>0 即判非法），导致多边形内部无法放出生点。
 */
function spawnCellValid(s, r, c) {
  const [rows, cols] = dimsOf(s);
  if (!rows || !cols || r < 2 || c < 2 || r >= rows - 2 || c >= cols - 2) return false;
  const h = terrainMatrix(s);
  if (h?.data) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (h.data[(r + dr) * cols + c + dc] <= 0) return false;
  }
  const wall = getMatrix('wall_matrix', s);
  if (wall?.data && wall.shape?.[1] === cols) {
    /* 3.8.0 修复：墙线检查半径由 1 扩大到 2。完成地图（run_finalize）后墙体 / 悬崖会写入 Items 图层，而出生点规则要求
     * 「半径 2 内 Items 为空」—— 旧版在完成前按半径 1 放置的出生点，完成后有一部分紧贴悬崖，立刻被判为冲突并被自动挪走
     * （提示「N 个出生点与新地形/资源冲突，已自动重新安置」，手动摆好的位置也会变）。现在完成前后使用同一标准。 */
    if ((s?.meta?.hill_drawing_mode || 'brush') === 'polygon') {
      const D = (rr, cc) => wall.data[rr * cols + cc];
      const isWallCell = (rr, cc) => {
        const d = D(rr, cc); if (d <= 0) return false; // 0 = 平地；负数 = 缺口（坡道），都不画悬崖
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const y = rr + a, x = cc + b;
          if (y < 0 || x < 0 || y >= rows || x >= cols) continue;
          if (Math.abs(D(y, x)) < d) return true;
        }
        return false;
      };
      const d0 = Math.abs(D(r, c));
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (Math.abs(D(r + dr, c + dc)) !== d0) return false; // 处于分层边界（墙线）上
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (isWallCell(r + dr, c + dc)) return false;
    } else {
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (wall.data[(r + dr) * cols + c + dc] === 1) return false;
    }
  }
  // 3.7.0：导入地图 / 已完成地图读取了 TMX 悬崖瓦片（cliff_mask），出生点同样不能压在悬崖上
  const cliff = getMatrix('cliff_mask', s);
  if (cliff?.count && cliff.shape?.[1] === cols) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (cliff.data[(r + dr) * cols + c + dc]) return false;
  }
  const items = getMatrix('items_matrix', s);
  if (items?.data && items.shape?.[1] === cols) {
    for (let dr = -2; dr <= 2; dr++) {
      const rr = r + dr; if (rr < 0 || rr >= rows) continue;
      for (let dc = -2; dc <= 2; dc++) {
        const cc = c + dc; if (cc < 0 || cc >= cols) continue;
        if (items.data[rr * cols + cc] !== 0) return false;
      }
    }
  }
  return true;
}
function mirrorPoint(p, mode, rows, cols) {
  const [r, c] = p, out = [];
  const add = (a, b) => { if (a >= 0 && b >= 0 && a < rows && b < cols && !(a === r && b === c) && !out.some(x => x[0] === a && x[1] === b)) out.push([a, b]); };
  if (mode === 'horizontal' || mode === 'both') add(rows - 1 - r, c);
  if (mode === 'vertical' || mode === 'both') add(r, cols - 1 - c);
  if (mode === 'diagonal1' && rows === cols) add(c, r);
  if (mode === 'diagonal2' && rows === cols) add(cols - 1 - c, rows - 1 - r);
  if (mode === 'both') add(rows - 1 - r, cols - 1 - c);
  return out;
}

/* ------------------------------------------------------------------ 出生点：智能布局（最远点采样）
 * 旧实现按「扫描顺序」挑选候选，出生点会从左上角开始扎堆。
 * 新实现：在真实分辨率地形上构建对称轨道候选，每轮选择「与已选点最小距离最大」的轨道，
 * 并在接近最优的前几名中随机挑选，兼顾分散度与多样性；距离阈值逐步放宽，保证尽量放满。
 */
function spawnOrbits(s, mode, strict) {
  const [rows, cols] = dimsOf(s);
  if (!rows || !cols) return [];
  const mR = Math.max(2, Math.round(rows * 0.07)), mC = Math.max(2, Math.round(cols * 0.07));
  const area = (rows - 2 * mR) * (cols - 2 * mC);
  const stride = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, area) / 4200)));
  const orbits = [], seen = new Set();
  // 期望轨道大小：落在对称轴上的点只能映射到自身，视为「残缺轨道」，避免破坏两侧人数平衡
  const square = rows === cols;
  const expected = mode === 'both' ? 4 : (mode === 'horizontal' || mode === 'vertical' || (square && (mode === 'diagonal1' || mode === 'diagonal2'))) ? 2 : 1;
  for (let r = mR; r < rows - mR; r += stride) {
    for (let c = mC; c < cols - mC; c += stride) {
      if (!spawnCellValid(s, r, c)) continue;
      const raw = [[r, c], ...mirrorPoint([r, c], mode, rows, cols)];
      const canon = raw.map(keyOf).sort().join('|');
      if (seen.has(canon)) continue;
      seen.add(canon);
      const valid = raw.filter(p => spawnCellValid(s, p[0], p[1]));
      if (strict && valid.length !== raw.length) continue;
      let intra = Infinity;
      for (let i = 0; i < valid.length; i++) for (let j = i + 1; j < valid.length; j++) intra = Math.min(intra, dist2(valid[i], valid[j]));
      orbits.push({ pts: valid, full: valid.length === raw.length && raw.length === expected, intra });
    }
  }
  return orbits;
}
function bestSubset(pts, k) {
  if (pts.length <= k) return pts;
  if (k === 1) return [pts[0]];
  let best = null, bestD = -1;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = dist2(pts[i], pts[j]); if (d > bestD) { bestD = d; best = [pts[i], pts[j]]; }
  }
  while (best.length < k) {
    let cand = null, cd = -1;
    for (const p of pts) { if (best.includes(p)) continue; const d = Math.min(...best.map(q => dist2(p, q))); if (d > cd) { cd = d; cand = p; } }
    best.push(cand);
  }
  return best;
}
function placeSpawns(s, wanted, mirrorMode, existing = []) {
  const mode = effectiveSpawnMode(mirrorMode);
  const strict = $('symmetryStrength').value === 'strict';
  const [rows, cols] = dimsOf(s);
  const out = existing.map(p => [p[0], p[1]]);
  if (out.length >= wanted || !rows || !cols) return out.slice(0, wanted);
  let orbits = spawnOrbits(s, mode, strict);
  if (!orbits.length && strict) orbits = spawnOrbits(s, mode, false);
  if (!orbits.length) return out;
  const flat = [];
  orbits.forEach((o, oi) => o.pts.forEach(p => flat.push({ p, oi })));
  const near = new Float64Array(flat.length).fill(Infinity);
  const updateNear = added => { for (let i = 0; i < flat.length; i++) for (const q of added) { const d = dist2(flat[i].p, q); if (d < near[i]) near[i] = d; } };
  updateNear(out);
  const orbitNear = () => {
    const on = new Float64Array(orbits.length).fill(Infinity);
    for (let i = 0; i < flat.length; i++) if (near[i] < on[flat[i].oi]) on[flat[i].oi] = near[i];
    return on;
  };
  const minDim = Math.min(rows, cols);
  let minD = Math.max(3, minDim * 0.10);
  const floorD = Math.max(2.2, minDim * 0.025);
  const used = new Set(out.map(keyOf));
  let guard = 0;
  while (out.length < wanted && guard++ < 400) {
    const remaining = wanted - out.length;
    const on = orbitNear();
    const scored = [];
    // 优先完整对称轨道；只有在距离阈值已降到下限仍无完整轨道可用时，才允许残缺轨道（保证两侧人数平衡）
    const allowPartial = minD <= floorD;
    for (let oi = 0; oi < orbits.length; oi++) {
      const o = orbits[oi];
      if (!o.full && !allowPartial) continue;
      let pts = o.pts.filter(p => !used.has(keyOf(p)));
      if (!pts.length || (!allowPartial && pts.length < o.pts.length)) continue;
      if (pts.length > remaining) pts = bestSubset(pts, remaining);
      let intra = Infinity;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) intra = Math.min(intra, dist2(pts[i], pts[j]));
      const nearest = out.length ? on[oi] : Infinity;
      // 首个轨道：偏好成员彼此距离远（对称对拉开）；单点轨道偏好靠近四角
      let score = Math.min(nearest, intra);
      if (!Number.isFinite(score)) {
        const p = pts[0];
        score = Math.hypot(p[0] - rows / 2, p[1] - cols / 2);
      }
      if (score < minD) continue;
      const penalty = o.full ? 1 : 0.82;
      scored.push({ pts, score: score * penalty });
    }
    if (!scored.length) {
      if (minD <= floorD) break;
      minD = Math.max(floorD, minD * 0.84);
      continue;
    }
    scored.sort((a, b) => b.score - a.score);
    const top = scored[0].score;
    const pool = scored.filter(x => x.score >= top * 0.93).slice(0, 6);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const added = pick.pts.map(p => [p[0], p[1]]);
    added.forEach(p => { out.push(p); used.add(keyOf(p)); });
    updateNear(added);
  }
  return out.slice(0, wanted);
}

/* ------------------------------------------------------------------ 出生点：队伍与槽位 */
function sideTeam(p, s = S.snapshot) {
  const [rows, cols] = dimsOf(s);
  const m = s?.meta?.mirroring || $('mirror').value;
  const [r, c] = p;
  if (m === 'horizontal') return r < rows / 2 ? 'A' : 'B';
  if (m === 'diagonal1' && rows === cols) return r < c ? 'A' : 'B';
  if (m === 'diagonal2' && rows === cols) return r + c < rows - 1 ? 'A' : 'B';
  return c < cols / 2 ? 'A' : 'B';
}
/* 3.36.0 修复：手动队伍只接受 A / B。自由混战里拖动出生点时，旧版把 'P4' 这样的混战标记写进了 teamOverrides，切回两队对抗后
 * 该玩家的队伍变成 P4：领地统计出现 NaN、队伍下拉框空白。写入端（moveSpawn）与旧项目读取端也同步过滤。 */
function manualTeam(key) { const t = S.teamOverrides.get(key); return t === 'A' || t === 'B' ? t : null; }
function teamOf(p, i) { if (isFFA()) return 'P' + (i | 0); return manualTeam(keyOf(p)) || sideTeam(p) || (i % 2 ? 'B' : 'A'); }
/** 3.36.0：出生点换位置时把手动队伍带过去；换边后按边推断的队伍会变，此时也写成手动队伍，保证「玩家编号 ↔ 队伍」不变 */
function carryTeams(from, to, teams, s = S.snapshot) {
  const had = from.map(p => manualTeam(keyOf(p))), moved = from.map((p, i) => !!to[i] && keyOf(p) !== keyOf(to[i]));
  from.forEach((p, i) => { if (moved[i]) S.teamOverrides.delete(keyOf(p)); });
  to.forEach((p, i) => {
    if (!p || !moved[i]) return;
    const want = isFFA() ? had[i] : teams[i];
    if ((want === 'A' || want === 'B') && (had[i] || (!isFFA() && sideTeam(p, s) !== want))) S.teamOverrides.set(keyOf(p), want);
  });
}
/* 3.3.0：「A/B 交替」时，B 队按「A[i] 的镜像点」重新配对 —— 玩家 1 与玩家 2、玩家 3 与玩家 4……互为镜像对手，
 * 旧实现按列表顺序硬拼，常出现玩家 1 的对位点在地图另一角。 */
/** 3.19.0：FFA 槽位——绕地图中心顺时针编号；保留原玩家 1 的位置作为起点（「设为玩家 1」后再增删出生点也不会被改回去） */
function orderClockwise(positions, keepFirst = true) {
  const [rows, cols] = dims(), cr = (rows - 1) / 2, cc = (cols - 1) / 2;
  const ang = p => { const a = Math.atan2(p[1] - cc, -(p[0] - cr)); return a < 0 ? a + Math.PI * 2 : a; }; // 0 = 正上方，顺时针递增
  const sorted = positions.map(p => ({ p, a: ang(p), d: Math.hypot(p[0] - cr, p[1] - cc) })).sort((x, y) => x.a - y.a || x.d - y.d).map(x => x.p);
  // 3.20.0 修复：只有「编辑」（增删出生点）才保留原玩家 1；全新布局（生成 / 重新布置 / 切换模式 / 重排）从正上方开始编号。
  // 3.19.0 一律保留原玩家 1，新生成的地图玩家 1 落在引擎第一个选点处（往往不在正上方），与「顺时针从正上方编号」的设计不符。
  if (!keepFirst) return sorted;
  const first = sorted.findIndex(q => keyOf(q) === keyOf(positions[0]));
  return first > 0 ? [...sorted.slice(first), ...sorted.slice(0, first)] : sorted;
}
function orderBySlot(positions, orderMode = $('slotOrder').value, { fresh = false } = {}) {
  if (orderMode === 'engine' || positions.length < 2) return positions;
  if (isFFA()) return orderClockwise(positions, !fresh); // 3.19.0；3.20.0：fresh = 全新布局，从正上方开始
  const A = [], B = [];
  positions.forEach((p, i) => (teamOf(p, i) === 'A' ? A : B).push(p));
  if (orderMode === 'grouped') return [...A, ...B];
  const [rows, cols] = dims(), mode = effectiveSpawnMode(S.snapshot?.meta?.mirroring || $('mirror').value);
  let Bs = B;
  if (mode !== 'none' && rows && cols) {
    const pool = [...B]; Bs = [];
    for (const a of A) {
      if (!pool.length) break;
      const mir = mirrorPoint(a, mode, rows, cols);
      if (!mir.length) { Bs.push(pool.shift()); continue; }
      let best = 0, bd = Infinity;
      pool.forEach((b, j) => { const d = Math.min(...mir.map(m => dist2(m, b))); if (d < bd) { bd = d; best = j; } });
      Bs.push(pool.splice(best, 1)[0]);
    }
    Bs.push(...pool);
  }
  const out = [];
  for (let i = 0; i < Math.max(A.length, Bs.length); i++) { if (A[i]) out.push(A[i]); if (Bs[i]) out.push(Bs[i]); }
  return out;
}
/* 3.4.0：结构性修改（放置 / 删除）后按当前规则整理槽位。
 * 旧版删除玩家 3 后，玩家 4–10 整体前移一位，交替模式下所有人的奇偶（队伍）同时翻转；
 * 在奇数个出生点之后追加一对镜像点，也会让新点的队伍与槽位奇偶错开。 */
function normalizeSlots(list) { return $('slotOrder').value === 'engine' ? list : orderBySlot(list); }
/* 槽位 → 期望队伍：交替模式下奇数号玩家=A、偶数号=B；A 队在前模式按前 nA 个=A */
function slotTeamFor(i, list = currentSpawns()) {
  if (isFFA()) return 'P' + i; // 3.19.0
  const mode = $('slotOrder').value;
  if (mode === 'alternate') return i % 2 ? 'B' : 'A';
  if (mode === 'grouped') { const nA = list.filter((q, k) => teamOf(q, k) === 'A').length; return i < nA ? 'A' : 'B'; }
  return teamOf(list[i], i);
}
function enginePositionsBySlot(s) {
  // Rust 快照的 cc_positions 是行优先扫描顺序，引擎的选点顺序编码在 units_matrix 的 GID（101 + 选点序号）中。
  // 注意：内置 wasm 仍按「101 + 序号」写 GID（该值并不等于 team，见 buildCcMap），这里只用它恢复引擎的选点顺序，
  // 真正写入 TMX 的 GID 由导出前的 patchTmxUnits 按 team 属性重写。
  const u = getMatrix('units_matrix', s), pos = s?.cc_positions || [];
  if (!u?.data || !pos.length) return pos.map(p => [p[0], p[1]]);
  const cols = u.shape[1];
  return pos.map(p => ({ p: [p[0], p[1]], g: u.data[p[0] * cols + p[1]] || 9999 }))
    .sort((a, b) => a.g - b.g).map(x => x.p);
}

/* ------------------------------------------------------------------ 出生点：权威状态读写 */
function currentSpawns() { return (S.snapshot?.cc_positions || []).map(p => [p[0], p[1]]); }
/* 出生点弹出动画：新出现 / 移动到新位置的出生点在画布上以弹性缩放出现 */
const spawnPop = new Map();
/* 3.9.0：资源点「掉落」动画——近家资源点新放置时，在画布上以从上方淡入落下的方式出现，而不是突然冒出来 */
const resPop = new Map();
function markResPop(points) { const now = performance.now(); for (const p of points || []) resPop.set(keyOf(p), now); if (resPop.size > 300) resPop.clear(); }
function markSpawnPop(list, all = false) {
  const old = all ? new Set() : new Set((S.snapshot?.cc_positions || []).map(keyOf)), now = performance.now();
  for (const p of list || []) if (!old.has(keyOf(p))) spawnPop.set(keyOf(p), now);
  if (spawnPop.size > 200) spawnPop.clear();
}
function setSpawns(positions, { s = S.snapshot, markDirty = true } = {}) {
  const list = (positions || []).slice(0, MAX_SPAWN_POINTS).map(p => [Math.round(p[0]), Math.round(p[1])]);
  if (s === S.snapshot) markSpawnPop(list);
  if (s) s.cc_positions = list;
  S.spawnAuthority = list.map(p => [...p]);
  if (S.selectedSpawn >= list.length) S.selectedSpawn = -1;
  if (markDirty && S.lastTmx) { S.unitsDirty = true; S.slotVerified = null; queueMicrotask(updateSlotBadge); }
}
function spawnState() { return { pos: currentSpawns(), teams: [...S.teamOverrides] }; }
/* 3.7.0 修复：局部撤销栈有上限（出生点 60 / 多边形 40），全局栈上限 200。旧版局部栈丢弃最早一条时全局栈仍保留对应记录，
 * 连续操作超过 60 次后「全局撤销」会有 N 次按了没反应并提示「没有可撤销的出生点操作」。现在两边同步裁剪。 */
function dropOldestGlobal(type) { const i = S.history.indexOf(type); if (i >= 0) S.history.splice(i, 1); }
function pushSpawnHistory() {
  if (!S.snapshot) return;
  S.spawnRev++;
  S.spawnHistory.push(spawnState());
  if (S.spawnHistory.length > 60) { S.spawnHistory.shift(); dropOldestGlobal('spawn'); }
  S.spawnRedo = [];
  pushGlobal('spawn');
}
function restoreSpawnState(st) {
  if (!S.snapshot || !st) return;
  S.teamOverrides = new Map(st.teams || []);
  setSpawns(st.pos);
  afterSpawnChange();
}
function undoSpawn(fromGlobal = false, inLock = false) {
  if (!fromGlobal && !inLock && !guard()) return false; // 3.15.0：处理中（生成 / 引擎操作）不允许改出生点
  if (!S.spawnHistory.length) { toast('没有可撤销的出生点操作'); return false; }
  S.spawnRev++;
  if (!fromGlobal) syncLocal('spawn', 'undo');
  S.spawnRedo.push(spawnState());
  restoreSpawnState(S.spawnHistory.pop());
  toast('已撤销出生点操作');
  return true;
}
function redoSpawn(fromGlobal = false) {
  if (!fromGlobal && !guard()) return false;
  if (!S.spawnRedo.length) { toast('没有可重做的出生点操作'); return false; }
  S.spawnRev++;
  if (!fromGlobal) syncLocal('spawn', 'redo');
  S.spawnHistory.push(spawnState());
  restoreSpawnState(S.spawnRedo.pop());
  toast('已重做出生点操作');
  return true;
}
/* 3.15.0 修复：Toast 上的「撤销」按钮。旧版直接调用 undoSpawn()，撤销的是「当前最新的一步」而不是这条提示对应的那一步：
 * 删除玩家 4 → 又删除玩家 1 → 点第一条提示的「撤销」，恢复的是玩家 1（真机复现：10 → 9 → 8 → 9，玩家 4 仍然丢失）；
 * 生成新地图后、或生成过程中点旧提示的「撤销」也会作用到错误的状态上。
 * 现在提示创建时记下「出生点修订号 + 快照」，点击时两者都没变才执行撤销，否则说明原因并引导用 Ctrl+Z 逐步撤销。 */
function spawnUndoAction() {
  const rev = S.spawnRev, snap = S.snapshot;
  return { action: { label: '撤销', fn: () => {
    if (S.locked) { toast('正在处理中，请稍候…', 'warn'); return; }
    if (S.snapshot !== snap) { toast('地图已经变化，这条提示的撤销已失效', 'warn'); return; }
    if (S.spawnRev !== rev) { toast('之后又有新的出生点操作，请用「撤销」按钮或 Ctrl+Z 逐步撤销', 'warn', 4200); return; }
    undoSpawn();
  } } };
}
function afterSpawnChange() {
  updateUndoButtons();
  updateSpawnUI();
  scheduleRender();
  queueAutoSave();
}

/* 全局撤销：按操作类型记录，撤销时分派给对应子系统（出生点 / 多边形 / 画笔） */
function pushGlobal(type) { S.history.push(type); if (S.history.length > 200) S.history.shift(); S.redoHistory = []; queueMicrotask(updateUndoButtons); }
/* 局部撤销/重做按钮也要同步全局栈，否则之后的「全局撤销」会多撤一步 */
function syncLocal(type, dir) {
  const from = dir === 'undo' ? S.history : S.redoHistory, to = dir === 'undo' ? S.redoHistory : S.history;
  const i = from.lastIndexOf(type);
  if (i >= 0) { from.splice(i, 1); to.push(type); }
  queueMicrotask(updateUndoButtons);
}
/* 3.2.0 修复：旧实现先移动全局栈再调用子系统，子系统没有可撤销记录（或引擎状态失效、正忙）时
 * 全局栈已经错位，之后的撤销/重做会作用到错误的子系统。现在只有子系统真正执行成功才移动全局栈。 */
async function globalUndo() {
  if (!guard()) return;
  if (undoPolygonVertex()) return; // 3.36.0：正在画多边形时先退回顶点
  const type = S.history[S.history.length - 1];
  if (!type) { toast('没有可撤销的操作'); return; }
  let ok = false;
  if (type === 'spawn') ok = undoSpawn(true);
  else if (type === 'polygon') ok = await undoPolygonLocal(true);
  else if (type === 'brush') ok = (await action('undo_brush', true)) !== undefined;
  else if (type === 'resource') ok = (await action('undo_resource', true)) === true;
  if (ok) { S.history.pop(); S.redoHistory.push(type); }
  else if (S.snapshotEpoch !== S.engineEpoch && canReplay()) { /* 3.40.0：引擎恢复后还能继续撤销，记录留着 */ }
  else if (type === 'resource' ? !S.resUndo.length : type !== 'brush' || !S.brushOps.length || !engineStateUsable('undo_brush')) { S.history.pop(); } // 记录已失效，丢弃避免卡死
  updateUndoButtons();
}
async function globalRedo() {
  if (!guard()) return;
  const type = S.redoHistory[S.redoHistory.length - 1];
  if (!type) { toast('没有可重做的操作'); return; }
  let ok = false;
  if (type === 'spawn') ok = redoSpawn(true);
  else if (type === 'polygon') ok = await redoPolygonLocal(true);
  else if (type === 'brush') ok = (await action('redo_brush', true)) !== undefined;
  else if (type === 'resource') ok = (await action('redo_resource', true)) === true;
  if (ok) { S.redoHistory.pop(); S.history.push(type); }
  else if (S.snapshotEpoch !== S.engineEpoch && canReplay()) { /* 同上 */ }
  else if (type === 'resource' ? !S.resRedo.length : type !== 'brush' || !S.brushRedo.length || !engineStateUsable('redo_brush')) { S.redoHistory.pop(); }
  updateUndoButtons();
}
/* 撤销/重做按钮根据可用记录自动启用/禁用（3.2.0 新增） */
function updateUndoButtons() {
  const set = (id, on) => { const el = $(id); if (el) el.disabled = !on; };
  set('spawnUndo', S.spawnHistory.length > 0); set('spawnRedo', S.spawnRedo.length > 0);
  set('undoGlobal', S.history.length > 0 || !!S.drawingPolygon); set('redoGlobal', S.redoHistory.length > 0);
  set('fabUndo', S.history.length > 0 || !!S.drawingPolygon);
  document.querySelectorAll('[data-act="undo_polygons"]').forEach(b => { b.disabled = !S.polyUndo.length && !S.drawingPolygon; });
  document.querySelectorAll('[data-act="redo_polygons"]').forEach(b => { b.disabled = !S.polyRedo.length; });
  document.querySelectorAll('[data-act="undo_resource"]').forEach(b => { b.disabled = !S.resUndo.length; });
  // 3.38.0：撤销 / 重做按钮说明下一步会动什么、还剩几步（旧版只有「全局撤销」四个字，按下去才知道撤掉了哪一步）
  const hint = (ids, verb, stack, drawing) => {
    const n = stack.length, what = drawing ? '多边形顶点' : UNDO_LABEL[stack[n - 1]] || '';
    const text = what ? `${verb}：${what}${n > 1 || drawing && n ? ` · 共 ${n + (drawing ? 1 : 0)} 步` : ''}` : verb;
    for (const id of ids) { const el = $(id); if (!el) continue; el.title = text; el.setAttribute('aria-label', text); const c = n + (drawing ? 1 : 0); if (c) el.dataset.n = c > 99 ? '99+' : c; else delete el.dataset.n; }
  };
  hint(['undoGlobal', 'fabUndo'], '全局撤销', S.history, !!S.drawingPolygon); hint(['redoGlobal'], '全局重做', S.redoHistory, false);
}
const UNDO_LABEL = { spawn: '出生点', polygon: '多边形', brush: '画笔墙体', resource: '资源点' };

/* ------------------------------------------------------------------ 出生点：编辑操作 */
function minManualGap() { const [r, c] = dims(); return Math.max(3, Math.min(r, c) * 0.02); }
function placeSpawnAt(cell) {
  const s = S.snapshot; if (!s || !guard()) return;
  const [rows, cols] = dims();
  const cur = currentSpawns();
  if (cur.length >= MAX_SPAWN_POINTS) { toast(`出生点已达上限 ${MAX_SPAWN_POINTS} 个`, 'warn'); return; }
  const gap = minManualGap();
  const orbit = [[cell.row, cell.col], ...mirrorPoint([cell.row, cell.col], effectiveSpawnMode($('mirror').value), rows, cols)];
  const accepted = [];
  for (const p of orbit) {
    if (!spawnCellValid(s, p[0], p[1])) continue;
    if ([...cur, ...accepted].some(q => dist2(p, q) < gap)) continue;
    accepted.push(p);
  }
  if (!accepted.length) { toast('此处无法放置：需要陆地、远离墙线/资源，且与其他出生点保持距离', 'warn'); return; }
  const room = MAX_SPAWN_POINTS - cur.length;
  const add = accepted.slice(0, room);
  pushSpawnHistory();
  const next = normalizeSlots([...cur, ...add]);
  setSpawns(next);
  S.selectedSpawn = next.findIndex(q => keyOf(q) === keyOf(add[0]));
  afterSpawnChange();
  setStatus(`已放置 ${add.length} 个出生点${add.length < orbit.length ? `（镜像点 ${orbit.length - add.length} 个不合法已跳过）` : ''}`);
  if (accepted.length > add.length) toast(`已达上限，仅放置 ${add.length} 个`, 'warn');
}
function spawnIndexNear(cell, pxRadius = 16) {
  const p = currentSpawns();
  const rad = Math.max(1.6, pxRadius / S.view.zoom);
  let best = -1, bd = Infinity;
  p.forEach((q, i) => { const d = Math.hypot(q[0] + 0.5 - cell.y, q[1] + 0.5 - cell.x); if (d < bd) { bd = d; best = i; } });
  return bd <= rad ? best : -1;
}
function removeSpawnAt(cell) {
  let idx = spawnIndexNear(cell, 22);
  if (idx < 0) { const p = currentSpawns(); idx = p.findIndex(q => Math.max(Math.abs(q[0] - cell.row), Math.abs(q[1] - cell.col)) <= 3); }
  if (idx < 0) return false;
  removeSpawnIndex(idx);
  return true;
}
function removeSpawnIndex(idx) {
  const p = currentSpawns();
  if (idx < 0 || idx >= p.length || !guard()) return; // 3.15.0：处理中按 Delete / 点列表 ✕ 不再改动出生点
  pushSpawnHistory();
  const [gone] = p.splice(idx, 1);
  S.teamOverrides.delete(keyOf(gone));
  const next = normalizeSlots(p);
  const moved = next.some((q, i) => keyOf(q) !== keyOf(p[i]));
  setSpawns(next);
  S.selectedSpawn = -1;
  afterSpawnChange();
  setStatus(`已删除玩家 ${idx + 1}${moved ? '，其余槽位已按队伍规则整理' : ''}`);
  toast(`已删除玩家 ${idx + 1}${moved ? ' · 槽位已整理' : ''}`, 'info', 4200, spawnUndoAction());
}
/* 3.36.0：镜像联动。对称地图上移动一个出生点时，按同一镜像关系把对应的玩家一起移动，避免拖一下就破坏对称。
 * 返回 [{ i, to }]（不含自己）；地图不对称、找不到镜像玩家时为空数组。 */
const LINK_FLIPS = { horizontal: ['h'], vertical: ['v'], both: ['h', 'v', 'b'], diagonal1: ['d1'], diagonal2: ['d2'] };
function mirrorMates(idx, target, p = currentSpawns()) {
  const mode = symmetryModeOf(), [rows, cols] = dims(), src = p[idx], out = [], used = new Set([idx]);
  if (!mode || !src) return out;
  for (const k of LINK_FLIPS[mode] || []) {
    const img = RESOURCE_FLIPS[k](src[0], src[1], rows, cols);
    let bj = -1, bd = SYM_TOL + 0.5;
    p.forEach((q, j) => { if (used.has(j)) return; const d = dist2(q, img); if (d <= bd) { bd = d; bj = j; } });
    if (bj < 0) continue;
    used.add(bj); out.push({ i: bj, to: RESOURCE_FLIPS[k](target[0], target[1], rows, cols) });
  }
  return out;
}
const linkActive = shift => !!S.linkMirror !== !!shift; // 开关打开时按住 Shift 临时解除，关闭时按住 Shift 临时联动
let nudgeMark = { rev: -1, at: 0, idx: -1 };
function moveSpawn(idx, cell, { link = false, nudge = false } = {}) {
  const s = S.snapshot, p = currentSpawns();
  if (!s || idx < 0 || idx >= p.length || !guard()) return false;
  const target = [cell.row, cell.col];
  if (target[0] === p[idx][0] && target[1] === p[idx][1]) return true;
  const moves = [{ i: idx, to: target }, ...(link ? mirrorMates(idx, target, p) : [])], next = p.map(q => [...q]);
  for (const m of moves) next[m.i] = [m.to[0], m.to[1]];
  for (const m of moves) {
    const own = m.i === idx;
    if (!spawnCellValid(s, m.to[0], m.to[1])) { toast(own ? '目标位置不合法：需要陆地、远离墙线与资源' : `镜像玩家 ${m.i + 1} 的对应位置不合法，已取消联动移动`, 'warn'); return false; }
    if (next.some((q, i) => i !== m.i && dist2(q, m.to) < minManualGap())) { toast(own ? '目标位置离其他出生点太近' : `镜像玩家 ${m.i + 1} 的对应位置离其他出生点太近，已取消联动移动`, 'warn'); return false; }
  }
  const teams = p.map((q, i) => teamOf(q, i));
  // 连续的方向键微调合并成一步撤销，避免把撤销栈塞满
  const now = performance.now(), merge = nudge && nudgeMark.idx === idx && nudgeMark.rev === S.spawnRev && now - nudgeMark.at < 900;
  if (!merge) pushSpawnHistory();
  // 保持该玩家的队伍不变（队伍可能是按左右边推断的）
  carryTeams(p, next, teams, s);
  setSpawns(next);
  if (nudge) { for (const m of moves) spawnPop.delete(keyOf(m.to)); nudgeMark = { rev: S.spawnRev, at: now, idx }; }
  S.selectedSpawn = idx;
  afterSpawnChange();
  setStatus(`玩家 ${idx + 1} 已移动到 ${target[0] + 1}, ${target[1] + 1}${moves.length > 1 ? `（镜像玩家 ${moves.slice(1).map(m => m.i + 1).join('、')} 已联动）` : isFFA() ? '' : `（队伍 ${teams[idx]} 保持不变）`}`);
  return true;
}
/** 3.36.0：方向键微调选中的出生点（1 格；按住 Shift 为 5 格） */
function nudgeSpawn(dr, dc) {
  const q = currentSpawns()[S.selectedSpawn]; if (!q) return false;
  return moveSpawn(S.selectedSpawn, { row: q[0] + dr, col: q[1] + dc }, { link: linkActive(false), nudge: true });
}
/* 3.2.0：新增 allowPartial —— 大地图分步生成路径中，旧实现在出生点放不满时直接抛错，
 * 导致前面已完成的海岸线/高度/资源全部作废、整次生成失败；现在尽量放置并给出提示。 */
async function smartPlaceAll(wanted, { history = true, quiet = false, allowPartial = false } = {}) {
  if (!S.snapshot) throw new Error('请先生成地图地形');
  const target = clamp(Math.round(Number(wanted) || 0), 0, MAX_SPAWN_POINTS);
  let positions = target ? placeSpawns(S.snapshot, target, $('mirror').value, []) : [];
  if (positions.length < target) {
    const msg = `合法地形不足：需要 ${target} 个出生点，实际只能放置 ${positions.length} 个。可减少出生点数量或调整墙体/海岸线。`;
    if (!allowPartial || !positions.length) throw new Error(msg);
    toast(msg, 'warn', 5000);
  }
  if (history) pushSpawnHistory();
  S.teamOverrides.clear();
  positions = orderBySlot(positions, undefined, { fresh: true });
  setSpawns(positions);
  afterSpawnChange();
  if (!quiet) toast(`已智能布置 ${positions.length} 个出生点`, 'success');
  setStatus(`已智能布置 ${positions.length} 个出生点`); // 3.7.0：旧版状态栏仍停留在上一步（如「生成高度与海洋完成」）
  return positions;
}

/* ------------------------------------------------------------------ 公平度分析 */
function spawnFairness(p = currentSpawns(), snap = S.snapshot, fixedTeams = null) {
  const [rows, cols] = dimsOf(snap);
  if (p.length < 2 || !rows || !cols) return { score: 0, text: p.length ? '出生点不足，至少需要 2 个点' : '暂无出生点' };
  const ds = [];
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) ds.push(dist2(p[i], p[j]));
  const min = Math.min(...ds), avg = ds.reduce((a, b) => a + b, 0) / ds.length;
  const edge = Math.min(...p.map(([r, c]) => Math.min(r, c, rows - 1 - r, cols - 1 - c))) / (Math.min(rows, cols) / 2);
  if (isFFA()) return ffaFairness(p, snap, rows, cols, min, edge);
  const target = Math.max(1, Math.min(rows, cols) * 0.16);
  const spacing = Math.min(1, min / target);
  const teams = fixedTeams || p.map((q, i) => snap === S.snapshot ? teamOf(q, i) : sideTeam(q, snap));
  const nA = teams.filter(t => t === 'A').length, nB = teams.length - nA;
  const countBalance = Math.min(nA, nB) / Math.max(nA, nB, 1);
  const res = snap?.resource_positions || [];
  let resourceBalance = 1;
  if (res.length) {
    const nearest = p.map(a => Math.min(...res.map(b => dist2(a, b))));
    const av = t => { const v = nearest.filter((_, i) => teams[i] === t); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
    const a = av('A'), b = av('B');
    if (a !== null && b !== null) resourceBalance = Math.min(1, Math.min(a, b) / Math.max(a, b, 1));
  }
  const raw = clamp((spacing * 0.42 + Math.min(1, edge * 2) * 0.16 + Math.min(1, avg / (target * 2)) * 0.16 + resourceBalance * 0.13 + countBalance * 0.13) * 100, 0, 100);
  const score = Math.round(raw);
  return {
    score, raw, min, avg, edge, resourceBalance, nA, nB, // 3.20.0：raw = 未取整的分数（公平度微调用它做目标函数，避免整数平台）
    text: `最小间距 ${min.toFixed(1)} · 平均间距 ${avg.toFixed(1)}<br>边缘安全 ${Math.round(edge * 100)}% · 资源平衡 ${Math.round(resourceBalance * 100)}% · 队伍 A ${nA} / B ${nB}`
  };
}
/** 3.19.0：FFA 公平度——人人互为对手，看的是「每人到最近对手的距离」是否均匀、整体是否拉得够开，以及到资源的远近是否均衡 */
function ffaFairness(p, snap, rows, cols, min, edge) {
  const n = p.length;
  const nn = p.map((a, i) => { let d = Infinity; p.forEach((b, j) => { if (j !== i) d = Math.min(d, dist2(a, b)); }); return d; });
  const nnAvg = nn.reduce((x, y) => x + y, 0) / n, nnBal = nnAvg ? Math.min(...nn) / nnAvg : 0;
  const target = Math.max(1, Math.sqrt(rows * cols / n) * 0.62); // 均匀铺满时每人「方格」边长的 0.62 倍
  const spacing = Math.min(1, min / target);
  const res = snap?.resource_positions || [];
  let resourceBalance = 1;
  if (res.length) { const near = p.map(a => Math.min(...res.map(b => dist2(a, b)))); resourceBalance = Math.min(1, Math.max(1, Math.min(...near)) / Math.max(1, ...near)); }
  const raw = clamp((spacing * 0.38 + Math.min(1, edge * 2) * 0.14 + nnBal * 0.28 + resourceBalance * 0.2) * 100, 0, 100);
  const score = Math.round(raw);
  return {
    score, raw, min, avg: nnAvg, edge, resourceBalance, nA: n, nB: n, ffa: true,
    text: `自由混战 · ${n} 人<br>最近对手间距：最小 ${min.toFixed(1)} · 平均 ${nnAvg.toFixed(1)}（均匀度 ${Math.round(nnBal * 100)}%）<br>边缘安全 ${Math.round(edge * 100)}% · 资源距离均衡 ${Math.round(resourceBalance * 100)}%`
  };
}
function animateNumber(el, to, suffix = '') {
  const from = Number(el.dataset.v || 0);
  el.dataset.v = to;
  // 3.36.0 修复：同一数字连续变化时让上一段滚动立即失效；旧版在出生点清空后仍会把「—」盖回旧分数
  const token = el._numToken = (el._numToken || 0) + 1;
  if (!Number.isFinite(to)) { el.textContent = '—'; return; }
  if (from === to || reduceMotion()) { el.textContent = to + suffix; return; }
  const t0 = performance.now(), dur = 420;
  const tick = now => {
    if (el._numToken !== token) return;
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(from + (to - from) * e) + suffix;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function renderFairness() {
  const f = spawnFairness();
  const arc = $('gaugeArc');
  if (f.min !== undefined) { // 3.6.0：得分为 0 也是有效结果，旧版 if (f.score) 会把它显示成「无数据」
    animateNumber($('fairnessSummary'), f.score);
    arc.style.strokeDasharray = `${f.score} 100`;
    arc.dataset.level = f.score >= 80 ? 'good' : f.score >= 60 ? 'warn' : 'bad';
    const cls = f.score >= 80 ? 'good' : f.score >= 60 ? 'warn' : 'bad';
    $('fairnessReport').innerHTML = `公平度 <strong class="${cls}">${f.score}/100</strong><br>${f.text}<br><span>建议：${f.score < 70 ? '点击「智能重新布置」，或手动拖动出生点拉开间距' : !f.ffa && f.nA !== f.nB ? '两队人数不等，可调整队伍分配' : '当前布局可用，可继续手动微调'}</span>`;
  } else {
    animateNumber($('fairnessSummary'), NaN); $('fairnessSummary').dataset.v = 0;
    arc.style.strokeDasharray = '0 100';
    $('fairnessReport').textContent = S.snapshot ? f.text : '生成地图后可查看：出生点间距、边缘距离、资源距离、两队平衡度。';
  }
}

/* ------------------------------------------------------------------ 出生点列表 UI */
function updateHumanSlotOptions() {
  const el = $('humanSlot');
  const p = currentSpawns();
  el.innerHTML = '';
  const o0 = document.createElement('option'); o0.value = ''; o0.textContent = p.length ? '选择出生点…' : '暂无出生点'; el.appendChild(o0);
  p.forEach((q, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `玩家 ${i + 1}（${q[0] + 1}, ${q[1] + 1}）`; el.appendChild(o); });
  el.value = '';
  el.disabled = p.length < 2;
}
function updateStats() {
  const s = S.snapshot;
  if (!s) { $('stats').textContent = ''; return; }
  const [h, w] = dims();
  $('stats').textContent = `${w} × ${h} · 出生点 ${s.cc_positions?.length || 0} · 资源 ${s.resource_positions?.length || 0} · ${MIRROR_LABELS[s.meta?.mirroring] || '不对称'}`;
}
function updateSpawnUI() {
  queueHealthBadge(); // 3.17.0：实时体检徽章（防抖 + 空闲时计算，结果按 analysisSig 缓存）
  // 3.19.0：巡视卡片跟随出生点变化（删除 / 换图后选中失效则收起；否则防抖刷新数据）
  if (tour.on) { clearTimeout(tour.timer); if (S.selectedSpawn < 0 || S.selectedSpawn >= currentSpawns().length) closeSpawnCard(); else tour.timer = setTimeout(() => { if (tour.on && S.selectedSpawn >= 0 && !drag) renderSpawnCard(S.selectedSpawn); }, 350); }
  updateStats();
  const p = currentSpawns();
  const [h, w] = dims();
  $('terrainSummary').textContent = w && h ? `${w}×${h}` : '—';
  animateNumber($('spawnSummary'), p.length);
  renderFairness();
  updateHumanSlotOptions();
  const list = $('spawnList');
  // 3.3.0：FLIP 重排动画 —— 记录旧行位置，重排后从旧位置平滑移动到新位置（而不是整列表闪烁重建）
  const oldTops = new Map();
  for (const el of list.children) if (el.dataset.key) oldTops.set(el.dataset.key, el.getBoundingClientRect().top);
  const cc = ccMapFor(), extCap = ccExtendableCap(cc);
  const frag = document.createDocumentFragment();
  p.forEach((pos, i) => {
    const team = teamOf(pos, i);
    const gid = i < cc.capacity ? cc.gidForTeam(i) : 0;
    // 3.20.0 修复：超出当前 TMX 槽位、但导出时能自动补齐瓦片集的出生点，不再标成「不会写入」
    const pending = !gid && i < extCap;
    const row = document.createElement('div');
    row.className = 'spawn-row' + (i === S.selectedSpawn ? ' selected' : '') + (oldTops.has(keyOf(pos)) ? ' settled' : '') + (gid || pending ? '' : ' over-cap');
    row.dataset.index = i;
    row.dataset.key = keyOf(pos);
    row.style.setProperty('--d', `${Math.min(i, 20) * 18}ms`);
    row.innerHTML = `<span class="spawn-badge team-${team}"${team[0] === 'P' ? ` style="--tc:${teamColor(team)}"` : ''}>${i + 1}</span>
      <div class="spawn-main"><b>玩家 ${i + 1}${i === 0 ? ' <em>P1</em>' : ''}</b><small>坐标 ${pos[0] + 1}, ${pos[1] + 1} · ${gid ? `team ${i} · GID ${gid}` : pending ? `team ${i} · 导出时自动补槽位` : '超出瓦片集槽位，不会写入'}</small></div>
      <select class="spawn-team" aria-label="玩家 ${i + 1} 的队伍"><option value="A">队伍 A</option><option value="B">队伍 B</option></select>
      <button class="spawn-del" title="删除出生点" aria-label="删除玩家 ${i + 1}">✕</button>`;
    const sel = row.querySelector('.spawn-team');
    sel.value = team;
    // 3.3.0 修复：旧实现修改队伍只改了颜色，导出的玩家槽位不变（游戏里仍按原槽位分队）。
    // 现在修改队伍后按「槽位顺序」规则重排玩家槽位，并提示新的玩家编号。
    sel.onchange = () => changeSpawnTeam(pos, sel.value);
    sel.onclick = ev => ev.stopPropagation();
    row.querySelector('.spawn-del').onclick = ev => { ev.stopPropagation(); removeSpawnIndex(i); };
    row.onclick = () => { selectSpawn(i, true); };
    frag.appendChild(row);
  });
  list.replaceChildren(frag);
  if (oldTops.size && S.animate && typeof Element.prototype.animate === 'function') {
    for (const el of list.children) {
      const t0 = oldTops.get(el.dataset.key); if (t0 === undefined) continue;
      const dy = t0 - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }
  updateSlotBadge();
}
/* 槽位映射状态徽标：映射来源 · 容量 · 读回校验结果 */
function updateSlotBadge() {
  const el = $('slotBadge'); if (!el) return;
  const n = currentSpawns().length;
  if (!S.snapshot || !n) { el.hidden = true; return; }
  const cc = ccMapFor();
  el.hidden = false;
  const state = S.slotVerified === true ? 'ok' : S.slotVerified === false ? 'bad' : 'pending';
  el.dataset.state = state;
  el.innerHTML = `<i aria-hidden="true">${state === 'ok' ? '✓' : state === 'bad' ? '!' : '•'}</i><span>槽位映射：${CC_SOURCE_LABEL[cc.source]} · ${n}/${cc.capacity} · ${state === 'ok' ? '导出读回校验通过' : state === 'bad' ? '校验未通过' : '导出时自动写入并校验'}</span>`;
  if (n > cc.capacity) el.dataset.state = 'bad';
}
/* 3.3.0 新增：槽位映射表 —— 逐行列出 玩家 / team / GID / 坐标 / 队伍，并读回 TMX 核对 */
async function showSlotTable() {
  const p = currentSpawns();
  if (!p.length) { toast('暂无出生点', 'warn'); return; }
  let v = null;
  if (S.lastTmx) {
    if (!guard()) return;
    S.locked = true;
    try {
      busy(true, '正在写入并校验槽位…', '', null, { cancellable: false });
      if (S.unitsDirty) await syncTmxUnits();
      v = await verifySpawnMapping(S.lastTmx, p);
      S.slotVerified = v.ok; updateSlotBadge();
    } catch (e) { toast('校验失败：' + e.message, 'error'); }
    finally { busy(false); S.locked = false; }
  }
  const cc = ccMapFor();
  const rows = p.map((pos, i) => {
    const r = v?.rows[i];
    const gid = i < cc.capacity ? cc.gidForTeam(i) : 0;
    const team = teamOf(pos, i), want = slotTeamFor(i, p);
    const st = !gid ? '<span class="st bad">超出容量</span>' : !v ? '<span class="st">待生成</span>' : r?.ok ? '<span class="st ok">✓</span>' : '<span class="st bad">✕</span>';
    return `<tr style="--d:${Math.min(i, 24) * 16}ms"><td><b class="spawn-badge team-${team}">${i + 1}</b></td><td>${i}</td><td>${gid || '—'}</td><td>${pos[0] + 1}, ${pos[1] + 1}</td><td><span class="team-tag team-${team}">${team}</span>${team !== want && $('slotOrder').value !== 'engine' ? '<small class="warn-txt">≠槽位</small>' : ''}</td><td>${st}</td></tr>`;
  }).join('');
  const head = v ? (v.ok ? '<p class="help-p ok-txt">✓ 已读回导出 TMX 核对：每个玩家编号与 team 属性、坐标完全一致。</p>' : `<p class="help-p warn-txt">✕ 校验未通过${v.extra > 0 ? `：TMX 中有 ${v.extra} 个多余的指挥中心` : ''}${v.dups?.length ? `；team ${v.dups.join('、')} 重复` : ''}。</p>`)
    : '<p class="help-p">尚未生成 TMX，按内置蓝图的 50pCommandCenter 布局预测 GID；生成/导出时会自动写入并读回核对。</p>';
  uiChoice('出生点槽位映射表', `${head}
    <p class="help-p">映射来源：<b>${CC_SOURCE_LABEL[cc.source]}</b> · 可用槽位 ${cc.capacity} · 规则：玩家 N ⇔ team 属性 N-1 ⇔ 对应 GID。</p>
    <div class="slot-table-wrap"><table class="slot-table"><thead><tr><th>玩家</th><th>team</th><th>GID</th><th>坐标(行,列)</th><th>队伍</th><th>校验</th></tr></thead><tbody>${rows}</tbody></table></div>`,
  [{ key: 'reorder', label: '按队伍重排槽位' }, { key: 'ok', label: '知道了', primary: true }], { wide: true }).then(k => { if (k === 'reorder') $('spawnReorder').click(); });
}
function changeSpawnTeam(pos, team) {
  if (!guard()) { updateSpawnUI(); return; } // 还原下拉框显示
  pushSpawnHistory();
  S.teamOverrides.set(keyOf(pos), team);
  const before = currentSpawns();
  if ($('slotOrder').value !== 'engine') {
    const after = orderBySlot(before);
    const oldI = before.findIndex(q => keyOf(q) === keyOf(pos)), newI = after.findIndex(q => keyOf(q) === keyOf(pos));
    if (after.some((q, i) => keyOf(q) !== keyOf(before[i]))) {
      setSpawns(after); S.selectedSpawn = newI;
      toast(`队伍已改为 ${team}，玩家槽位已重排${oldI !== newI ? `：玩家 ${oldI + 1} → 玩家 ${newI + 1}` : ''}`, 'success', 3600, spawnUndoAction());
    }
  } else if (S.lastTmx) { S.unitsDirty = true; S.slotVerified = null; }
  afterSpawnChange();
}
/* 3.3.0 修复：旧版「设为玩家 1」把选中点 unshift 到首位，其后所有出生点整体后移一位，
 * 在交替排序下所有人的队伍奇偶都被打乱。现在改为「交换」：交替模式整对交换（保持镜像对手关系），
 * 其他模式只交换两个槽位；被交换的两点同时交换队伍归属，其余玩家的编号与队伍完全不变。 */
function makePlayerOne(idx) {
  const p = currentSpawns();
  if (idx <= 0 || idx >= p.length || !guard()) return;
  pushSpawnHistory();
  const swapTeams = (i, j) => {
    const ki = keyOf(p[i]), kj = keyOf(p[j]), ti = teamOf(p[i], i), tj = teamOf(p[j], j);
    S.teamOverrides.set(ki, tj); S.teamOverrides.set(kj, ti);
    [p[i], p[j]] = [p[j], p[i]];
  };
  if (isFFA()) {
    // 3.19.0：FFA 没有队伍可换；把顺时针序列旋转到以该玩家为起点，其余玩家的相对顺序（邻座关系）不变
    const rot = [...p.slice(idx), ...p.slice(0, idx)];
    setSpawns(rot); S.selectedSpawn = 0; afterSpawnChange();
    toast(`已将原玩家 ${idx + 1} 设为玩家 1（其余玩家按顺时针顺延）`, 'success', 3600, spawnUndoAction());
    return;
  }
  if ($('slotOrder').value === 'alternate' && p.length >= 2) {
    const base = idx - (idx % 2);
    if (base > 0) {
      [p[0], p[base]] = [p[base], p[0]];
      if (base + 1 < p.length) [p[1], p[base + 1]] = [p[base + 1], p[1]];
    }
    if (idx % 2) swapTeams(0, 1);
  } else swapTeams(0, idx);
  setSpawns(p); S.selectedSpawn = 0; afterSpawnChange();
  toast(`已将原玩家 ${idx + 1} 设为玩家 1（其余玩家槽位不变）`, 'success', 3600, spawnUndoAction());
}
function selectSpawn(i, center = false) {
  const pos = i >= 0 ? currentSpawns()[i] : null;
  if (i >= 0 && !pos) i = -1; // 3.19.0：越界序号（如体检列表在出生点被删除后点击）不再在下面读取 pos[1] 时抛错
  S.selectedSpawn = i;
  document.querySelectorAll('.spawn-row').forEach(x => x.classList.toggle('selected', Number(x.dataset.index) === i));
  if (i >= 0) {
    const row = document.querySelector(`.spawn-row[data-index="${i}"]`);
    row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (center === 'tour') {
      // 3.19.0：出生点巡视——统一观察尺度（约 56 格见方，但不小于「适应画布」），跃迁式飞行
      const r = $('map').getBoundingClientRect(), [rows, cols] = dims(), ins = viewInsets();
      const fitZ = Math.min(Math.max(40, r.width - ins.left - ins.right) / cols, Math.max(40, r.height - ins.top - ins.bottom) / rows);
      const z = clamp(Math.max(fitZ, Math.min(r.width, r.height) / 56), 0.05, 40);
      flyViewTo(r.width / 2 - (pos[1] + 0.5) * z, r.height / 2 - (pos[0] + 0.5) * z + (r.height > 520 ? 26 : 0), z);
    } else if (center) {
      const r = $('map').getBoundingClientRect();
      const z = Math.max(S.view.zoom, Math.min(6, S.view.zoom * 1.6));
      animateViewTo(r.width / 2 - (pos[1] + 0.5) * z, r.height / 2 - (pos[0] + 0.5) * z, z);
    }
  }
  if (tour.on) { if (i >= 0) renderSpawnCard(i); else closeSpawnCard(); }
  scheduleRender();
}

/* ------------------------------------------------------------------ 快照应用 */
function setSnapshot(s, { fit = false, fade = false } = {}) {
  if (!s) return;
  const first = !S.snapshot;
  S.snapshot = s;
  hideDraftCard(); // 3.39.0：画布上已经有地图了，启动时的「继续上次的地图」草稿卡片必须收起，避免之后清空画布时又以旧草稿信息重新冒出来
  const done = s.meta?.completed_step ?? -1;
  if (S.source === 'engine' && done + 1 > S.step) S.step = clamp(done + 1, 0, 5);
  $('emptyState').classList.toggle('hide', true);
  $('mapPanel').classList.remove('no-map'); // 3.14.0：有地图后才显示小地图
  if (fade) { S.fadeStart = performance.now(); startTide(s); }
  updateSpawnUI();
  updateSteps(done);
  /* 3.40.0 修复：只有第一次显示地图或调用方要求时才「适应画布」。旧版用 !S.view.fitted 判断，而它在用户手动缩放 / 平移后也是 false，
   * 于是放大细调时每画一笔墙、放一个资源点、改一次多边形或撤销一步，视图都会弹回整图（实测 21× → 5.6×）。 */
  if (fit || first) fitView(); else scheduleRender();
}
/* 根据操作类型决定出生点目标数量（修复：旧实现在「海岸线」第 1 步就自动铺满出生点；
 * 随机资源/完成地图会把手动布局补齐到参数数量；撤销/清空出生点被 JS 覆盖层立即还原）。 */
function spawnTargetFor(action) {
  switch (action) {
    case 'quick_generate': return intOf('players', 0, MAX_SPAWN_POINTS, DEFAULTS.players);
    case 'run_coastline': case 'set_coastline_from_image': case 'run_height_ocean': case 'reset_state': return 0;
    default: return S.spawnAuthority ? S.spawnAuthority.length : (S.snapshot?.cc_positions?.length || 0);
  }
}
function applySpawnPolicy(s, action) {
  const target = spawnTargetFor(action);
  if (target <= 0) { s.cc_positions = []; S.spawnAuthority = []; S.teamOverrides.clear(); return { lost: 0 }; }
  const base = action === 'quick_generate' || !S.spawnAuthority ? enginePositionsBySlot(s) : S.spawnAuthority;
  const keep = base.filter(p => spawnCellValid(s, p[0], p[1])).slice(0, target);
  const lost = Math.min(target, base.length) - keep.length;
  const mirrorMode = s.meta?.mirroring || $('mirror').value;
  let positions = keep;
  /* 3.36.0 修复：出生点与新地形 / 资源冲突时，旧版先剔除再把补位的点追加到末尾，后面所有玩家的编号都会前移、A/B 交替也被打乱
   * （实测：挪动 2 个出生点，6 位玩家的编号跟着变）。现在按编号原位替换：优先就近找合法格，实在没有才用全图布点补，队伍一并带过去。 */
  if (lost > 0 && action !== 'quick_generate') positions = rehomeSpawns(s, base.slice(0, target));
  if (positions.length < target) positions = placeSpawns(s, target, mirrorMode, positions);
  /* 3.2.0 修复：「自动优化：开/关」按钮此前只切换文案，没有任何实际效果。
   * 现在：开启时额外跑一次 JS 最远点布局，与引擎布局比较公平度，取得分更高且数量不少于引擎的方案；
   * 关闭时完全保留引擎原始布局（不足时才由 JS 补齐）。 */
  let optimized = false;
  if (action === 'quick_generate' && S.smartPlacement && target >= 2) {
    const alt = placeSpawns(s, target, mirrorMode, []);
    if (alt.length >= positions.length) {
      const fa = spawnFairness(alt, s).score, fb = spawnFairness(positions, s).score;
      if (fa > fb) { positions = alt; optimized = fa - fb; }
    }
  }
  if (action === 'quick_generate') { S.teamOverrides.clear(); S.snapshot = s; positions = orderBySlot(positions, undefined, { fresh: true }); }
  markSpawnPop(positions, action === 'quick_generate');
  s.cc_positions = positions.map(p => [...p]);
  S.spawnAuthority = positions.map(p => [...p]);
  return { lost, short: target - positions.length, optimized };
}
/** 把 list 中不合法的出生点原位换到合法位置（编号与队伍不变）；找不到位置的编号才会被移除 */
function rehomeSpawns(s, list) {
  const [rows, cols] = dimsOf(s), teams = list.map((p, i) => teamOf(p, i)), sep = Math.max(3, Math.min(rows, cols) * 0.04);
  const out = list.map(p => spawnCellValid(s, p[0], p[1]) ? [p[0], p[1]] : null);
  // 3.37.0 修复：sep 是线性距离，旧版拿它与 dist2（平方距离）比较，实际允许的最小间距只有 √sep（160 图约 2.5 格），
  // 补位出生点可能贴到其他出生点旁边。统一用 Math.hypot 与 sep 比较，和落点体检保持一致。
  const free = (r, c) => out.every(q => !q || Math.hypot(q[0] - r, q[1] - c) >= sep);
  list.forEach((p, i) => { if (!out[i]) out[i] = nearestValidCell(s, p[0], p[1], 14, (r, c) => spawnCellValid(s, r, c) && free(r, c)); });
  if (out.some(q => !q)) {
    const kept = out.filter(Boolean), extra = placeSpawns(s, list.length, s.meta?.mirroring || $('mirror').value, kept).slice(kept.length);
    out.forEach((q, i) => { if (!q && extra.length) out[i] = extra.shift(); });
  }
  carryTeams(list, out, teams, s);
  return out.filter(Boolean);
}
const FRESH_MAP_ACTIONS = new Set(['quick_generate', 'run_coastline', 'set_coastline_from_image']);
/* ------------------------------------------------------------------ 3.36.0：重复「完成地图」时的旧墙体残留
 * 引擎的 run_finalize 会把墙体 / 悬崖瓦片直接写回自己的 items 图层，下一次完成又从这份图层开始，只覆盖「现在有墙」的格子。
 * 因此完成地图后再擦掉、撤销墙体或修改多边形，然后「重新生成并导出」，画布上墙没了，导出的 TMX 里旧墙瓦片却原样保留
 * （实测：60 格长的墙清空后重新完成，186 个墙体瓦片一个不少）。引擎没有单独的「清掉墙体瓦片」接口，这里在重新完成之前检查墙体
 * 状态是否变过，变过就清空 items 图层，再按画布上的资源点逐个放回（放不回去的说明已被新墙压住，会提示）。 */
const BAKES_WALLS = new Set(['run_finalize', 'quick_generate']);
const CLEARS_ITEMS = new Set(['run_coastline', 'set_coastline_from_image', 'run_height_ocean', 'place_resource_random', 'clear_resource', 'reset_state']);
function wallStateSig(s = S.snapshot) {
  const m = getMatrix('wall_matrix', s); let h = 2166136261, n = 0;
  if (m?.data) for (let i = 0; i < m.data.length; i++) { const v = m.data[i]; if (v) { h = Math.imul(h ^ (i * 7 + v), 16777619); n++; } }
  const gaps = S.polygons.map(p => `${p.id}:${p.vertices.length}:${(p.edgeGaps || []).map(Number).join('')}`).join(';'); // 切换缺口不改分层矩阵，但会改变坡道瓦片
  return `${s?.meta?.hill_drawing_mode || 'brush'}|${n}|${h >>> 0}|${gaps}`;
}
/** 把一组点按引擎的镜像规则合并：整组都在列表里的只发一次 mirrored 请求（引擎每次调用都会回传整张快照，大地图上很贵） */
function mirrorBatches(points, mode, rows, cols) {
  const left = new Map(points.map(p => [keyOf(p), p])), out = [];
  for (const p of points) {
    if (!left.has(keyOf(p))) continue;
    const orbit = new Map(engineMirrors(p[0], p[1], rows, cols, mode).map(q => [keyOf(q), q]));
    // 靠近对称轴时镜像点彼此太近，引擎的镜像放置会丢掉后一个（资源 ≤ 3 格、出生点略大），这种组逐个放
    const spread = [...orbit.values()].every((a, i, all) => all.every((b, j) => i === j || Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) > 8));
    const whole = orbit.size > 1 && spread && [...orbit.keys()].every(k => left.has(k));
    for (const k of whole ? orbit.keys() : [keyOf(p)]) left.delete(k);
    // 3.37.0：显式带上镜像模式。旧版不带 mirroring，引擎沿用自己的 state.mirroring：
    // 用户改过对称下拉框 / 手动放置资源点后两者可能不一致，镜像点会被放到错误位置。
    out.push({ row: p[0], col: p[1], mirrored: whole, mirroring: mode || 'none' });
  }
  return out;
}
/** 引擎里的资源点（不含 JS 侧补的近家资源点） */
const engineResourcePoints = () => (S.snapshot?.resource_positions || []).filter(p => !S.nearResKeys.has(keyOf(p))).map(p => [p[0], p[1]]);
/** 清空引擎的 items 图层并放回指定资源点；missing = 没能放回去的数量，last = 最后一次引擎返回。
 *  放回时按镜像轨道成组（同一轨道的镜像点合成一组，与手动镜像放置一致），不再是一大组随机点，因此之后删一个不会删光全部 */
async function rebuildEngineItems(points, label) {
  const [rows, cols] = dims(), jobs = mirrorBatches(points, S.snapshot?.meta?.mirroring || 'none', rows, cols);
  busy(true, label, '', 0);
  let last = await Engine.call('clear_resource'), placed = 0;
  for (let i = 0; i < jobs.length; i++) {
    last = await Engine.call('place_resource_manual', jobs[i]);
    placed += last?.placed?.length || 0;
    busy(true, label, '', Math.round((i + 1) / jobs.length * 100));
  }
  S.randomResourceKeys = new Set();
  return { missing: Math.max(0, points.length - placed), last };
}
/** 所有「生成 TMX」入口统一走这里 */
async function finalizeOnEngine(label, opts = {}) {
  if (!engineStateUsable('run_finalize')) throw new EngineError('engine-state', { cancelled: true });
  await polySyncChain; // 3.38.0 修复：刚改完多边形就点「完成」时，排队中的那次同步会晚于完成地图执行，导出的 TMX 少了最后一笔
  let covered = 0;
  if (S.bakedWalls && S.bakedWalls !== wallStateSig()) {
    try { covered = (await rebuildEngineItems(engineResourcePoints(), '正在清除旧墙体瓦片…')).missing; }
    catch (e) { busy(false); if (e.cancelled) { setStatus('操作已取消'); toast('操作已取消', 'info'); } else toast('清除旧墙体失败：' + e.message, 'error', 4200); throw e; }
    S.bakedWalls = null;
  }
  const r = await run('run_finalize', { blueprintXml: await blueprint() }, label, opts);
  if (covered) toast(`${covered} 个资源点被新画的墙体压住，已移除`, 'warn', 4800);
  return r;
}
async function applyEngineResult(action, r, label) {
  if (!r) return;
  if (r.tmx_bytes?.length) { S.lastTmx = r.tmx_bytes; S.tmxDirty = false; S.unitsDirty = true; S.slotVerified = null; setExportEnabled(true); }
  else if (S.lastTmx && r.snapshot && !NON_MUTATING.has(action)) S.tmxDirty = true;
  if (!r.snapshot) return;
  const s = r.snapshot;
  /* 3.34.0：所有产出 TMX 的操作（quick_generate / run_finalize / 导出前重新生成 / 择优生成）统一做一次
   * 「成图地形真值同步 + 落点体检」。必须在 applySpawnPolicy 之前：之后的智能布点、近家资源补齐、
   * 手动放置、公平度与地图体检全部读同一份最终地形，不再出现界面是陆地、TMX 是水/岩浆的割裂。 */
  if (r.tmx_bytes?.length) {
    try {
      const fin = await finalTerrainFromTmx(S.lastTmx);
      if (fin && applyFinalTerrain(s, fin)) {
        /* 3.36.0 修复：分步 / 重新完成时，出生点以界面（JS 侧）为准。引擎里还留着最初一次生成的出生点，旧版体检的是那一份，
         * 只要其中一个需要迁移，就会用引擎的旧列表覆盖用户增删、移动过的全部出生点。 */
        const teams = action !== 'quick_generate' && S.spawnAuthority ? S.spawnAuthority.map((p, i) => teamOf(p, i)) : null;
        if (teams) s.cc_positions = S.spawnAuthority.map(p => [p[0], p[1]]);
        const rep = await repairGroundPlacements(s, S.lastTmx);
        if (rep.tmx !== S.lastTmx) S.lastTmx = rep.tmx;
        if (teams && rep.ccMap) carryTeams(rep.ccMap.map(m => m[0]), rep.ccMap.map(m => m[1]), teams, s);
        if (rep.movedCc || rep.droppedCc) S.spawnAuthority = (s.cc_positions || []).map(p => [...p]);
        const fixed = rep.movedCc + rep.droppedCc + rep.movedRes + rep.droppedRes;
        if (fixed) {
          const parts = [];
          if (rep.movedCc || rep.droppedCc) parts.push(`出生点 ${rep.movedCc + rep.droppedCc} 个${rep.droppedCc ? `（移除 ${rep.droppedCc}）` : ''}`);
          if (rep.movedRes || rep.droppedRes) parts.push(`矿点 ${rep.movedRes + rep.droppedRes} 个${rep.droppedRes ? `（移除 ${rep.droppedRes}）` : ''}`);
          toast(`已把落在水面/岩浆上的 ${parts.join('、')} 自动移到陆地`, 'info', 5200);
        }
      }
    } catch (e) { console.warn('成图落点体检失败', e); }
  }
  // 3.14.0 修复：引擎返回的快照里不含 JS 侧补的近家资源点（旧快照被整体替换后它们已从画布消失），
  // 旧版却保留着过期的键，之后在这些坐标上删除引擎资源点会被误路由到 JS 删除路径。先记下“此前补过”，再清空。
  const hadNearRes = S.nearResKeys.size > 0;
  S.nearResKeys = new Set();
  S.source = 'engine';
  S.snapshotEpoch = S.engineEpoch;
  // 3.40.0：记下底稿。快速生成的经典地图拿不到引擎内部的高度种子，无法重放
  if (action === 'run_coastline' || action === 'set_coastline_from_image') { S.stepBase = encodeBase(s); S.stepHeight = null; S.polyMirror = null; S.bakes = []; }
  else if (action === 'quick_generate') { S.stepBase = null; S.stepHeight = null; S.polyMirror = null; S.bakes = []; }
  if (BAKES_WALLS.has(action)) S.bakedWalls = wallStateSig(s);
  else if (CLEARS_ITEMS.has(action)) S.bakedWalls = null;
  /* 3.38.0 修复（会丢数据）：引擎把一次随机布置的资源点当成一组，删其中一个等于整组删除。3.36.0 加了「只删这一个 / 全部删除」的询问，
   * 但只在「⑤ 随机布置」按钮后登记随机组；快速生成、地形形态、大图分步生成的地图没有登记，右键删一个资源点会不加提示地删光全部。
   * 现在凡是引擎随机布置过的结果都在这里登记。 */
  if (action === 'quick_generate' || action === 'place_resource_random') S.randomResourceKeys = new Set((s.resource_positions || []).map(keyOf));
  if (action === 'run_height_ocean') dropResOps(); // 高度变了，资源点已全部清空，旧的资源点撤销不再适用
  const prev = S.snapshot;
  const res = applySpawnPolicy(s, action);
  if (res.lost > 0 && !FRESH_MAP_ACTIONS.has(action) && action !== 'quick_generate') toast(`${res.lost} 个出生点与新地形/资源冲突，已自动重新安置`, 'warn');
  if (res.short > 0) toast(`合法地形不足，仅放置了 ${s.cc_positions.length} 个出生点`, 'warn', 4000);
  S.lastOptimized = res.optimized || 0;
  const fresh = FRESH_MAP_ACTIONS.has(action);
  const [nr, nc] = dimsOf(s), [or, oc] = prev ? dimsOf(prev) : [0, 0];
  if (fresh) { S.selectedSpawn = -1; }
  setSnapshot(s, { fit: fresh && (nr !== or || nc !== oc || !S.view.fitted), fade: fresh });
  if (r.tmx_bytes?.length) attachCliffMask(s, S.lastTmx);
  if (action === 'set_coastline_from_image') syncImportedDepthUI(s);
  else if (action === 'run_coastline' || action === 'quick_generate') S.importedDepth = false;
  if (S.animate && r.frames?.length) await playFrames(r.frames.map(f => ({ height: f })), label);
  if (S.animate && r.quick_frames?.length) await playFrames(r.quick_frames.map(f => ({ height: f.height_map, items: f.items_matrix, units: f.units_matrix })), label);
  // 3.9.0：地图刚完成（quick_generate 一步到位，或分步/大地图优化走到 run_finalize）时自动补齐近家资源点。
  // 放在这里（而不是各个调用处分别调用）是因为所有生成流程最终都会经过 applyEngineResult 这一个收口点，
  // 包括「大地图分步」「地形形态」「分步编辑完成地图」「导出前重新生成」等，一处接入即可全部覆盖。
  if ((action === 'run_finalize' || action === 'quick_generate') && r.tmx_bytes?.length) {
    try { await autoApplyNearSpawnResources(); } catch (e) { console.warn('近家资源点自动补齐失败', e); }
  } else if (RESOURCE_ENGINE_OPS.has(action) && action !== 'clear_resource' && hadNearRes && S.lastTmx) { // 3.38.0 修复：清空资源点后不再立刻把近家资源补回来
    // 地图已完成过一次（S.lastTmx 存在）之后，用户又回到「资源点」步骤做了手动放置/随机/撤销/清空：
    // 这些操作各自从引擎拿回一份全新快照，引擎并不知道近家资源点的存在，直接覆盖会把它们从画布上悄悄抹掉。
    // 静默重新补齐一次（不弹「已补齐」提示，避免每点一下引擎资源按钮就跳一条），保持与用户心智一致。
    try { await autoApplyNearSpawnResources({ silent: true }); } catch (e) { console.warn('近家资源点重新同步失败', e); }
  }
  updateDirtyNote();
}
function setExportEnabled(on) { for (const id of ['export', 'exportZip', 'exportZipQuick', 'saveAsBtn', 'fabExport', 'pngPreview', 'posterBtn']) { const el = $(id); if (el) el.disabled = !on; } }
function updateDirtyNote() { $('dirtyNote').hidden = !(S.lastTmx && S.tmxDirty && S.source === 'engine'); }

/* ------------------------------------------------------------------ 操作执行（统一忙碌、错误、自动保存） */
function guard() {
  if (S.locked) { toast('正在处理中，请稍候…', 'warn'); return false; }
  return true;
}
async function locked(fn) {
  if (!guard()) return;
  S.locked = true;
  $('generate').classList.add('loading'); $('fabGenerate')?.classList.add('loading');
  try { return await fn(); }
  catch (e) { if (!(e instanceof EngineError)) { console.error(e); toast('操作失败：' + (e?.message || e), 'error'); } return undefined; } // 引擎错误已在 run() 中提示
  finally { S.locked = false; heldDraft = null; $('generate').classList.remove('loading'); $('fabGenerate')?.classList.remove('loading'); }
}
function engineStateUsable(action) {
  if (!ENGINE_STATEFUL.has(action)) return true;
  if (S.source === 'import' && !S.stepSaved) { toast('导入 / 恢复的地图可以编辑出生点和资源点；要改地形、墙体或重新随机布置资源，请先「生成海岸线」或重新生成地图', 'warn', 4200); return false; }
  if (S.snapshotEpoch !== S.engineEpoch && canReplay()) { // 3.40.0：有完整步骤记录时可以把引擎恢复到这张地图（恢复的成品、引擎重启或被其他生成占用之后）
    const msg = '这张地图留有分步记录，恢复分步编辑后就能继续改地形';
    for (const t of [...$('toastBox').children]) if (t.dataset.msg === msg) t.remove(); // 带按钮的提示不去重，这里自己收掉旧的
    toast(msg, 'warn', 7000, { action: { label: '恢复分步编辑', fn: () => reviveSteps() } });
    return false;
  }
  if (S.source === 'engine' && S.snapshotEpoch !== S.engineEpoch) { toast('引擎状态已被新的生成覆盖（或引擎已重启），这张地图的地形 / 墙体 / 资源分步编辑已失效；出生点仍可编辑、可导出。如需完整编辑请从「① 海岸线」重新开始', 'warn', 5200); return false; }
  return true;
}
async function run(action, payload = {}, label = '正在处理…', opts = {}) {
  if (!engineStateUsable(action)) throw new EngineError('engine-state', { cancelled: true });
  if (action === 'run_height_ocean') {
    await polySyncChain; // 3.38.0：同上，高度计算要用到最新的多边形
    if (payload.seed == null) payload = { ...payload, seed: Math.floor(Math.random() * 100000) }; // 3.40.0：种子改由界面侧随机（范围与引擎相同）并记录，恢复时才能算出同一份高度
  }
  busy(true, label, opts.stage || '', opts.progress ?? null);
  setStatus(label);
  try {
    const r = await Engine.call(action, payload, opts.transfer);
    if (action === 'run_height_ocean') { S.stepHeight = { seed: payload.seed, hl: payload.heightLevels, ol: payload.oceanLevels, mag: payload.wallMagnetism || 0, walls: payload.wallMagnetism > 0 ? wallsNow() : null }; S.bakes = []; }
    else if (action === 'run_finalize') S.bakes = [...S.bakes, wallsNow()];
    await applyEngineResult(action, r, label);
    if (!opts.silent) setStatus((opts.done || label.replace(/^正在/, '').replace(/（.*?）/, '').replace(/…$/, '') + '完成') + (r?.elapsed_ms != null ? `（${(r.elapsed_ms / 1000).toFixed(1)}s）` : ''));
    queueAutoSave();
    return r;
  } catch (e) {
    if (e.cancelled) { setStatus('操作已取消'); if (e.message !== 'engine-state') toast('操作已取消', 'info'); }
    else { setStatus('操作失败：' + e.message); if (!opts.quietError) toast('操作失败：' + e.message, 'error', 4200); }
    throw e;
  } finally {
    if (!opts.keepBusy) busy(false);
  }
}

/* ------------------------------------------------------------------ 生成流程 */
async function blueprint(t = intOf('tileset', 1, 5, 5)) {
  const r = await fetch(`./blueprints/generator_blueprint${t}.tmx`);
  if (!r.ok) throw new Error(`地形模板 ${t} 不存在`);
  return r.text();
}
function resetEditorState() {
  S.polygons = []; S.drawingPolygon = null; S.selectedPolygonId = null; S.selectedEdgeIndex = null;
  S.polyUndo = []; S.polyRedo = []; S.polygonSeq = 1;
  S.brushOps = []; S.brushRedo = []; S.bakedWalls = null; S.resUndo = []; S.resRedo = [];
  S.stepBase = null; S.stepHeight = null; S.polyMirror = null; S.bakes = []; S.stepSaved = null; // 3.40.0
  S.spawnAuthority = null; S.teamOverrides.clear(); S.selectedSpawn = -1;
  S.spawnHistory = []; S.spawnRedo = []; S.history = []; S.redoHistory = [];
  S.spawnRev++;
  S.randomResourceKeys.clear();
  S.importedDepth = false;
  S.nearResKeys = new Set(); // 3.14.0 修复：新地图 / 导入 / 恢复时必须清空，否则旧地图的坐标会误判新地图里的引擎资源点
  S.mapShape = null; // 3.8.0：当前地图的形态信息（ZIP 说明.txt 使用），新地图 / 导入时清空
  S.mapRecipe = null; // 3.19.0：当前地图「生成时」的整套参数（配方码以它为准，见 recipeData）
  closeSpawnCard(); // 3.19.0：换图 / 导入 / 清空时收起巡视卡片
  spawnPop.clear();
  resetHealthBadge(); // 3.17.0：新地图从头计分，不显示与旧地图比较的涨跌
  updatePolygonInfo();
  updateUndoButtons();
}
/* 3.17.0 修复：生成开始前会先 resetEditorState()，旧版取消或失败后画布仍显示旧地图，但手动指定的队伍、撤销历史、
 * 近家资源点标记、多边形和形态信息都已丢失（实测：玩家 1 的队伍被悄悄改回，撤销栈从 1 步变成 0 步）。
 * 现在开始前拍下这些状态；只要地图本身没有被替换（快照与 TMX 都还是原来的对象），就原样还原。 */
/* 3.40.0 修复（会丢数据）：换图开始时编辑状态已被清空，而画布和 TMX 还是旧地图。此时系统切后台 / 内存告急（生成大地图时最常见）会触发
 * 自动保存，草稿里的手动队伍、多边形、近家资源标记和配方码就被空值覆盖。现在开始前留一份完整载荷，新 TMX 就位之前的保存都用它。 */
let heldDraft = null;
function captureEditorState() {
  heldDraft = S.lastTmx ? { tmx: S.lastTmx, payload: { ...projectPayload(), thumb: mapThumb(160) } } : null;
  return {
    snapshot: S.snapshot, lastTmx: S.lastTmx,
    polygons: S.polygons, drawingPolygon: S.drawingPolygon, selectedPolygonId: S.selectedPolygonId, selectedEdgeIndex: S.selectedEdgeIndex,
    polyUndo: S.polyUndo, polyRedo: S.polyRedo, polygonSeq: S.polygonSeq,
    brushOps: S.brushOps, brushRedo: S.brushRedo, bakedWalls: S.bakedWalls, resUndo: S.resUndo, resRedo: S.resRedo,
    stepBase: S.stepBase, stepHeight: S.stepHeight, polyMirror: S.polyMirror, bakes: S.bakes, stepSaved: S.stepSaved, // 3.40.0
    spawnAuthority: S.spawnAuthority, teamOverrides: new Map(S.teamOverrides), selectedSpawn: S.selectedSpawn,
    spawnHistory: S.spawnHistory, spawnRedo: S.spawnRedo, history: S.history, redoHistory: S.redoHistory,
    randomResourceKeys: new Set(S.randomResourceKeys), importedDepth: S.importedDepth, nearResKeys: S.nearResKeys, mapShape: S.mapShape,
    mapRecipe: S.mapRecipe, // 3.19.0
    healthScore: health.score,
    // 3.19.0：地图级状态（只在 restoreAfterAbort 回滚半成品地图时使用，restoreEditorState 不写回这些字段）
    map: { source: S.source, snapshotEpoch: S.snapshotEpoch, tmxDirty: S.tmxDirty, unitsDirty: S.unitsDirty, slotVerified: S.slotVerified, step: S.step, view: { ...S.view }, engineSeq: Engine.seq }
  };
}
function restoreEditorState(k) {
  if (!k || !k.snapshot || S.snapshot !== k.snapshot || S.lastTmx !== k.lastTmx) return false;
  const { snapshot, lastTmx, healthScore, map, ...rest } = k;
  Object.assign(S, rest);
  S.spawnRev++; // 旧 Toast 上的「撤销」一律失效，避免与还原后的历史错位
  health.score = healthScore; health.sig = '';
  updatePolygonInfo(); updateUndoButtons(); updateSpawnUI(); scheduleRender();
  return true;
}
/* 3.19.0 修复（第十七轮审查 · 缺陷 1）：多步生成（大地图分 4 步 / 地形形态分 5 步）中途取消或失败时，前几步已经把
 * 「半成品」快照（例如只有海岸线、没有高度和出生点）换上了画布，但 TMX 还是上一张地图的。旧版 restoreEditorState
 * 发现快照已被替换就什么也不做，于是出现了「画布是半张新地图 + S.lastTmx 是旧地图 + 出生点为 0 + 导出按钮仍可用」
 * 的错配：此时导出，会把旧地图的 TMX 连同「0 个出生点」一起写出去（旧地图的出生点被全部抹掉）。
 * 现在按三种情况处理：
 *   ① 快照没被替换 → 与 3.17.0 相同，只还原编辑状态；
 *   ② 快照被替换、TMX 没变 → 说明只走完了前几步，整张回滚到生成前的地图（无旧地图时回到空白画布）；
 *   ③ 快照与 TMX 都换了 → 新地图已经完整生成（失败发生在收尾阶段），保留新地图，不回滚。
 * 引擎在这次操作中收到过新指令时（Engine.seq 变化），引擎内部状态已不再对应被还原的那张地图，
 * 把 snapshotEpoch 置为 -1，后续的地形分步编辑会给出明确提示，而不是在错误的引擎状态上继续操作。
 * 返回 'kept' | 'rolledback' | 'replaced' | 'none'。 */
function restoreAfterAbort(k) {
  if (!k) return 'none';
  const m = k.map || {}, touched = m.engineSeq != null && Engine.seq !== m.engineSeq;
  let how = 'kept';
  if (S.snapshot !== k.snapshot) {
    if (S.lastTmx !== k.lastTmx) return 'replaced';
    stopAnimation();
    S.snapshot = k.snapshot;
    how = 'rolledback';
  }
  if (!S.snapshot) {
    // 生成前本来就是空白画布：清掉半成品，回到空状态
    resetEditorState();
    S.source = null; S.tmxDirty = false; S.unitsDirty = false; S.slotVerified = null; S.step = m.step ?? 0;
    S.view = { zoom: 1, x: 0, y: 0, fitted: false };
    $('stats').textContent = '';
    $('emptyState').classList.remove('hide');
    $('mapPanel').classList.add('no-map');
    setExportEnabled(!!S.lastTmx); updateSteps(-1); updateSpawnUI(); updateDirtyNote(); scheduleRender();
    return how;
  }
  restoreEditorState(k);
  if (how === 'rolledback' || touched) {
    S.source = m.source ?? S.source;
    S.snapshotEpoch = touched ? -1 : (m.snapshotEpoch ?? S.snapshotEpoch);
    S.tmxDirty = !!m.tmxDirty; S.unitsDirty = !!m.unitsDirty; S.slotVerified = m.slotVerified ?? null;
  }
  if (how === 'rolledback') {
    S.step = m.step ?? S.step;
    if (m.view) S.view = { ...m.view };
    S.fadeStart = performance.now();
    $('emptyState').classList.add('hide');
    $('mapPanel').classList.remove('no-map');
    updateSteps(S.snapshot.meta?.completed_step ?? -1);
  }
  setExportEnabled(!!S.lastTmx); updateDirtyNote(); updateSpawnUI(); scheduleRender();
  return how;
}
/* ------------------------------------------------------------------ 生成保护与「找回上一张地图」（3.6.0 新增）
 * 旧版点「生成地图」（或 Ctrl+Enter / 手机悬浮按钮）会立刻覆盖当前地图：精心摆好的出生点、画好的墙体、多边形全部消失，
 * 自动保存的草稿也会在 1.5 秒后被新地图覆盖，等于无法找回。现在：
 *   ① 当前地图含手动编辑时先询问（只是连续「试生成」的未编辑地图不会打扰）；
 *   ② 生成前把当前 TMX 地图备份到 IndexedDB 的「previous」槽，生成完成的提示里带「找回上一张」按钮；
 *   ③ 「项目 / 恢复」里的「上一张地图 ⇄」按钮可来回切换（找回时会把当前地图换进备份槽）。
 * 注意：备份的是已生成的 TMX 地图；找回后按导入地图处理（出生点可编辑、可导出，地形不可再用引擎编辑）。 */
const hasManualWork = () => !!S.snapshot && (S.history.length > 0 || S.spawnHistory.length > 0 || S.polygons.length > 0 || (!!S.lastTmx && S.tmxDirty));
/** 分步编辑时反复点「生成海岸线」挑形状很常见，不该每次都问：画过墙体 / 多边形，或出生点、资源点的操作超过「各随机布置一次」才算动过手 */
const hasHandEdits = () => !!S.snapshot && (S.brushOps.length > 0 || S.polygons.length > 0 || S.history.filter(t => t === 'spawn' || t === 'resource').length > 2);
async function backupCurrent() {
  const steps = mapUnfinished() && canReplay() && hasHandEdits(); // 3.40.0：没完成但动过手的地图，连同分步进度一起备份（其中仍带着上一张完整地图的 TMX）
  if (!S.lastTmx && !steps) return false;
  try {
    if (steps) { await ProjectStore.put('previous', projectPayload()); updatePrevButton(true); return true; }
    /* 3.38.0：分步编辑到一半时，手里的 TMX 属于上一张完整地图，开始分步时已经带着出生点一起备份过（见 stashCurrent）。
     * 这时再备份只能存下不含出生点的残缺版本，会把那份完整备份盖掉，所以沿用它。 */
    if (mapUnfinished() && (await ProjectStore.get('previous').catch(() => null))?.tmx) return true;
    if (S.unitsDirty) await syncTmxUnits();
    await ProjectStore.put('previous', projectPayload());
    updatePrevButton(true);
    return true;
  } catch (e) { console.warn('备份当前地图失败', e); return false; }
}
/* 3.38.0 修复（会丢数据）：旧版只有「生成地图」会备份当前地图；导入 TMX / 项目、恢复草稿、从图片导入、重跑「① 海岸线」都直接替换，
 * 1.5 秒后自动保存又把草稿盖掉，原来的地图就找不回来了。「新旧对比」里的「换回上一张」也因此会换回一张更早的、与对比图不同的地图。
 * 现在这些入口都先取一份载荷，换图成功后才写入「上一张地图」；失败时不动原来的备份。 */
async function stashCurrent(next = null) {
  if (mapUnfinished()) return canReplay() && hasHandEdits() ? projectPayload() : null; // 3.40.0：见 backupCurrent
  if (!S.lastTmx) return null;
  if (next && sameBytes(next, S.lastTmx) && !S.unitsDirty) return null; // 重新载入同一张地图：不必占用备份位
  try { if (S.unitsDirty) await syncTmxUnits(); return projectPayload(); } catch (e) { console.warn('备份当前地图失败', e); return null; }
}
/* 3.40.0 修复（会丢数据）：备份只能存 TMX。画布上有还没写进 TMX 的手动编辑时（分步编辑到一半，或完成后又画了墙），导入 / 恢复 / 找回 /
 * 图片导入 / 择优生成会让这些编辑彻底消失，而旧版只有「重新生成海岸线」会先问一句。现在这些入口统一先确认；返回 true 表示可以继续。 */
async function confirmDropEdits() {
  if (S.source !== 'engine' || !(mapUnfinished() || S.tmxDirty) || !hasHandEdits() || canReplay()) return true; // 3.40.0：能重放的地图会连同进度一起备份，不必打扰
  return uiConfirm('放弃当前地图的改动？', '当前地图有手动编辑还没有写进 TMX，无法备份；继续后这些改动会丢失，而且无法找回。可以先取消，完成地图后再操作。', '放弃并继续', true);
}
async function commitStash(payload) {
  if (!payload) return {};
  try { await ProjectStore.put('previous', payload); updatePrevButton(true); return { action: { label: '找回上一张', fn: () => restorePrevious() } }; }
  catch (e) { console.warn('备份当前地图失败', e); return {}; }
}
const sameBytes = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
function updatePrevButton(has) {
  const b = $('projectPrev'); if (!b) return;
  if (typeof has === 'boolean') { b.disabled = !has; return; }
  ProjectStore.get('previous').then(p => { b.disabled = !hasMap(p); }).catch(() => { b.disabled = true; });
}
async function restorePrevious() {
  await locked(async () => {
    try {
      const prev = await ProjectStore.get('previous').catch(() => null);
      if (!hasMap(prev)) { toast('没有可找回的上一张地图'); updatePrevButton(false); return; }
      if (!await confirmDropEdits()) return;
      busy(true, '正在找回上一张地图…', '', null, { cancellable: false });
      const cur = await stashCurrent();
      await restoreProject(prev, '上一张地图');
      if (cur) await ProjectStore.put('previous', cur); else await ProjectStore.del('previous');
      updatePrevButton();
      queueAutoSave();
    } catch (e) { toast('找回失败：' + e.message, 'error'); }
    finally { busy(false); }
  });
}
/* 3.26.0 修复：导入 TMX 时会把文件名填进「地图名称」（方便原样导出）。旧版之后点「生成地图」得到的是一张全新的地图，
 * 导出时却仍叫导入的那个名字（如导入 rt.tmx → 新生成的地图也导出为 rt.tmx），在群里互传时很容易和原图混淆、
 * 甚至在导出目录里被当成同一张图。现在：名称仍是导入时代填的原值（用户没改过）时，新生成 / 择优采用后改回自动命名；
 * 用户自己改过名称则视为用户的选择，保持不动。 */
function releaseImportedName() {
  const n = S.importedName; S.importedName = null;
  if (!n || $('mapName').value !== n) return;
  $('mapName').value = ''; flashInput('mapName'); queuePrefs();
  toast(`新地图已改回自动命名（不再沿用导入文件的名称「${n}」）`, 'info', 3600);
}
async function generate() {
  if (!guard() || !await confirmOverwrite()) return;
  return generateNow();
}
/** 当前地图有手动编辑时先问一句；返回 true 表示可以覆盖 */
async function confirmOverwrite() {
  if (hasManualWork()) {
    const safe = !!S.lastTmx || canReplay();
    const c = await uiChoice('重新生成地图？', `当前地图包含手动编辑（出生点 / 墙体 / 多边形等），重新生成会覆盖它们。<br>${safe ? '生成前会自动备份当前地图，之后可在「项目 / 恢复」里<b>找回上一张地图</b>。' : '这张地图尚未生成 TMX，<b>无法备份</b>，覆盖后不可找回。'}`,
      [{ key: 'cancel', label: '取消' }, { key: 'export', label: '先导出当前地图', hidden: !S.lastTmx }, { key: 'go', label: safe ? '备份并重新生成' : '覆盖并重新生成', primary: safe, danger: !safe }].filter(b => !b.hidden));
    if (c === 'export') { await exportPair(); return false; }
    if (c !== 'go') return false;
  }
  return true;
}
async function generateNow() {
  return locked(async () => {
    stopAnimation();
    normalizeParamInputs();
    const p = params(), area = p.width * p.height;
    stageCompare(); // 3.26.0：新旧对比——替换前先记下当前地图的摘要（成功才提交）
    const backedUp = await backupCurrent();
    const kept = captureEditorState(); // 3.17.0
    resetEditorState();
    S.mode === 'wizard' || (S.tool = 'pan');
    const t0 = performance.now();
    let shapeInfo = null;
    try {
      if (shapeActive()) {
        shapeInfo = await generateShapePipeline(p);
      } else if (area > LARGE_MAP_AREA) {
        // 大地图：分步生成，避免 quick_generate 一次性返回大量动画帧导致内存峰值。
        // 优化：先放资源再由 JS 放出生点（出生点会自动避开资源池），并省去一次多余的整图快照传输。
        await run('run_coastline', p, '正在生成海岸线（大地图优化）…', { keepBusy: true, stage: '1/4' });
        await run('run_height_ocean', { heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, wallMagnetism: 0 }, '正在生成高度与海洋（大地图优化）…', { keepBusy: true, stage: '2/4' });
        await run('place_resource_random', { mirroring: p.mirroring, numResources: p.numResources }, '正在布置资源点（大地图优化）…', { keepBusy: true, stage: '3/4' });
        busy(true, '正在智能布置出生点…', '3/4');
        await nextFrame();
        try { await smartPlaceAll(p.numPlayers, { history: false, quiet: true, allowPartial: true }); }
        catch (e) { toast(e.message, 'warn', 5000); }
        await finalizeOnEngine('正在完成地图并生成 TMX（大地图优化）…', { stage: '4/4' });
      } else {
        const bp = await blueprint();
        try {
          await run('quick_generate', { ...p, blueprintXml: bp }, '正在生成完整地图…', { quietError: true });
        } catch (e) {
          if (e.cancelled) throw e;
          // 引擎内置的指挥中心搜索在「多人 + 双轴对称」等组合下会越界 panic，panic 后 WASM 实例永久失效。
          // Engine 已自动重建 Worker；这里以 numPlayers=0 重试，出生点改由 JS 智能布局补齐。
          console.warn('quick_generate 失败，改用 JS 布点重试：', e.raw || e.message);
          setStatus('引擎布点失败，正在以本地智能布点重试…');
          await Engine.ready;
          await run('quick_generate', { ...p, numPlayers: 0, blueprintXml: bp }, '正在重新生成完整地图…');
        }
      }
      S.mapRecipe = recipeFrom(p, S.mapShape); // 3.19.0：记下这张地图「生成时」的整套参数，配方码以它为准
      releaseImportedName(); commitCompare();
      const sec = ((performance.now() - t0) / 1000).toFixed(1);
      setStatus(`地图生成完成（${sec}s）`);
      if (shapeInfo) setStatus(`「${shapeInfo.label}」地图生成完成（${sec}s · 种子 ${shapeInfo.seed}${shapeSummary(shapeInfo.stats) ? ' · ' + shapeSummary(shapeInfo.stats) : ''}）`);
      toast(`${shapeInfo ? `「${shapeInfo.label}」` : ''}地图生成完成 · ${p.width}×${p.height} · 出生点 ${currentSpawns().length}${S.lastOptimized ? ` · 已自动优化布局（公平度 +${S.lastOptimized}）` : ''}`, 'success', 3400,
        cmp.prev ? { action: { label: '对比上一张', fn: () => showCompare() } } : backedUp ? { action: { label: '找回上一张', fn: () => restorePrevious() } } : {});
      S.lastOptimized = 0;
      pulseMap();
      pushHistorySnapshot('自动生成').catch(() => {}); // 3.11.0：每次生成自动入历史（失败仅记日志，不打断流程）
    } catch (e) {
      // 3.17.0：地图未被替换时还原队伍 / 撤销记录 / 近家资源标记 / 多边形 / 形态信息；
      // 3.19.0：多步生成只完成了前几步时，整张回滚到生成前的地图（见 restoreAfterAbort）
      const how = restoreAfterAbort(kept);
      if (how === 'rolledback') toast(kept.snapshot ? '生成未完成，已丢弃中间结果，画布恢复为生成前的地图' : '生成未完成，已丢弃中间结果', 'info', 4200);
      if (e.cancelled) { setStatus('已取消生成'); if (shapeActive() && how !== 'rolledback') toast('已取消生成，当前画布保持不变', 'info'); }
      else if (!/^操作失败/.test(statusRaw)) { setStatus('生成失败：' + e.message); toast('生成失败：' + e.message, 'error', 4200); }
    } finally { busy(false); }
  });
}
/** ③ 高度与海洋的参数（分步按钮与「补完剩余步骤」共用） */
function heightPayload(p) {
  const seedRaw = $('seed').value.trim();
  const payload = { heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, wallMagnetism: intOf('wallMagnetism', 0, 100, 0) };
  if (seedRaw !== '' && Number.isFinite(Number(seedRaw))) payload.seed = Math.trunc(Number(seedRaw)) | 0;
  return payload;
}
async function action(a, fromGlobal = false) {
  return locked(async () => {
    const p = params();
    if (a === 'run_coastline') {
      /* 3.18.0 修复：本分支与 generateNow() 一样会先 resetEditorState()，但旧版没有配套的 capture/restore。
       * 当引擎状态不可用（导入过 TMX，或引擎已重启导致快照失效）时，run() 会在真正调用引擎前抛错；
       * 形态模式下用户点忙碌条「取消」也会中断计算。这两条失败路径下画布与导出仍是旧地图，而手动指定的
       * 队伍、撤销/重做历史、多边形、近家资源标记、形态信息已被悄悄清空（实测：队伍被改回、撤销栈清空）。
       * 现在按 generateNow() 同款方式在失败/取消时还原 —— restoreEditorState 只在快照未被替换时生效。 */
      const stash = await stashCurrent();
      // 3.38.0：没有完整地图可备份、又画过墙体 / 摆过出生点时先问一句（旧版直接清空，而且不能撤销）
      if (!stash && hasHandEdits() && !await uiConfirm('重新生成海岸线？', '这张还没完成的地图包含手动编辑（出生点 / 墙体 / 多边形等），重新生成海岸线会清空它们，而且无法找回。', '清空并重新生成', true)) return;
      stageCompare();
      const kept = captureEditorState();
      resetEditorState(); setStep(0, false);
      const done = async () => { commitCompare(); return commitStash(stash); };
      if (shapeActive()) {
        try {
          const m = shapeMeta(shapeState.id), seed = shapeSeed();
          const r = await computeShape(p, seed, '1/1');
          const out = await importShapeToEngine(p, r, m);
          afterShapeGenerated(seed, r.stats);
          const back = await done();
          toast(`「${m.label}」形态已导入（种子 ${seed}${shapeSummary(r.stats) ? ' · ' + shapeSummary(r.stats) : ''}），下一步可绘制墙体或直接生成高度`, 'success', 4200, back);
          setStep(1);
          return out;
        } catch (e) {
          restoreAfterAbort(kept); // 3.19.0：同时恢复步骤与引擎可用性标记
          if (!e.cancelled && !(e instanceof EngineError)) toast('形态生成失败：' + e.message, 'error');
          return undefined;
        }
        finally { busy(false); }
      }
      try {
        const r = await run(a, p, '正在生成海岸线…'), back = await done();
        if (back.action) toast('海岸线已重新生成，原来的地图已备份', 'info', 5000, back);
        return r;
      } catch (e) { restoreAfterAbort(kept); throw e; }
    }
    if (a === 'run_height_ocean') {
      return run(a, heightPayload(p), '正在生成高度与海洋…');
    }
    if (a === 'place_cc_random') {
      if (!S.snapshot) { toast('请先生成地形', 'warn'); return; }
      setStep(3);
      busy(true, '正在智能布置出生点…'); await nextFrame();
      try {
        if (p.numPlayers < 1) toast('「出生点数量」为 0，请先在参数中设置出生点数量', 'warn');
        else await smartPlaceAll(p.numPlayers, { allowPartial: true });
      } catch (e) { toast('随机布置失败：' + e.message, 'error', 4200); } finally { busy(false); }
      return;
    }
    if (a === 'undo_cc') { if (S.spawnHistory.length) undoSpawn(false, true); else { const c = currentSpawns(); if (!c.length) { toast('没有可撤销的出生点'); return; } pushSpawnHistory(); const gone = c.pop(); S.teamOverrides.delete(keyOf(gone)); setSpawns(c); afterSpawnChange(); } return; }
    if (a === 'clear_cc') {
      if (!currentSpawns().length) return;
      pushSpawnHistory(); S.teamOverrides.clear(); setSpawns([]); afterSpawnChange();
      toast('已清空全部出生点', 'info', 5000, spawnUndoAction()); return;
    }
    if (a === 'place_resource_random') {
      setStep(4);
      await syncSpawnsToEngine();
      let r = null;
      await recordRes(async () => { r = await run(a, { mirroring: p.mirroring, numResources: p.numResources }, '正在随机布置资源点…'); });
      return r;
    }
    if (a === 'run_finalize') return runFinalize();
    if (a === 'undo_brush') return stepBrush('undo', fromGlobal);
    if (a === 'redo_brush') return stepBrush('redo', fromGlobal);
    if (a === 'undo_polygons') return undoPolygonVertex() || undoPolygonLocal();
    if (a === 'redo_polygons') return redoPolygonLocal();
    if (a === 'clear_all_polygons') return clearPolygonsLocal();
    if (a === 'undo_resource') return stepResource('undo', fromGlobal); // 3.38.0：旧版直接弹出引擎最后一组，对生成好的地图点「撤销」等于清空全部资源点
    if (a === 'redo_resource') return stepResource('redo', fromGlobal);
    if (a === 'clear_brush_walls' && engineStateUsable(a) && !activeStrokes().length) { toast('没有画笔墙体可清空'); return; }
    if (a === 'clear_resource') {
      const all = (S.snapshot?.resource_positions || []).map(q => [q[0], q[1]]);
      if (!all.length) { toast('没有资源点可清空'); return; }
      if (!resDirect() && !engineStateUsable(a)) return;
      if (!await uiConfirm('确认清空', '将移除全部资源点（可用撤销恢复）。', '清空', true)) return;
      let r = null;
      const op = await recordRes(async () => { if (resDirect()) return patchResources([], all); r = await run(a, {}, '正在清空资源点…'); }, true);
      if (op) toast(`已清空 ${op.remove.length} 个资源点`, 'info', 5000, resUndoAction(op));
      return r;
    }
    if (a === 'clear_brush_walls') {
      const ok = await uiConfirm('确认清空', '将清空全部画笔墙体（可用撤销恢复）。', '清空', true);
      if (!ok) return;
    }
    const label = { clear_brush_walls: '正在清空墙体…' }[a] || '正在处理地图…';
    const r = await run(a, {}, label);
    if (a === 'clear_brush_walls') pushBrushOp({ clear: true });
    return r;
  });
}
/* 3.36.0 修复：「清空墙体」的确认框写着「可用撤销恢复」，但引擎清空时会把笔触历史一起删掉，撤销毫无反应，画好的墙全部丢失。
 * 现在由界面侧保存每一步画笔操作（一笔或一次清空）；撤销清空 = 把清空前仍有效的笔触按顺序重新画一遍，之后仍可继续逐笔撤销。 */
function pushBrushOp(op) { S.brushOps.push(op); S.brushRedo = []; pushGlobal('brush'); }
function activeStrokes(ops = S.brushOps) { const from = ops.map(o => !!o.clear).lastIndexOf(true) + 1; return ops.slice(from).map(o => o.stroke).filter(Boolean); }
async function stepBrush(dir, fromGlobal) {
  const undo = dir === 'undo', from = undo ? S.brushOps : S.brushRedo, to = undo ? S.brushRedo : S.brushOps;
  if (!engineStateUsable('undo_brush')) return undefined;
  if (!from.length) { toast(undo ? '没有可撤销的画笔操作' : '没有可重做的画笔操作'); return undefined; }
  const op = from[from.length - 1], label = undo ? '正在撤销画笔…' : '正在重做画笔…';
  let r;
  if (op.stroke) r = undo ? await run('undo_brush', {}, label) : await run('draw_brush_walls', op.stroke, label);
  else if (!undo) r = await run('clear_brush_walls', {}, label);
  else {
    const strokes = activeStrokes(from.slice(0, -1));
    for (let i = 0; i < strokes.length - 1; i++) { busy(true, label, `${i + 1}/${strokes.length}`, Math.round(i / strokes.length * 100)); await Engine.call('draw_brush_walls', strokes[i]); }
    r = await run('draw_brush_walls', strokes[strokes.length - 1], label, { done: '已恢复清空前的墙体' });
  }
  from.pop(); to.push(op);
  // 3.40.0：引擎撤销时按「当前」对称方式把剩下的笔触全部重画，重做也按当前方式画，记录同步更新
  const m = S.snapshot?.meta?.mirroring;
  for (const o of undo ? S.brushOps : [op]) if (o.stroke) o.m = m;
  if (!fromGlobal) syncLocal('brush', dir);
  return r;
}
/* 3.36.0 修复：分步编辑里出生点由界面侧放置，引擎并不知道它们的位置，随机资源会落到出生点上，随后出生点被迫搬家
 * （10 个出生点 + 12 个资源点，约每 10 次出现 1 次）。放资源前先把出生点告诉引擎，引擎会自动保持 4 格以上的距离。
 * 每次调用都会回传整张快照，地图或人数太多时跳过，仍由 applySpawnPolicy 原位换到附近的合法格。 */
async function syncSpawnsToEngine() {
  const sp = currentSpawns(), [rows, cols] = dims();
  if (!sp.length || sp.length > ENGINE_MAX_CC || sp.length * rows * cols > 1.7e6 || !engineStateUsable('place_resource_random')) return false;
  const jobs = mirrorBatches(sp, S.snapshot?.meta?.mirroring || 'none', rows, cols);
  busy(true, '正在随机布置资源点…');
  try {
    await Engine.call('clear_cc');
    for (const j of jobs) await Engine.call('place_cc_manual', j);
    return true;
  } catch (e) { busy(false); throw e; }
}
async function runFinalize() {
  if (S.stepSaved && !engineStateUsable('run_finalize')) return; // 3.40.0
  if (!S.snapshot || S.source !== 'engine') { toast('请先生成高度与海洋', 'warn'); return; }
  if ((S.snapshot.meta?.completed_step ?? -1) < 2 && !getMatrix('height_map')) { toast('请先完成「③ 高度与海洋」步骤', 'warn'); return; }
  setStep(5);
  const n = intOf('players', 0, MAX_SPAWN_POINTS, 10);
  if (!currentSpawns().length && n > 0) {
    try { const got = await smartPlaceAll(n, { quiet: true, allowPartial: true }); toast(`未放置出生点，已自动智能布置 ${got.length} 个`, 'info'); }
    catch (e) { toast(e.message, 'warn', 4200); }
  }
  const r = await finalizeOnEngine('正在完成地图并生成 TMX…', { done: '地图已完成，TMX 已生成' });
  toast('TMX 已生成，可以导出了', 'success');
  return r;
}

/* ------------------------------------------------------------------ 多边形 */
/* 3.8.0 修复：地形形态 / 图片导入的高地保存在引擎的「多边形分层」深度矩阵里。旧版导入后界面仍停留在「画笔」模式：
 * 之后画的画笔墙体在完成地图时被引擎忽略（引擎处于多边形模式），而一旦切到画笔或新画一个多边形，导入的高地又会被
 * 静默清空。现在导入后界面自动切到多边形模式，并在这两种会替换导入高地的操作前先确认。 */
async function confirmReplaceImportedDepth(what) {
  const ok = await uiConfirm('替换导入的高地？', `当前地图的高地（悬崖与坡道）来自${S.mapShape ? `地形形态「${escapeHtml(S.mapShape.label)}」` : '图片导入'}。引擎会按多边形 / 画笔重新计算全部高地，${what}后这些高地将被替换，且无法撤销。`, '继续', true);
  if (ok) { S.importedDepth = false; toast(`可以开始${what === '绘制多边形' ? '点击地图绘制多边形' : '使用画笔'}了`, 'info'); }
  return ok;
}
function showHillMode(m) {
  S.hillMode = m;
  $('brushMode').classList.toggle('active', m === 'brush'); $('polygonMode').classList.toggle('active', m === 'polygon');
  $('brushControls').hidden = m !== 'brush'; $('polygonControls').hidden = m !== 'polygon';
}
function syncImportedDepthUI(snap) {
  const has = snap?.meta?.hill_drawing_mode === 'polygon' && !S.polygons.length;
  S.importedDepth = has;
  if (!has) return;
  showHillMode('polygon');
  if (S.mode === 'wizard' && S.tool === 'brush') setTool('polygon', false);
  updatePolygonInfo();
}
const clonePolys = () => S.polygons.map(p => ({ ...p, vertices: p.vertices.map(v => [...v]), edgeGaps: [...(p.edgeGaps || [])] }));
function pushPolyUndo() { S.polyUndo.push(clonePolys()); if (S.polyUndo.length > 40) { S.polyUndo.shift(); dropOldestGlobal('polygon'); } S.polyRedo = []; pushGlobal('polygon'); }
/* 3.4.0：多边形同步串行化。闭合多边形时 applyPolygons 未 await，连续快速编辑会让多个 update_polygons 响应
 * 乱序到达，较早的响应覆盖较新的快照（多边形“回退”）。现在排队执行，并且只应用最后一次请求的结果。 */
let polySyncChain = Promise.resolve(), polySyncSeq = 0;
function applyPolygons() {
  const my = ++polySyncSeq;
  polySyncChain = polySyncChain.then(() => (my === polySyncSeq ? applyPolygonsNow() : undefined)).catch(() => {});
  return polySyncChain;
}
async function applyPolygonsNow() {
  if (!engineStateUsable('update_polygons')) return;
  try {
    const r = await Engine.call('update_polygons', { polygons: S.polygons.map(p => ({ id: p.id, vertices: p.vertices, edgeGaps: p.edgeGaps, closed: p.closed })) });
    // 修复：旧实现直接 setSnapshot，Rust 快照中没有 JS 出生点，导致编辑多边形后出生点从画面消失
    S.polyMirror = r.snapshot?.meta?.mirroring || 'none'; // 3.40.0
    await applyEngineResult('update_polygons', r, '多边形');
    queueAutoSave();
  } catch (e) { if (!e.cancelled) toast('多边形同步失败：' + e.message, 'error'); }
}
async function undoPolygonLocal(fromGlobal = false) {
  if (!S.polyUndo.length) { toast('没有可撤销的多边形'); return false; }
  if ((S.source === 'engine' || S.stepSaved) && !engineStateUsable('update_polygons')) return false; // 3.40.0：引擎失效时不能只改画布
  if (!fromGlobal) syncLocal('polygon', 'undo');
  S.polyRedo.push(clonePolys()); S.polygons = S.polyUndo.pop();
  S.selectedPolygonId = null; S.selectedEdgeIndex = null;
  await applyPolygons(); updatePolygonInfo(); scheduleRender(); updateUndoButtons();
  return true;
}
async function redoPolygonLocal(fromGlobal = false) {
  if (!S.polyRedo.length) { toast('没有可重做的多边形'); return false; }
  if ((S.source === 'engine' || S.stepSaved) && !engineStateUsable('update_polygons')) return false;
  if (!fromGlobal) syncLocal('polygon', 'redo');
  S.polyUndo.push(clonePolys()); S.polygons = S.polyRedo.pop();
  S.selectedPolygonId = null; S.selectedEdgeIndex = null;
  await applyPolygons(); updatePolygonInfo(); scheduleRender(); updateUndoButtons();
  return true;
}
async function clearPolygonsLocal() {
  if (!S.polygons.length && !S.drawingPolygon) return;
  // 3.38.0 修复：只有画到一半的多边形时，旧版仍会压入一条撤销记录，之后按一次 Ctrl+Z 毫无反应
  if (!S.polygons.length) { S.drawingPolygon = null; updatePolygonInfo(); scheduleRender(); return; }
  if ((S.source === 'engine' || S.stepSaved) && !engineStateUsable('update_polygons')) return;
  pushPolyUndo(); S.polygons = []; S.drawingPolygon = null; S.selectedPolygonId = null; S.selectedEdgeIndex = null;
  await applyPolygons(); updatePolygonInfo(); scheduleRender();
}
/** 3.36.0：闭合正在绘制的多边形（点起点或按 Enter） */
function closeDrawingPolygon() {
  const dp = S.drawingPolygon; if (!dp) return false;
  if (dp.vertices.length < 3) { toast('至少需要 3 个顶点才能闭合', 'info'); return false; }
  if (!engineStateUsable('update_polygons')) { S.drawingPolygon = null; updatePolygonInfo(); scheduleRender(); return false; } // 3.40.0：画到一半引擎重启
  dp.closed = true; dp.edgeGaps = new Array(dp.vertices.length).fill(false);
  pushPolyUndo(); S.polygons.push(dp); S.selectedPolygonId = dp.id; S.drawingPolygon = null;
  applyPolygons(); toast('多边形已闭合', 'success');
  updatePolygonInfo(); scheduleRender();
  return true;
}
/** 3.36.0：绘制途中退回一个顶点（Backspace / Ctrl+Z / 撤销按钮）；旧版点错一下只能取消重画 */
function undoPolygonVertex() {
  const dp = S.drawingPolygon; if (!dp) return false;
  dp.vertices.pop();
  if (!dp.vertices.length) S.drawingPolygon = null;
  updatePolygonInfo(); scheduleRender();
  return true;
}
function polygonClickAt(p) {
  if (!S.drawingPolygon) {
    if (S.polygons.length) { selectPolygon(p); if (S.selectedPolygonId !== null) return; }
    // 3.40.0 修复：导入 / 恢复的地图或引擎失效后没有可写的引擎状态。旧版照样能画、提示「多边形已闭合」，但图形只留在画布上，导出文件里没有
    if (!engineStateUsable('update_polygons')) return;
    if (S.importedDepth) { confirmReplaceImportedDepth('绘制多边形'); return; }
    S.drawingPolygon = { id: S.polygonSeq++, vertices: [[p.row, p.col]], edgeGaps: [], closed: false };
    updatePolygonInfo(); scheduleRender(); return;
  }
  const dp = S.drawingPolygon, first = dp.vertices[0];
  const tol = Math.max(1, Math.ceil(10 / S.view.zoom));
  const close = Math.abs(first[0] - p.row) <= tol && Math.abs(first[1] - p.col) <= tol && dp.vertices.length >= 3;
  if (close) closeDrawingPolygon();
  else {
    const last = dp.vertices[dp.vertices.length - 1];
    if (last[0] !== p.row || last[1] !== p.col) dp.vertices.push([p.row, p.col]);
  }
  updatePolygonInfo(); scheduleRender();
}
/* 3.40.0：多边形顶点可以直接拖动。旧版点歪一个点只能删掉整个多边形重画（或画到一半时逐点退回）。
 * 正在画时只认正在画的那个；否则选中的多边形优先，再找其他多边形。返回 { id, i } 或 null */
function polygonVertexNear(cell, px) {
  if (!cell) return null;
  const rad = Math.max(0.75, px / S.view.zoom), list = S.drawingPolygon ? [S.drawingPolygon] : S.polygons;
  let best = null, bd = Infinity;
  for (const p of list) p.vertices.forEach(([r, c], i) => {
    const d = Math.hypot(r + 0.5 - cell.y, c + 0.5 - cell.x); if (d > rad) return;
    const w = d - (p.id === S.selectedPolygonId ? rad : 0); if (w < bd) { bd = w; best = { id: p.id, i }; }
  });
  return best;
}
/** 把一个顶点移到新位置；画好的多边形记一步撤销并同步到引擎，正在画的只改画布 */
function movePolygonVertex({ id, i }, to) {
  const drawing = S.drawingPolygon?.id === id, p = drawing ? S.drawingPolygon : S.polygons.find(x => x.id === id), v = p?.vertices[i];
  if (!v || (v[0] === to.row && v[1] === to.col)) return false;
  if (p.vertices.some((q, k) => k !== i && q[0] === to.row && q[1] === to.col)) { toast('这里已经是同一个多边形的另一个顶点', 'warn'); return false; }
  if (!drawing) { if (!guard() || !engineStateUsable('update_polygons')) return false; pushPolyUndo(); }
  p.vertices[i] = [to.row, to.col];
  if (!drawing) { S.selectedPolygonId = id; S.selectedEdgeIndex = null; applyPolygons(); setStatus('已移动多边形顶点'); }
  updatePolygonInfo(); scheduleRender();
  return true;
}
function selectPolygon(p) {
  let best = null, bestD = Infinity;
  for (const poly of S.polygons) {
    for (let i = 0; i < poly.vertices.length; i++) {
      const [r, c] = poly.vertices[i], d = (r - p.row) ** 2 + (c - p.col) ** 2;
      if (d < bestD) { bestD = d; best = { id: poly.id, edge: null }; }
      if (poly.closed) {
        const [r2, c2] = poly.vertices[(i + 1) % poly.vertices.length];
        const dr = r2 - r, dc = c2 - c, len = dr * dr + dc * dc || 1;
        const t = clamp(((p.row - r) * dr + (p.col - c) * dc) / len, 0, 1);
        const ed = (r + t * dr - p.row) ** 2 + (c + t * dc - p.col) ** 2;
        if (ed < bestD) { bestD = ed; best = { id: poly.id, edge: i }; }
      }
    }
  }
  const tol = Math.max(4, (12 / S.view.zoom)) ** 2;
  if (best && bestD <= tol) { S.selectedPolygonId = best.id; S.selectedEdgeIndex = best.edge; }
  else { S.selectedPolygonId = null; S.selectedEdgeIndex = null; }
  updatePolygonInfo(); scheduleRender();
}
function updatePolygonInfo() {
  const p = S.polygons.find(x => x.id === S.selectedPolygonId);
  $('polygonInfo').textContent = p
    ? `已选中：多边形 ${p.id} · ${p.vertices.length} 个顶点${S.selectedEdgeIndex !== null ? ' · 边 ' + (S.selectedEdgeIndex + 1) : ''}`
    : `当前多边形：${S.polygons.length} 个 · ${S.drawingPolygon ? `正在绘制 ${S.drawingPolygon.vertices.length} 点（点起点或按 Enter 闭合，Backspace 退回一点）` : '暂无选中'}`;
  updateUndoButtons();
}
async function toggleGap() {
  if (S.selectedPolygonId == null || S.selectedEdgeIndex == null) { toast('请先点击多边形的边进行选择'); return; }
  const p = S.polygons.find(x => x.id === S.selectedPolygonId); if (!p || !engineStateUsable('update_polygons')) return; // 3.40.0
  pushPolyUndo(); p.edgeGaps[S.selectedEdgeIndex] = !p.edgeGaps[S.selectedEdgeIndex];
  S.selectedEdgeIndex = null; await applyPolygons(); updatePolygonInfo(); scheduleRender();
}
async function deleteSelectedPolygon() {
  if (S.selectedPolygonId == null) { toast('请先选中一个多边形'); return; }
  if ((S.source === 'engine' || S.stepSaved) && !engineStateUsable('update_polygons')) return;
  pushPolyUndo(); S.polygons = S.polygons.filter(p => p.id !== S.selectedPolygonId);
  S.selectedPolygonId = null; S.selectedEdgeIndex = null; await applyPolygons(); updatePolygonInfo(); scheduleRender();
}

/* ------------------------------------------------------------------ 渲染：离屏缓存
 * 修复/优化：
 *  - 缓存改为 WeakMap（随快照自动回收，旧实现 Map 手动淘汰在多矩阵交替时反复重算）
 *  - 墙体叠加层也离屏缓存（旧实现每帧逐格 fillRect，大地图平移/缩放明显卡顿）
 *  - 新配色：分层设色 + 简易山体阴影，水深渐变，层级更清晰
 */
const baseCache = new WeakMap();
const wallCache = new WeakMap();
const LAND_STOPS = [[0, [214, 197, 130]], [0.18, [128, 182, 92]], [0.42, [74, 140, 70]], [0.62, [122, 104, 70]], [0.8, [140, 140, 142]], [1, [236, 241, 244]]];
/* 3.8.0：画布 / 小地图按地形模板（贴图主题）着色，与游戏内贴图一致 —— 旧版所有主题都画成「蓝水 + 绿地」，
 * 火山主题的「海」在游戏里其实是岩浆、沙漠主题的「海」是干涸的岩坑、雪山主题陆地全是冰雪，预览与成品差别很大。
 * water：[浅, 深] 两端颜色；land：高度层级色带。0 = 通用配色（导入地图等无法确定主题时）。 */
const THEME_PALETTES = {
  0: { water: [[46, 126, 190], [10, 40, 86]], shore: [30, 40, 30], land: LAND_STOPS },
  1: { water: [[46, 126, 190], [10, 40, 86]], shore: [30, 40, 30], land: [[0, [226, 196, 160]], [0.2, [70, 140, 60]], [0.45, [150, 110, 80]], [0.62, [112, 72, 48]], [0.78, [120, 120, 124]], [1, [228, 234, 240]]] },
  2: { water: [[52, 120, 200], [14, 40, 96]], shore: [40, 50, 40], land: [[0, [180, 196, 212]], [0.35, [214, 226, 238]], [0.7, [232, 240, 248]], [1, [250, 252, 255]]] },
  3: { water: [[214, 72, 34], [120, 24, 16]], shore: [40, 30, 0], land: [[0, [48, 44, 46]], [0.3, [74, 72, 76]], [0.55, [118, 116, 120]], [0.8, [168, 132, 106]], [1, [196, 160, 128]]] },
  4: { water: [[140, 102, 74], [84, 58, 44]], shore: [26, 20, 12], land: [[0, [222, 184, 146]], [0.65, [230, 194, 154]], [0.82, [84, 150, 70]], [1, [56, 112, 170]]] },
  5: { water: [[28, 84, 96], [8, 34, 44]], shore: [30, 40, 34], land: [[0, [150, 140, 116]], [0.22, [160, 150, 108]], [0.45, [80, 126, 66]], [0.66, [116, 158, 96]], [0.84, [112, 80, 58]], [1, [66, 48, 38]]] }
};
function paletteId(s = S.snapshot) {
  const p = Number(s?.meta?.pattern);
  return S.source === 'engine' && THEME_PALETTES[p] ? p : 0;
}
function lerpStops(stops, t) {
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, a] = stops[i - 1], [t1, b] = stops[i], k = (t - t0) / Math.max(1e-6, t1 - t0);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  return stops[stops.length - 1][1];
}
/* 3.30.0：地图配色的统一提亮函数（gamma 0.8）—— 画布 / 小地图 / 导出图与形态预览共用，
 * 深色主题（火山玄武岩、深林）在小尺寸预览里不再糊成黑块，同时避免「预览比成品亮」的新差异。 */
const liftColor = c => (window.TerrainShapes?.liftColor ? TerrainShapes.liftColor(c) : c);
function sampleMatrix(m, maxW = 1024) {
  if (!m?.shape || !m.data) return null;
  const rows = m.shape[0], cols = m.shape[1];
  const scale = Math.max(1, Math.ceil(Math.max(rows, cols) / maxW));
  const w = Math.ceil(cols / scale), h = Math.ceil(rows / scale), data = new Int32Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(rows - 1, y * scale + (scale >> 1));
    for (let x = 0; x < w; x++) data[y * w + x] = m.data[sy * cols + Math.min(cols - 1, x * scale + (scale >> 1))] || 0;
  }
  return { rows: h, cols: w, data, scale };
}
function baseCanvasFor(m) {
  if (!m?.shape || !m?.data) return null;
  const pid = paletteId(), pal = THEME_PALETTES[pid];
  const hit = baseCache.get(m); if (hit && hit.pid === pid) return hit.canvas;
  const sm = sampleMatrix(m); if (!sm) return null;
  let mn = Infinity, mx = -Infinity;
  for (const v of sm.data) { if (v < mn) mn = v; if (v > mx) mx = v; }
  const off = document.createElement('canvas'); off.width = sm.cols; off.height = sm.rows;
  const oc = off.getContext('2d'), img = oc.createImageData(sm.cols, sm.rows), d = img.data;
  const W = sm.cols, landSpan = Math.max(1, mx - 1), deep = Math.max(1, Math.abs(Math.min(mn, 0)) + 1);
  for (let i = 0; i < sm.data.length; i++) {
    const v = sm.data[i];
    let r, g, b;
    if (v <= 0) {
      const q = clamp((Math.abs(v) + 1) / deep, 0, 1), [w0, w1] = pal.water;
      r = w0[0] + (w1[0] - w0[0]) * q; g = w0[1] + (w1[1] - w0[1]) * q; b = w0[2] + (w1[2] - w0[2]) * q;
      // 浅滩：紧邻陆地的水面提亮
      const x = i % W, y = (i / W) | 0;
      if ((x > 0 && sm.data[i - 1] > 0) || (x < W - 1 && sm.data[i + 1] > 0) || (y > 0 && sm.data[i - W] > 0) || (y < sm.rows - 1 && sm.data[i + W] > 0)) { r += pal.shore[0]; g += pal.shore[1]; b += pal.shore[2]; }
    } else {
      [r, g, b] = lerpStops(pal.land, clamp((v - 1) / landSpan, 0, 1));
      const x = i % W, y = (i / W) | 0;
      if (x > 0 && y > 0) {
        const nw = sm.data[i - W - 1];
        if (v > nw) { r *= 1.14; g *= 1.14; b *= 1.14; } else if (v < nw) { r *= 0.8; g *= 0.8; b *= 0.8; }
      }
    }
    // 3.30.0：与形态预览共用同一个提亮函数（gamma 0.8），深色主题不再糊成一片黑，且保证预览 = 成品
    d[i * 4] = liftColor(r); d[i * 4 + 1] = liftColor(g); d[i * 4 + 2] = liftColor(b); d[i * 4 + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  baseCache.set(m, { pid, canvas: off });
  return off;
}
/** 3.7.0：墙体图层来源 —— 画笔 / 多边形用 wall_matrix；没有 wall_matrix 时（导入地图）显示 TMX 中读取的悬崖 */
const wallComposite = new WeakMap();
function wallLayerFor(s = S.snapshot) {
  const wm = getMatrix('wall_matrix', s), cm = getMatrix('cliff_mask', s);
  if (wm?.data) {
    const poly = s?.meta?.hill_drawing_mode === 'polygon', c = wallCanvasFor(wm, poly ? 'polygon' : 'brush');
    // 3.8.0：多边形 / 地形形态地图在生成 TMX 后叠加真实悬崖线（旧版只显示半透明的高地范围，看不出悬崖与坡道的位置）
    if (poly && c && cm?.count) {
      const hit = wallComposite.get(cm); if (hit?.base === c) return hit.canvas;
      const cl = wallCanvasFor(cm, 'cliff'); if (!cl) return c;
      const off = document.createElement('canvas'); off.width = c.width; off.height = c.height;
      const oc = off.getContext('2d'); oc.drawImage(c, 0, 0); oc.drawImage(cl, 0, 0, c.width, c.height);
      wallComposite.set(cm, { base: c, canvas: off });
      return off;
    }
    if (c || poly) return c;
  }
  return cm?.count ? wallCanvasFor(cm, 'cliff') : null;
}
function wallCanvasFor(m, kind = 'brush') {
  if (!m?.shape || !m?.data) return null;
  const polygonMode = kind === 'polygon', itemsMode = kind === 'items';
  const hit = wallCache.get(m); if (hit && hit.kind === kind) return hit.canvas;
  const sm = sampleMatrix(m); if (!sm) return null;
  const off = document.createElement('canvas'); off.width = sm.cols; off.height = sm.rows;
  const oc = off.getContext('2d'), img = oc.createImageData(sm.cols, sm.rows), d = img.data;
  let any = false;
  for (let i = 0; i < sm.data.length; i++) {
    const v = sm.data[i]; if (!v) continue;
    any = true;
    if (itemsMode) { d[i * 4] = 85; d[i * 4 + 1] = 230; d[i * 4 + 2] = 165; d[i * 4 + 3] = 230; }
    else if (polygonMode) {
      if (v < 0) { d[i * 4] = 80; d[i * 4 + 1] = 225; d[i * 4 + 2] = 235; d[i * 4 + 3] = 120; }
      else { d[i * 4] = 255; d[i * 4 + 1] = 255; d[i * 4 + 2] = 255; d[i * 4 + 3] = Math.min(110, 26 * v); }
    } else if (v === 2) { d[i * 4] = 80; d[i * 4 + 1] = 225; d[i * 4 + 2] = 235; d[i * 4 + 3] = 170; }
    else { d[i * 4] = 245; d[i * 4 + 1] = 172; d[i * 4 + 2] = 66; d[i * 4 + 3] = 215; }
  }
  if (!any) { wallCache.set(m, { canvas: null, kind }); return null; }
  oc.putImageData(img, 0, 0);
  wallCache.set(m, { canvas: off, kind });
  return off;
}

/* ------------------------------------------------------------------ 渲染：视图 */
/* ------------------------------------------------------------------ 3.38.0：潮水退去的地形显影
 * 恢复 / 导入 / 采用一张地图时，画面从一片水面开始，水位逐级下降：先露出山顶，再到高地、平原，最后是海岸，水线处带一道浅色泡沫。
 * 只叠在已画好的地形上面（≤220 格的采样网格，约 4 万格 / 帧），结束即丢弃，不改动任何数据；
 * 「生成过程动画」关闭或系统要求减少动态效果时不播放；快速生成自带过程帧，两者不会叠加。 */
const TIDE_MS = 950;
let tide = null;
function startTide(s) {
  tide = null;
  if (!S.animate || reduceMotion()) return;
  const sm = sampleMatrix(terrainMatrix(s), 220); if (!sm) return;
  let mx = 1; for (const v of sm.data) if (v > mx) mx = v;
  const cv = document.createElement('canvas'); cv.width = sm.cols; cv.height = sm.rows;
  const ctx = cv.getContext('2d'), lv = new Float32Array(sm.data.length);
  for (let i = 0; i < lv.length; i++) { const v = sm.data[i]; lv[i] = v <= 0 ? -1 : (v - 1) / Math.max(1, mx - 1) * 0.94 + ((Math.imul(i ^ (i >>> 7), 2654435761) >>> 16) & 255) / 255 * 0.06; } // 末尾是散列噪声，让水线参差
  tide = { snap: s, t0: performance.now(), lv, cv, ctx, img: ctx.createImageData(sm.cols, sm.rows), water: THEME_PALETTES[paletteId(s)].water };
}
function drawTide(ctx, rows, cols, now) {
  if (!tide) return false;
  const k = (now - tide.t0) / TIDE_MS;
  if (k >= 1 || tide.snap !== S.snapshot) { tide = null; return false; }
  const level = 1.02 - 1.14 * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2), d = tide.img.data, [w0, w1] = tide.water, sea = clamp(1.25 - k * 1.25, 0, 1);
  for (let i = 0; i < tide.lv.length; i++) {
    const v = tide.lv[i], j = i * 4;
    if (v < 0) { d[j] = liftColor(w1[0]); d[j + 1] = liftColor(w1[1]); d[j + 2] = liftColor(w1[2]); d[j + 3] = 150 * sea; continue; } // 原本就是水：由深转为本色
    const over = level - v;
    if (over <= 0) { const foam = clamp(1 + over / 0.07, 0, 1); d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = foam * 130; continue; }
    const q = clamp(over * 1.6, 0, 1);
    d[j] = liftColor(w0[0] + (w1[0] - w0[0]) * q); d[j + 1] = liftColor(w0[1] + (w1[1] - w0[1]) * q); d[j + 2] = liftColor(w0[2] + (w1[2] - w0[2]) * q); d[j + 3] = 255;
  }
  tide.ctx.putImageData(tide.img, 0, 0);
  drawImageLayer(ctx, tide.cv, rows, cols);
  return true;
}
let renderQueued = false, renderFrameId = 0;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  renderFrameId = requestAnimationFrame(() => { renderQueued = false; renderFrameId = 0; renderMap(); });
}
/** 主题切换等需要立即同步画布的场景：撤销排队帧再重绘，避免紧接着重复绘制一次。 */
function renderMapImmediately() {
  if (renderQueued && renderFrameId) cancelAnimationFrame(renderFrameId);
  renderQueued = false; renderFrameId = 0;
  renderMap();
}
function fitCanvas() {
  const c = $('map'), rect = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.floor(rect.width * dpr)), h = Math.max(1, Math.floor(rect.height * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return [rect, dpr];
}
function viewInsets() {
  const panel = $('mapPanel').getBoundingClientRect();
  const tb = document.querySelector('.toolbar').getBoundingClientRect();
  const narrow = panel.width < 560;
  return {
    top: Math.max(12, tb.bottom - panel.top + 12),
    bottom: narrow ? 64 : 56,
    left: $('toolPalette').hidden ? 16 : (narrow ? 16 : 76),
    right: narrow ? 16 : 64
  };
}
function fitView(animate = false) {
  const [rows, cols] = dims(); if (!rows || !cols) { scheduleRender(); return; }
  const rect = $('map').getBoundingClientRect(), ins = viewInsets();
  const aw = Math.max(40, rect.width - ins.left - ins.right), ah = Math.max(40, rect.height - ins.top - ins.bottom);
  const z = clamp(Math.min(aw / cols, ah / rows), 0.05, 40);
  const x = ins.left + (aw - cols * z) / 2, y = ins.top + (ah - rows * z) / 2;
  S.view.fitted = true;
  if (animate) animateViewTo(x, y, z); else { stopViewAnim(); S.view.zoom = z; S.view.x = x; S.view.y = y; scheduleRender(); }
}
let viewAnim = null;
/** 3.36.0 修复：用户开始拖动 / 滚轮 / 双指 / 点小地图时立即停掉正在播放的视图动画；旧版动画会继续写视图，把用户的操作盖掉 */
function stopViewAnim() { if (viewAnim) { cancelAnimationFrame(viewAnim); viewAnim = null; } }
function animateViewTo(x, y, zoom, dur = 280) {
  stopViewAnim();
  if (reduceMotion()) { S.view.zoom = zoom; S.view.x = x; S.view.y = y; scheduleRender(); return; }
  const from = { ...S.view }, t0 = performance.now();
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    S.view.zoom = from.zoom + (zoom - from.zoom) * e;
    S.view.x = from.x + (x - from.x) * e;
    S.view.y = from.y + (y - from.y) * e;
    renderMap();
    if (k < 1) viewAnim = requestAnimationFrame(tick);
  };
  viewAnim = requestAnimationFrame(tick);
}
function zoomAt(factor, mx, my, animate = true) {
  const r = $('map').getBoundingClientRect();
  if (mx == null) { mx = r.width / 2; my = r.height / 2; }
  const old = S.view.zoom, next = clamp(old * factor, 0.05, 40);
  const ux = (mx - S.view.x) / old, uy = (my - S.view.y) / old;
  S.view.fitted = false;
  if (animate) animateViewTo(mx - ux * next, my - uy * next, next, 160);
  else { stopViewAnim(); S.view.zoom = next; S.view.x = mx - ux * next; S.view.y = my - uy * next; scheduleRender(); }
}
function cellFromPoint(clientX, clientY) {
  const r = $('map').getBoundingClientRect(), [rows, cols] = dims();
  if (!rows || !cols) return null;
  const x = (clientX - r.left - S.view.x) / S.view.zoom, y = (clientY - r.top - S.view.y) / S.view.zoom;
  return { row: Math.floor(y), col: Math.floor(x), x, y };
}
function validCell(p) { const [rows, cols] = dims(); return !!p && p.row >= 0 && p.col >= 0 && p.row < rows && p.col < cols; }
const toScreen = (r, c) => [S.view.x + (c + 0.5) * S.view.zoom, S.view.y + (r + 0.5) * S.view.zoom];

/* ------------------------------------------------------------------ 渲染：主画布 */
function cssVar(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
let canvasBg = '#050b14';
let canvasClear = false; // 3.16.0：动态主题下画布透明清屏，露出下面的 .theme-fx 背景图层（地图本身仍铺 canvasBg 底色，见 drawFrame）
function paintBackground(ctx, w, h) {
  if (canvasClear) { ctx.clearRect(0, 0, w, h); return; }
  ctx.fillStyle = canvasBg; ctx.fillRect(0, 0, w, h);
}
function drawImageLayer(ctx, canvas, rows, cols, alpha = 1) {
  if (!canvas) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, S.view.x, S.view.y, cols * S.view.zoom, rows * S.view.zoom);
  ctx.restore();
}
function drawFrame(ctx, rows, cols) {
  // 地图边框 + 柔和投影
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18;
  ctx.fillStyle = canvasBg;
  ctx.fillRect(S.view.x, S.view.y, cols * S.view.zoom, rows * S.view.zoom);
  ctx.restore();
}
function drawResources(ctx, positions, now = performance.now()) {
  const z = S.view.zoom, hollow = tileScene.shown && z >= 7, s0 = hollow ? z * 2.2 : clamp(z * 1.3, 3, 9); // 3.36.0：实景放大后改成空心菱形框，露出资源池贴图
  ctx.save();
  ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(6,40,26,.85)';
  let animating = false;
  for (const [r, c] of positions || []) {
    const [x, y] = toScreen(r, c);
    const isNear = S.nearResKeys.has(keyOf([r, c]));
    let s = s0, dy = 0, alpha = 1;
    // 3.9.0：近家资源点新放置时的「掉落」动效——从上方淡入落下，380ms ease-out
    const t0 = resPop.get(keyOf([r, c]));
    if (t0 !== undefined) {
      const k = (now - t0) / 380;
      if (k >= 1) resPop.delete(keyOf([r, c]));
      else { const e = 1 - Math.pow(1 - k, 3); dy = (1 - e) * -14; alpha = e; animating = true; }
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = isNear ? '#7cf0c0' : '#55e6a5';
    ctx.beginPath(); ctx.moveTo(x, y - s + dy); ctx.lineTo(x + s, y + dy); ctx.lineTo(x, y + s + dy); ctx.lineTo(x - s, y + dy); ctx.closePath();
    if (hollow) { ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); continue; }
    ctx.fill(); ctx.stroke();
    if (isNear && z > 1.4) { // 近家资源点加一圈细描边，和引擎随机放置的区分开（纯视觉提示，不影响导出）
      ctx.save(); ctx.globalAlpha = alpha * 0.85; ctx.strokeStyle = 'rgba(55,211,155,.9)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y + dy, s + 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  return animating;
}
/* 3.9.0：选中出生点时，画出它的「近家资源范围」10–20 格圈——内圈=最小距离、外圈=最大距离，中间环带呼吸发光，
 * 提示「资源点会落在这个环带里」。纯提示性图层，不影响任何判定逻辑。 */
function drawNearResRange(ctx, now) {
  if (!S.layers.nearRes || S.selectedSpawn < 0 || !S.nearRes.enabled) return false;
  const p = currentSpawns(); if (S.selectedSpawn >= p.length) return false;
  const [x, y] = toScreen(...p[S.selectedSpawn]), z = S.view.zoom;
  const rMin = S.nearRes.min * z, rMax = S.nearRes.max * z;
  if (rMax < 8) return false; // 缩得太小时圈挤在一起，不画，避免糊成一团
  if (reduceMotion()) now = 0;
  const pulse = 0.5 + 0.5 * Math.sin(now / 900);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, rMax, 0, Math.PI * 2); ctx.arc(x, y, rMin, 0, Math.PI * 2, true);
  ctx.fillStyle = `rgba(55,211,155,${0.05 + 0.04 * pulse})`; ctx.fill('evenodd');
  ctx.setLineDash([6, 5]); ctx.lineDashOffset = -(now / 60) % 11;
  ctx.strokeStyle = `rgba(55,211,155,${0.55 + 0.25 * pulse})`; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, rMin, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rMax, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  return true;
}
function spawnRadius() { return clamp(S.view.zoom * 1.8, 6, 13); }
function drawSpawns(ctx, now) {
  let p = currentSpawns(); if (!p.length) return false;
  const R0 = spawnRadius();
  let animating = false;
  const tw = spawnTweenPositions(p); if (tw) { p = tw; animating = true; } // 3.20.0：公平度微调的移动补间
  ctx.save();
  // 3.3.0：选中出生点时画出它的对位玩家（交替模式下 1↔2、3↔4…）连线，直观检查镜像对手是否正确
  const sel = S.selectedSpawn;
  if (sel >= 0 && sel < p.length && $('slotOrder').value === 'alternate' && !isFFA()) { // 3.20.0：FFA 没有「对位玩家」
    const mate = sel ^ 1;
    if (mate < p.length) {
      const [x1, y1] = toScreen(...p[sel]), [x2, y2] = toScreen(...p[mate]);
      ctx.save(); ctx.setLineDash([7, 6]); ctx.lineDashOffset = -(now / 40) % 13;
      ctx.strokeStyle = 'rgba(255,212,92,.75)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    }
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(clamp(R0 * 1.1, 8, 13))}px system-ui,sans-serif`;
  p.forEach((q, i) => {
    if (drag?.type === 'spawn' && drag.index === i && drag.target && !drag.cancelled) return;
    const [x, y] = toScreen(q[0], q[1]);
    const team = teamOf(q, i);
    // 弹出动画（easeOutBack，360ms）
    let R = R0;
    const t0 = spawnPop.get(keyOf(q));
    if (t0 !== undefined) {
      const k = (now - t0) / 360;
      if (k >= 1) spawnPop.delete(keyOf(q));
      else { const c1 = 1.70158, c3 = c1 + 1, e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); R = Math.max(0.5, R0 * e); animating = true; }
    }
    if (i === S.selectedSpawn) {
      const t = reduceMotion() ? 0.15 : (now % 1400) / 1400;
      ctx.beginPath(); ctx.arc(x, y, R + 4 + t * 12, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,212,92,${0.75 * (1 - t)})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (tileScene.shown && S.view.zoom >= 12) { // 3.36.0：实景放大后改为描边圈 + 编号角标，露出指挥中心图标
      const rr = S.view.zoom * 1.05, bx = x + rr * 0.78, by = y - rr * 0.78;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke(); ctx.lineWidth = 2.2; ctx.strokeStyle = teamColor(team); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fillStyle = '#f2b829'; ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#3a2600'; ctx.fillText(String(i + 1), bx, by + 0.5);
      return;
    }
    ctx.beginPath(); ctx.arc(x, y + 1.5, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, 1, x, y, R);
    g.addColorStop(0, '#fff3b8'); g.addColorStop(1, '#f2b829');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = teamColor(team); ctx.stroke();
    if (R >= 6) { ctx.fillStyle = '#3a2600'; ctx.fillText(String(i + 1), x, y + 0.5); }
  });
  // 选中点标签：玩家号 / team / 队伍
  if (sel >= 0 && sel < p.length) {
    const rt = S.layers.routes ? routeCache?.routes?.find(r => r.i === sel) : null;
    const [x, y] = toScreen(...p[sel]), label = `玩家 ${sel + 1} · team ${sel} · ${teamLabel(teamOf(p[sel], sel))}${rt ? ` · 接敌 ${Math.round(rt.d)} 格` : ''}`;
    ctx.font = '600 11px system-ui,sans-serif';
    const w = ctx.measureText(label).width + 14, h = 20, bx = x - w / 2, by = y - (tileScene.shown && S.view.zoom >= 12 ? S.view.zoom * 1.05 + 6 : R0) - h - 8;
    ctx.fillStyle = 'rgba(10,16,28,.86)'; ctx.strokeStyle = teamColor(teamOf(p[sel], sel)); ctx.lineWidth = 1.2;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, w, h, 6); else ctx.rect(bx, by, w, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, by + h / 2 + 0.5);
  }
  ctx.restore();
  return animating;
}
function drawDragGhost(ctx) {
  if (drag?.type !== 'spawn' || !drag.target || drag.cancelled) return;
  const sp = currentSpawns(), src = sp[drag.index]; if (!src) return;
  const R = spawnRadius(), to = [drag.target.row, drag.target.col];
  // 3.36.0：联动时同时预览镜像玩家的去向；任一处不合法则全部标红（松手也不会移动）
  const list = [{ i: drag.index, to }, ...(drag.link ? mirrorMates(drag.index, to, sp) : [])];
  const ok = list.every(m => spawnCellValid(S.snapshot, m.to[0], m.to[1]));
  ctx.save();
  list.forEach((m, k) => {
    const [ox, oy] = toScreen(...sp[m.i]), [x, y] = toScreen(...m.to);
    ctx.globalAlpha = k ? 0.75 : 1;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = k ? 0.65 : 0.9;
    ctx.beginPath(); ctx.arc(x, y, k ? R : R + 2, 0, Math.PI * 2);
    ctx.fillStyle = ok ? 'rgba(255,212,92,.9)' : 'rgba(255,90,90,.85)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = ok ? '#fff' : '#ffd0d0'; ctx.stroke();
  });
  ctx.restore();
}
/* 与 Rust get_mirrored_positions 完全一致的镜像（画笔按地图对称方式自动镜像） */
function engineMirrors(r, c, rows, cols, m) {
  const out = [[r, c]];
  if (m === 'horizontal') out.push([rows - 1 - r, c]);
  else if (m === 'vertical') out.push([r, cols - 1 - c]);
  else if (m === 'diagonal1' && r < cols && c < rows) out.push([c, r]);
  else if (m === 'diagonal2' && c < rows && r < cols) out.push([rows - 1 - c, cols - 1 - r]);
  else if (m === 'both') out.push([rows - 1 - r, c], [r, cols - 1 - c], [rows - 1 - r, cols - 1 - c]);
  return out;
}
/* 3.2.0：画笔预览改为与引擎一致的方形笔刷，并同时预览镜像笔画（旧版只画圆点、不显示镜像，松手后才发现另一侧也被画上） */
function drawBrushPreview(ctx) {
  if (drag?.type !== 'paint' || drag.cancelled || !drag.points?.length) return;
  const z = S.view.zoom, rad = Math.floor(S.brushSize / 2), side = (rad * 2 + 1) * z;
  const [rows, cols] = dims(), m = S.snapshot?.meta?.mirroring || 'none';
  ctx.save();
  ctx.fillStyle = S.brushErasing ? 'rgba(255,255,255,.30)' : S.brushValue === 2 ? 'rgba(80,225,235,.5)' : 'rgba(245,172,66,.6)';
  ctx.beginPath();
  const pts = drag.points.length > 4000 ? drag.points.filter((_, i) => i % 2 === 0) : drag.points;
  for (const [r, c] of pts) {
    for (const [mr, mc] of engineMirrors(r, c, rows, cols, m)) {
      ctx.rect(S.view.x + (mc - rad) * z, S.view.y + (mr - rad) * z, Math.max(2, side), Math.max(2, side));
    }
  }
  ctx.fill();
  ctx.restore();
}
function drawHover(ctx) {
  if (!hoverCell || !validCell(hoverCell) || drag) return;
  const z = S.view.zoom;
  ctx.save();
  if (S.tool === 'brush') {
    const rad = Math.floor(S.brushSize / 2), side = Math.max(4, (rad * 2 + 1) * z);
    ctx.strokeStyle = S.brushErasing ? 'rgba(255,255,255,.8)' : S.brushValue === 2 ? 'rgba(80,225,235,.9)' : 'rgba(245,172,66,.9)';
    ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]);
    ctx.strokeRect(S.view.x + (hoverCell.col - rad) * z + 0.5, S.view.y + (hoverCell.row - rad) * z + 0.5, side - 1, side - 1);
    ctx.setLineDash([]);
  } else if (z >= 4 && (S.tool === 'cc' || S.tool === 'resource' || S.tool === 'polygon')) {
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
    ctx.strokeRect(S.view.x + hoverCell.col * z + 0.5, S.view.y + hoverCell.row * z + 0.5, z - 1, z - 1);
  }
  ctx.restore();
}
function drawPolygons(ctx) {
  const all = [...S.polygons]; if (S.drawingPolygon) all.push(S.drawingPolygon);
  const z = S.view.zoom;
  for (const p of all) {
    if (!p.vertices.length) continue;
    const sel = p.id === S.selectedPolygonId, dv = drag?.type === 'vertex' && !drag.cancelled && drag.target && drag.vertex.id === p.id ? drag : null;
    const vs = dv ? p.vertices.map((v, i) => i === dv.vertex.i ? [dv.target.row, dv.target.col] : v) : p.vertices, hot = dv ? dv.vertex.i : !drag && hoverVertex?.id === p.id ? hoverVertex.i : -1; // 3.40.0：拖动中的预览
    ctx.beginPath();
    vs.forEach(([r, c], i) => { const [x, y] = toScreen(r, c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    if (p === S.drawingPolygon && hoverCell && validCell(hoverCell)) { const [x, y] = toScreen(hoverCell.row, hoverCell.col); ctx.lineTo(x, y); }
    if (p.closed && p.vertices.length > 2) { ctx.closePath(); ctx.fillStyle = sel ? 'rgba(66,153,225,.16)' : 'rgba(45,212,191,.08)'; ctx.fill(); }
    ctx.strokeStyle = sel ? '#58a6ff' : '#37d39b'; ctx.lineWidth = clamp(z * 0.18, 1.5, 5); ctx.stroke();
    for (let i = 0; i < p.vertices.length; i++) {
      const [r, c] = vs[i], [x, y] = toScreen(r, c);
      if (p.closed && p.edgeGaps?.[i]) {
        const [x2, y2] = toScreen(...vs[(i + 1) % vs.length]);
        ctx.save(); ctx.strokeStyle = '#ffbd5a'; ctx.lineWidth = clamp(z * 0.22, 2, 6); ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
      }
      if (sel && S.selectedEdgeIndex === i && p.closed) {
        const [x2, y2] = toScreen(...vs[(i + 1) % vs.length]);
        ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = clamp(z * 0.3, 3, 7); ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = i === 0 ? '#ffd45c' : sel ? '#58a6ff' : '#37d39b';
      ctx.beginPath(); ctx.arc(x, y, clamp(z * 0.35, 3, 7) + (i === hot ? 3 : 0), 0, Math.PI * 2); ctx.fill();
      if (i === hot) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    }
  }
}
/* 3.38.0：自适应网格 + 坐标标尺。旧版缩放低于 4× 时直接不画，开着「网格」却什么都看不到（200 格以上的地图一打开就是这样）。
 * 现在按缩放自动选格距：细线间隔不小于 8 像素、主线不小于 56 像素；主线对应的行号 / 列号标在地图上边和左边（与状态栏坐标一致，从 1 起）。 */
const GRID_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const gridSteps = z => { const at = px => GRID_STEPS.find(s => s * z >= px) || 500; let minor = at(8), major = at(56); while (major % minor) minor = GRID_STEPS[GRID_STEPS.indexOf(minor) - 1] || 1; return { minor, major }; };
function drawGrid(ctx, rows, cols) {
  if (!S.layers.grid) return;
  const z = S.view.zoom, r = $('map').getBoundingClientRect(), { minor, major } = gridSteps(z);
  const c0 = clamp(Math.floor(-S.view.x / z), 0, cols), c1 = clamp(Math.ceil((r.width - S.view.x) / z), 0, cols);
  const r0 = clamp(Math.floor(-S.view.y / z), 0, rows), r1 = clamp(Math.ceil((r.height - S.view.y) / z), 0, rows);
  const X = c => Math.round(S.view.x + c * z) + 0.5, Y = q => Math.round(S.view.y + q * z) + 0.5;
  const lines = step => {
    ctx.beginPath();
    for (let c = Math.ceil(c0 / step) * step; c <= c1; c += step) { ctx.moveTo(X(c), Y(r0)); ctx.lineTo(X(c), Y(r1)); }
    for (let q = Math.ceil(r0 / step) * step; q <= r1; q += step) { ctx.moveTo(X(c0), Y(q)); ctx.lineTo(X(c1), Y(q)); }
    ctx.stroke();
  };
  ctx.save(); ctx.lineWidth = 1;
  if (minor < major) { ctx.strokeStyle = 'rgba(255,255,255,.10)'; lines(minor); }
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2; lines(major); ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 1; lines(major);
  // 标尺：贴着地图边；边缘滚出画面时停在可见区域内
  const ins = viewInsets(), top = clamp(S.view.y - 9, ins.top - 2, r.height - 12), left = clamp(S.view.x - 15, ins.left + 6, r.width - 20);
  ctx.font = '600 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tag = (t, x, y) => { const w = ctx.measureText(t).width + 8; ctx.fillStyle = 'rgba(10,16,28,.78)'; roundRectPath(ctx, x - w / 2, y - 7, w, 14, 4); ctx.fill(); ctx.fillStyle = '#dbe7ff'; ctx.fillText(t, x, y + 0.5); };
  for (let n = Math.max(major, Math.ceil((c0 + 1) / major) * major); n <= c1; n += major) { const x = S.view.x + (n - 0.5) * z; if (x > left + 14 && x < r.width - 8) tag(String(n), x, top); }
  for (let n = Math.max(major, Math.ceil((r0 + 1) / major) * major); n <= r1; n += major) { const y = S.view.y + (n - 0.5) * z; if (y > top + 12 && y < r.height - 8) tag(String(n), left, y); }
  ctx.restore();
}
/* ------------------------------------------------------------------ 3.36.0：实景贴图
 * 用 TMX 自带的贴图把画布画成游戏里的样子（渲染器见 tile-view.js）。画的是 S.lastTmx，也就是导出时写出去的那一份：
 *   · 地形 / 墙体 / 资源在生成 TMX 之后又被改过（tmxDirty），或分步编辑还没走到「完成地图」时，TMX 与画布不是同一张图，自动退回色块；
 *   · 出生点图标按界面上的实时位置画，不等 TMX 写回；
 *   · 场景与快照绑定（snap），换地图的瞬间不会把旧贴图盖到新地形上。 */
const tileScene = { scene: null, tmx: null, snap: 0, job: null, failed: null, revealAt: 0, shown: false, units: [], picture: null };
const tilesUsable = () => !!S.snapshot && !!S.lastTmx && !S.tmxDirty && !mapUnfinished();
const tilesCurrent = () => !!tileScene.scene && tileScene.snap === snapId(S.snapshot);
async function readTileLayers(tmx) {
  const xml = new TextDecoder().decode(tmx), head = tmxHeadXml(xml);
  const G = await readLayerByName(xml, 'Ground'); if (!G) throw new Error('找不到 Ground 图层');
  const I = await readLayerByName(xml, 'Items'), U = await readLayerByName(xml, 'Units'), cc = buildCcMap(head), units = [];
  // 指挥中心按实时出生点画，这里只收建造者等其他单位
  if (U) for (let i = 0; i < U.cells.length; i++) { const g = U.cells[i] & 0x1fffffff; if (g && !cc.isCc(g)) units.push([(i / G.cols) | 0, i % G.cols, U.cells[i]]); }
  return { rows: G.rows, cols: G.cols, ground: G.cells, items: I?.cells || null, units, tilesets: await TileView.loadTilesets(head) };
}
/** 让场景跟上 S.lastTmx；同一时刻只跑一个任务。返回场景是否可用 */
async function ensureTiles() {
  for (let i = 0; i < 4 && tilesUsable(); i++) {
    if (tilesCurrent() && tileScene.tmx === S.lastTmx) return true;
    if (tileScene.failed === S.lastTmx) return false;
    if (tileScene.job) { await tileScene.job; continue; }
    const tmx = S.lastTmx, snap = S.snapshot;
    tileScene.job = (async () => {
      try {
        const o = await readTileLayers(tmx), [rows, cols] = dimsOf(snap);
        if (S.snapshot !== snap) return;
        if (o.rows !== rows || o.cols !== cols) throw new Error('贴图尺寸与地图不一致');
        if (tilesCurrent()) tileScene.scene.update(o);
        else {
          const scene = TileView.create(o);
          if (scene.coverage() < 0.5) throw new Error('这份 TMX 没有内嵌贴图');
          tileScene.scene?.clear(); tileScene.scene = scene; tileScene.revealAt = 0;
        }
        tileScene.tmx = tmx; tileScene.snap = snapId(snap); tileScene.picture = null;
      } catch (e) {
        tileScene.failed = tmx; console.warn('实景贴图不可用', e);
        if (S.layers.tiles) toast(`无法显示实景：${e.message}，已改用色块地形`, 'warn', 4200);
      }
    })();
    try { await tileScene.job; } finally { tileScene.job = null; }
  }
  return tilesCurrent() && tileScene.tmx === S.lastTmx;
}
/** 实景的显现进度：从画布中央向外擦亮；新地图与刚打开图层时各播放一次 */
const TILE_REVEAL_MS = 820;
function tileReveal(now) {
  if (!tilesUsable()) return 0;
  if (!tilesCurrent() || tileScene.tmx !== S.lastTmx) { if (!tileScene.job && tileScene.failed !== S.lastTmx) ensureTiles().then(scheduleRender); if (!tilesCurrent()) return 0; }
  if (!tileScene.revealAt) tileScene.revealAt = S.animate && !reduceMotion() ? now : -1;
  return tileScene.revealAt < 0 ? 1 : clamp((now - tileScene.revealAt) / TILE_REVEAL_MS, 0.001, 1);
}
function drawTiles(ctx, rect, dpr, rows, cols, k) {
  const v = S.view, z = v.zoom, scene = tileScene.scene;
  let cx = 0, cy = 0, R = 0;
  if (k < 1) {
    const x0 = Math.max(0, v.x), y0 = Math.max(0, v.y), x1 = Math.min(rect.width, v.x + cols * z), y1 = Math.min(rect.height, v.y + rows * z);
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; R = Math.hypot(x1 - x0, y1 - y0) / 2 * (1 - Math.pow(1 - k, 2.4));
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, R), 0, Math.PI * 2); ctx.clip();
  }
  const pending = scene.draw(ctx, v, rect.width, rect.height, dpr);
  if (z >= 5) {
    if (!S.unitsDirty) for (const [r, c, g] of scene.units) scene.drawTile(ctx, g, v.x + c * z, v.y + r * z, z);
    const cc = ccMapFor(); currentSpawns().forEach(([r, c], i) => { const g = i < cc.capacity ? cc.gidForTeam(i) : 0; if (g) scene.drawTile(ctx, g, v.x + c * z, v.y + r * z, z); });
  }
  if (k < 1) {
    ctx.restore();
    // 擦亮边缘：一圈亮线随半径变淡，只画在地图范围内
    ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, cols * z, rows * z); ctx.clip();
    ctx.globalAlpha = 1 - k; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,212,92,.35)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff3c4'; ctx.stroke(); ctx.restore();
  }
  return pending || k < 1;
}
/** 小地图 / 海报用的缩小版实景；不可用时返回 null */
function tilePicture() { return tilesCurrent() && tilesUsable() ? tileScene.picture || tileScene.scene.baseCanvas() : null; }
async function prepareTilePicture() {
  if (!(await ensureTiles()) || tileScene.picture) return;
  const s = tileScene.scene, tmx = tileScene.tmx, T = Math.max(s.rows, s.cols) <= 300 ? 4 : 1, cv = await s.full(T);
  if (tileScene.tmx === tmx) tileScene.picture = cv;
}
function setTilesLayer(on, { quiet = false } = {}) {
  S.layers.tiles = !!on; tileScene.revealAt = 0; if (!on) tileScene.shown = false;
  for (const id of ['layerTiles', 'tilesBtn']) $(id)?.classList.toggle('active', S.layers.tiles);
  $('tilesBtn')?.setAttribute('aria-pressed', String(S.layers.tiles)); syncLayerAria('layerTiles');
  $('mapPanel')?.classList.toggle('tiles-on', S.layers.tiles);
  if (on && !S.layers.terrain) $('layerTerrain').click();
  if (!quiet) {
    if (on && S.snapshot && !tilesUsable()) toast(S.tmxDirty ? '地图在生成 TMX 之后又改过，点「完成地图并生成 TMX」后显示实景' : '完成地图并生成 TMX 后即可显示实景', 'info', 4200);
    else setStatus(on ? '实景贴图：与游戏内看到的地形、悬崖、资源一致' : '已切回色块地形');
    try { localStorage.setItem('tmx_tiles_seen', '1'); } catch { }
    $('tilesBtn')?.classList.remove('is-new');
  }
  queuePrefs(); scheduleRender();
}
/** 导出整张实景大图（最长边不超过 4096，每格最多 20 像素） */
async function exportTilesImage() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  await locked(async () => {
    if (!(await prepareTmxForExport())) return;
    try {
      busy(true, '正在渲染实景大图…', '', 0, { cancellable: false });
      if (!(await ensureTiles())) { toast('这份 TMX 没有内嵌贴图，无法导出实景图', 'warn', 4200); return; }
      const s = tileScene.scene, T = clamp(Math.floor(4096 / Math.max(s.rows, s.cols)), 1, 20);
      const cv = await s.full(T, k => busy(true, '正在渲染实景大图…', '', Math.round(k * 90), { cancellable: false })), ctx = cv.getContext('2d');
      if (T >= 4) {
        for (const [r, c, g] of s.units) s.drawTile(ctx, g, c * T, r * T, T);
        const cc = ccMapFor(); currentSpawns().forEach(([r, c], i) => { const g = i < cc.capacity ? cc.gidForTeam(i) : 0; if (g) s.drawTile(ctx, g, c * T, r * T, T); });
      }
      busy(true, '正在渲染实景大图…', '编码 PNG', 95, { cancellable: false });
      const blob = await canvasToPng(cv); if (!blob) throw new Error('无法编码 PNG');
      const w = cv.width, h = cv.height; cv.width = cv.height = 0;
      beginShareBatch();
      const name = `${exportBaseName()}_tiles.png`, r = await saveFile(new Uint8Array(await blob.arrayBuffer()), name, 'image/png');
      if (r.desktop) window.DesktopBridge.savedToast(r, `实景大图已保存：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `实景大图已保存：${r.name || name}（${w}×${h}）`, 'success', 4200, r.pending ? {} : shareAction());
    } catch (e) { toast('导出实景大图失败：' + e.message, 'error', 4200); }
    finally { busy(false); }
  });
}
let pulseLoop = 0;
function renderMap() {
  const c = $('map'), [rect, dpr] = fitCanvas(), ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintBackground(ctx, rect.width, rect.height);
  const now = performance.now();
  if (S.snapshot) {
    const [rows, cols] = dims();
    drawFrame(ctx, rows, cols);
    const fadeK = S.fadeStart ? clamp((now - S.fadeStart) / 380, 0, 1) : 1;
    const real = S.layers.terrain && S.layers.tiles ? tileReveal(now) : 0; // 0 = 不可用；0~1 = 正在显现；1 = 完全显示
    if (real < 1) {
      if (S.layers.terrain) drawImageLayer(ctx, baseCanvasFor(terrainMatrix() || getMatrix('id_matrix')), rows, cols, fadeK);
      if (S.layers.walls) drawImageLayer(ctx, wallLayerFor(), rows, cols, fadeK);
    }
    const tideOn = real <= 0 && S.layers.terrain && drawTide(ctx, rows, cols, now);
    const tilesPending = real > 0 && drawTiles(ctx, rect, dpr, rows, cols, real);
    tileScene.shown = real >= 1;
    let terrAnim = false;
    if (S.layers.territory) terrAnim = drawTerritory(ctx, rows, cols, fadeK);   // 3.6.0 领地图层
    if (S.layers.routes) drawRoutes(ctx, now);                                  // 3.7.0 接敌路线
    let symAnim = false;
    if (S.layers.symmetry) symAnim = drawSymmetry(ctx, rows, cols, fadeK);       // 3.19.0 对称检查
    const spotsPulse = S.layers.spots && drawSpots(ctx, rows, cols, now, fadeK);  // 3.20.0 落点热力（准星呼吸走下面 50ms 的节流循环，不占满帧率）
    drawGrid(ctx, rows, cols);
    drawPolygons(ctx);
    const nearRingShown = drawNearResRange(ctx, now);
    let resAnimating = false;
    if (S.layers.resources) resAnimating = drawResources(ctx, S.snapshot.resource_positions, now);
    drawBrushPreview(ctx);
    let popping = false;
    if (S.layers.spawns) { popping = drawSpawns(ctx, now); drawDragGhost(ctx); }
    drawHover(ctx);
    const pinging = drawPing(ctx, now);
    drawMeasure(ctx);
    drawProfileCursor(ctx); // 3.15.0：地形剖面光标
    drawLoupe(); // 3.17.0：触屏放大镜（复制本帧画面，必须在所有图层画完之后）
    if (fadeK < 1 || popping || terrAnim || resAnimating || symAnim || tilesPending || pinging || tideOn) scheduleRender(); else if (fadeK >= 1) S.fadeStart = 0;
    // 3.2.0：选中光环的循环重绘在页面不可见（App 切到后台）时暂停，避免持续耗电
    const calm = reduceMotion(), routesAnim = S.layers.routes && S.animate && !calm && routeCache?.routes?.length;
    // 3.38.0：系统开启「减少动态效果」时光圈画成静态，不再为它每 50ms 重绘整张画布
    if (((S.selectedSpawn >= 0 && S.layers.spawns && !calm) || routesAnim || (nearRingShown && !calm) || spotsPulse) && !document.hidden) { clearTimeout(pulseLoop); pulseLoop = setTimeout(scheduleRender, routesAnim && S.selectedSpawn < 0 ? 66 : 50); }
  }
  renderMinimap();
}

/* ------------------------------------------------------------------ 生成过程动画帧 */
let animTimer = null, animResolve = null;
function stopAnimation() { if (animTimer) { clearTimeout(animTimer); animTimer = null; } if (animResolve) { const r = animResolve; animResolve = null; r(); } }
function renderAnimFrame(f) {
  const c = $('map'), [rect, dpr] = fitCanvas(), ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintBackground(ctx, rect.width, rect.height);
  const [rows, cols] = dims(); if (!rows || !cols) return;
  drawFrame(ctx, rows, cols);
  // 修复：海岸线帧分辨率低于最终地图，旧实现按帧自身尺寸绘制导致图像缩在左上角
  drawImageLayer(ctx, baseCanvasFor(f.height), rows, cols);
  if (f.items) drawImageLayer(ctx, wallCanvasFor(f.items, 'items'), rows, cols, 0.9);
  if (f.units?.data) {
    const u = f.units, uc = u.shape[1], pts = [];
    for (let i = 0; i < u.data.length; i++) if (u.data[i] > 0) pts.push([(i / uc) | 0, i % uc]);
    ctx.save(); ctx.fillStyle = '#ffd45c';
    const sy = rows / u.shape[0], sx = cols / uc, R = spawnRadius();
    for (const [r, cc] of pts) { const [x, y] = toScreen(r * sy, cc * sx); ctx.beginPath(); ctx.arc(x, y, R * 0.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}
function playFrames(frames, label) {
  return new Promise(resolve => {
    stopAnimation();
    const total = frames.length; if (!total) { resolve(); return; }
    const delay = clamp(Math.round(1500 / total), 50, 220);
    let i = 0;
    animResolve = () => { busy(false); scheduleRender(); resolve(); };
    const tick = () => {
      renderAnimFrame(frames[i]); i++;
      busy(true, label, `生成过程预览 ${i}/${total}`, Math.round(i / total * 100), { skippable: true });
      if (i < total) animTimer = setTimeout(tick, delay);
      else { animTimer = null; const r = animResolve; animResolve = null; r?.(); }
    };
    tick();
  });
}
function pulseMap() { const el = $('mapPanel'); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }

/* ------------------------------------------------------------------ 小地图 */
function minimapGeom() {
  const [rows, cols] = dims();
  const s = Math.min(248 / cols, 248 / rows);
  return { rows, cols, s, ox: (256 - cols * s) / 2, oy: (256 - rows * s) / 2 };
}
function renderMinimap() {
  const mm = $('minimap'), ctx = mm.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 256, 256);
  const { rows, cols, s, ox, oy } = minimapGeom(); if (!rows || !cols) return;
  ctx.imageSmoothingEnabled = false;
  const base = tileScene.shown ? tileScene.scene.baseCanvas() : baseCanvasFor(terrainMatrix() || getMatrix('id_matrix'));
  if (base && S.layers.terrain) ctx.drawImage(base, ox, oy, cols * s, rows * s);
  else { ctx.fillStyle = '#16263e'; ctx.fillRect(ox, oy, cols * s, rows * s); }
  if (S.layers.resources) { ctx.fillStyle = '#55e6a5'; for (const [r, c] of S.snapshot?.resource_positions || []) ctx.fillRect(ox + c * s - 1.5, oy + r * s - 1.5, 3, 3); }
  if (S.layers.spawns) currentSpawns().forEach((q, i) => {
    ctx.beginPath(); ctx.arc(ox + (q[1] + 0.5) * s, oy + (q[0] + 0.5) * s, i === S.selectedSpawn ? 4.5 : 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd45c'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = teamColor(teamOf(q, i)); ctx.stroke();
  });
  const mr = $('map'), rw = mr.clientWidth || 300, rh = mr.clientHeight || 300;
  const vx = ox + (-S.view.x / S.view.zoom) * s, vy = oy + (-S.view.y / S.view.zoom) * s;
  const vw = (rw / S.view.zoom) * s, vh = (rh / S.view.zoom) * s;
  const x0 = clamp(vx, ox, ox + cols * s), y0 = clamp(vy, oy, oy + rows * s);
  const x1 = clamp(vx + vw, ox, ox + cols * s), y1 = clamp(vy + vh, oy, oy + rows * s);
  ctx.fillStyle = 'rgba(75,138,255,.12)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = '#6aa7ff'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
}
function minimapNavigate(e) {
  const { rows, cols, s, ox, oy } = minimapGeom(); if (!rows || !cols) return;
  const r = $('minimap').getBoundingClientRect();
  const cx = (e.clientX - r.left) * (256 / r.width), cy = (e.clientY - r.top) * (256 / r.height);
  const col = clamp((cx - ox) / s, 0, cols), row = clamp((cy - oy) / s, 0, rows);
  const mr = $('map');
  stopViewAnim();
  S.view.x = mr.clientWidth / 2 - col * S.view.zoom;
  S.view.y = mr.clientHeight / 2 - row * S.view.zoom;
  S.view.fitted = false;
  scheduleRender();
}

/* ------------------------------------------------------------------ 步骤条 */
function updateSteps(done = S.snapshot?.meta?.completed_step ?? -1) {
  const box = $('steps');
  box.innerHTML = '';
  STEP_NAMES.forEach((x, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'step' + (i <= done ? ' done' : '') + (i === S.step ? ' current' : '');
    d.innerHTML = `<i>${i <= done ? '✓' : i + 1}</i><span>${x}</span>`;
    d.title = x;
    d.style.setProperty('--d', `${i * 30}ms`);
    d.onclick = () => setStep(i);
    box.appendChild(d);
  });
  document.querySelectorAll('.editor-block').forEach(b => b.classList.toggle('current-block', Number(b.dataset.step) === S.step));
  const pg = $('stepProgress'); if (pg) pg.style.width = `${clamp((done + 1) / STEP_NAMES.length, 0, 1) * 100}%`;
}
function setStep(i, scroll = true) {
  S.step = clamp(i, 0, 5);
  if (S.mode === 'wizard') {
    let tool = STEP_TOOLS[S.step];
    if (tool === 'brush' && S.hillMode === 'polygon') tool = 'polygon';
    if (tool === 'cc' && $('ccManual') && !$('ccManual').classList.contains('active')) tool = 'pan';
    if (tool === 'resource' && $('resManual') && !$('resManual').classList.contains('active')) tool = 'pan';
    setTool(tool, false);
  }
  updateSteps();
  if (scroll) document.querySelector(`.editor-block[data-step="${S.step}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const TOOL_TIPS = {
  pan: '<b>拖动</b>平移 · <b>双指/滚轮</b>缩放 · <b>点出生点</b>选中 · <b>拖出生点</b>移动 · <b>右键/长按</b>删除',
  brush: '<b>拖动</b>绘制墙体 · <b>双指</b>平移缩放 · <b>中键</b>平移 · 画笔大小在侧栏调整',
  polygon: '<b>点击</b>添加顶点 · <b>点起点 / Enter</b>闭合 · <b>Backspace</b>退回一点 · <b>拖顶点</b>移动 · <b>点边</b>选择 · <b>Esc</b>取消',
  cc: '<b>点击</b>放置出生点（自动镜像） · <b>拖动</b>出生点移动 · <b>右键/长按</b>删除',
  resource: '<b>点击</b>放置资源点（自动镜像） · <b>右键/长按</b>删除附近资源'
};
function setTool(tool, fromUser = true) {
  if (fromUser && measure.on) setMeasure(false, { quiet: true }); // 3.14.0：选了别的工具就退出测距
  if (S.mode !== 'wizard') tool = 'pan';
  S.tool = tool;
  document.querySelectorAll('#toolPalette [data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === tool));
  $('legendTip').innerHTML = TOOL_TIPS[tool] || TOOL_TIPS.pan;
  $('map').dataset.tool = tool;
  if (fromUser) {
    if (tool === 'brush' || tool === 'polygon') { if ((tool === 'polygon') !== (S.hillMode === 'polygon')) (tool === 'polygon' ? $('polygonMode') : $('brushMode')).click(); S.step = 1; }
    if (tool === 'cc') { S.step = 3; $('ccManual').classList.add('active'); $('ccRandom').classList.remove('active'); }
    if (tool === 'resource') { S.step = 4; $('resManual').classList.add('active'); $('resRandom').classList.remove('active'); }
    updateSteps();
  }
  if (hoverVertex) { hoverVertex = null; $('map').classList.remove('on-vertex'); }
  if (tool !== 'polygon' && S.drawingPolygon) { S.drawingPolygon = null; updatePolygonInfo(); }
  scheduleRender();
}

/* ------------------------------------------------------------------ 测距工具（3.14.0 新增，快捷键 U）
 * 做图时经常要回答「这两个点到底多远」：近家资源是否在 10～20 格内、两个基地之间要走多远、绕路多不多。
 * 以前只能数格子。这里在画布上点两个点（或按住拖出一条线）即可得到：
 *   · 直线距离（格）；
 *   · 步行距离（格）：复用体检的通行网格与 8 邻接最短路（斜行 ×1.4，遇墙 / 悬崖 / 水域绕行），并画出实际走法；
 *   · 绕路比例：步行比直线多走了百分之多少；陆路不通时直接标「陆路不通」。
 * 点到出生点（16px 内）会自动吸附并显示玩家编号，资源点同理。再点一次空白处开始新的一次测量。 */
const measure = { on: false, a: null, b: null, walk: null, path: null, blocked: false, straight: 0, snap: 0, final: false }; // 3.15.0：final = 已完成一次测量（显示地形剖面）
let measureGridCache = null;
function measureGridFor() {
  const sn = S.snapshot; if (!sn) return null;
  const key = snapId(sn) + (getMatrix('cliff_mask', sn) ? 'c' : '');
  if (measureGridCache?.key === key) return measureGridCache.g;
  const g = buildGrid(sn, 420);
  measureGridCache = { key, g };
  return g;
}
/** 把屏幕点吸附到附近的出生点 / 资源点，返回 { r, c, label } */
function snapMeasurePoint(cell) {
  const rad = 16 / Math.max(S.view.zoom, 0.05);
  if (S.layers.spawns) {
    const sp = currentSpawns(); let best = -1, bd = rad;
    sp.forEach((q, i) => { const d = Math.hypot(q[0] - cell.row, q[1] - cell.col); if (d <= bd) { bd = d; best = i; } });
    if (best >= 0) return { r: sp[best][0], c: sp[best][1], label: `玩家 ${best + 1}` };
  }
  if (S.layers.resources) {
    let best = null, bd = Math.min(rad, 3);
    for (const q of S.snapshot?.resource_positions || []) { const d = Math.hypot(q[0] - cell.row, q[1] - cell.col); if (d <= bd) { bd = d; best = q; } }
    if (best) return { r: best[0], c: best[1], label: '资源点' };
  }
  return { r: cell.row, c: cell.col, label: '' };
}
function computeMeasure() {
  const m = measure; m.walk = null; m.path = null; m.blocked = false;
  if (!m.a || !m.b) return;
  m.straight = Math.hypot(m.a.r - m.b.r, m.a.c - m.b.c);
  const g = measureGridFor(); if (!g) return;
  const ka = snapToGrid(g, m.a.r, m.a.c), kb = snapToGrid(g, m.b.r, m.b.c);
  if (ka < 0 || kb < 0) { m.blocked = true; return; }
  const dist = costField(g, [ka]);
  if (dist[kb] === PATH_INF) { m.blocked = true; return; }
  m.walk = dist[kb] / 10 * g.scale;
  const pts = simplifyPath(g, tracePath(g, dist, kb));
  if (pts.length) { pts[0] = [m.b.r, m.b.c]; pts[pts.length - 1] = [m.a.r, m.a.c]; }
  m.path = pts;
}
function measureText() {
  const m = measure; if (!m.a || !m.b) return '';
  const names = m.a.label || m.b.label ? `${m.a.label || '起点'} → ${m.b.label || '终点'}：` : '';
  const walk = m.walk != null ? ` · 步行 ${Math.round(m.walk)} 格${m.walk > m.straight * 1.05 && m.straight > 0 ? `（绕路 +${Math.round((m.walk / m.straight - 1) * 100)}%）` : ''}` : m.blocked ? ' · 陆路不通' : '';
  return `${names}直线 ${m.straight.toFixed(1)} 格${walk}`;
}
function clearMeasurePoints() { measure.a = measure.b = measure.walk = measure.path = null; measure.blocked = false; measure.final = false; profileHover.t = -1; renderProfile(); }
function setMeasure(on, { quiet = false } = {}) {
  on = !!on && !!S.snapshot;
  if (measure.on === on) { if (!on) clearMeasurePoints(); return; }
  measure.on = on;
  if (!on) renderProfile();
  measure.snap = on ? snapId(S.snapshot) : 0; // 必须在开启时就记下当前快照：drawMeasure 以它判断「地图是否换了」，初始 0 会把第一帧渲染前的首个点误清除
  if (!on) clearMeasurePoints();
  const b = $('measureBtn'); if (b) { b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
  $('mapPanel').classList.toggle('measuring', on);
  if (on) {
    if (S.tool !== 'pan') setTool('pan', false);
    $('legendTip').innerHTML = '<b>测距</b>：依次点两个点，或按住拖出一条线 · 点出生点 / 资源点自动吸附 · <b>Esc</b> 退出';
    // 3.14.0：不用 Toast 提示——提示条盖在画布上沿，会吞掉用户开启后的第一下点击；底部提示条与状态栏已足够
    if (!quiet) setStatus('测距已开启：点两个点（或拖动画线），可量直线与步行距离');
  } else {
    $('legendTip').innerHTML = TOOL_TIPS[S.tool] || TOOL_TIPS.pan;
    if (!quiet) setStatus('已退出测距');
  }
  scheduleRender();
}
function measureTap(cell) {
  const pt = snapMeasurePoint(cell), m = measure;
  m.snap = snapId(S.snapshot);
  if (!m.a || (m.a && m.b)) { clearMeasurePoints(); m.a = pt; }
  else { m.b = pt; computeMeasure(); m.final = true; setStatus(measureText()); renderProfile(); }
  scheduleRender();
}
function measureDragTo(start, cell, final) {
  const m = measure;
  m.snap = snapId(S.snapshot);
  m.a = start; m.b = snapMeasurePoint(cell); m.final = !!final;
  if (final) { computeMeasure(); setStatus(measureText()); renderProfile(); }
  else { m.straight = Math.hypot(m.a.r - m.b.r, m.a.c - m.b.c); m.walk = null; m.path = null; m.blocked = false; }
  scheduleRender();
}
function drawMeasure(ctx) {
  const m = measure; if (!S.snapshot || (!m.on && !m.a)) return;
  const sid = snapId(S.snapshot);
  if (m.snap !== sid) { if (m.a) clearMeasurePoints(); m.snap = sid; }
  if (!m.a) return;
  const z = S.view.zoom, [ax, ay] = toScreen(m.a.r, m.a.c);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const dot = (x, y, ch, col) => {
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#0b1220'; ctx.font = '800 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x, y + 0.5);
  };
  const chip = (x, y, lines, accents) => {
    ctx.font = '700 12px system-ui,sans-serif';
    const tw = Math.max(...lines.map(t => ctx.measureText(t).width)) + 18, th = lines.length * 17 + 8;
    const rx = clamp(x - tw / 2, 6, Math.max(6, ctx.canvas.clientWidth - tw - 6)), ry = clamp(y - th - 12, 6, Math.max(6, ctx.canvas.clientHeight - th - 6));
    ctx.fillStyle = 'rgba(10,16,28,.9)'; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(rx, ry, tw, th, 10); else ctx.rect(rx, ry, tw, th); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    lines.forEach((t, i) => { ctx.fillStyle = accents[i] || '#fff'; ctx.fillText(t, rx + 9, ry + 4 + 8.5 + i * 17); });
  };
  if (!m.b) {
    // 只有起点：脉冲环提示再点一下
    const still = reduceMotion(), ph = still ? 0.3 : (performance.now() % 1200) / 1200; // 3.40.0：减少动态效果时画成静态，不再每 50ms 重绘整张画布
    ctx.beginPath(); ctx.arc(ax, ay, 8 + ph * 14, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,212,92,${(1 - ph) * 0.8})`; ctx.lineWidth = 2; ctx.stroke();
    dot(ax, ay, 'A', '#ffd45c');
    chip(ax, ay, [m.a.label ? `${m.a.label} · 再点一个点` : '再点一个点'], ['#ffd45c']);
    ctx.restore();
    if (!still && !document.hidden) { clearTimeout(pulseLoop); pulseLoop = setTimeout(scheduleRender, 50); }
    return;
  }
  const [bx, by] = toScreen(m.b.r, m.b.c);
  if (m.path && m.path.length > 1) {
    ctx.beginPath(); m.path.forEach(([r, c], i) => { const [x, y] = toScreen(r, c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
  ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]);
  dot(ax, ay, 'A', '#ffd45c'); dot(bx, by, 'B', '#55e6a5');
  const lines = [`直线 ${m.straight.toFixed(1)} 格`], acc = ['#ffffff'];
  if (m.walk != null) { lines.push(`步行 ${Math.round(m.walk)} 格${m.walk > m.straight * 1.05 && m.straight > 0 ? ` · 绕路 +${Math.round((m.walk / m.straight - 1) * 100)}%` : ''}`); acc.push('#ffd45c'); }
  else if (m.blocked) { lines.push('陆路不通'); acc.push('#ff8a8a'); }
  chip((ax + bx) / 2, (ay + by) / 2, lines, acc);
  ctx.restore();
}

/* ------------------------------------------------------------------ 画布手势状态机
 * 修复：旧实现在分步模式下只要处于画笔模式，任何单指拖动都会画墙（无法平移）；
 * 长按删除后抬手仍会落一笔；点出生点列表会静默切换为「放置出生点」工具。
 */
const pointers = new Map();
let drag = null, pinch = null, longPressTimer = null, hoverCell = null, hoverVertex = null, spaceHeld = false;
function clearLongPress() { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } }
function pdist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
let lastCoordText = '';
function updateCoord(p) {
  const t = p && validCell(p) ? `${p.row + 1}, ${p.col + 1} · ${S.view.zoom.toFixed(2)}×` : `— · ${S.view.zoom.toFixed(2)}×`;
  if (t !== lastCoordText) { lastCoordText = t; $('coord').textContent = t; }
}
function beginGesture(e) {
  const cell = cellFromPoint(e.clientX, e.clientY);
  const g = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, cell, moved: false, button: e.button, touch: e.pointerType === 'touch', type: 'pan' };
  if (e.button === 1 || (e.button === 0 && spaceHeld)) { g.type = 'pan'; return g; }
  if (e.button === 2) { g.type = 'context'; return g; }
  if (measure.on && validCell(cell)) { g.type = 'measure'; g.start = snapMeasurePoint(cell); return g; }
  const tool = S.tool;
  if ((tool === 'pan' || tool === 'cc') && S.layers.spawns && cell) {
    const idx = spawnIndexNear(cell);
    if (idx >= 0) { g.type = 'spawn'; g.index = idx; return g; }
  }
  if (tool === 'brush' && validCell(cell)) { g.type = 'paint'; g.points = [[cell.row, cell.col]]; return g; }
  if (tool === 'polygon') {
    g.vertex = polygonVertexNear(cell, g.touch ? 20 : 11); // 3.40.0：从顶点开始拖 = 移动顶点；没有移动仍按点击处理
    g.type = g.vertex ? 'vertex' : 'tap-polygon'; return g;
  }
  if (tool === 'cc' || tool === 'resource') { g.type = 'tap-place'; return g; }
  g.type = 'tap-pan';
  return g;
}
async function contextDelete(cell) {
  // 3.17.0 修复：测距模式下右键点到出生点会直接把它删掉；现在右键 / 长按只清除测量
  if (measure.on) { if (measure.a) { clearMeasurePoints(); setStatus('已清除测量'); scheduleRender(); } return; }
  if (!validCell(cell)) return;
  if (S.tool === 'polygon') { selectPolygon(cell); return; }
  if (S.tool === 'resource') { await removeResourceAt(cell); return; }
  if (S.layers.spawns && removeSpawnAt(cell)) return;
  // 3.9.0：导入的地图补齐近家资源后 S.source 仍是 'import'，这里放宽条件，只要附近有资源点（引擎放置的，
  // 或是近家功能新增的）就允许在平移工具下长按删除，而不再要求必须是引擎生成的地图。
  if (S.tool === 'pan' && (S.source === 'engine' || S.nearResKeys.size || resDirect()) && (S.snapshot?.resource_positions || []).some(q => Math.max(Math.abs(q[0] - cell.row), Math.abs(q[1] - cell.col)) <= 3)) { await removeResourceAt(cell); return; }
  toast('附近没有可删除的对象（请在出生点/资源点 3 格内操作）');
}
/* ------------------------------------------------------------------ 资源点编辑（3.38.0 重写）
 * 旧版的三个问题：
 *   ① 在已有资源点上再点一次会叠出第二个（引擎只检查地形，不检查已有资源池），数量变多、贴图互相覆盖；
 *   ② 放置 / 删除资源点不进撤销栈，按 Ctrl+Z 撤掉的是更早的出生点操作；
 *   ③ 导入、恢复、择优采用的地图不能增删资源点——引擎里没有这张图的状态。
 * 现在分两条路径：引擎状态可用时仍由引擎放置（之后要重新完成地图）；接不上引擎但 TMX 与画布一致时，
 * 直接改 TMX 的 Items 图层（resDirect）。两条路径共用同一套落点检查和同一个撤销栈。 */
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const resDirect = () => !!S.snapshot && !!S.lastTmx && !S.tmxDirty && !mapUnfinished() && (S.source !== 'engine' || S.snapshotEpoch !== S.engineEpoch);
/** 资源点不能放在这里的原因；可以放则返回空串 */
function resPlaceIssue(s, r, c, direct) {
  const [rows, cols] = dimsOf(s), p = [r, c];
  if (r < 1 || c < 1 || r >= rows - 1 || c >= cols - 1 || !groundFootprintOk(s, r, c, 1)) return '需要整块 3×3 陆地';
  if (currentSpawns().some(q => cheb(p, q) <= 4)) return '需要距出生点 4 格以外';
  if ((s.resource_positions || []).some(q => cheb(p, q) < 3)) return '与已有资源点重叠';
  if (direct) { // 引擎路径由引擎自己检查墙线
    const wall = getMatrix('wall_matrix', s), cliff = getMatrix('cliff_mask', s);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (isWallBlocking(s, wall, rows, cols, r + dr, c + dc)) return '压住了悬崖或墙体';
      if (cliff?.count && cliff.shape?.[1] === cols && cliff.data[(r + dr) * cols + c + dc]) return '压住了悬崖或墙体';
    }
  }
  return '';
}
function pushResOp(op) {
  S.resUndo.push(op);
  if (S.resUndo.length > 60) { S.resUndo.shift(); dropOldestGlobal('resource'); }
  S.resRedo = [];
  pushGlobal('resource');
  return op;
}
/** 从撤销栈里摘掉一条（提示条上的「撤销」已经把它还原了） */
function forgetResOp(op) {
  const i = S.resUndo.indexOf(op); if (i < 0) return;
  S.resUndo.splice(i, 1);
  const h = S.history.lastIndexOf('resource'); if (h >= 0) S.history.splice(h, 1);
  updateUndoButtons();
}
function dropResOps() {
  if (!S.resUndo.length && !S.resRedo.length) return;
  S.resUndo = []; S.resRedo = [];
  S.history = S.history.filter(t => t !== 'resource'); S.redoHistory = S.redoHistory.filter(t => t !== 'resource');
  updateUndoButtons();
}
/** 执行一次资源点编辑并把前后差异记成一步撤销；没有变化返回 null。
 *  引擎路径只比较引擎管的点（近家资源由界面侧自动重排，不算用户操作）；withNear = 连近家资源一起比较（清空时用） */
async function recordRes(fn, withNear = false) {
  const all = withNear || resDirect(), list = () => all ? (S.snapshot?.resource_positions || []).map(p => [p[0], p[1]]) : engineResourcePoints();
  const before = list(), nearBefore = new Set(S.nearResKeys);
  if ((await fn()) === false) return null; // fn 返回 false = 没有改成，不记撤销
  const after = list(), kb = new Set(before.map(keyOf)), ka = new Set(after.map(keyOf));
  const add = after.filter(p => !kb.has(keyOf(p))), remove = before.filter(p => !ka.has(keyOf(p)));
  if (!add.length && !remove.length) return null;
  const near = new Set([...add.filter(p => S.nearResKeys.has(keyOf(p))), ...remove.filter(p => nearBefore.has(keyOf(p)))].map(keyOf));
  return pushResOp({ add, remove, near });
}
/** 直接改 TMX 的 Items 图层，成功后同步画布。返回 false 表示没有改成（原因已提示） */
async function patchResources(add, remove, near = new Set()) {
  const s = S.snapshot; if (!s) return false;
  const gone = new Set(remove.map(keyOf)), stay = (s.resource_positions || []).filter(q => !gone.has(keyOf(q)));
  add = add.filter(p => stay.every(q => cheb(p, q) >= 3)); // 重做 / 撤销时位置可能已被别的资源点占用
  let onUnit = false;
  if (S.lastTmx && !mapUnfinished()) { // 3.40.0：未完成的地图只改画布（见 mutateTmx）
    const r = await mutateTmx(async src => {
      let cur = src, changed = false;
      for (const [fn, pts] of [[patchTmxItemsRemove, remove], [patchTmxItems, add]]) {
        if (!pts.length) continue;
        const x = await fn(cur, pts);
        if (x.missing || x.noPool) return x;
        if (x.changed) { cur = x.tmx; changed = true; }
      }
      if (add.length) { // 起始建造者可能正站在新资源点上：标记一下，导出前按同一规则给它另找位置
        const L = await readUnitsLayer(new TextDecoder().decode(cur));
        onUnit = !!L && add.some(([r, c]) => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (L.units[(r + dr) * L.cols + c + dc] & 0x1fffffff) return true; return false; });
      }
      return { tmx: cur, changed };
    });
    if (!r) return false;
    if (r.missing || r.noPool) { toast(r.missing ? '该 TMX 没有 Items 图层，无法编辑资源点' : '该地图的瓦片集没有资源池贴图，无法编辑资源点', 'warn', 4200); return false; }
  }
  const [rows, cols] = dimsOf(s), items = getMatrix('items_matrix', s);
  s.resource_positions = [...stay, ...add.map(p => [p[0], p[1]])];
  if (items?.data && items.shape?.[1] === cols) for (const [r, c] of remove) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < rows && cc < cols) items.data[rr * cols + cc] = 0;
  }
  if (add.length) markItemsOccupied(s, add, rows, cols);
  for (const k of gone) { S.nearResKeys.delete(k); S.randomResourceKeys.delete(k); }
  for (const p of add) if (near.has(keyOf(p))) S.nearResKeys.add(keyOf(p));
  if (s.meta) s.meta.num_resource_pulls = s.resource_positions.length;
  if (onUnit) { S.unitsDirty = true; S.slotVerified = null; }
  markResPop(add); updateSpawnUI(); scheduleRender(); queueAutoSave();
  return true;
}
/** 撤销 / 重做：按增量增删资源点 */
async function applyResDelta({ add, remove, near }, label) {
  if (!S.snapshot) return false;
  if (resDirect()) return patchResources(add, remove, near);
  const isNear = p => near.has(keyOf(p)), eAdd = add.filter(p => !isNear(p)), eRem = remove.filter(p => !isNear(p));
  const nAdd = add.filter(isNear), nRem = remove.filter(isNear);
  if (eAdd.length || eRem.length) {
    if (!engineStateUsable('place_resource_manual')) return false;
    const [rows, cols] = dims(), mode = S.snapshot.meta?.mirroring || 'none', have = engineResourcePoints();
    const out = new Set(eRem.map(keyOf)), want = [...have.filter(p => !out.has(keyOf(p))), ...eAdd];
    let last = null;
    busy(true, label);
    try {
      // 要删的点属于随机组（只能整组删）或数量很多时，清空后把留下的放回去；否则逐组删
      if (eRem.length > 24 || (S.randomResourceKeys.size > 1 && eRem.some(p => S.randomResourceKeys.has(keyOf(p))))) {
        last = (await rebuildEngineItems(want, label)).last; S.bakedWalls = null;
      } else {
        let left = new Set(have.map(keyOf));
        for (const p of eRem) {
          if (!left.has(keyOf(p))) continue;
          last = await Engine.call('remove_resource_manual', { row: p[0], col: p[1] });
          left = new Set((last?.snapshot?.resource_positions || []).map(keyOf));
        }
        for (const job of mirrorBatches(want.filter(p => !left.has(keyOf(p))), mode, rows, cols)) last = await Engine.call('place_resource_manual', job);
      }
      if (last) await applyEngineResult('place_resource_manual', last, '');
    } finally { busy(false); }
    const now = new Set(engineResourcePoints().map(keyOf)), miss = eAdd.filter(p => !now.has(keyOf(p))).length;
    if (miss) toast(`${miss} 个资源点离出生点或墙体太近，没能放回`, 'warn', 4200);
  }
  if (nAdd.length || nRem.length) await patchResources(nAdd, nRem, near);
  queueAutoSave();
  return true;
}
async function stepResource(dir, fromGlobal = false) {
  const undo = dir === 'undo', from = undo ? S.resUndo : S.resRedo, to = undo ? S.resRedo : S.resUndo;
  if (!from.length) { toast(undo ? '没有可撤销的资源点操作' : '没有可重做的资源点操作'); return false; }
  const op = from[from.length - 1];
  const ok = await applyResDelta(undo ? { add: op.remove, remove: op.add, near: op.near } : op, undo ? '正在撤销资源点…' : '正在重做资源点…');
  if (!ok) return false;
  from.pop(); to.push(op);
  if (!fromGlobal) syncLocal('resource', dir);
  setStatus(undo ? '已撤销资源点操作' : '已重做资源点操作');
  updateUndoButtons();
  return true;
}
/** 提示条上的「撤销」：只在它仍是最近一步时有效，否则指引用 Ctrl+Z 逐步撤销 */
function resUndoAction(op) {
  return { action: { label: '撤销', fn: () => {
    if (S.locked) { toast('正在处理中，请稍候…', 'warn'); return; }
    if (S.resUndo[S.resUndo.length - 1] !== op) { toast('之后又有新的资源点操作，请用「撤销」按钮或 Ctrl+Z 逐步撤销', 'warn', 4200); return; }
    locked(() => stepResource('undo'));
  } } };
}
async function removeResourceAt(cell) {
  if (!guard()) return;
  const at = [cell.row, cell.col], near = (S.snapshot?.resource_positions || []).filter(q => cheb(q, at) <= 3);
  if (!near.length) { toast('附近没有资源点（3 格内）'); return; }
  const hit = near.reduce((a, b) => dist2(b, at) < dist2(a, at) ? b : a); // 3.38.0 修复：真正取最近的一个；旧版 3 格内只要有近家资源点就删它，哪怕点中的是旁边那个
  // 3.9.0：近家资源点是 JS 侧管理的，引擎并不知道它们存在，remove_resource_manual 这个引擎 RPC 对它们无效，必须单独路由。
  // 3.15.0：加锁执行。旧版在 await 写回 TMX 期间不加锁，用户此时点「生成」，删除补丁会被重做到新地图上（见 mutateTmx）
  if (S.nearResKeys.has(keyOf(hit))) { await locked(() => removeNearSpawnResourceAt(hit)); return; }
  /* 3.39.0 修复：直改模式（导入 / 恢复 / 引擎失效）下删除资源点原本按 snapshot.meta.mirroring 取镜像组，
   * 而放置（placeResourceAt）用的是界面上的「对称」下拉框。导入的地图若对称检测判为 none（生成时对称的地图也有
   * 小概率因容差被判 none），下拉框仍保留上一个值：放置按下拉框加了一对镜像点，删除却只删掉点中的那一个，
   * 之后撤销 / 重做每一步数量都对不上（浏览器回归 23f 偶发失败）。现在直改模式与放置统一用下拉框的对称模式；
   * 引擎路径仍按快照 meta（随机布置时的对称模式）取轨道。 */
  const direct = resDirect(), mode = direct ? $('mirror').value : (S.snapshot.meta?.mirroring || 'none');
  const [rows, cols] = dims(), orbit = new Set(engineMirrors(hit[0], hit[1], rows, cols, mode).map(keyOf));
  if (direct) {
    const pts = (S.snapshot.resource_positions || []).filter(q => orbit.has(keyOf(q)) && !S.nearResKeys.has(keyOf(q))).map(q => [q[0], q[1]]);
    await locked(async () => {
      const op = await recordRes(() => patchResources([], pts));
      if (op) { setStatus(`已删除 ${op.remove.length} 个资源点`); toast(`已删除 ${op.remove.length} 个资源点`, 'info', 4200, resUndoAction(op)); }
    });
    return;
  }
  if (!engineStateUsable('remove_resource_manual')) return;
  if (S.randomResourceKeys.has(keyOf(hit)) && S.randomResourceKeys.size > 1) {
    /* 3.36.0：引擎把一次随机布置的资源点当成一组，只能整组删除。这里改为清空后把其余的点放回去，于是可以只删一个（连同镜像点）；
     * 放回后每个点（含镜像）各自成组，之后再删就不必再问。 */
    const all = engineResourcePoints(), n = all.filter(q => orbit.has(keyOf(q))).length;
    const k = await uiChoice('删除随机资源点', `要删除点中的这个资源点${n > 1 ? `（连同镜像位置共 <b>${n}</b> 个）` : ''}，还是删除全部 <b>${S.randomResourceKeys.size}</b> 个随机资源点？`,
      [{ key: 'cancel', label: '取消' }, { key: 'all', label: '全部删除', danger: true }, { key: 'one', label: n > 1 ? `只删这 ${n} 个` : '只删这一个', primary: true }], { tone: 'info' });
    if (k !== 'one' && k !== 'all') return;
    if (k === 'one') {
      await locked(async () => {
        try {
          const op = await recordRes(async () => {
            const res = await rebuildEngineItems(all.filter(q => !orbit.has(keyOf(q))), '正在删除资源点…');
            await applyEngineResult('remove_resource_manual', res.last, '');
            S.bakedWalls = null; queueAutoSave();
          });
          setStatus(`已删除 ${n} 个资源点`);
          if (op) toast(`已删除 ${n} 个资源点`, 'info', 4200, resUndoAction(op));
        } finally { busy(false); }
      });
      return;
    }
  }
  await locked(async () => {
    try {
      let r = null;
      const op = await recordRes(async () => { r = await run('remove_resource_manual', { row: hit[0], col: hit[1] }, '正在删除资源点…', { silent: true }); });
      if (r?.removed === false || !op) toast('附近没有可删除的资源点');
      else {
        setStatus('已删除资源点'); S.randomResourceKeys = new Set([...S.randomResourceKeys].filter(k => (S.snapshot?.resource_positions || []).some(q => keyOf(q) === k)));
        toast(`已删除 ${op.remove.length} 个资源点`, 'info', 4200, resUndoAction(op));
      }
    } catch { /* 已提示 */ }
  });
}
async function placeResourceAt(cell) {
  if (!guard()) return;
  const direct = resDirect();
  if (!direct && !engineStateUsable('place_resource_manual')) return;
  const s = S.snapshot, [rows, cols] = dims(), mode = $('mirror').value;
  // 3.36.0：引擎不知道界面侧的出生点，先在这里按同一规则检查，否则出生点会被资源点挤走；3.38.0：同时检查已有资源点，镜像点逐个检查
  const issue = resPlaceIssue(s, cell.row, cell.col, direct);
  if (issue) { toast(`此处无法放置：${issue}`, 'warn'); return; }
  const pts = []; let bad = 0;
  for (const p of engineMirrors(cell.row, cell.col, rows, cols, mode)) {
    if (pts.some(q => cheb(p, q) <= 3)) continue; // 对称轴附近镜像点与本体太近，只放一个（与引擎一致）
    if (resPlaceIssue(s, p[0], p[1], direct)) bad++; else pts.push(p);
  }
  await locked(async () => {
    try {
      const op = await recordRes(async () => {
        if (direct) return patchResources(pts, []);
        if (!bad) { await run('place_resource_manual', { row: cell.row, col: cell.col, mirrored: true, mirroring: mode }, '正在放置资源点…', { silent: true }); return; }
        let last = null;
        busy(true, '正在放置资源点…');
        for (const p of pts) last = await Engine.call('place_resource_manual', { row: p[0], col: p[1], mirrored: false, mirroring: mode });
        await applyEngineResult('place_resource_manual', last, ''); queueAutoSave();
      });
      if (!op) toast('此处无法放置：资源点需要在陆地、远离墙线且距出生点 4 格以外', 'warn');
      else setStatus(`已放置 ${op.add.length} 个资源点${bad ? `（${bad} 个镜像位置不合法，已跳过）` : ''}`);
    } catch (e) { if (!(e instanceof EngineError)) throw e; /* 引擎错误已提示 */ }
    finally { busy(false); }
  });
}
async function commitStroke(points) {
  if (!points.length || !guard() || !engineStateUsable('draw_brush_walls')) { scheduleRender(); return; }
  await locked(async () => {
    try {
      const stroke = { points: compactStroke(points, S.brushSize), value: S.brushErasing ? 0 : S.brushValue, brush_size: S.brushSize };
      await run('draw_brush_walls', stroke, '正在绘制墙体…', { silent: true });
      pushBrushOp({ stroke, m: S.snapshot?.meta?.mirroring }); // 3.40.0：m = 这一笔落下时的对称方式
      setStatus(S.brushErasing ? '已擦除墙体' : S.brushValue === 2 ? '已绘制缺口' : '已绘制墙体');
    } catch { /* 已提示 */ }
  });
}
function endGesture(g, e) {
  const cell = cellFromPoint(e.clientX, e.clientY);
  switch (g.type) {
    case 'paint': drag = null; commitStroke(g.points); return;
    case 'measure':
      if (g.moved && validCell(cell)) measureDragTo(g.start, cell, true);
      else if (!g.moved && validCell(cell)) measureTap(cell);
      else scheduleRender();
      return;
    case 'spawn':
      drag = null;
      if (g.moved && g.target) moveSpawn(g.index, g.target, { link: linkActive(e.shiftKey) });
      else selectSpawn(S.selectedSpawn === g.index ? -1 : g.index);
      scheduleRender(); return;
    case 'context': if (!g.moved) contextDelete(cell); return;
    case 'tap-place':
      if (g.moved || !validCell(cell)) return;
      if (S.tool === 'cc') placeSpawnAt(cell); else placeResourceAt(cell);
      return;
    case 'vertex': if (g.moved) { if (g.target) movePolygonVertex(g.vertex, g.target); scheduleRender(); return; } // 没有移动：落到下面按点击处理
    case 'tap-polygon': if (!g.moved && validCell(cell)) polygonClickAt(cell); return;
    case 'tap-pan': if (!g.moved && S.selectedSpawn >= 0) selectSpawn(-1); return;
  }
}
/* Bresenham 直线插值：把 (r0,c0)→(r1,c1) 之间的所有格子补进笔画 */
function appendStrokeCell(points, row, col) {
  const last = points[points.length - 1];
  if (!last) { points.push([row, col]); return; }
  let [r0, c0] = last;
  if (r0 === row && c0 === col) return;
  const dr = Math.abs(row - r0), dc = Math.abs(col - c0), sr = r0 < row ? 1 : -1, sc = c0 < col ? 1 : -1;
  let err = dc - dr, guardN = 0;
  while ((r0 !== row || c0 !== col) && guardN++ < 8192) {
    const e2 = 2 * err;
    if (e2 > -dr) { err -= dr; c0 += sc; }
    if (e2 < dc) { err += dc; r0 += sr; }
    points.push([r0, c0]);
  }
}
/* 笔画点去重压缩：画笔直径较大时相邻点重叠严重，按半径抽稀后再发给引擎，减少 JSON 体积 */
function compactStroke(points, size) {
  if (points.length < 3) return points;
  const step = Math.max(1, Math.floor(size / 2)), out = [points[0]];
  let lastKept = points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    if (Math.max(Math.abs(p[0] - lastKept[0]), Math.abs(p[1] - lastKept[1])) >= step) { out.push(p); lastKept = p; }
  }
  out.push(points[points.length - 1]);
  return out;
}
function bindCanvas() {
  const canvas = $('map');
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    if (!S.snapshot) return;
    stopViewAnim();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (isNarrow()) closeDrawer();
    if (pointers.size === 2) {
      clearLongPress();
      if (drag) drag.cancelled = true; // 第二根手指落下：取消单指手势（未提交的笔画/拖动作废）
      const [a, b] = [...pointers.values()];
      pinch = { d: pdist(a, b), zoom: S.view.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      hideLoupe();
      scheduleRender();
      return;
    }
    if (pointers.size > 2) return;
    drag = beginGesture(e);
    if (drag.touch && drag.type !== 'paint' && drag.type !== 'measure') {
      const g = drag;
      longPressTimer = setTimeout(() => {
        if (drag !== g || g.moved) return;
        g.cancelled = true;
        navigator.vibrate?.(18);
        contextDelete(cellFromPoint(g.sx, g.sy));
      }, 520);
    }
  });
  canvas.addEventListener('pointermove', e => {
    const cell = cellFromPoint(e.clientX, e.clientY);
    updateCoord(cell);
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse' && S.snapshot) {
        const v = S.tool === 'polygon' ? polygonVertexNear(cell, 11) : null; // 3.40.0：悬停在顶点上时放大显示，光标变成「可拖动」
        if ((v ? v.id + ':' + v.i : '') !== (hoverVertex ? hoverVertex.id + ':' + hoverVertex.i : '')) { hoverVertex = v; canvas.classList.toggle('on-vertex', !!v); scheduleRender(); } const k = cell ? keyOf([cell.row, cell.col]) : ''; if (k !== (hoverCell ? keyOf([hoverCell.row, hoverCell.col]) : '')) { hoverCell = cell; scheduleRender(); } }
      return;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const nd = pdist(a, b), nmx = (a.x + b.x) / 2, nmy = (a.y + b.y) / 2;
      const r = canvas.getBoundingClientRect();
      const next = clamp(pinch.zoom * nd / Math.max(1, pinch.d), 0.05, 40);
      const ux = (pinch.mx - r.left - S.view.x) / pinch.zoom, uy = (pinch.my - r.top - S.view.y) / pinch.zoom;
      S.view.zoom = next; S.view.x = nmx - r.left - ux * next; S.view.y = nmy - r.top - uy * next;
      pinch = { d: nd, zoom: next, mx: nmx, my: nmy };
      S.view.fitted = false;
      scheduleRender(); return;
    }
    const g = drag; if (!g || g.id !== e.pointerId || g.cancelled) return;
    if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 6) { g.moved = true; clearLongPress(); }
    if (g.type === 'paint') {
      // 3.2.0 修复：引擎只在传入的点上落笔，旧实现快速拖动时 pointermove 会跳过很多格，墙体变成“虚线”，
      // 单位可以从缺口穿过。现在合并 coalesced 事件，并在相邻采样点之间做 Bresenham 插值，保证笔画连续。
      const evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      for (const ev of (evs && evs.length ? evs : [e])) {
        const c2 = cellFromPoint(ev.clientX, ev.clientY);
        /* 3.40.0 修复：笔画拖出地图、从另一处再进来时另起一段。旧版把出口和入口直接连成一道墙（60 格地图上绕一圈凭空多出 84 格）。
         * 贴边抖动（离出口很近就回来）仍然补上，不在墙上留缺口。 */
        if (!validCell(c2)) { g.out = true; continue; }
        const last = g.points[g.points.length - 1];
        if (g.out && last && cheb(last, [c2.row, c2.col]) > Math.max(3, S.brushSize)) g.points.push([c2.row, c2.col]);
        else appendStrokeCell(g.points, c2.row, c2.col);
        g.out = false;
      }
      scheduleRender();
    } else if (g.type === 'measure') {
      if (g.moved && validCell(cell)) measureDragTo(g.start, cell, false);
    } else if (g.type === 'spawn') {
      if (g.moved && validCell(cell)) { g.target = { row: cell.row, col: cell.col }; g.link = linkActive(e.shiftKey); scheduleRender(); }
    } else if (g.type === 'vertex') {
      if (g.moved && cell) { const [rows, cols] = dims(); g.target = { row: clamp(cell.row, 0, rows - 1), col: clamp(cell.col, 0, cols - 1) }; scheduleRender(); } // 拖出地图时停在边上
    } else if (g.moved && g.type !== 'context') {
      S.view.x += e.clientX - g.lx; S.view.y += e.clientY - g.ly; S.view.fitted = false;
      scheduleRender();
    }
    g.lx = e.clientX; g.ly = e.clientY;
    updateLoupe(g, e); // 3.17.0
  });
  const up = e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    hideLoupe(); // 3.17.0
    clearLongPress();
    const wasPinch = !!pinch;
    if (pointers.size < 2) pinch = null;
    else if (wasPinch) { // 3.38.0 修复：三指抬起一指后按剩下两指重新取基准，旧版沿用已抬起手指的位置，画面会突然跳开
      const [a, b] = [...pointers.values()];
      pinch = { d: pdist(a, b), zoom: S.view.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
    // 3.2.0 修复：双指缩放后抬起一根手指，旧实现中剩下的手指什么也做不了（手势已作废），
    // 必须全部抬起重来；现在自动把剩下的手指接续为平移手势。
    if (wasPinch && pointers.size === 1) {
      const [[id, pt]] = [...pointers.entries()];
      drag = { id, sx: pt.x, sy: pt.y, lx: pt.x, ly: pt.y, moved: true, button: 0, touch: true, type: 'pan' };
      scheduleRender();
      return;
    }
    const g = drag;
    if (!g || g.id !== e.pointerId) { if (pointers.size === 0) { drag = null; scheduleRender(); } return; }
    drag = null;
    if (g.cancelled || e.type === 'pointercancel') { scheduleRender(); return; }
    endGesture(g, e);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && hoverCell) { hoverCell = null; hoverVertex = null; updateCoord(null); scheduleRender(); } });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const f = Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022);
    zoomAt(f, e.clientX - r.left, e.clientY - r.top, false);
  }, { passive: false });
}

/* ------------------------------------------------------------------ TMX：解析
 * 旧实现：只支持 base64+gzip；把 Ground GID 线性映射成高度（结果几乎全是陆地）；资源点丢失。
 * 新实现：支持 csv / base64 / base64+gzip / base64+zlib；按引擎瓦片表反查真实高度层级；
 * 资源池按连通块求中心；出生点按 GID（玩家槽位）排序；自动检测地图对称方式。
 */
const TILE_HEIGHT = (() => {
  const sets = [[-1, [83, 28, 0, 1, 2, 27, 29, 54, 55, 56, 81, 82, 108, 109]], [0, [28, 31, 3, 4, 5, 30, 32, 57, 58, 59, 84, 85, 111, 112]],
    [1, [31, 34, 6, 7, 8, 33, 35, 60, 61, 62, 87, 88, 114, 115]], [2, [34, 37, 9, 10, 11, 36, 38, 63, 64, 65, 90, 91, 117, 118]],
    [3, [37, 40, 12, 13, 14, 39, 41, 66, 67, 68, 93, 94, 120, 121]], [4, [40, 43, 15, 16, 17, 42, 44, 69, 70, 71, 96, 97, 123, 124]],
    [5, [43, 46, 18, 19, 20, 45, 47, 72, 73, 74, 99, 100, 126, 127]], [6, [46, 49, 21, 22, 23, 48, 50, 75, 76, 77, 102, 103, 129, 130]],
    [7, [49, 52, 24, 25, 26, 51, 53, 78, 79, 80, 105, 106, 132, 133]]];
  const map = new Map();
  for (const [lv, set] of sets) set.forEach((id, i) => { if (i >= 2 && !map.has(id)) map.set(id, lv); });
  for (const [lv, set] of sets) { map.set(set[1], lv); if (!map.has(set[0])) map.set(set[0], lv - 1); }
  [[1, [86, 89, 116]], [2, [110, 119]], [3, [95, 122]], [4, [98, 125]], [5, [101, 128]], [6, [104, 131]], [7, [107, 134]]].forEach(([lv, ids]) => ids.forEach(id => map.set(id, lv)));
  return map;
})();
/* 3.3.0：同时支持单/双引号属性，并反转义 XML 实体（第三方编辑器导出的 TMX 可能使用单引号） */
const XML_ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescapeXml = v => v.replace(/&(amp|lt|gt|quot|apos);/g, (_, k) => XML_ENT[k]);
function xmlAttrs(tag) { const o = {}; for (const m of tag.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) o[m[1]] = unescapeXml(m[2] ?? m[3] ?? ''); return o; }

/* ------------------------------------------------------------------ 出生点槽位 ↔ GID 映射（3.3.0 核心修复）
 * 根因：铁锈战争（以及 NotTiled 等编辑器）识别指挥中心时读取的是瓦片自身的 unit / team 属性，而不是瓦片序号。
 * 内置蓝图的 50pCommandCenter 瓦片集（5 列 × 10 行）的 team 属性并非线性排列，而是每 10 个瓦片（两行）一组：
 *     第 1 行：team +0 +2 +4 +6 +8      第 2 行：team +1 +3 +5 +7 +9
 * 旧版无论引擎还是 JS 修补都按「101 + 序号」写入，于是界面上的出生点 2 在游戏里是玩家 3（team 2），
 * 出生点 6 变成玩家 2（team 1）……10 人以上地图槽位与队伍整体错乱。
 * 现在：从 TMX 中读取每个瓦片的 unit/team 属性建立 team→GID 双向表；找不到属性时按 50p 布局公式回退。
 * 约定：出生点 i（界面编号 i+1）= 玩家 i+1 = team 属性 i。 */
const CC_UNIT_RE = /^\s*commandcenter\s*$/i;
function ccLocalFor50p(team) { const b = Math.floor(team / 10), r = team % 10; return b * 10 + (r % 2 === 0 ? r / 2 : 5 + (r - 1) / 2); }
function ccTeamFor50p(local) { const b = Math.floor(local / 10), k = local % 10; return b * 10 + (k < 5 ? k * 2 : (k - 5) * 2 + 1); }
/** 只解码 TMX 中第一个 <layer 之前的部分（瓦片集都在图层之前），避免为了读瓦片属性解码几十 MB 的图层数据 */
function tmxHeadXml(bytes) {
  if (typeof bytes === 'string') { const i = bytes.search(/<layer\b/); return i < 0 ? bytes : bytes.slice(0, i); }
  const pat = [60, 108, 97, 121, 101, 114]; // "<layer"
  let end = bytes.length;
  outer: for (let i = 0; i + pat.length <= bytes.length; i++) {
    if (bytes[i] !== 60) continue;
    for (let k = 1; k < pat.length; k++) if (bytes[i + k] !== pat[k]) continue outer;
    const nx = bytes[i + pat.length]; if (nx === 32 || nx === 62 || nx === 9 || nx === 10 || nx === 13) { end = i; break; }
  }
  return new TextDecoder().decode(bytes.subarray(0, end));
}
function parseTilesets(xml) {
  const out = [], re = /<tileset\b([^>]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(xml))) {
    const a = xmlAttrs(m[1]);
    const ts = { firstgid: Number(a.firstgid) || 0, name: a.name || '', tilecount: Number(a.tilecount) || 0, columns: Number(a.columns) || 0, external: !!a.source, tiles: new Map() };
    if (!m[2]) {
      const end = xml.indexOf('</tileset>', re.lastIndex);
      const body = end < 0 ? '' : xml.slice(re.lastIndex, end);
      const tre = /<tile\b([^>]*?)(\/?)>/g; let t;
      while ((t = tre.exec(body))) {
        if (t[2]) continue;
        const tEnd = body.indexOf('</tile>', tre.lastIndex); if (tEnd < 0) break;
        const id = Number(xmlAttrs(t[1]).id);
        const props = {};
        for (const pm of body.slice(tre.lastIndex, tEnd).matchAll(/<property\b([^>]*?)\/?>/g)) { const pa = xmlAttrs(pm[1]); if (pa.name) props[pa.name] = pa.value ?? ''; }
        if (Number.isFinite(id)) ts.tiles.set(id, props);
        tre.lastIndex = tEnd + 7;
      }
      if (end > 0) re.lastIndex = end + 10;
    }
    out.push(ts);
  }
  return out;
}
/** 构建槽位映射。返回 { source, capacity, gidForTeam(t), teamForGid(g), isCc(g), primary } */
function buildCcMap(xmlHead) {
  const tilesets = xmlHead ? parseTilesets(xmlHead) : [];
  const gidTeam = new Map();
  let primary = null, primaryN = 0;
  for (const ts of tilesets) {
    let n = 0;
    for (const [id, p] of ts.tiles) {
      if (!CC_UNIT_RE.test(String(p.unit ?? ''))) continue;
      const team = Number(p.team);
      if (!Number.isInteger(team) || team < 0) continue;
      gidTeam.set(ts.firstgid + id, team); n++;
    }
    const named = /commandcenter/i.test(ts.name);
    if (n && (!primary || (named && !/commandcenter/i.test(primary.name)) || (named === /commandcenter/i.test(primary.name) && n > primaryN))) { primary = ts; primaryN = n; }
  }
  const named = tilesets.find(t => /commandcenter/i.test(t.name));
  let source, teamGid = new Map(), ranges = [];
  if (primary) {
    source = 'props';
    // 先取主瓦片集，再用其他瓦片集补齐缺失的 team
    const ordered = [...gidTeam.entries()].sort((a, b) => {
      const pa = a[0] >= primary.firstgid && a[0] < primary.firstgid + Math.max(primary.tilecount, 1) ? 0 : 1;
      const pb = b[0] >= primary.firstgid && b[0] < primary.firstgid + Math.max(primary.tilecount, 1) ? 0 : 1;
      return pa - pb || a[0] - b[0];
    });
    for (const [g, t] of ordered) if (!teamGid.has(t)) teamGid.set(t, g);
    if (named) ranges.push([named.firstgid, named.firstgid + (named.tilecount || MAX_SPAWN_POINTS)]);
  } else {
    const ts = named || { firstgid: CC_GID_BASE, tilecount: MAX_SPAWN_POINTS, columns: 5, name: '50pCommandCenter' };
    const count = clamp(ts.tilecount || MAX_SPAWN_POINTS, 1, 1000);
    // 外部 .tsx 或缺少属性：5 列且数量为 10 的倍数时按内置 50p 布局推断，否则按线性顺序
    const is50p = (ts.columns === 5 || !ts.columns) && count % 10 === 0;
    source = !named ? 'default' : is50p ? '50p' : 'linear';
    for (let t = 0; t < count; t++) { const g = ts.firstgid + (is50p ? ccLocalFor50p(t) : t); teamGid.set(t, g); gidTeam.set(g, t); }
    ranges.push([ts.firstgid, ts.firstgid + count]);
    primary = ts;
  }
  let capacity = 0; while (teamGid.has(capacity)) capacity++;
  return {
    source, capacity: Math.min(capacity, MAX_SPAWN_POINTS), primary,
    gidForTeam: t => teamGid.get(t) || 0,
    teamForGid: g => (gidTeam.has(g) ? gidTeam.get(g) : -1),
    isCc: g => gidTeam.has(g) || ranges.some(([a, b]) => g >= a && g < b)
  };
}
const ccMapCache = new WeakMap();
let defaultCcMap = null;
/** 当前地图的槽位映射：优先读当前 TMX，没有 TMX（分步编辑中）时使用内置蓝图的 50p 布局 */
function ccMapFor(bytes = S.lastTmx) {
  if (!bytes) return defaultCcMap || (defaultCcMap = buildCcMap(''));
  let m = ccMapCache.get(bytes);
  if (!m) { m = buildCcMap(tmxHeadXml(bytes)); ccMapCache.set(bytes, m); }
  return m;
}
const CC_SOURCE_LABEL = { props: '瓦片 team 属性', '50p': '50p 布局推断', linear: '线性顺序（未找到 team 属性）', default: '内置蓝图 50p 布局' };
async function decodeLayerData(attrs, text, n) {
  const enc = attrs.encoding || '', comp = attrs.compression || '';
  if (enc === 'csv') {
    const out = new Uint32Array(n); let i = 0;
    for (const t of text.split(/[\s,]+/)) { if (!t) continue; if (i >= n) break; out[i++] = Number(t) >>> 0; }
    return out;
  }
  if (enc !== 'base64') throw new Error('不支持的图层编码（仅支持 CSV / Base64）');
  let raw = base64ToBytes(text);
  if (comp === 'gzip') raw = await gunzip(raw);
  else if (comp === 'zlib') raw = await inflateZlib(raw);
  else if (comp) throw new Error(`不支持的压缩方式：${comp}`);
  const out = new Uint32Array(n), dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  for (let i = 0; i < n && i * 4 + 4 <= dv.byteLength; i++) out[i] = dv.getUint32(i * 4, true);
  return out;
}
function components(data, rows, cols) {
  const seen = new Uint8Array(data.length), out = [], stack = new Int32Array(data.length);
  for (let i = 0; i < data.length; i++) {
    if (!data[i] || seen[i]) continue;
    let sp = 0, sr = 0, sc = 0, n = 0; stack[sp++] = i; seen[i] = 1;
    while (sp) {
      const k = stack[--sp], r = (k / cols) | 0, c = k % cols; sr += r; sc += c; n++;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
        const kk = rr * cols + cc; if (data[kk] && !seen[kk]) { seen[kk] = 1; stack[sp++] = kk; }
      }
    }
    out.push([Math.round(sr / n), Math.round(sc / n)]);
  }
  return out;
}
function detectSymmetry(h, rows, cols) {
  const test = f => { let same = 0, total = 0; const step = Math.max(1, Math.floor(Math.sqrt(rows * cols / 40000))); for (let r = 0; r < rows; r += step) for (let c = 0; c < cols; c += step) { const [r2, c2] = f(r, c); total++; if ((h[r * cols + c] > 0) === (h[r2 * cols + c2] > 0)) same++; } return same / Math.max(1, total); };
  const v = test((r, c) => [r, cols - 1 - c]), hz = test((r, c) => [rows - 1 - r, c]);
  if (v > 0.97 && hz > 0.97) return 'both';
  if (v > 0.97) return 'vertical';
  if (hz > 0.97) return 'horizontal';
  if (rows === cols) { if (test((r, c) => [c, r]) > 0.97) return 'diagonal1'; if (test((r, c) => [cols - 1 - c, rows - 1 - r]) > 0.97) return 'diagonal2'; }
  return 'none';
}
/** 3.3.0：按 team 属性（而不是 GID 大小或扫描顺序）读取出生点，并报告缺号 / 重号 */
function readSpawnSlots(units, cols, cc) {
  const list = [];
  if (units) for (let i = 0; i < units.length; i++) {
    const g = units[i] & 0x1fffffff;
    if (g && cc.isCc(g)) list.push({ g, team: cc.teamForGid(g), p: [(i / cols) | 0, i % cols] });
  }
  list.sort((a, b) => (a.team < 0 ? 1e9 : a.team) - (b.team < 0 ? 1e9 : b.team) || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  const teams = list.map(x => x.team), seen = new Set(), dups = new Set();
  teams.forEach(t => { if (seen.has(t)) dups.add(t); seen.add(t); });
  /* 3.18.0 修复：team 取自 TMX 瓦片属性，buildCcMap 只校验了「非负整数」，没有上限。旧实现按 maxT 线性
   * 枚举缺号，遇到损坏/恶意数据（team="1000000000"）会循环十亿次并生成同量级数组，主线程直接卡死甚至 OOM。
   * 队伍号合法范围为 0..MAX_SPAWN_POINTS-1，把枚举上界钉在该范围即可（合法地图的 maxT 远小于此，行为不变）。 */
  const maxT = Math.min(MAX_SPAWN_POINTS - 1, Math.max(-1, ...teams));
  const gaps = []; for (let t = 0; t <= maxT; t++) if (!seen.has(t)) gaps.push(t);
  return { list, gaps, dups: [...dups], unknown: teams.filter(t => t < 0).length };
}
/** 3.8.0：从内嵌瓦片集读取资源池瓦片 GID（属性 res_pool）与悬崖瓦片集 GID 区间
 * 3.9.0 修复：旧实现自己用一条正则 /<tile\b[^>]*\bid="(\d+)"[^>]*>([\s\S]*?)<\/tile>/g 扫描瓦片集里的 <tile> 元素，
 * 没有处理「自闭合的 <tile id=".." .../>」——本工具内置瓦片集里资源池前面恰好有好几个这种自闭合 <tile> 标签
 * （只带 terrain 属性，没有 properties，Tiled 省略了闭合写法）。这条正则遇到自闭合标签时不会跳过，而是把
 * [^>]* 一路吃到标签末尾的 "/"，再找「最近的下一个 </tile>」——结果找到的其实是后面某个不相关的 <tile> 的
 * 闭合标签，把它的大段内容和前面自闭合标签的 id 错误拼在一起，于是「谁是 id」和「res_pool 属性在不在」对不上号。
 * 实测：firstgid=1、真正带 res_pool 的是 id=11（GID 12），这个旧实现却返回 GID 1（id=0，资源池左上角那格，
 * 碰巧本身也在每个资源池的 3×3 里，所以「识别资源点」这个具体场景里长期没有现出明显症状，但它并不是设计要
 * 检查的那个瓦片，一旦某个不相关的物件也用到 GID 1，就会被误判成资源点）。
 * 现在复用已经正确处理自闭合标签的 parseTilesets()（3.3.0 起一直在给指挥中心槽位映射用，经过验证），
 * 不再自己写一遍容易出错的瓦片级正则。 */
function itemTileInfo(xml) {
  const resGids = new Set(), cliffRange = [];
  for (const ts of parseTilesets(xml)) {
    if (!ts.firstgid) continue;
    if (/cliff/i.test(ts.name || '')) cliffRange.push([ts.firstgid, ts.firstgid + (ts.tilecount || 64)]);
    for (const [id, props] of ts.tiles) if ('res_pool' in props) resGids.add(ts.firstgid + id);
  }
  return { resGids, cliffRange };
}
async function parseTmx(bytes) {
  const xml = typeof bytes === 'string' ? bytes : new TextDecoder().decode(bytes);
  const mapTag = xml.match(/<map\b[^>]*>/); if (!mapTag) throw new Error('不是有效的 TMX 文件');
  const ma = xmlAttrs(mapTag[0]);
  if (ma.infinite === '1') throw new Error('不支持无限地图（infinite）');
  const rows = Number(ma.height || 0), cols = Number(ma.width || 0);
  if (!rows || !cols || rows > MAX_MAP_DIMENSION || cols > MAX_MAP_DIMENSION) throw new Error(`TMX 尺寸无效或超过 ${MAX_MAP_DIMENSION}×${MAX_MAP_DIMENSION}`);
  const tilesets = [...xml.matchAll(/<tileset\b[^>]*>/g)].map(m => xmlAttrs(m[0]));
  const terrainTs = tilesets.find(t => /autolight/i.test(t.name || ''));
  const terrainBase = terrainTs ? Number(terrainTs.firstgid) : 201;
  const cc = buildCcMap(tmxHeadXml(xml));
  const layers = {};
  const re = /<layer\b([^>]*)>\s*(?:<properties>[\s\S]*?<\/properties>\s*)?<data\b([^>]*)>([\s\S]*?)<\/data>/g;
  for (const m of xml.matchAll(re)) {
    const la = xmlAttrs(m[1]), da = xmlAttrs(m[2]);
    if (/<chunk/.test(m[3])) throw new Error('不支持分块（chunk）图层');
    layers[la.name || ''] = await decodeLayerData(da, m[3].trim(), rows * cols);
  }
  // 3.3.0：图层名大小写不敏感（部分编辑器导出为 units / ground）
  const layerOf = name => layers[name] || layers[Object.keys(layers).find(k => k.toLowerCase() === name.toLowerCase())];
  const ground = layerOf('Ground') || Object.values(layers)[0];
  if (!ground) throw new Error('找不到 Ground 图层');
  const height = new Int32Array(rows * cols);
  let unknown = 0;
  for (let i = 0; i < height.length; i++) {
    const lv = TILE_HEIGHT.get((ground[i] & 0x1fffffff) - terrainBase);
    if (lv === undefined) { unknown++; height[i] = i > 0 ? height[i - 1] : 1; } else height[i] = lv;
  }
  if (unknown > height.length * 0.4) {
    // 非本工具/非标准瓦片集：退化为「有瓦片=陆地」并按 GID 粗略分层，仅用于预览与出生点编辑
    for (let i = 0; i < height.length; i++) { const g = ground[i] & 0x1fffffff; height[i] = g ? 1 + (g % 6) : 0; }
  }
  const itemsRaw = layerOf('Items');
  /* 3.8.0 修复：旧版把 Items 图层里「任何非空瓦片的连通块」都算作资源点 —— 悬崖、墙体、石块也被计入
   * （迷宫 / 高地地图导出后再导入，12 个资源被识别成 26 个），公平度与体检里的资源平衡随之失真；
   * 「找回上一张地图」走的也是这条路径。现在：只有包含资源池瓦片（瓦片属性 res_pool）的连通块才算资源点，
   * 悬崖瓦片集（名称含 cliff）一律排除；TMX 未声明 res_pool（外部瓦片集等）时退回旧规则但仍排除悬崖。 */
  const { resGids, cliffRange } = itemTileInfo(xml);
  const isCliffGid = g => cliffRange.some(([a, b]) => g >= a && g < b);
  const items = itemsRaw ? Int32Array.from(itemsRaw, v => { const g = v & 0x1fffffff; return g && !isCliffGid(g) ? 1 : 0; }) : new Int32Array(rows * cols);
  /* 3.36.0 修复：资源池中心瓦片自带 res_pool 属性，直接按它定位。旧版对整个 Items 图层做连通分量再取重心，两个资源池只要斜角相邻
   * 就会被并成一个：近家资源每点 10 个时，110 个资源点保存后再恢复只剩 85 个、坐标正确的只有 70 个。没有 res_pool 属性的第三方地图仍用连通分量。 */
  let resources = null;
  if (itemsRaw && resGids.size) {
    const centers = Uint8Array.from(itemsRaw, v => resGids.has(v & 0x1fffffff) ? 1 : 0);
    resources = components(centers, rows, cols);
  }
  if (!resources) resources = components(items, rows, cols);
  const unitsRaw = layerOf('Units');
  const spawns = readSpawnSlots(unitsRaw, cols, cc);
  return {
    rows, cols, height, items, resources,
    positions: spawns.list.slice(0, MAX_SPAWN_POINTS).map(x => x.p),
    slots: spawns, ccSource: cc.source,
    mirroring: detectSymmetry(height, rows, cols), approximate: unknown > height.length * 0.4
  };
}
async function loadTmxBytes(bytes, name, { fromProject = false } = {}) {
  stageCompare(); // 3.26.0：导入 / 恢复项目 / 找回上一张 / 恢复历史版本都经过这里：替换前记下摘要，替换成功再提交
  const t = await parseTmx(bytes);
  // 3.7.0：读取悬崖 / 水域瓦片属性 —— 导入地图也能显示悬崖、精确体检；非标准瓦片地图用 water 属性修正水域
  let mk = null;
  try { mk = await tmxTerrainMasks(bytes); } catch (e) { console.warn('读取悬崖 / 水域瓦片失败', e); }
  if (mk && (mk.rows !== t.rows || mk.cols !== t.cols)) mk = null;
  if (mk && t.approximate && mk.nWater) { for (let i = 0; i < t.height.length; i++) if (mk.water[i]) t.height[i] = 0; t.mirroring = detectSymmetry(t.height, t.rows, t.cols); }
  resetEditorState();
  S.source = 'import';
  S.snapshotEpoch = -1;
  const snap = {
    meta: { height: t.rows, width: t.cols, mirroring: t.mirroring, num_command_centers: t.positions.length, num_resource_pulls: t.resources.length, completed_step: 5, current_step: 5, hill_drawing_mode: 'brush' },
    cc_positions: t.positions, resource_positions: t.resources,
    matrices: { height_map: { shape: [t.rows, t.cols], data: t.height }, items_matrix: { shape: [t.rows, t.cols], data: t.items },
      ...(mk ? { cliff_mask: { shape: [t.rows, t.cols], data: mk.cliff, count: mk.nCliff } } : {}) }
  };
  t.cliffs = mk?.nCliff || 0;
  S.lastTmx = bytes; S.tmxDirty = false; S.unitsDirty = false; S.slotVerified = null;
  S.spawnAuthority = t.positions.map(p => [...p]);
  // 3.3.0：team 缺号 / 重号 / 未知时，导出前统一重写为连续的 team 0..n-1（游戏中缺号会少玩家、重号会两个出生点同属一个玩家）
  const sl = t.slots;
  if (sl && (sl.gaps.length || sl.dups.length || sl.unknown)) { S.unitsDirty = true; t.slotIssues = sl; }
  // 3.4.0：导入地图的队伍按槽位推断（交替：奇数号玩家 A / 偶数号 B；A 队在前：前一半 A）。
  // 旧版按地图左右半边推断，与该地图真实的槽位分队经常不一致，映射表中大量出现「≠槽位」，点「按队伍排槽位」还会打乱原作者的槽位。
  if (!fromProject) {
    const mode = $('slotOrder').value, n = t.positions.length;
    if (mode !== 'engine') t.positions.forEach((q, i) => S.teamOverrides.set(keyOf(q), mode === 'alternate' ? (i % 2 ? 'B' : 'A') : (i < Math.ceil(n / 2) ? 'A' : 'B')));
  }
  $('width').value = t.cols; $('height').value = t.rows;
  if (!fromProject) {
    const n = Math.min(MAX_SPAWN_POINTS, t.positions.length);
    $('players').value = n; syncPresetFromPlayers();
    if (t.mirroring !== 'none') $('mirror').value = t.mirroring;
    $('mapName').value = String(name || '').replace(/\.(tmx|xml)$/i, '');
    S.importedName = $('mapName').value || null; // 3.26.0：记下「导入时代填」的名称，之后新生成的地图不再沿用（见 releaseImportedName）
    updateMirrorHint();
  } else S.importedName = null; // 项目自带的名称是用户起的，不属于「导入代填」
  setExportEnabled(true);
  S.view.fitted = false;
  setSnapshot(snap, { fit: true, fade: true });
  commitCompare();
  updateDirtyNote();
  return t;
}
async function importFile(file) {
  if (!file) return;
  if (/\.json$/i.test(file.name) || file.type === 'application/json') { await importProjectFile(file); return; }
  await locked(async () => {
    try {
      if (!await confirmDropEdits()) return;
      busy(true, '正在导入 TMX…', file.name, null, { cancellable: false });
      const bytes = new Uint8Array(await file.arrayBuffer()), stash = await stashCurrent(bytes);
      const t = await loadTmxBytes(bytes, file.name), back = await commitStash(stash);
      setStatus(`TMX 导入完成：${t.cols} × ${t.rows} · 出生点 ${t.positions.length} · 资源 ${t.resources.length}`);
      toast(`已导入 ${file.name}${t.mirroring !== 'none' ? ` · 检测到${MIRROR_LABELS[t.mirroring]}` : ''}`, 'success', 2800, back);
      if (t.approximate) toast('该 TMX 使用了非标准地形瓦片，地形预览为近似显示', 'warn', 4200);
      if (t.cliffs) setStatus(`TMX 导入完成：${t.cols} × ${t.rows} · 出生点 ${t.positions.length} · 资源 ${t.resources.length} · 悬崖 ${t.cliffs} 格`);
      if (t.slotIssues) {
        const si = t.slotIssues, parts = [];
        if (si.gaps.length) parts.push(`缺少玩家 ${si.gaps.slice(0, 6).map(x => x + 1).join('、')}${si.gaps.length > 6 ? '…' : ''}`);
        if (si.dups.length) parts.push(`玩家 ${si.dups.slice(0, 6).map(x => x + 1).join('、')} 重复`);
        if (si.unknown) parts.push(`${si.unknown} 个指挥中心无 team 属性`);
        toast(`该 TMX 的出生点槽位不连续（${parts.join('；')}），已按 team 顺序重新编号，导出时会写成连续槽位`, 'warn', 6500);
      }
      queueAutoSave();
      pushHistorySnapshot('导入').catch(() => {}); // 3.11.0：导入的地图也入历史，方便回溯
    } catch (e) { toast('TMX 导入失败：' + e.message, 'error', 4200); setStatus('TMX 导入失败：' + e.message); }
    finally { busy(false); $('tmxFile').value = ''; }
  });
}

/* ------------------------------------------------------------------ TMX：Units 图层修补
 * 只替换出生点 GID（保留图层中其他单位）。出生点 i 写入「team 属性 = i」的那个 GID（见 buildCcMap）。
 * 3.3.0 修复：旧版按「firstgid + 序号」写入，与瓦片 team 属性不一致，导致出生点序号 ↔ 游戏玩家映射错乱。
 */
/** 3.9.0：从 TMX 自带的瓦片集里找到带 res_pool 属性的瓦片，推出它所在的 3×3 资源池 GID 块（见上面 itemTileInfo
 * 的说明——这里同样复用 parseTilesets()，不用容易被自闭合 <tile> 标签搞错位的手写正则）。不写死具体数值——
 * 不同模板（tileset 1~5）的 firstgid 可能不同，这里按「该瓦片的 firstgid + 本地 id」加减瓦片集的 columns
 * 算出上下左右 8 个邻居的 GID，兼容任何模板，只要素材本身仍是 3×3 的九宫格资源池贴图。 */
function resourcePoolGids(xml) {
  for (const ts of parseTilesets(xml)) {
    if (!ts.firstgid || !ts.columns) continue;
    for (const [id, props] of ts.tiles) {
      if (!('res_pool' in props)) continue;
      const block = [];
      for (let dr = -1; dr <= 1; dr++) { const row = []; for (let dc = -1; dc <= 1; dc++) row.push(ts.firstgid + id + dr * ts.columns + dc); block.push(row); }
      return block;
    }
  }
  return null;
}
/* 3.9.0：把「按图层名查找 / 解码」从 Units 专用改为通用（新增 Items 图层的近家资源修补复用同一套逻辑） */
function findLayerByName(xml, name) {
  const re = /<layer\b[^>]*>/g; let m, want = String(name).toLowerCase();
  while ((m = re.exec(xml))) { const a = xmlAttrs(m[0]); if (String(a.name || '').toLowerCase() === want) return { m, attrs: a }; }
  return null;
}
async function readLayerByName(xml, name) {
  const hit = findLayerByName(xml, name); if (!hit) return null;
  const mapA = xmlAttrs(xml.match(/<map\b[^>]*>/)[0]);
  const cols = Number(mapA.width), rows = Number(mapA.height);
  const dataStart = xml.indexOf('<data', hit.m.index), tagEnd = dataStart < 0 ? -1 : xml.indexOf('>', dataStart), dataEnd = tagEnd < 0 ? -1 : xml.indexOf('</data>', tagEnd);
  if (dataStart < 0 || tagEnd < 0 || dataEnd < 0) return null;
  const da = xmlAttrs(xml.slice(dataStart, tagEnd + 1));
  if (/<chunk/.test(xml.slice(tagEnd, dataEnd))) throw new Error('不支持分块（chunk）图层');
  const cells = await decodeLayerData(da, xml.slice(tagEnd + 1, dataEnd).trim(), rows * cols);
  return { cells, rows, cols, da, tagEnd, dataEnd };
}
function findUnitsLayer(xml) { return findLayerByName(xml, 'units'); }
async function readUnitsLayer(xml) {
  const r = await readLayerByName(xml, 'units'); if (!r) return null;
  return { units: r.cells, rows: r.rows, cols: r.cols, da: r.da, tagEnd: r.tagEnd, dataEnd: r.dataEnd };
}
/* 3.19.0：出生点上限 50 → 100。内置蓝图（以及引擎生成的 TMX）只带一个 50 格的「50pCommandCenter」瓦片集，team 0～49。
 * 出生点超过现有槽位时，在所有瓦片集之后追加该瓦片集的副本：firstgid 取当前最大 GID 之后的空位，名称加 _ext 后缀，
 * 贴图（embedded_png）原样复用，每个瓦片的 team 属性整体加上偏移量（第一份副本即 team 50～99）。
 * 新瓦片集只追加在末尾、firstgid 最大，不会改变任何已有瓦片的 GID，旧地图数据完全不受影响；
 * 槽位映射 buildCcMap 本来就合并所有瓦片集里带 unit=commandCenter + team 的瓦片，因此映射表 / 读回校验 / 导入都自动识别。
 * 主瓦片集是外部 .tsx 或缺少 team 属性时无法安全复制，返回原文（调用方仍按原容量截断并提示）。 */
function extendCcTileset(xml, need) {
  const head = tmxHeadXml(xml), cc = buildCcMap(head);
  need = Math.min(need, MAX_SPAWN_POINTS);
  if (cc.capacity >= need || cc.source !== 'props' || !cc.primary || cc.primary.external) return { xml, added: 0 };
  // 逐个扫描 <tileset>：自闭合（外部 .tsx）的没有正文；有正文的取到对应的 </tileset>。
  // 注意：引擎写出的 TMX 属性顺序不固定（如 <property value="0" name="team" />），所以下面一律按属性名解析，不依赖顺序。
  const re = /<tileset\b([^>]*?)(\/?)>/g;
  let block = null, lastEnd = -1, m;
  while ((m = re.exec(head))) {
    let end = re.lastIndex;
    if (!m[2]) { const close = head.indexOf('</tileset>', re.lastIndex); if (close < 0) break; end = close + 10; re.lastIndex = end; }
    lastEnd = end;
    if (Number(xmlAttrs(m[1]).firstgid) === cc.primary.firstgid && !m[2]) block = head.slice(m.index, end);
  }
  if (!block || lastEnd < 0) return { xml, added: 0 };
  const base = cc.capacity, span = Math.max(1, cc.primary.tilecount || MAX_SPAWN_POINTS);
  let nextGid = parseTilesets(head).reduce((mx, t) => Math.max(mx, t.firstgid + Math.max(1, t.tilecount)), 1);
  const setAttr = (tag, name, val) => tag.replace(new RegExp(`(\\s${name}=")[^"]*(")`), `$1${val}$2`);
  let extra = '', added = 0;
  for (let off = base, k = 1; off < need; off += span, k++) {
    const copy = block
      .replace(/<tileset\b[^>]*>/, t => setAttr(setAttr(t, 'firstgid', nextGid), 'name', `${xmlAttrs(t.slice(8, -1)).name || 'CommandCenter'}_ext${k}`))
      .replace(/<property\b[^>]*?\/?>/g, t => { const at = xmlAttrs(t.replace(/^<property|\/?>$/g, '')); return at.name === 'team' && /^\d+$/.test(at.value || '') ? setAttr(t, 'value', Number(at.value) + off) : t; });
    extra += '\n  ' + copy;
    nextGid += span; added += span;
  }
  return { xml: xml.slice(0, lastEnd) + extra + xml.slice(lastEnd), added };
}
/** 3.20.0：当前 TMX 的指挥中心槽位最多能被 extendCcTileset 扩展到多少（主瓦片集为内嵌且带 team 属性时可扩到上限） */
function ccExtendableCap(cc = ccMapFor()) {
  const ok = cc.source === 'default' || (cc.source === 'props' && cc.primary && !cc.primary.external);
  return ok ? MAX_SPAWN_POINTS : cc.capacity;
}
/* 3.32.0：起始建造者（移植自上游 cf837daa）——从 TMX 瓦片集里找 unit=builder + team 的瓦片，建立 team ↔ GID 映射。
 * 引擎在 run_finalize 写出 TMX 时会为每个指挥中心放置同队建造者；但离线版的「智能布点 / 大图分步 / 形态模板」由 JS 放置出生点，
 * 引擎写 TMX 时 Units 图层还是空的，建造者要等 JS 写回出生点时才补上。这里在 patchTmxUnits 里按与 Rust 完全相同的规则
 * 重新对齐建造者：清掉旧建造者 → 为每个有效槽位在指挥中心附近找一块空地放同队建造者（增删 / 移动出生点后也会自动跟随）。 */
function buildBuilderMap(xmlHead) {
  const teamGid = new Map(), gidTeam = new Map();
  for (const ts of parseTilesets(xmlHead || '')) {
    for (const [id, p] of ts.tiles) {
      if (!/^\s*builder\s*$/i.test(String(p.unit ?? ''))) continue;
      const team = Number(p.team);
      if (!Number.isInteger(team) || team < 0 || teamGid.has(team)) continue;
      const g = ts.firstgid + id;
      teamGid.set(team, g); gidTeam.set(g, team);
    }
  }
  if (!teamGid.size) return null;
  return { teamGid, gidTeam, maxTeam: Math.max(...teamGid.keys()) };
}
/** 与 Rust find_builder_position 相同的偏移优先级：优先指挥中心朝向地图内侧 5 格处，其次向四周扩展；只考虑距中心 ≥3 的格子 */
function findBuilderCell(units, rows, cols, height, items, centerRow, centerCol) {
  const inward = centerRow <= Math.floor(rows / 2) ? 1 : -1;
  const offsets = [];
  for (let ro = -12; ro <= 12; ro++) for (let co = -12; co <= 12; co++) {
    if (Math.max(Math.abs(ro), Math.abs(co)) < 3) continue;
    offsets.push([Math.abs(ro - inward * 5) * 2 + Math.abs(co), ro, co]);
  }
  offsets.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const total = rows * cols;
  const hOk = height?.data && height.data.length === total, iOk = items?.data && items.data.length === total;
  for (const [, ro, co] of offsets) {
    const r = centerRow + ro, c = centerCol + co;
    if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
    const i = r * cols + c;
    if ((units[i] & 0x1fffffff) !== 0) continue;
    if (hOk && height.data[i] <= 0) continue;
    if (iOk && items.data[i] !== 0) continue;
    return i;
  }
  return -1;
}
async function patchTmxUnits(tmx, positions, snap = S.snapshot) {
  let xml = new TextDecoder().decode(tmx);
  let extended = 0;
  if (positions.length > ENGINE_MAX_CC || positions.length > ccMapFor(tmx).capacity) { const ex = extendCcTileset(xml, positions.length); xml = ex.xml; extended = ex.added; } // 3.19.0
  const L = await readUnitsLayer(xml);
  if (!L) return { tmx, changed: false, missing: !findUnitsLayer(xml) };
  const { units, rows, cols, da, tagEnd, dataEnd } = L;
  const cc = buildCcMap(tmxHeadXml(xml));
  const cap = cc.capacity;
  let changed = false;
  const want = new Map();
  positions.slice(0, cap).forEach((p, i) => want.set(p[0] * cols + p[1], cc.gidForTeam(i)));
  for (let i = 0; i < units.length; i++) {
    const g = units[i] & 0x1fffffff;
    const target = want.has(i) ? want.get(i) : (g && cc.isCc(g) ? 0 : units[i]);
    if (units[i] !== target) { units[i] = target; changed = true; }
  }
  // 3.32.0：重建起始建造者（每个槽位 team t 一个同队建造者；没有该瓦片集的第三方 TMX 自动跳过）
  const bm = buildBuilderMap(tmxHeadXml(xml));
  if (bm) {
    const beforeUnits = units.slice();
    for (let i = 0; i < units.length; i++) {
      const g = units[i] & 0x1fffffff;
      if (g && bm.gidTeam.has(g)) units[i] = 0;
    }
    const hm = getMatrix('height_map', snap), im = getMatrix('items_matrix', snap);
    const maxTeam = Math.min(positions.length, cap, bm.maxTeam + 1);
    for (let t = 0; t < maxTeam; t++) {
      const gid = bm.teamGid.get(t); if (!gid) continue;
      const p = positions[t], cr = Math.round(p[0]), cc2 = Math.round(p[1]);
      if (cr < 0 || cc2 < 0 || cr >= rows || cc2 >= cols) continue;
      const idx = findBuilderCell(units, rows, cols, hm, im, cr, cc2);
      if (idx >= 0) units[idx] = gid;
    }
    // 只有结果真的和原来不同才算修改，避免每次写回都无谓地重压缩 TMX
    let builderChanged = false;
    for (let i = 0; i < units.length; i++) if (units[i] !== beforeUnits[i]) { builderChanged = true; break; }
    if (builderChanged) changed = true; else units.set(beforeUnits);
  }
  const truncated = positions.length > cap ? cap : 0;
  if (extended) changed = true; // 3.19.0：补了瓦片集，即使 Units 图层碰巧未变也要写回
  if (!changed) return { tmx, changed: false, truncated, source: cc.source };
  const bytes = new Uint8Array(units.buffer, units.byteOffset, units.byteLength);
  let body;
  if (da.encoding === 'csv') {
    const lines = []; for (let r = 0; r < rows; r++) lines.push(Array.from(units.subarray(r * cols, (r + 1) * cols)).join(','));
    body = '\n' + lines.join(',\n') + '\n';
  } else {
    let packed = bytes;
    if (da.compression === 'gzip') packed = await gzip(bytes);
    else if (da.compression === 'zlib') packed = await streamTransform(bytes, 'deflate', true);
    body = bytesToBase64(packed);
  }
  return { tmx: new TextEncoder().encode(xml.slice(0, tagEnd + 1) + body + xml.slice(dataEnd)), changed: true, truncated, source: cc.source, extended };
}
/** 3.9.0：近家资源点修补 Items 图层（与 patchTmxUnits 同构：读层 → 改数组 → 按原编码/压缩写回）。
 * addPoints 是新增资源点的中心坐标；每个点按 resourcePoolGids 算出的 3×3 块写入 GID。
 * 找不到 res_pool 瓦片（非本工具生成的第三方 TMX）时返回 noPool，调用方据此提示「资源点只在画布可见，未写入导出文件」。 */
async function patchTmxItems(tmx, addPoints) {
  if (!addPoints?.length) return { tmx, changed: false };
  const xml = new TextDecoder().decode(tmx);
  const L = await readLayerByName(xml, 'Items');
  if (!L) return { tmx, changed: false, missing: true };
  const block = resourcePoolGids(xml);
  if (!block) return { tmx, changed: false, noPool: true };
  const { cells, rows, cols, da, tagEnd, dataEnd } = L;
  let changed = false;
  for (const [r, c] of addPoints) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      const gid = block[dr + 1][dc + 1], idx = rr * cols + cc;
      if (cells[idx] !== gid) { cells[idx] = gid; changed = true; }
    }
  }
  if (!changed) return { tmx, changed: false };
  const bytes = new Uint8Array(cells.buffer, cells.byteOffset, cells.byteLength);
  let body;
  if (da.encoding === 'csv') {
    const lines = []; for (let r = 0; r < rows; r++) lines.push(Array.from(cells.subarray(r * cols, (r + 1) * cols)).join(','));
    body = '\n' + lines.join(',\n') + '\n';
  } else {
    let packed = bytes;
    if (da.compression === 'gzip') packed = await gzip(bytes);
    else if (da.compression === 'zlib') packed = await streamTransform(bytes, 'deflate', true);
    body = bytesToBase64(packed);
  }
  return { tmx: new TextEncoder().encode(xml.slice(0, tagEnd + 1) + body + xml.slice(dataEnd)), changed: true };
}
/* ------------------------------------------------------------------ 3.34.0：成图地形真值 + 落点体检
 * 问题：引擎在 run_finalize 里做瓦片平滑（smooth_terrain_tiles）时，局部 level=1 的陆地会被削成水；
 *   而 add_command_centers / add_resource_pulls 用的是平滑前的 height_map，add_command_centers 甚至完全
 *   不检查高度。于是界面判定「陆地」的落点，在导出的 TMX 里可能是水；火山等模板的水瓦片就是岩浆贴图，
 *   表现为「出生点 / 矿点建在水面或岩浆上，不能用」。
 * 修复：以最终 TMX 的 Ground 图层为真值还原高度场（>0 可建造，<=0 水/岩浆），覆盖引擎快照的 height_map，
 *   让 spawnCellValid / resourceCellValid / 智能布点 / 近家资源 / 起始建造者全部按成图判定；
 *   再把已经落在水/岩浆上的出生点与资源点就近移到合法陆地（或移除），并同步 Units / Items 图层。
 * 这一层在 WASM 之外生效，因此无需重新编译引擎即可覆盖 Android / PC 现有构建。
 */
async function finalTerrainFromTmx(tmx) {
  if (!tmx?.length) return null;
  let xml;
  try { xml = new TextDecoder().decode(tmx); } catch { return null; }
  const mapTag = xml.match(/<map\b[^>]*>/); if (!mapTag) return null;
  const ma = xmlAttrs(mapTag[0]);
  const rows = Number(ma.height || 0), cols = Number(ma.width || 0);
  if (!rows || !cols) return null;
  let L;
  try { L = await readLayerByName(xml, 'Ground'); } catch { return null; }
  if (!L || L.cells.length !== rows * cols) return null;
  const tilesets = [...xml.matchAll(/<tileset\b[^>]*>/g)].map(m => xmlAttrs(m[0]));
  const terrainTs = tilesets.find(t => /autolight/i.test(t.name || ''));
  const base = terrainTs ? Number(terrainTs.firstgid) : 201;
  const height = new Int32Array(rows * cols);
  let unknown = 0;
  for (let i = 0; i < height.length; i++) {
    const lv = TILE_HEIGHT.get((L.cells[i] & 0x1fffffff) - base);
    if (lv === undefined) { unknown++; height[i] = i > 0 ? height[i - 1] : 1; }
    else height[i] = lv;
  }
  // 非本工具 / 非标准瓦片集：与 parseTmx 一致，退化为近似显示，不做覆盖也不做修复
  if (unknown > height.length * 0.4) return null;
  return { height, rows, cols };
}
/** 把成图高度场写回快照：之后所有合法性判定都以最终 TMX 为准 */
function applyFinalTerrain(s, fin) {
  if (!s || !fin) return false;
  const [rows, cols] = dimsOf(s);
  if (rows !== fin.rows || cols !== fin.cols) return false;
  s.matrices = s.matrices || {};
  s.matrices.height_map = { shape: [rows, cols], data: fin.height };
  return true;
}
/** 半径 rad 的 footprint 是否全是可建造陆地（水/岩浆一律不可） */
function groundFootprintOk(s, r, c, rad = 1) {
  const h = terrainMatrix(s), [rows, cols] = dimsOf(s);
  if (!h?.data || h.shape?.[1] !== cols) return true; // 没有地形数据时沿用原有判定
  for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) return false;
    if (h.data[rr * cols + cc] <= 0) return false;
  }
  return true;
}
/** 在 (r,c) 附近按距离升序找一个满足 fn 的格子；maxR 控制搜索范围，避免大图上无谓扫描 */
function nearestValidCell(s, r, c, maxR, fn, skip = new Set()) {
  const [rows, cols] = dimsOf(s);
  const cand = [];
  for (let dr = -maxR; dr <= maxR; dr++) for (let dc = -maxR; dc <= maxR; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
    if (skip.has(rr * cols + cc)) continue;
    cand.push([dr * dr + dc * dc, rr, cc]);
  }
  cand.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  for (const [, rr, cc] of cand) if (fn(rr, cc)) return [rr, cc];
  return null;
}
/** 同步 units_matrix 里的指挥中心 / 建造者 GID（enginePositionsBySlot 与写回流程都读它） */
function syncUnitsMatrix(s, positions) {
  const u = getMatrix('units_matrix', s), [rows, cols] = dimsOf(s);
  if (!u?.data || u.shape?.[1] !== cols || u.data.length !== rows * cols) return;
  for (let i = 0; i < u.data.length; i++) {
    const g = u.data[i] & 0x1fffffff;
    if ((g >= CC_GID_BASE && g < CC_GID_BASE + MAX_SPAWN_POINTS) || (g >= 351 && g < 401)) u.data[i] = 0;
  }
  positions.forEach((p, i) => {
    const r = Math.round(p[0]), c = Math.round(p[1]);
    if (r >= 0 && c >= 0 && r < rows && c < cols) u.data[r * cols + c] = CC_GID_BASE + i;
  });
}
/** 只清/写资源池 3×3 的 GID，不碰悬崖、墙体等其他 Items 内容 */
function poolGidSet(tmx) {
  try {
    const block = resourcePoolGids(new TextDecoder().decode(tmx));
    return block ? { block, gids: new Set(block.flat()) } : null;
  } catch { return null; }
}
function mutateItemsFootprint(s, p, block, clear, cols) {
  const items = getMatrix('items_matrix', s);
  if (!items?.data || items.shape?.[1] !== cols || !block) return;
  const [r, c] = p;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || cc < 0 || rr >= items.shape[0] || cc >= cols) continue;
    const k = rr * cols + cc;
    if (clear) { if (block.gids.has(items.data[k] & 0x1fffffff)) items.data[k] = 0; }
    else items.data[k] = block.block[dr + 1][dc + 1];
  }
}
/** 3.34.0：从 Items 图层删除若干资源点的 3×3 footprint（与 patchTmxItems 同构） */
async function patchTmxItemsRemove(tmx, removePoints) {
  if (!removePoints?.length) return { tmx, changed: false };
  const xml = new TextDecoder().decode(tmx);
  const L = await readLayerByName(xml, 'Items');
  if (!L) return { tmx, changed: false, missing: true };
  const block = resourcePoolGids(xml);
  if (!block) return { tmx, changed: false, noPool: true };
  const gids = new Set(block.flat());
  const { cells, rows, cols, da, tagEnd, dataEnd } = L;
  let changed = false;
  for (const [r, c] of removePoints) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      const idx = rr * cols + cc;
      if (gids.has(cells[idx] & 0x1fffffff)) { cells[idx] = 0; changed = true; }
    }
  }
  if (!changed) return { tmx, changed: false };
  const bytes = new Uint8Array(cells.buffer, cells.byteOffset, cells.byteLength);
  let body;
  if (da.encoding === 'csv') {
    const lines = []; for (let r = 0; r < rows; r++) lines.push(Array.from(cells.subarray(r * cols, (r + 1) * cols)).join(','));
    body = '\n' + lines.join(',\n') + '\n';
  } else {
    let packed = bytes;
    if (da.compression === 'gzip') packed = await gzip(bytes);
    else if (da.compression === 'zlib') packed = await streamTransform(bytes, 'deflate', true);
    body = bytesToBase64(packed);
  }
  return { tmx: new TextEncoder().encode(xml.slice(0, tagEnd + 1) + body + xml.slice(dataEnd)), changed: true };
}
/**
 * 成图落点体检：把落在水/岩浆上的出生点 / 资源点就近移到合法陆地，实在没有空间时移除。
 * 返回修补后的 TMX 与统计；调用方应把它写回 S.lastTmx。
 * 3.35.0：审计只看「3×3 footprint 是否全是陆地」——与缺陷定义（落在水面/岩浆）一致。
 *   旧版额外套用墙线 / 多边形分层 / items 半径等更严格的放置规则（资源点 resTerrainValid、
 *   出生点 spawnCellValid），而引擎自动布点（尤其地形形态模板的坡道 / 分层高地）按自己的规则
 *   放点，结果把大量本来合法的落点（山湖 2 出生点 + 12 矿点、迷宫 8 出生点 + 8 矿点）
 *   误判成「落在水/岩浆上」并迁移、弹出误导提示；迁移目标仍用完整规则校验，保证移过去的位置真正合法。
 */
async function repairGroundPlacements(s, tmx) {
  const zero = { tmx, movedCc: 0, droppedCc: 0, movedRes: 0, droppedRes: 0 };
  if (!s || !tmx?.length) return zero;
  const [rows, cols] = dimsOf(s);
  if (!rows || !cols) return zero;
  const h = terrainMatrix(s);
  if (!h?.data || h.shape?.[1] !== cols || h.data.length !== rows * cols) return zero;
  const pool = poolGidSet(tmx);
  let cur = tmx;
  const stats = { tmx: cur, movedCc: 0, droppedCc: 0, movedRes: 0, droppedRes: 0 };

  /* 3.36.0：顺序改为「腾出不合格资源池的格子 → 迁移出生点 → 迁移资源点」。旧版先搬资源点，它可能正好占掉出生点附近唯一的合法落点，
   * 出生点随后因无处可去被移除（合成用例 8 次里触发 3～4 次）。出生点比资源点重要，应当先挑位置。
   * TMX 没有 res_pool 瓦片（第三方 / 外部瓦片集）时无法写回 Items 图层，跳过资源修补以免快照与 TMX 不一致。 */
  const res = (s.resource_positions || []).map(p => [Math.round(p[0]), Math.round(p[1])]);
  const badRes = res.filter(p => !groundFootprintOk(s, p[0], p[1], 1));
  if (pool) for (const p of badRes) mutateItemsFootprint(s, p, pool, true, cols);

  /* ① 出生点：只把 footprint 压到水/岩浆上的点就近重安置；目标格用完整 spawnCellValid 校验，与已有出生点保持最小间距 */
  const cc = (s.cc_positions || []).map(p => [Math.round(p[0]), Math.round(p[1])]);
  const badCc = cc.filter(p => !groundFootprintOk(s, p[0], p[1], 1));
  // 3.36.0：原位替换而不是「剔除后追加到末尾」，玩家编号不因迁移而改变；ccMap 供调用方把手动队伍带过去
  const slots = cc.map(p => badCc.includes(p) ? null : p);
  const sep = Math.max(3, Math.min(rows, cols) * 0.04);
  cc.forEach((p, i) => {
    if (slots[i]) return;
    slots[i] = nearestValidCell(s, p[0], p[1], 14, (r, c) =>
      spawnCellValid(s, r, c) && groundFootprintOk(s, r, c, 1)
      && slots.every(q => !q || Math.hypot(q[0] - r, q[1] - c) >= sep));
    if (slots[i]) stats.movedCc++; else stats.droppedCc++;
  });
  const finalCc = slots.filter(Boolean);
  if (badCc.length) {
    stats.ccMap = cc.map((p, i) => [p, slots[i]]);
    s.cc_positions = finalCc.map(p => [p[0], p[1]]);
    if (s.meta) s.meta.num_command_centers = finalCc.length;
  }

  /* ② 资源点：在附近找合规位置（或删除），同步 items_matrix 与 Items 图层 */
  if (pool && badRes.length) {
    const finalRes = res.filter(p => !badRes.includes(p)), addedRes = [];
    for (const p of badRes) {
      const target = nearestValidCell(s, p[0], p[1], 20, (r, c) => // 3.36.0：8 → 20 格，出生点先占位后仍能找到落脚处；近处有位置时结果不变
        groundFootprintOk(s, r, c, 1) && resourceCellValid(s, r, c, { edgeMargin: 1 })
        && finalRes.every(q => Math.hypot(q[0] - r, q[1] - c) >= NEAR_RES_SEP)
        // 与引擎 add_resource_pulls 一致：资源池中心距出生点 Chebyshev > 4（否则池边会压进出生点半径 2 的检查圈）
        && (s.cc_positions || []).every(q => Math.max(Math.abs(q[0] - r), Math.abs(q[1] - c)) > 4));
      if (target) { finalRes.push(target); addedRes.push(target); mutateItemsFootprint(s, target, pool, false, cols); stats.movedRes++; }
      else stats.droppedRes++;
    }
    s.resource_positions = finalRes.map(p => [p[0], p[1]]);
    if (s.meta) s.meta.num_resource_pulls = finalRes.length;
    const a = await patchTmxItemsRemove(cur, badRes); if (a.changed) cur = a.tmx;
    if (addedRes.length) { const b = await patchTmxItems(cur, addedRes); if (b.changed) cur = b.tmx; }
    stats.tmx = cur;
  }

  /* ③ 最后写 Units：起始建造者要避开迁移后的资源池 */
  if (badCc.length) {
    syncUnitsMatrix(s, finalCc);
    const r = await patchTmxUnits(cur, finalCc, s);
    if (r.changed) cur = r.tmx;
    stats.tmx = cur;
  }
  return stats;
}

/** 3.3.0：读回 TMX，逐个核对「出生点 i 的坐标」与「team = i 的指挥中心坐标」，保证导出结果与界面编号完全一致 */
async function verifySpawnMapping(tmx, positions) {
  const xml = new TextDecoder().decode(tmx);
  const L = await readUnitsLayer(xml);
  if (!L) return { ok: !positions.length, rows: [], missing: true };
  const cc = buildCcMap(tmxHeadXml(xml));
  const back = readSpawnSlots(L.units, L.cols, cc);
  const byTeam = new Map(back.list.map(x => [x.team, x]));
  const rowsOut = positions.slice(0, MAX_SPAWN_POINTS).map((p, i) => {
    const hit = byTeam.get(i);
    return { player: i + 1, team: i, gid: cc.gidForTeam(i), pos: p, ok: !!hit && hit.p[0] === p[0] && hit.p[1] === p[1] };
  });
  const extra = back.list.length - rowsOut.filter(r => r.ok).length;
  return { ok: rowsOut.every(r => r.ok) && extra === 0 && !back.dups.length, rows: rowsOut, extra, dups: back.dups, source: cc.source, capacity: cc.capacity };
}
/* 3.14.0 修复：对 S.lastTmx 的「读 → 异步压缩 → 写回」统一用比较后交换（CAS）。
 * 近家资源点的新增 / 删除过去直接读 S.lastTmx、await 压缩后无条件写回；期间若自动保存的 syncTmxUnits 先写回了
 * 带新出生点的 TMX，这里会用旧基底把它覆盖，而 unitsDirty 已被清除，出生点修改就静默丢失。
 * 这类补丁（写入 GID / 清零格子）都是幂等的，基底变了就在新基底上重做，最多 4 次。 */
/* 3.15.0 修复：CAS 只比较 TMX 字节对象，不比较「是哪张地图」。补丁计算期间若换成了另一张地图（生成 / 恢复历史 / 导入），
 * 旧版会把「在 (r,c) 清零 / 写入资源池」的补丁在新地图的 TMX 上重做一遍——新地图的 Items 图层被凭空挖掉一块或多出一个资源池。
 * 现在补丁绑定到开始时的快照对象，快照被替换就放弃（返回 null），只在同一张地图内重做。 */
/* 3.40.0 修复（会改坏上一张地图）：分步生成到一半时，S.lastTmx 仍是上一张完整地图的 TMX（见 mapUnfinished），画布却已经是新地图。
 * 出生点写回早有这层判断，资源点补丁没有：在未完成的地图上点「补齐近家资源」，新地图的资源池会被写进上一张地图
 * （实测 14 → 21 个），之后「载入上一张完整地图」或恢复草稿拿到的就是被改坏的文件。未完成的地图没有自己的 TMX，直接放弃补丁。 */
async function mutateTmx(patchFn) {
  if (mapUnfinished()) return null;
  const owner = S.snapshot;
  for (let i = 0; i < 4; i++) {
    const src = S.lastTmx;
    if (!src || S.snapshot !== owner) return null;
    const r = await patchFn(src);
    if (S.snapshot !== owner) return null;
    if (S.lastTmx === src) { if (r?.changed && r.tmx) S.lastTmx = r.tmx; return r; }
  }
  throw new Error('TMX 正在被其他操作修改，请稍后重试');
}
/* 3.7.0 修复：TMX 写回竞态。
 * 旧版 syncTmxUnits 先读 S.lastTmx、await 压缩（大地图要几百毫秒），再无条件写回 S.lastTmx 并清除 unitsDirty。
 * 在这段时间里如果：① 引擎返回了新地图（生成 / 完成地图）—— 新 TMX 会被旧地图的修补结果覆盖，导出的是上一张地图；
 * ② 用户又拖动了出生点 —— unitsDirty 被错误清除，新位置永远不会写入导出文件。
 * 触发路径：Ctrl+S / 「保存项目」/ 自动保存 / 安卓 onPause 与生成并发。
 * 现在：所有写回串行执行；写回前后比对 TMX 是否仍是同一份，不是则丢弃结果；出生点在期间变化则保留 dirty 标记。 */
let unitsSyncChain = Promise.resolve();
function syncTmxUnits() {
  const job = unitsSyncChain.then(syncTmxUnitsNow, syncTmxUnitsNow);
  unitsSyncChain = job.catch(() => {});
  return job;
}
/* 3.20.0 修复（第十八轮审查 · 缺陷 1）：分步模式下，在一张完整地图之后重新执行「海岸线」或「高度与海洋」步骤，
 * 画布上就变成一张「未完成」的新地图（引擎 meta.completed_step < 5，实测：海岸线 → 0、高度 → 2；画笔 / 资源等
 * 编辑不会降低它），而 S.lastTmx 仍是上一张完整地图。旧版此时：
 *   ① 写回出生点（导出 / 保存项目 / 自动保存 / 安卓切后台都会触发）会把画布上「未完成地图」的出生点（通常 0 个）
 *      写进上一张地图的 TMX——上一张地图的出生点被全部抹掉；
 *   ② 导出对话框说「地形被编辑过」，唯一选项是「导出旧版 TMX」，于是导出一张出生点被清空的旧地图，小地图 PNG 却画的是新地图。
 * 现在：未完成的地图一律不往 TMX 写出生点（保留 dirty 标记，完成地图时引擎会生成新 TMX）；导出时给出准确说明与两条出路。 */
function mapUnfinished(s = S.snapshot) { return !!s && S.source === 'engine' && (s.meta?.completed_step ?? 5) < 5; }
async function syncTmxUnitsNow() {
  if (!S.lastTmx || !S.unitsDirty) return;
  if (mapUnfinished()) return; // 3.20.0：TMX 属于上一张完整地图，不能写入未完成地图的出生点
  const src = S.lastTmx, spawns = currentSpawns(), sig = spawns.map(keyOf).join(';');
  const r = await patchTmxUnits(src, spawns);
  if (S.lastTmx !== src) return; // 期间 TMX 已被新地图替换：旧结果作废，新地图保持 dirty，由下一次写回处理
  S.lastTmx = r.tmx;
  S.unitsDirty = currentSpawns().map(keyOf).join(';') !== sig;
  // 3.37.0 修复：出生点写回后 TMX 已换成新字节（含起始建造者等 Units 变化），通知实景贴图重新读取 / 重绘；
  // 旧版不排帧，实景图层会一直显示写回前的旧单位，直到用户下一次操作触发重绘。
  if (S.layers.tiles) scheduleRender();
  if (r.extended) updateSpawnUI(); // 3.20.0 修复：瓦片集扩展后槽位 / GID 变了，列表要按新映射重绘（否则 51 号之后仍显示旧提示）
  // 旧实现在缺少 Units 图层时静默丢弃出生点修改，现在明确提示
  if (r.missing && spawns.length) toast('该 TMX 没有 Units 图层，出生点修改无法写入导出文件（地形照常导出）', 'warn', 5200);
  if (r.truncated) toast(`该 TMX 的指挥中心瓦片集只有 ${r.truncated} 个槽位，超出的出生点未写入`, 'warn', 5200);
  if (r.source === 'linear') toast('该 TMX 的指挥中心瓦片缺少 team 属性，已按线性顺序写入，游戏内玩家顺序可能与编号不同', 'warn', 5600);
  if (!r.missing && spawns.length) {
    const v = await verifySpawnMapping(r.tmx, spawns);
    if (S.lastTmx !== r.tmx || S.unitsDirty) return; // 校验期间地图或出生点又变了：结果不再代表当前状态
    S.slotVerified = v.ok;
    if (!v.ok) { console.warn('出生点映射校验失败', v); toast('出生点槽位校验未通过：导出文件中的玩家编号与界面不一致，请打开「槽位映射表」查看', 'error', 6000); }
    updateSlotBadge();
  }
}

/* ------------------------------------------------------------------ 近家资源点（3.9.0 新增）
 * 需求：无论地图多大、出生点多少、是否对称/怎么对称，每个出生点周边 10～20 格直线距离内都有 ≥2 个可用资源点。
 *
 * 设计取舍（与「出生点完全由 JS 侧管理」同一思路，避免对引擎做大量小颗粒 RPC）：
 *   · 实测对引擎 place_resource_manual 逐点调用，每次都会把整张地图的 6 张矩阵传回来，
 *     160×160 约 56ms/次、400×400 约 484ms/次，随面积增长；大地图 + 多出生点会拖到几分钟，
 *     且容器内没有 Rust 工具链，无法重新编译 WASM 绕开这个限制。
 *   · 因此资源点的「合法性判定」「对称镜像」「TMX 写入」全部搬到 JS 侧完成，只在最后把结果整图
 *     写回 S.snapshot（画布/小地图/体检/公平度都直接读这里）与 S.lastTmx（Items 图层按资源池瓦片的
 *     3×3 GID 块写入，GID 从当前 TMX 自带瓦片集动态解析，见 resourcePoolGids，不写死任何模板）。
 *   · 合法性判定复用 spawnCellValid 已经验证过的规则（陆地 3×3、墙线/悬崖/已占用格半径检查），
 *     保证与指挥中心同一套标准，不额外发明一套可能更容易出 bug 的新规则。
 *   · 可达性：以出生点为中心做局部 BFS（包围盒按距离上限+2 格裁剪，不是整图 BFS），避免资源点
 *     被放到隔着海域或者没有坡道可下的高地上却只是直线距离达标。
 *   · 对称：不依赖「对称模式」这个全局设置本身，而是直接在出生点的真实坐标里两两测试 5 种翻转
 *     （水平/垂直/主对角/副对角/双轴）是否正好互为镜像，命中的分到同一组。这样无论地图是用哪种
 *     对称模式生成的、还是导入/手改过局部坐标的，都能按「实际几何关系」正确配对，而不是假设
 *     每个出生点都严格符合某个全局模式。配不上对的出生点单独成组，各自独立放置。
 *   · 随机性由出生点坐标决定的种子控制（mulberry32），同样的出生点/地形下重复执行结果一致，
 *     满足“撤销后重做要能复现”的要求，同时在等距候选格里仍有变化，不会每次都贴着同一个角落。
 */
const NEAR_RES_DEFAULTS = { enabled: true, perSpawn: 2, min: 10, max: 20 };
const NEAR_RES_PER_SPAWN_MIN = 2, NEAR_RES_PER_SPAWN_MAX = 20; // 每个出生点补足个数由 2/3/4 三档放宽为 2～20 连续可调（与 index.html 的 min/max 一致）
const NEAR_RES_SEP = 4;          // 新增资源点中心之间的最小间距（3×3 footprint 留一点缝隙，避免贴在一起）
const NEAR_RES_SPAWN_SEP = 6;    // 距「非自己」的出生点至少留这么远
S.nearRes = { ...NEAR_RES_DEFAULTS };
S.nearResKeys = new Set();       // 当前 resource_positions 里，由本功能新增（而非引擎放置）的点，用于单独删除/统计
let nearResSeq = 0;              // 调试/日志用的批次号

/** 把「水平/垂直/主对角/副对角/双轴」的单点翻转抽成可复用的纯函数，供出生点配对与资源点镜像共用 */
const RESOURCE_FLIPS = {
  h: (r, c, rows) => [rows - 1 - r, c],
  v: (r, c, rows, cols) => [r, cols - 1 - c],
  b: (r, c, rows, cols) => [rows - 1 - r, cols - 1 - c],
  d1: (r, c) => [c, r],
  d2: (r, c, rows, cols) => [cols - 1 - c, rows - 1 - r]
};
function detectFlip(p0, p1, rows, cols) {
  for (const k of ['h', 'v', 'b', 'd1', 'd2']) {
    const [fr, fc] = RESOURCE_FLIPS[k](p0[0], p0[1], rows, cols);
    if (fr === p1[0] && fc === p1[1]) return k;
  }
  return null;
}
/** 按「谁是谁的镜像」把出生点分组；每组第一个是 primary，其余成员带上相对 primary 的翻转方式（没有则 null=落单） */
function groupSpawnOrbits(spawns, rows, cols) {
  const n = spawns.length, used = new Array(n).fill(false), groups = [];
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    const members = [{ idx: i, flip: null }]; used[i] = true;
    for (let j = i + 1; j < n; j++) {
      if (used[j]) continue;
      const f = detectFlip(spawns[i], spawns[j], rows, cols);
      if (f) { members.push({ idx: j, flip: f }); used[j] = true; }
    }
    groups.push(members);
  }
  return groups;
}
function seededRng(seed) {
  let a = seed >>> 0 || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashSeed = (r, c, extra = 0) => (((r | 0) * 73856093) ^ ((c | 0) * 19349663) ^ ((extra | 0) * 83492791)) >>> 0;
/** 墙线/悬崖是否在 (r,c) 处阻挡：与 spawnCellValid 的多边形分层判定完全一致（分层边界算墙，缺口/坡道不算） */
function isWallBlocking(s, wall, rows, cols, r, c) {
  if (!wall?.data || wall.shape?.[1] !== cols) return false;
  if ((s?.meta?.hill_drawing_mode || 'brush') === 'polygon') {
    const D = (rr, cc) => wall.data[rr * cols + cc];
    const d = D(r, c);
    if (d <= 0) return false;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const y = r + a, x = c + b; if (y < 0 || x < 0 || y >= rows || x >= cols) continue;
      if (Math.abs(D(y, x)) < d) return true;
    }
    return false;
  }
  return wall.data[r * cols + c] === 1;
}
/** 资源点footprint合法性：与出生点同一套标准（陆地 3×3、墙线/悬崖/已占用格半径检查），edgeMargin 可单独放宽/收紧离图边的距离 */
function resourceCellValid(s, r, c, { edgeMargin = 1 } = {}) {
  const [rows, cols] = dimsOf(s);
  if (!rows || !cols || r < edgeMargin || c < edgeMargin || r >= rows - edgeMargin || c >= cols - edgeMargin) return false;
  const h = terrainMatrix(s);
  if (h?.data) { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (h.data[(r + dr) * cols + (c + dc)] <= 0) return false; }
  const wall = getMatrix('wall_matrix', s);
  if (wall?.data && wall.shape?.[1] === cols) {
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      if (isWallBlocking(s, wall, rows, cols, rr, cc)) return false;
    }
  }
  const cliff = getMatrix('cliff_mask', s);
  if (cliff?.count && cliff.shape?.[1] === cols) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue; if (cliff.data[rr * cols + cc]) return false; }
  }
  const items = getMatrix('items_matrix', s);
  if (items?.data && items.shape?.[1] === cols) {
    for (let dr = -2; dr <= 2; dr++) { const rr = r + dr; if (rr < 0 || rr >= rows) continue; for (let dc = -2; dc <= 2; dc++) { const cc = c + dc; if (cc < 0 || cc >= cols) continue; if (items.data[rr * cols + cc] !== 0) return false; } }
  }
  return true;
}
/** 以 from 为起点、在 from 周边的局部包围盒内做 BFS，判断 to 是否陆路可达（不跨墙/悬崖，坡道可走） */
function localReachable(s, from, to, rows, cols, maxR) {
  const pad = maxR + 2;
  const r0 = Math.max(0, from[0] - pad), r1 = Math.min(rows - 1, from[0] + pad);
  const c0 = Math.max(0, from[1] - pad), c1 = Math.min(cols - 1, from[1] + pad);
  if (to[0] < r0 || to[0] > r1 || to[1] < c0 || to[1] > c1) return false;
  const h = terrainMatrix(s), wall = getMatrix('wall_matrix', s);
  const w = c1 - c0 + 1;
  const walkable = (r, c) => {
    if (r < r0 || c < c0 || r > r1 || c > c1) return false;
    if (h?.data && h.data[r * cols + c] <= 0) return false;
    if (isWallBlocking(s, wall, rows, cols, r, c)) return false;
    return true;
  };
  if (!walkable(from[0], from[1]) || !walkable(to[0], to[1])) return false;
  const key = (r, c) => (r - r0) * w + (c - c0);
  const visited = new Uint8Array(w * (r1 - r0 + 1));
  const qr = [from[0]], qc = [from[1]]; visited[key(from[0], from[1])] = 1;
  for (let head = 0; head < qr.length; head++) {
    const r = qr[head], c = qc[head];
    if (r === to[0] && c === to[1]) return true;
    const nbrs = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    for (const [nr, nc] of nbrs) {
      if (nr < r0 || nr > r1 || nc < c0 || nc > c1) continue;
      const k = key(nr, nc); if (visited[k] || !walkable(nr, nc)) continue;
      visited[k] = 1; qr.push(nr); qc.push(nc);
    }
  }
  return false;
}
/** 在指定出生点周围 [min,max] 直线距离环带内找 count 个资源点；三档放宽：
 *  A 严格（陆路可达 + 离其它出生点≥NEAR_RES_SPAWN_SEP）→ B 放宽可达性 → C 再放宽离其它出生点的距离。
 *  候选格先按离出生点的距离升序排列（优先就近），再用出生点坐标播种的随机数在等距小窗口内打乱，
 *  兼顾「就近」与「同样条件下带点随机」。*/
/*  3.36.0 修复：taken = 本次已为其他出生点选中的点。旧版只排除「完全同一格」，相邻出生点的环带重叠时会把两个 3×3 资源池叠在一起
 *  （每点 6 个、120×120 时实测出现 2 处重叠，甚至同一格重复），导出的瓦片互相覆盖。 */
function pickResourcePoints(s, spawn, { min, max, count }, rows, cols, reserved, others, edgeMargin = 1, taken = []) {
  if (count <= 0) return { points: [], tier: 'none' };
  const rng = seededRng(hashSeed(spawn[0], spawn[1], count));
  const r0 = Math.max(0, spawn[0] - max), r1 = Math.min(rows - 1, spawn[0] + max);
  const c0 = Math.max(0, spawn[1] - max), c1 = Math.min(cols - 1, spawn[1] + max);
  const cands = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const dr = r - spawn[0], dc = c - spawn[1], d = Math.hypot(dr, dc);
    if (d < min || d > max) continue;
    if (reserved.has(keyOf([r, c]))) continue;
    cands.push({ r, c, d });
  }
  cands.sort((a, b) => a.d - b.d);
  for (let i = 0; i < cands.length; i += 6) {
    const end = Math.min(cands.length, i + 6);
    for (let k = end - 1; k > i; k--) { const j = i + Math.floor(rng() * (k - i + 1)); const t = cands[k]; cands[k] = cands[j]; cands[j] = t; }
  }
  const chosen = [];
  const sepOk = cd => chosen.every(p => Math.hypot(p.r - cd.r, p.c - cd.c) >= NEAR_RES_SEP)
    && taken.every(p => Math.hypot(p[0] - cd.r, p[1] - cd.c) >= NEAR_RES_SEP);
  const tryPick = predicate => {
    for (const cd of cands) {
      if (chosen.length >= count) break;
      if (chosen.some(p => p.r === cd.r && p.c === cd.c)) continue;
      if (!sepOk(cd) || !predicate(cd)) continue;
      chosen.push(cd);
    }
  };
  tryPick(cd => resourceCellValid(s, cd.r, cd.c, { edgeMargin })
    && others.every(sp => Math.hypot(cd.r - sp[0], cd.c - sp[1]) >= NEAR_RES_SPAWN_SEP)
    && localReachable(s, spawn, [cd.r, cd.c], rows, cols, max));
  let tier = chosen.length >= count ? 'A' : (chosen.length ? 'partial' : null);
  if (chosen.length < count) {
    tryPick(cd => resourceCellValid(s, cd.r, cd.c, { edgeMargin })
      && others.every(sp => Math.hypot(cd.r - sp[0], cd.c - sp[1]) >= NEAR_RES_SPAWN_SEP));
    tier = chosen.length >= count ? 'B' : (chosen.length ? 'partial' : tier);
  }
  if (chosen.length < count) {
    tryPick(cd => resourceCellValid(s, cd.r, cd.c, { edgeMargin }));
    tier = chosen.length >= count ? 'C' : (chosen.length ? 'partial' : tier);
  }
  return { points: chosen.map(p => [p.r, p.c]), tier: tier || 'none' };
}
/** 把新增资源点的 3×3 footprint 标记进 items_matrix（与引擎放置资源/指挥中心的约定一致：非 0 = 已占用），
 *  之后的出生点/资源点合法性判定都会读到它，不需要重新跑一次引擎查询。 */
function markItemsOccupied(s, pts, rows, cols) {
  let items = getMatrix('items_matrix', s);
  if (!items?.data || items.shape?.[0] !== rows || items.shape?.[1] !== cols) {
    items = { shape: [rows, cols], data: new Int32Array(rows * cols) };
    s.matrices = s.matrices || {}; s.matrices.items_matrix = items;
  }
  for (const [r, c] of pts) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
    items.data[rr * cols + cc] = items.data[rr * cols + cc] || 1;
  }
}
/** 核心规划（同步，不碰 TMX）：计算需要新增的近家资源点，直接写回 s.resource_positions / items_matrix。
 *  返回新增点的列表（供调用方决定要不要再去异步修补 TMX 的 Items 图层）。可在 sandbox() 内对候选快照调用。 */
function planNearSpawnResources(s, spawns, opts = {}) {
  const cfg = { ...NEAR_RES_DEFAULTS, ...S.nearRes, ...opts };
  if (!cfg.enabled || !s || spawns.length < 1) return { added: [], tier: 'none' };
  const [rows, cols] = dimsOf(s);
  if (!rows || !cols) return { added: [], tier: 'none' };
  const { min, max, perSpawn } = cfg;
  const existing = (s.resource_positions || []).map(p => [p[0], p[1]]);
  const reserved = new Set(existing.map(keyOf));
  const groups = groupSpawnOrbits(spawns, rows, cols);
  const added = [], taken = []; // taken：本轮已选中的点，所有出生点共用
  const countNear = sp => existing.filter(p => { const d = Math.hypot(p[0] - sp[0], p[1] - sp[1]); return d >= min && d <= max; }).length;
  let worstTier = null;
  const rankTier = { A: 0, B: 1, C: 2, partial: 3, none: 4 };
  const worse = (a, b) => (rankTier[a] ?? 9) > (rankTier[b] ?? 9) ? a : b;
  for (const group of groups) {
    const primary = group[0], spawnP = spawns[primary.idx];
    const need = Math.max(0, perSpawn - countNear(spawnP));
    const others = spawns.filter((_, i) => i !== primary.idx);
    const picked = need > 0 ? pickResourcePoints(s, spawnP, { min, max, count: need }, rows, cols, reserved, others, 1, taken) : { points: [], tier: 'none' };
    picked.points.forEach(p => { reserved.add(keyOf(p)); taken.push(p); added.push({ owner: primary.idx, p }); });
    if (need > 0) worstTier = worstTier ? worse(worstTier, picked.tier) : picked.tier;
    for (let gi = 1; gi < group.length; gi++) {
      const mem = group[gi], memSpawn = spawns[mem.idx];
      const needM = Math.max(0, perSpawn - countNear(memSpawn));
      if (needM <= 0) continue;
      const flipFn = RESOURCE_FLIPS[mem.flip];
      let got = [];
      if (flipFn) {
        for (const pt of picked.points) {
          if (got.length >= needM) break;
          const [fr, fc] = flipFn(pt[0], pt[1], rows, cols);
          if (fr < 0 || fc < 0 || fr >= rows || fc >= cols) continue;
          if (reserved.has(keyOf([fr, fc]))) continue;
          if (!resourceCellValid(s, fr, fc, { edgeMargin: 1 })) continue;
          if ([...taken, ...got].some(p => Math.hypot(p[0] - fr, p[1] - fc) < NEAR_RES_SEP)) continue;
          got.push([fr, fc]);
        }
      }
      let tierM = got.length >= needM ? (flipFn ? 'A' : 'none') : null;
      if (got.length < needM) {
        const othersM = spawns.filter((_, i) => i !== mem.idx);
        const extra = pickResourcePoints(s, memSpawn, { min, max, count: needM - got.length }, rows, cols, reserved, othersM, 1, [...taken, ...got]);
        got = got.concat(extra.points);
        tierM = got.length >= needM ? (tierM && tierM !== 'A' ? tierM : extra.tier) : (extra.tier === 'none' ? (tierM || 'partial') : extra.tier);
      }
      got.forEach(p => { reserved.add(keyOf(p)); taken.push(p); added.push({ owner: mem.idx, p }); });
      worstTier = worstTier ? worse(worstTier, tierM || 'none') : (tierM || 'none');
    }
  }
  if (added.length) {
    s.resource_positions = [...(s.resource_positions || []), ...added.map(a => a.p)];
    markItemsOccupied(s, added.map(a => a.p), rows, cols);
    const meta = s.meta; if (meta) meta.num_resource_pulls = s.resource_positions.length;
  }
  return { added, tier: worstTier || 'none' };
}
/** 生成流程收尾调用：规划 + 立刻把新增点写进当前 TMX 的 Items 图层（S.lastTmx），保持画布与导出文件一致。
 *  有意不走 S.tmxDirty/「重新生成并导出」那条路——那条路会让引擎重新 finalize，丢弃这里新加的 JS 侧资源点。 */
async function autoApplyNearSpawnResources({ toastOnNone = false, silent = false } = {}) {
  if (!S.nearRes.enabled || !S.snapshot) return { added: 0 };
  const spawns = currentSpawns();
  const { added, tier } = planNearSpawnResources(S.snapshot, spawns);
  S.nearResKeys = new Set([...S.nearResKeys, ...added.map(a => keyOf(a.p))]);
  if (added.length) markResPop(added.map(a => a.p));
  let written = !S.lastTmx || mapUnfinished(); // 3.40.0：false = 没能写进 TMX，调用方据此不记撤销
  if (added.length && S.lastTmx) {
    try {
      const pts = added.map(a => a.p);
      const r = await mutateTmx(src => patchTmxItems(src, pts)) || { changed: false };
      if (r.changed) written = true; // mutateTmx 已写回
      else if (r.noPool && !silent) toast('该地图瓦片集没有资源池贴图信息，近家资源点只在画布上可见，不会写入导出的 TMX', 'warn', 5600);
      else if (r.missing && !silent) toast('该 TMX 没有 Items 图层，近家资源点无法写入导出文件', 'warn', 5200);
    } catch (e) { console.warn('近家资源点写入 TMX 失败', e); if (!silent) toast('近家资源点已加入画布，但写入 TMX 失败：' + e.message, 'warn', 5200); }
  }
  if (added.length) {
    nearResSeq++;
    if (!silent) {
      const msg = tier === 'A' ? `已为每个出生点补齐近家资源点（共 +${added.length}）`
        : `已补齐近家资源点（共 +${added.length}），部分出生点周边空间有限，放置标准做了适当放宽`;
      toast(msg, tier === 'A' ? 'success' : 'info', 3600);
    }
    scheduleRender();
  } else if (toastOnNone) toast('每个出生点周边已有足够的资源点，无需新增', 'info');
  return { added: added.length, tier, written };
}
/** 手动按钮：导入的地图默认不会自动跑一遍（避免覆盖别人手摆的地图意图），这里显式补齐一次 */
async function fillNearSpawnResourcesManual() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (!currentSpawns().length) { toast('当前地图没有出生点', 'warn'); return; }
  /* 3.40.0 修复：① 旧版不进撤销栈，一次加几十个点只能逐个删；② 起始建造者可能正站在新资源池上（实测 72 个新点压住 6 个建造者），
   * 标记出生点待写回，导出 / 保存前会按同一规则给建造者另找位置。没能写进 TMX 时（第三方地图缺贴图）不记撤销，否则撤销会一直失败。 */
  await locked(async () => {
    const op = await recordRes(async () => {
      const r = await autoApplyNearSpawnResources({ toastOnNone: true });
      return r.added && r.written;
    }, true);
    if (!op) return;
    if (S.lastTmx) { S.unitsDirty = true; S.slotVerified = null; }
    updateSpawnUI(); queueAutoSave();
  });
}
/** 删除单个 JS 侧放置的近家资源点：不经过引擎（引擎根本不知道这些点存在），直接改快照 + 修补 TMX，
 *  并通过 Toast 自带的「撤销」按钮还原（避免为这个小功能单独接入全局撤销栈，牵动既有的历史记录逻辑）。 */
async function removeNearSpawnResourceAt(p) {
  const key = keyOf(p);
  if (!S.nearResKeys.has(key) || !S.snapshot) return false;
  const s = S.snapshot;
  s.resource_positions = (s.resource_positions || []).filter(q => keyOf(q) !== key);
  S.nearResKeys.delete(key);
  const [rows, cols] = dimsOf(s);
  if (S.lastTmx) {
    try {
      // 3.14.0：改为 mutateTmx（CAS）写回，见该函数注释
      await mutateTmx(async src => {
        const xml = new TextDecoder().decode(src);
        const L = await readLayerByName(xml, 'Items');
        if (!L) return { tmx: src, changed: false };
        const { cells, rows: lr, cols: lc, da, tagEnd, dataEnd } = L;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const rr = p[0] + dr, cc = p[1] + dc; if (rr < 0 || cc < 0 || rr >= lr || cc >= lc) continue;
          cells[rr * lc + cc] = 0;
        }
        const bytes = new Uint8Array(cells.buffer, cells.byteOffset, cells.byteLength);
        let body;
        if (da.encoding === 'csv') { const lines = []; for (let r = 0; r < lr; r++) lines.push(Array.from(cells.subarray(r * lc, (r + 1) * lc)).join(',')); body = '\n' + lines.join(',\n') + '\n'; }
        else { let packed = bytes; if (da.compression === 'gzip') packed = await gzip(bytes); else if (da.compression === 'zlib') packed = await streamTransform(bytes, 'deflate', true); body = bytesToBase64(packed); }
        return { tmx: new TextEncoder().encode(xml.slice(0, tagEnd + 1) + body + xml.slice(dataEnd)), changed: true };
      });
    } catch (e) { console.warn('删除近家资源点时回写 TMX 失败', e); }
  }
  const items = getMatrix('items_matrix', s);
  const cleared = []; // 3.15.0：只记录本次清掉的格子（下标 + 原值），撤销时只还原它们
  if (items?.data && items.shape?.[1] === cols) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = p[0] + dr, cc = p[1] + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      // 只清自己占的格子；若与其它资源点/出生点共享（理论上因 NEAR_RES_SEP 不会发生）则保守保留
      const stillUsed = (s.resource_positions || []).some(q => Math.abs(q[0] - rr) <= 1 && Math.abs(q[1] - cc) <= 1) || currentSpawns().some(q => Math.abs(q[0] - rr) <= 1 && Math.abs(q[1] - cc) <= 1);
      const k = rr * cols + cc;
      if (!stillUsed && items.data[k] !== 0) { cleared.push([k, items.data[k]]); items.data[k] = 0; }
    }
  }
  if (s.meta) s.meta.num_resource_pulls = Math.max(0, (s.resource_positions || []).length);
  const op = pushResOp({ add: [], remove: [[p[0], p[1]]], near: new Set([key]) }); // 3.38.0：Ctrl+Z 也能撤销
  updateStats(); queueAutoSave();
  setStatus('已删除近家资源点');
  /* 3.15.0 修复：旧版撤销把「删除前」的整份资源点数组、近家键集合、占用矩阵原样写回。连续删除 A、B 后撤销 A，
   * B 也被一并复活——但 TMX 只补回了 A，B 只出现在画布上、导出文件里没有，画布与导出不一致。
   * 现在撤销只还原这一个点：资源点列表 / 近家键 / 本次清掉的占用格 / TMX 中它的 3×3 块。 */
  toast('已删除近家资源点', 'info', 4200, { action: {
    label: '撤销',
    fn: async () => {
      if (S.locked) { toast('正在处理中，请稍候…', 'warn'); return; }
      if (S.snapshot !== s) { toast('地图已变化，无法撤销这次删除', 'warn'); return; } // 3.14.0：已换成别的地图时不要把旧点写回去
      if ((s.resource_positions || []).some(q => keyOf(q) === key)) return;
      s.resource_positions = [...(s.resource_positions || []), [p[0], p[1]]];
      S.nearResKeys.add(key);
      if (items?.data) for (const [k, v] of cleared) if (items.data[k] === 0) items.data[k] = v;
      if (s.meta) s.meta.num_resource_pulls = s.resource_positions.length;
      markResPop([p]);
      scheduleRender();
      // 用幂等补丁把这个资源点的 3×3 块写回，而不是整份回滚 TMX（整份回滚会冲掉删除之后的出生点修改）
      if (S.lastTmx) await locked(() => mutateTmx(src => patchTmxItems(src, [p]))).catch(e => console.warn('撤销删除：TMX 写回失败', e));
      forgetResOp(op); updateStats(); queueAutoSave();
      setStatus('已恢复近家资源点');
    }
  } });
  scheduleRender();
  return true;
}

/* ------------------------------------------------------------------ 导出：文件保存（Android 分块桥接 / 浏览器下载） */
async function saveFile(bytes, name, mime, target = ExportLoc.target()) {
  // 3.5.0：PC 版（desktop-bridge.js）由 Rust 写入导出目录；Android / 浏览器走原有分支，行为不变
  if (window.DesktopBridge?.saveFile) return window.DesktopBridge.saveFile(bytes, name, mime);
  const B = window.AndroidBridge;
  if (B?.beginSave) {
    // 3.8.0：target = downloads（下载目录）/ tree（用户选择的导出文件夹）；旧版原生层没有 beginSaveTo 时只能写下载目录
    const id = B.beginSaveTo && target === 'tree' ? B.beginSaveTo(name, mime, 'tree') : B.beginSave(name, mime);
    if (!id) throw new Error('无法创建导出文件');
    const CH = 3 * 256 * 1024; // 3 的倍数，保证每块 Base64 可独立解码
    for (let i = 0; i < bytes.length; i += CH) {
      if (!B.appendChunk(id, bytesToBase64(bytes.subarray(i, i + CH)))) { B.abortSave?.(id); throw new Error('写入导出文件失败'); }
      if ((i / CH) % 8 === 7) await nextFrame();
    }
    const res = String(B.finishSave(id) || '');
    if (res.startsWith('ok:')) {
      /* 3.9.0 修复：原生层 finishSave() 现在把「实际写入位置」同步编码进返回值（"ok:<name>|tree" /
       * "ok:<name>|downloads" / "ok:<name>|downloads:fallback"），不再靠 target 参数（只代表"请求写入哪里"，
       * 不代表"实际写到了哪里"）和 ExportLoc.folder.set（它要等 notifyFolder 的异步回调才会更新，和这次
       * finishSave() 的返回值谁先到谁后没有保证）去猜。旧版原生层若还没升级、没有带 "|" 后缀，退回旧逻辑。 */
      const payload = res.slice(3), bar = payload.indexOf('|');
      if (bar < 0) return { ok: true, name: payload, where: target === 'tree' && ExportLoc.folder.set ? ExportLoc.label('tree') : '下载目录' };
      const name = payload.slice(0, bar), where = payload.slice(bar + 1);
      if (where === 'tree') return { ok: true, name, where: ExportLoc.label('tree') };
      if (where === 'downloads:fallback') { ExportLoc.folder = { set: false }; ExportLoc.setPref('downloads'); return { ok: true, name, where: '下载目录（所选文件夹已无法访问，已自动回退）' }; }
      // 3.19.0：写入所选文件夹时发生瞬时错误（如空间不足），本次回退到下载目录，但文件夹设置保留，下次仍写入该文件夹
      if (where === 'downloads:retry') return { ok: true, name, where: '下载目录（本次写入所选文件夹失败，已临时回退；文件夹设置保留）' };
      return { ok: true, name, where: '下载目录' };
    }
    if (res === 'pending') return { ok: true, pending: true, name };
    throw new Error(res.replace(/^error:/, '') || '保存失败');
  }
  if (B?.saveBase64File) { B.saveBase64File(bytesToBase64(bytes), name, mime); return { ok: true, name, legacy: true }; }
  const blob = new Blob([bytes], { type: mime }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return { ok: true, name };
}
/* ------------------------------------------------------------------ 导出后分享（3.14.0，仅 Android）
 * 原生层记录本批次已保存文件的 content:// URI；导出完成的提示里带「分享」按钮，拉起系统分享面板，可直接发到 QQ / 微信群。
 * 旧版原生层（没有这些桥接方法）或 Android 9 及以下（没有可授权的 URI）时 shareAction() 返回空对象，不显示按钮。 */
function beginShareBatch() { try { window.AndroidBridge?.resetShareList?.(); } catch { /* 旧版原生层没有此方法 */ } }
function shareAction() {
  try {
    const B = window.AndroidBridge;
    if (B?.shareSaved && B.canShare?.()) {
      return { action: { label: '分享', fn: () => { try { if (!B.shareSaved()) toast('没有可分享的文件', 'warn'); } catch (e) { toast('分享失败：' + e.message, 'error'); } } } };
    }
  } catch { /* ignore */ }
  return {};
}
function sanitizeName(s) {
  // 3.4.0：去掉首尾点号（Android 文件系统会拒绝 / 改名，TMX 与 _map.png 不再同名成对）
  return String(s || '').replace(/\.tmx$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim().replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 80)
    .replace(/[\ud800-\udbff]$/, '').replace(/[.\s]+$/, ''); // 3.40.0 修复：截断不能切开表情符号，否则 PC 版编码文件名时抛出「URI malformed」，导出失败
}
/** TMX 实际写入的文件名（去掉 .tmx）；拿不到（等待权限 / 浏览器下载）时用原名 */
function pairedBase(saved, base) {
  const n = String(saved?.name || '');
  return !saved?.pending && /\.tmx$/i.test(n) ? n.replace(/\.tmx$/i, '') : base;
}
function exportBaseName() {
  const custom = sanitizeName($('mapName').value);
  return custom || `[p${currentSpawns().length}]铁锈地图_${stamp()}`;
}
/** 3.20.0：一键补完分步生成剩下的步骤（高度 → 出生点 → 资源 → 完成），用于「导出未完成的地图」 */
async function finishRemainingSteps() {
  const p = params();
  try {
    if ((S.snapshot.meta?.completed_step ?? -1) < 2) await run('run_height_ocean', heightPayload(p), '正在补完：高度与海洋…', { keepBusy: true, stage: '1/3' });
    if (!(S.snapshot.resource_positions || []).length && p.numResources > 0) await run('place_resource_random', { mirroring: p.mirroring, numResources: p.numResources }, '正在补完：资源点…', { keepBusy: true, stage: '2/3' });
    await runFinalize(); // 内含「没有出生点时自动智能布置」
  } catch (e) { if (!(e instanceof EngineError)) toast('补完地图失败：' + e.message, 'error'); return false; }
  return !mapUnfinished();
}
async function prepareTmxForExport() {
  if (!S.lastTmx) { toast('请先生成或导入地图', 'warn'); return null; }
  if (mapUnfinished()) {
    const done = S.snapshot.meta?.completed_step ?? -1, alive = S.snapshotEpoch === S.engineEpoch || canReplay();
    const buttons = [{ key: 'cancel', label: '取消' }, { key: 'reload', label: '载入上一张完整地图' }];
    if (alive) buttons.push({ key: 'finish', label: '补完剩余步骤并导出', primary: true });
    const c = await uiChoice('地图尚未完成', `画布上的地图是分步生成到一半的（已完成到「${STEP_NAMES[Math.max(0, done)]}」），还没有对应的 TMX。<br>现有的 TMX 属于<b>上一张完整地图</b>，与画布不同，直接导出会得到另一张地图。${alive ? '<br>可以一键补完剩余步骤（高度、出生点、资源点按当前参数自动生成），或载入上一张完整地图后再导出。' : '<br>引擎状态已失效，无法继续补完这张地图；可以载入上一张完整地图后再导出。'}`, buttons);
    if (!c || c === 'cancel') return null;
    if (c === 'finish') { if (!(await ensureEngineSteps()) || !(await finishRemainingSteps())) return null; }
    else { await loadTmxBytes(S.lastTmx.slice(), exportBaseName() + '.tmx'); if (!S.lastTmx) return null; toast('已载入上一张完整地图', 'info'); }
  }
  if (S.tmxDirty && S.source === 'engine') {
    const alive = (S.snapshotEpoch === S.engineEpoch || canReplay()) && getMatrix('height_map');
    const buttons = [{ key: 'cancel', label: '取消' }, { key: 'old', label: '导出旧版 TMX' }];
    if (alive) buttons.push({ key: 'regen', label: '重新生成并导出', primary: true });
    const c = await uiChoice('地图已修改', `生成 TMX 之后，地形 / 墙体 / 资源又被编辑过，当前 TMX 与画布不一致。${alive ? '建议重新生成 TMX 后再导出。' : '（引擎状态已失效，只能导出旧版）'}`, buttons);
    if (!c || c === 'cancel') return null;
    if (c === 'regen') {
      if (!(await ensureEngineSteps())) return null;
      await finalizeOnEngine('正在重新生成 TMX…');
      if (S.tmxDirty) return null;
    }
  }
  if (S.unitsDirty) { busy(true, '正在写入出生点…', '', null, { cancellable: false }); try { await syncTmxUnits(); } finally { busy(false); } }
  // 3.4.0：读回校验未通过时不再静默导出
  if (S.slotVerified === false) {
    const ok = await uiConfirm('出生点槽位校验未通过', '导出文件中的玩家编号与界面不一致（常见于第三方 TMX 的指挥中心瓦片缺少 team 属性或槽位不足）。仍要导出吗？', '仍然导出', true);
    if (!ok) return null;
  }
  try { // 3.6.0：导出前顺手体检，出生点被隔开时给一个不打断流程的提示
    const a = S.snapshot ? analyzeMap() : null;
    if (a && a.n >= 2 && !a.conn.allConnected && !a.conn.teamsApart) toast('提示：有出生点与其他出生点陆路不通，按 D 打开「地图体检」查看', 'warn', 5200);
  } catch (e) { console.warn('导出前体检失败', e); }
  return S.lastTmx;
}
async function exportPair(opts = {}) {
  await locked(async () => {
    const tmx = await prepareTmxForExport(); if (!tmx) return;
    const base = opts.base || exportBaseName(), target = opts.target || ExportLoc.target();
    try {
      beginShareBatch();
      busy(true, '正在导出…', '保存 TMX', 30, { cancellable: false });
      const r1 = await saveFile(tmx, `${base}.tmx`, 'application/octet-stream', target);
      busy(true, '正在导出…', '生成小地图', 65, { cancellable: false });
      const png = await buildMapPng();
      // 3.7.0 修复：Android 10+ 下载目录已有同名文件时 MediaStore 会把 TMX 改名为「xxx (1).tmx」，旧版仍按原名保存
      // 「xxx_map.png」，系统再改名成「xxx_map (1).png」—— 两者不再成对，游戏里看不到小地图。现在按 TMX 的实际文件名命名小地图。
      const pngBase = pairedBase(r1, base);
      if (png) { await sleep(150); await saveFile(png, `${pngBase}_map.png`, 'image/png', target); }
      const pi = S.lastPngInfo;
      const doneMsg = `已导出${r1.where ? `到${r1.where}` : ''} ${r1.name && !r1.pending ? r1.name : `${base}.tmx`}${png ? ` 与 _map.png（${pi.width}×${pi.height} · ${(pi.size / 1024).toFixed(0)}KB）` : '（小地图生成失败）'}`;
      if (r1.desktop) toast(doneMsg, png ? 'success' : 'warn', 5200, { action: { label: '打开文件夹', fn: () => window.DesktopBridge.reveal(r1.path) } });
      else toast(r1.pending ? '等待存储权限授予后自动保存' : doneMsg, png ? 'success' : 'warn', 4200, r1.pending ? {} : shareAction());
      setStatus(`已导出：${r1.name && !r1.pending ? r1.name : `${base}.tmx`}`);
      if (pngBase !== base && png) toast(`下载目录已有同名文件，已自动改名为「${pngBase}」，小地图同步改名保持成对`, 'info', 5200);
    } catch (e) { toast('导出失败：' + e.message, 'error', 4200); }
    finally { busy(false); }
  });
}
async function exportZipFn(opts = {}) {
  await locked(async () => {
    const tmx = await prepareTmxForExport(); if (!tmx) return;
    busy(true, '正在打包 ZIP…', '生成小地图图片', 30, { cancellable: false });
    try {
      beginShareBatch();
      const base = opts.base || exportBaseName();
      const png = await buildMapPng();
      if (!png) { toast('小地图图片生成失败，未导出', 'error'); return; }
      const s = S.snapshot;
      const cc = ccMapFor(tmx), sp = currentSpawns();
      const table = sp.slice(0, cc.capacity).map((q, i) => `  玩家 ${String(i + 1).padStart(2)}  team ${String(i).padStart(2)}  GID ${cc.gidForTeam(i)}  坐标(行,列) ${q[0] + 1},${q[1] + 1}  ${teamLabel(teamOf(q, i))}`).join('\r\n');
      let docText = '';
      try { // 3.6.0：说明.txt 附带地图体检摘要
        const a = analyzeMap();
        if (a && a.n >= 1) docText = `\r\n地图体检（健康度 ${a.score}/100）：\r\n` + doctorVerdicts(a).map(v => `  [${{ ok: '通过', warn: '提醒', bad: '问题', info: '提示' }[v.level]}] ${v.title} —— ${v.detail}`).join('\r\n') + '\r\n';
      } catch (e) { console.warn('体检摘要失败', e); }
      const info = new TextEncoder().encode(`铁锈战争地图生成器离线版 v${APP_VERSION}\r\n地图：${s?.meta?.width || 0} × ${s?.meta?.height || 0}\r\n出生点：${sp.length}\r\n资源点：${s?.resource_positions?.length || 0}\r\n对称：${MIRROR_LABELS[s?.meta?.mirroring] || '不对称'}\r\n${S.mapShape ? `地形形态：${S.mapShape.label}（种子 ${S.mapShape.seed}，陆地 ${S.mapShape.land}%）\r\n` : ''}小地图：${S.lastPngInfo ? `${S.lastPngInfo.width}×${S.lastPngInfo.height} · ${(S.lastPngInfo.size / 1024).toFixed(1)}KB · ${PNG_STYLES[S.lastPngInfo.style]}` : '—'}\r\n槽位映射：${CC_SOURCE_LABEL[cc.source]}${S.slotVerified ? '（已读回校验）' : ''}\r\n${mapRecipeCode() ? `配方码：${mapRecipeCode()}（在 App 中「使用配方码」可按同一套参数重新生成）\r\n` : ''}导出时间：${new Date().toLocaleString()}\r\n\r\n出生点槽位表（玩家 N = team N-1）：\r\n${table}\r\n${docText}`);
      busy(true, '正在打包 ZIP…', '计算校验', 60, { cancellable: false });
      await nextFrame();
      const zip = zipStore([{ name: `${base}.tmx`, data: tmx }, { name: `${base}_map.png`, data: png }, { name: '说明.txt', data: info }]);
      busy(true, '正在打包 ZIP…', '保存文件', 85, { cancellable: false });
      const r = await saveFile(zip, `${base}.zip`, 'application/zip', opts.target || ExportLoc.target());
      if (r.desktop) window.DesktopBridge.savedToast(r, `导出完成：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `导出完成${r.where ? `（${r.where}）` : ''}：${r.name || `${base}.zip`}`, 'success', 3600, r.pending ? {} : shareAction());
    } catch (e) { toast('导出失败：' + e.message, 'error', 4200); }
    finally { busy(false); }
  });
}

/* ZIP（STORE 无压缩）：修复中文文件名乱码（设置 UTF-8 标志位 0x0800）、补充修改时间、查表 CRC32 */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes) { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zipStore(entries) {
  const enc = new TextEncoder(), d = new Date();
  const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const parts = [], central = []; let offset = 0;
  for (const e of entries) {
    const name = enc.encode(e.name), data = e.data, crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
    ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const cSize = central.reduce((n, a) => n + a.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
  end.setUint32(12, cSize, true); end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, a) => n + a.length, 0)); let o = 0;
  for (const a of all) { out.set(a, o); o += a.length; }
  return out;
}

/* ------------------------------------------------------------------ 小地图 PNG（3.4.0 重写）
 * 需求：导出的 _map.png 与画布预览一致，能看到出生点（带玩家编号、队伍色环）与资源点；
 *       分辨率 ≤ 500×500，文件 ≤ 512KB，PNG 格式，文件名 = 地图名 + _map.png。
 * 旧版问题：
 *  1. 按「1 格 = 1 像素」输出，地图小于 500 时不放大 —— 80×80 地图只有 80×80 像素，出生点只有 2px 小圆点；
 *  2. 出生点半径 = 格子大小 × 1.6，大地图（格子 < 1px）时出生点 / 资源点几乎看不见，也没有编号；
 *  3. 资源点画成圆点，与画布上的菱形不一致；
 *  4. 超过 512KB 时每次缩小 30%，最多 6 次，很快缩到看不清；失败时无任何提示。
 * 新实现：长边固定缩放到 500（小图放大、大图缩小，像素风最近邻采样），标注尺寸按图片尺寸而不是格子尺寸计算，
 *       并按出生点最小间距自动收缩避免重叠；超限时按 8% 步长逐级缩小，同时报告最终尺寸 / 体积。 */
const PNG_MAX_DIM = 500, PNG_MAX_BYTES = 512 * 1024;
const PNG_STYLES = { full: '标注：编号 + 资源', dots: '标注：仅点位', terrain: '纯地形', tiles: '实景贴图 + 编号' };
function mapPngStyle() { const v = $('mapPngStyle')?.value; return PNG_STYLES[v] ? v : 'full'; }
function drawPngSpawn(ctx, x, y, R, team, label) {
  ctx.beginPath(); ctx.arc(x, y + Math.max(0.8, R * 0.14), R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, 0.5, x, y, R);
  g.addColorStop(0, '#fff3b8'); g.addColorStop(1, '#f2b829');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(1.2, R * 0.26); ctx.strokeStyle = teamColor(team); ctx.stroke();
  if (label) {
    ctx.fillStyle = '#3a2600';
    ctx.font = `800 ${Math.round(R * (label.length > 1 ? 0.98 : 1.18))}px system-ui,"Microsoft YaHei",sans-serif`;
    ctx.fillText(label, x, y + R * 0.06);
  }
}
function drawPngResource(ctx, x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
  ctx.fillStyle = '#55e6a5'; ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.28); ctx.strokeStyle = 'rgba(6,40,26,.9)'; ctx.stroke();
}
function drawExportPng(maxDim = PNG_MAX_DIM, style = mapPngStyle()) {
  const [rows, cols] = dims(); if (!rows || !cols) return null;
  const k = Math.min(PNG_MAX_DIM, maxDim) / Math.max(rows, cols);
  const w = clamp(Math.round(cols * k), 1, PNG_MAX_DIM), h = clamp(Math.round(rows * k), 1, PNG_MAX_DIM);
  const sx = w / cols, sy = h / rows;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0a1423'; ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  const real = style === 'tiles' ? tilePicture() : null; // 3.36.0：实景样式；贴图不可用时退回色块
  const base = real || baseCanvasFor(terrainMatrix() || getMatrix('id_matrix'));
  if (real) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
  if (base) ctx.drawImage(base, 0, 0, w, h);
  const wall = real ? null : wallLayerFor();
  if (wall) ctx.drawImage(wall, 0, 0, w, h);
  if (style === 'terrain') return cv;
  ctx.imageSmoothingEnabled = true;
  const minSide = Math.min(w, h), at = (r, c) => [(c + 0.5) * sx, (r + 0.5) * sy];
  // 资源点：菱形（与画布一致）
  const res = S.snapshot?.resource_positions || [];
  const rr = clamp(minSide * 0.013, 2.4, 6.5);
  for (const [r, c] of res) { const [x, y] = at(r, c); drawPngResource(ctx, x, y, rr); }
  // 出生点：半径按图片尺寸计算，再按最小间距收缩，保证不重叠
  const sp = currentSpawns();
  if (sp.length) {
    let R = clamp(minSide * 0.024, 3.2, 11);
    let dMin = Infinity;
    const pts = sp.map(q => at(q[0], q[1]));
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) dMin = Math.min(dMin, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    if (Number.isFinite(dMin)) R = clamp(Math.min(R, dMin * 0.48), 2.6, 11);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const numbered = (style === 'full' || style === 'tiles') && R >= 4.6;
    sp.forEach((q, i) => { const [x, y] = pts[i]; drawPngSpawn(ctx, x, y, R, teamOf(q, i), numbered ? String(i + 1) : ''); });
  }
  return cv;
}
/* 3.36.0：toBlob 在 Chromium 里排在「空闲任务」执行，页面上只要有持续动画（动态主题、选中出生点的呼吸圈）就可能被推迟好几秒。
 * 中小尺寸（海报及以下）改用同步编码，几十毫秒即可完成；超大图仍走 toBlob，避免卡住界面。 */
const canvasToPng = cv => new Promise(r => {
  if (cv.width * cv.height <= 2.6e6) try { r(new Blob([base64ToBytes(cv.toDataURL('image/png').split(',')[1])], { type: 'image/png' })); return; } catch (e) { console.warn('同步编码失败，改用 toBlob', e); }
  cv.toBlob(r, 'image/png');
});
/** 返回 { bytes, width, height, size, style, steps }；无法满足 512KB 时返回 null */
async function buildMapPngInfo(style = mapPngStyle()) {
  if (style === 'tiles') await prepareTilePicture();
  let maxDim = PNG_MAX_DIM;
  for (let step = 0; step < 14; step++) {
    const cv = drawExportPng(maxDim, style); if (!cv) return null;
    const blob = await canvasToPng(cv);
    if (blob && blob.size <= PNG_MAX_BYTES) {
      return { bytes: new Uint8Array(await blob.arrayBuffer()), width: cv.width, height: cv.height, size: blob.size, style, steps: step };
    }
    maxDim = Math.max(96, Math.floor(maxDim * 0.92));
  }
  return null;
}
async function buildMapPng() {
  const info = await buildMapPngInfo();
  S.lastPngInfo = info ? { width: info.width, height: info.height, size: info.size, style: info.style } : null;
  if (info?.steps) console.info(`小地图超过 512KB，已缩小到 ${info.width}×${info.height}`);
  return info?.bytes || null;
}
/* 3.4.0 新增：小地图预览 —— 导出前查看最终 PNG（尺寸、体积、样式、文件名） */
async function showMapPngPreview() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (!guard()) return;
  S.locked = true;
  let info = null;
  try { busy(true, '正在生成小地图预览…', '', null, { cancellable: false }); await nextFrame(); info = await buildMapPngInfo(); }
  finally { busy(false); S.locked = false; }
  if (!info) { toast('小地图生成失败', 'error'); return; }
  const url = URL.createObjectURL(new Blob([info.bytes], { type: 'image/png' }));
  const name = `${exportBaseName()}_map.png`;
  const k = await uiChoice('小地图预览', `
    <div class="png-preview"><img src="${url}" alt="小地图预览" width="${info.width}" height="${info.height}"></div>
    <div class="png-meta"><span>${info.width} × ${info.height}</span><span>${(info.size / 1024).toFixed(1)} KB / 512 KB</span><span>PNG</span><span>${escapeHtml(PNG_STYLES[info.style])}</span></div>
    <p class="help-p">文件名：<code>${escapeHtml(name)}</code>${info.steps ? `<br>原始图像超过 512KB，已自动缩小 ${info.steps} 级以满足体积限制。` : ''}</p>`,
  [{ key: 'cancel', label: '关闭' }, ...(canCopyImage() ? [{ key: 'copy', label: '复制图片' }] : []), { key: 'export', label: '导出 TMX+小地图', primary: true }], { wide: true });
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (k === 'copy') copyPngToClipboard(info.bytes);
  if (k === 'export') exportPair();
}

/* ------------------------------------------------------------------ 地图体检（3.6.0 新增）
 * 回答地图作者最关心的几个问题：
 *   ① 所有出生点之间有没有陆路相通？有没有被水域 / 墙体隔开的孤立出生点？（连通性）
 *   ② 双方实际能控制多大的地盘？（领地：以「行走距离」划分的 Voronoi，4 邻接多源 BFS）
 *   ③ 资源点分配是否均衡？有没有谁都够不着的资源？
 *   ④ 地形构成：陆地 / 水域 / 墙体占比、与所有出生点都不相连的「孤岛」比例。
 * 通行判定：高度 > 0 的陆地，且不是画笔墙体（wall_matrix === 1；缺口 === 2 可通行）。
 * 多边形分层模式与导入的 TMX 无法还原悬崖，只按陆地估算（报告里会标注「估算」）。
 * 连通性使用 ≤1000 的网格（1000² 以内的地图逐格精确），领地 / 资源使用 ≤420 的网格，保证大地图也能秒出结果。 */
const DOC_CONN_DIM = 1000, DOC_TERR_DIM = 420;
let snapSeq = 0;
const snapIds = new WeakMap();
const snapId = s => { if (!s) return 0; let v = snapIds.get(s); if (!v) { v = ++snapSeq; snapIds.set(s, v); } return v; };
/* 3.9.0 修复：体检 / 领地 / 接敌路线三处缓存（docCache / terrCache / routeCache）都以 analysisSig() 的返回值
 * 作为失效判据，但这个签名此前只覆盖「快照对象本身 + 悬崖 + 出生点坐标/队伍」，不包含资源点。
 * snapId() 是按快照对象的引用身份分配 id 的 WeakMap，只要还是同一个快照对象，id 就不变——而本版新增的
 * 「近家资源点」功能会在不替换快照对象的前提下原地修改 s.resource_positions（引擎每次返回的快照都是新对象，
 * 此前资源点只会跟着新对象一起变化，这个旧签名碰巧没出过问题，但本质上一直是漏的）。现在补上资源点签名，
 * 使三处缓存在资源点增减后也能正确失效，不会继续显示旧的体检分数 / 领地着色 / 接敌路线。 */
function analysisSig(s = S.snapshot) {
  const sp = currentSpawns(), rs = s?.resource_positions || [];
  return `${snapId(s)}${getMatrix('cliff_mask', s) ? 'c' : ''}|${sp.map(keyOf).join(';')}|${sp.map((q, i) => teamOf(q, i)).join('')}|${rs.length}:${rs.map(keyOf).join(';')}`;
}
/** 把地图降采样成通行网格：陆地取块中心，块内任意一格是墙则整块不可通行（保守） */
function buildGrid(s, maxDim) {
  const h = terrainMatrix(s);
  if (!h?.data || !h.shape) return null;
  const rows = h.shape[0], cols = h.shape[1];
  const scale = Math.max(1, Math.ceil(Math.max(rows, cols) / maxDim));
  const gr = Math.ceil(rows / scale), gc = Math.ceil(cols / scale);
  const land = new Uint8Array(gr * gc), mask = new Uint8Array(gr * gc);
  const wm = getMatrix('wall_matrix', s);
  const useWalls = !!wm?.data && (s?.meta?.hill_drawing_mode || 'brush') !== 'polygon' && wm.shape?.[0] === rows && wm.shape?.[1] === cols;
  const cm = getMatrix('cliff_mask', s); // 3.7.0：TMX 悬崖瓦片（导入地图 / 已生成 TMX 的地图），精确判定不可通行
  const useCliff = !!cm?.data && cm.shape?.[0] === rows && cm.shape?.[1] === cols;
  let landCells = 0, wallCells = 0;
  for (let y = 0; y < gr; y++) {
    const r0 = y * scale, r1 = Math.min(rows, r0 + scale), cr = Math.min(rows - 1, r0 + (scale >> 1));
    for (let x = 0; x < gc; x++) {
      const c0 = x * scale, c1 = Math.min(cols, c0 + scale), cc = Math.min(cols - 1, c0 + (scale >> 1));
      const isLand = h.data[cr * cols + cc] > 0;
      let wall = false;
      if ((useWalls || useCliff) && isLand) {
        for (let r = r0; r < r1 && !wall; r++) for (let c = c0; c < c1; c++) { const k = r * cols + c; if ((useWalls && wm.data[k] === 1) || (useCliff && cm.data[k])) { wall = true; break; } }
      }
      const i = y * gc + x;
      if (isLand) { land[i] = 1; landCells++; if (wall) wallCells++; else mask[i] = 1; }
    }
  }
  return { rows: gr, cols: gc, scale, land, mask, landCells, wallCells, total: gr * gc, estimated: !useWalls && !useCliff, source: useCliff ? 'tmx' : useWalls ? 'brush' : 'land' };
}
/** 4 邻接连通域标记（保守：不允许斜穿墙角） */
function labelGrid(g) {
  const { rows, cols, mask } = g, n = rows * cols;
  const comp = new Int32Array(n), stack = new Int32Array(n), sizes = [0];
  let id = 0;
  for (let s0 = 0; s0 < n; s0++) {
    if (!mask[s0] || comp[s0]) continue;
    id++; let sp = 0, size = 0; stack[sp++] = s0; comp[s0] = id;
    while (sp) {
      const k = stack[--sp]; size++;
      const y = (k / cols) | 0, x = k - y * cols;
      if (x > 0 && mask[k - 1] && !comp[k - 1]) { comp[k - 1] = id; stack[sp++] = k - 1; }
      if (x < cols - 1 && mask[k + 1] && !comp[k + 1]) { comp[k + 1] = id; stack[sp++] = k + 1; }
      if (y > 0 && mask[k - cols] && !comp[k - cols]) { comp[k - cols] = id; stack[sp++] = k - cols; }
      if (y < rows - 1 && mask[k + cols] && !comp[k + cols]) { comp[k + cols] = id; stack[sp++] = k + cols; }
    }
    sizes[id] = size;
  }
  return { comp, sizes, count: id };
}
/** 把地图坐标吸附到最近的可通行网格（半径 3 以内），找不到返回 -1 */
function snapToGrid(g, r, c) {
  const y0 = clamp(Math.floor(r / g.scale), 0, g.rows - 1), x0 = clamp(Math.floor(c / g.scale), 0, g.cols - 1);
  if (g.mask[y0 * g.cols + x0]) return y0 * g.cols + x0;
  for (let rad = 1; rad <= 3; rad++) for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
    if (Math.max(Math.abs(dy), Math.abs(dx)) !== rad) continue;
    const y = y0 + dy, x = x0 + dx;
    if (y < 0 || x < 0 || y >= g.rows || x >= g.cols) continue;
    if (g.mask[y * g.cols + x]) return y * g.cols + x;
  }
  return -1;
}
/** 多源 BFS：每个可通行格归属于「行走距离最近」的出生点；同距离时取直线距离更近者，避免序号靠前的一方占便宜 */
function territoryBfs(g, seeds) {
  const { rows, cols, mask } = g, n = rows * cols;
  const owner = new Int16Array(n).fill(-1), dist = new Int32Array(n).fill(-1), queue = new Int32Array(n);
  const sy = new Float64Array(seeds.length), sx = new Float64Array(seeds.length);
  let qh = 0, qt = 0;
  seeds.forEach((k, i) => {
    if (k < 0) return;
    sy[i] = (k / cols) | 0; sx[i] = k - sy[i] * cols;
    if (owner[k] < 0) { owner[k] = i; dist[k] = 0; queue[qt++] = k; }
  });
  const eu = (k, o) => { const y = (k / cols) | 0, x = k - y * cols; return (y - sy[o]) ** 2 + (x - sx[o]) ** 2; };
  while (qh < qt) {
    const k = queue[qh++], o = owner[k], d = dist[k] + 1, y = (k / cols) | 0, x = k - y * cols;
    const visit = nk => {
      if (!mask[nk]) return;
      if (dist[nk] < 0) { dist[nk] = d; owner[nk] = o; queue[qt++] = nk; }
      else if (dist[nk] === d && owner[nk] !== o && eu(nk, o) < eu(nk, owner[nk])) owner[nk] = o;
    };
    if (x > 0) visit(k - 1);
    if (x < cols - 1) visit(k + 1);
    if (y > 0) visit(k - cols);
    if (y < rows - 1) visit(k + cols);
  }
  return { owner, dist };
}
const balanceRatio = (a, b) => (a + b) > 0 ? Math.min(a, b) / Math.max(a, b) : 1;
const hasBothTeams = (teams, spawns) => spawns.length >= 2 && new Set(teams).size > 1;
/* 3.7.0：8 邻接 Dijkstra（直行 10 / 斜行 14，斜走时两侧都必须可通行）。代价是小整数，用 15 个循环桶的 Dial 算法，
 * 420² 网格约 10ms。返回每格到最近源点的代价（×10 格），不可达为 INF。 */
const PATH_INF = 0x7fffffff;
const NB_X = [1, -1, 0, 0, 1, 1, -1, -1], NB_Y = [0, 0, 1, -1, 1, -1, 1, -1], NB_W = [10, 10, 10, 10, 14, 14, 14, 14];
function costField(g, sources) {
  const { rows, cols, mask } = g, n = rows * cols, dist = new Int32Array(n).fill(PATH_INF);
  const B = 15, buckets = Array.from({ length: B }, () => []);
  let pending = 0;
  for (const k of sources) if (k >= 0 && mask[k] && dist[k] !== 0) { dist[k] = 0; buckets[0].push(k); pending++; }
  for (let d = 0; pending > 0; d++) {
    const bk = buckets[d % B];
    while (bk.length) {
      const k = bk.pop(); pending--;
      if (dist[k] !== d) continue;
      const y = (k / cols) | 0, x = k - y * cols;
      for (let j = 0; j < 8; j++) {
        const nx = x + NB_X[j], ny = y + NB_Y[j];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nk = ny * cols + nx;
        if (!mask[nk] || (j >= 4 && (!mask[y * cols + nx] || !mask[ny * cols + x]))) continue;
        const nd = d + NB_W[j];
        if (nd < dist[nk]) { dist[nk] = nd; buckets[nd % B].push(nk); pending++; }
      }
    }
  }
  return dist;
}
/** 沿代价场下降回溯最短路径（网格下标数组，起点 → 源点） */
function tracePath(g, dist, k) {
  const { rows, cols, mask } = g, out = [k];
  for (let guard = 0; dist[k] > 0 && guard < rows * cols; guard++) {
    const y = (k / cols) | 0, x = k - y * cols;
    let next = -1;
    for (let j = 0; j < 8 && next < 0; j++) {
      const nx = x + NB_X[j], ny = y + NB_Y[j];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const nk = ny * cols + nx;
      if (!mask[nk] || (j >= 4 && (!mask[y * cols + nx] || !mask[ny * cols + x]))) continue;
      if (dist[nk] !== PATH_INF && dist[nk] + NB_W[j] === dist[k]) next = nk;
    }
    if (next < 0) break;
    k = next; out.push(k);
  }
  return out;
}
/** 每个出生点 → 最近敌方出生点：{ d（格）, path, enemy }；每队只做一次多源 Dijkstra */
function rushAnalysis(g, seeds, teams) {
  const res = seeds.map(() => ({ d: Infinity, path: null, enemy: -1 }));
  const byCell = new Map(); seeds.forEach((k, i) => { if (k >= 0 && !byCell.has(k)) byCell.set(k, i); });
  for (const T of ['A', 'B']) {
    const src = seeds.filter((k, i) => k >= 0 && teams[i] === T);
    if (!src.length) continue;
    const dist = costField(g, src);
    seeds.forEach((k, i) => {
      if (k < 0 || teams[i] === T || dist[k] === PATH_INF) return;
      const path = tracePath(g, dist, k);
      res[i] = { d: dist[k] / 10 * g.scale, path, enemy: byCell.has(path[path.length - 1]) ? byCell.get(path[path.length - 1]) : -1 };
    });
  }
  return res;
}
/* 3.19.0：FFA 接敌——每位玩家到「最近一个对手」的行走距离。
 * 逐人各跑一次 Dijkstra 在 100 人时要 100 次；这里只跑一次多源 Dijkstra 并记录每格归属（Voronoi 划分），
 * 再扫描所有「相邻但归属不同」的格对 (x, y)：dist[x] + 步长 + dist[y] 的最小值就是该玩家到最近对手的最短路长度
 * （最短路必然穿过两人领地的分界，且穿过点两侧各自是到本方源点的最短路）。路径 = x 回溯到本方 + y 回溯到对手。 */
function rushAnalysisFFA(g, seeds) {
  const { rows, cols, mask } = g, n = rows * cols, dist = new Int32Array(n).fill(PATH_INF), owner = new Int16Array(n).fill(-1);
  const B = 15, buckets = Array.from({ length: B }, () => []);
  let pending = 0;
  seeds.forEach((k, i) => { if (k >= 0 && mask[k] && owner[k] < 0) { dist[k] = 0; owner[k] = i; buckets[0].push(k); pending++; } });
  for (let d = 0; pending > 0; d++) {
    const bk = buckets[d % B];
    while (bk.length) {
      const k = bk.pop(); pending--;
      if (dist[k] !== d) continue;
      const y = (k / cols) | 0, x = k - y * cols;
      for (let j = 0; j < 8; j++) {
        const nx = x + NB_X[j], ny = y + NB_Y[j];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nk = ny * cols + nx;
        if (!mask[nk] || (j >= 4 && (!mask[y * cols + nx] || !mask[ny * cols + x]))) continue;
        const nd = d + NB_W[j];
        if (nd < dist[nk]) { dist[nk] = nd; owner[nk] = owner[k]; buckets[nd % B].push(nk); pending++; }
      }
    }
  }
  const best = seeds.map(() => ({ v: PATH_INF, x: -1, y: -1, e: -1 }));
  for (let k = 0; k < n; k++) {
    const o = owner[k]; if (o < 0) continue;
    const y = (k / cols) | 0, x = k - y * cols;
    for (let j = 0; j < 8; j++) {
      const nx = x + NB_X[j], ny = y + NB_Y[j];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const nk = ny * cols + nx, o2 = owner[nk];
      if (o2 < 0 || o2 === o || (j >= 4 && (!mask[y * cols + nx] || !mask[ny * cols + x]))) continue;
      const v = dist[k] + NB_W[j] + dist[nk];
      if (v < best[o].v) best[o] = { v, x: k, y: nk, e: o2 };
    }
  }
  return best.map(b => {
    if (b.v === PATH_INF) return { d: Infinity, path: null, enemy: -1 };
    const path = [...tracePath(g, dist, b.x).reverse(), ...tracePath(g, dist, b.y)];
    return { d: b.v / 10 * g.scale, path, enemy: b.e };
  });
}
let docCache = null;
function analyzeMap(s = S.snapshot, spawns = currentSpawns()) {
  if (!s) return null;
  const sig = analysisSig(s);
  if (docCache && docCache.sig === sig && s === S.snapshot) return docCache.result;
  const g1 = buildGrid(s, DOC_CONN_DIM);
  if (!g1) return null;
  const [rows, cols] = dimsOf(s);
  const teams = spawns.map((q, i) => teamOf(q, i));
  const ffa = isFFA(); // 3.19.0
  /* ① 连通性 */
  const lab = labelGrid(g1);
  const spawnComp = spawns.map(q => { const k = snapToGrid(g1, q[0], q[1]); return k < 0 ? 0 : lab.comp[k]; });
  const gm = new Map();
  spawnComp.forEach((c, i) => { if (!gm.has(c)) gm.set(c, []); gm.get(c).push(i); });
  const groups = [...gm.entries()].map(([comp, idx]) => ({ comp, spawns: idx, size: lab.sizes[comp] || 0 })).sort((a, b) => b.spawns.length - a.spawns.length || b.size - a.size);
  const stuck = gm.get(0) || [];
  const passableTotal = lab.sizes.reduce((a, b) => a + b, 0);
  const used = new Set(spawnComp.filter(c => c > 0));
  const speck = Math.max(6, passableTotal * 0.001);
  let isolatedCells = 0;
  for (let c = 1; c <= lab.count; c++) if (!used.has(c) && lab.sizes[c] >= speck) isolatedCells += lab.sizes[c];
  const isolatedPct = passableTotal ? isolatedCells / passableTotal : 0;
  const realGroups = groups.filter(g => g.comp > 0);
  const allConnected = spawns.length >= 2 && stuck.length === 0 && realGroups.length === 1;
  const teamsApart = !ffa && spawns.length >= 2 && realGroups.length > 1 && realGroups.every(g => new Set(g.spawns.map(i => teams[i])).size === 1) &&
    new Set(teams).size > 1 && stuck.length === 0;
  /* ② 领地 + ③ 资源 */
  const g2 = g1.scale === Math.max(1, Math.ceil(Math.max(rows, cols) / DOC_TERR_DIM)) ? g1 : buildGrid(s, DOC_TERR_DIM);
  const seeds = spawns.map(q => snapToGrid(g2, q[0], q[1]));
  const { owner, dist } = territoryBfs(g2, seeds);
  const counts = new Array(spawns.length).fill(0);
  let owned = 0, passable2 = 0, unreached2 = 0;
  for (let i = 0; i < owner.length; i++) {
    if (!g2.mask[i]) continue;
    passable2++;
    if (owner[i] >= 0) { counts[owner[i]]++; owned++; } else unreached2++;
  }
  const share = { A: 0, B: 0 };
  counts.forEach((n, i) => { share[teams[i]] += n; });
  const resPos = s.resource_positions || [];
  const perSpawn = new Array(spawns.length).fill(0), resDist = new Array(spawns.length).fill(null).map(() => ({ min: Infinity, max: 0 }));
  const resTeam = { A: 0, B: 0 };
  let unreachableRes = 0;
  for (const [r, c] of resPos) {
    const k = snapToGrid(g2, r, c);
    const o = k < 0 ? -1 : owner[k];
    if (o < 0) { unreachableRes++; continue; }
    perSpawn[o]++; if (!ffa) resTeam[teams[o]]++;
    const dd = dist[k] * g2.scale;
    if (dd < resDist[o].min) resDist[o].min = dd;
    if (dd > resDist[o].max) resDist[o].max = dd;
  }
  /* ④ 接敌（Rush）距离（3.7.0）：每个出生点到最近敌方出生点的行走距离（8 邻接，斜走 ×1.4，不斜穿墙角） */
  const rushList = ffa ? (spawns.length >= 2 ? rushAnalysisFFA(g2, seeds) : []) : hasBothTeams(teams, spawns) ? rushAnalysis(g2, seeds, teams) : [];
  const teamRush = T => { const v = rushList.filter((r, i) => teams[i] === T && Number.isFinite(r.d)).map(r => r.d); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
  const rushA = ffa ? null : teamRush('A'), rushB = ffa ? null : teamRush('B');
  let closest = -1; rushList.forEach((r, i) => { if (Number.isFinite(r.d) && (closest < 0 || r.d < rushList[closest].d)) closest = i; });
  const front = [];
  for (const T of ffa ? [] : ['A', 'B']) {
    const idx = rushList.map((r, i) => i).filter(i => teams[i] === T && Number.isFinite(rushList[i].d));
    if (idx.length < 3) continue;
    const ds = idx.map(i => rushList[i].d).sort((x, y) => x - y), med = ds[Math.floor(ds.length / 2)];
    idx.forEach(i => { if (rushList[i].d < med * 0.55) front.push(i); });
  }
  // 每个出生点到「任意」最近资源点的直线距离（不受领地归属影响），用来识别明显偏远的出生点
  const nearestRes = spawns.map(q => resPos.length ? Math.min(...resPos.map(p => Math.hypot(p[0] - q[0], p[1] - q[1]))) : Infinity);
  const hasBoth = !ffa && spawns.length >= 2 && new Set(teams).size > 1;
  /* 3.19.0：FFA 指标——领地均衡 = 最小 / 平均；接敌均衡 = 最小 / 平均；前线 = 不到中位数 55% 的玩家 */
  let ffaStats = null;
  if (ffa && spawns.length >= 2) {
    const mean = v => v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0;
    const tAvg = mean(counts), tMin = Math.min(...counts);
    const rv = rushList.map(r => r.d).filter(Number.isFinite), rAvg = mean(rv), rMin = rv.length ? Math.min(...rv) : 0;
    const sortedR = [...rv].sort((x, y) => x - y), med = sortedR[Math.floor(sortedR.length / 2)] || 0;
    if (rv.length >= 3) rushList.forEach((r, i) => { if (Number.isFinite(r.d) && r.d < med * 0.55) front.push(i); });
    const nr = nearestRes.filter(Number.isFinite);
    ffaStats = {
      terrMin: owned ? tMin / owned : 0, terrAvg: owned ? tAvg / owned : 0, terrBal: tAvg ? clamp(tMin / tAvg, 0, 1) : 1,
      rushAvg: rAvg, rushMin: rMin, rushBal: rAvg ? clamp(rMin / rAvg, 0, 1) : 1,
      resBal: nr.length ? clamp(Math.max(1, Math.min(...nr)) / Math.max(1, ...nr), 0, 1) : 1
    };
  }
  /* 评分与结论 */
  const connScore = spawns.length < 2 ? 1 : allConnected ? 1 : teamsApart ? 0.4 : 0.2;
  const terrScore = ffaStats ? ffaStats.terrBal : hasBoth && owned ? balanceRatio(share.A, share.B) : 1;
  const resAvail = resPos.length ? 1 - unreachableRes / resPos.length : 1;
  const resScore = ffaStats ? (resPos.length ? ffaStats.resBal * resAvail : 1) : resPos.length && hasBoth ? balanceRatio(resTeam.A, resTeam.B) * resAvail : resAvail;
  const isoScore = 1 - clamp(isolatedPct * 2, 0, 1);
  const rushRatio = ffaStats ? ffaStats.rushBal : rushA != null && rushB != null ? balanceRatio(rushA, rushB) : 1;
  // 3.7.0：健康度加入接敌距离平衡（连通 30 + 领地 25 + 接敌 15 + 资源 15 + 孤岛 15）
  const score = Math.round(100 * (0.30 * connScore + 0.25 * terrScore + 0.15 * rushRatio + 0.15 * resScore + 0.15 * isoScore));
  const result = {
    sig, rows, cols, n: spawns.length, teams, score,
    conn: { groups, stuck, allConnected, teamsApart, isolatedPct, passableTotal, estimated: g1.estimated, source: g1.source, scale: g1.scale },
    rush: { list: rushList, avgA: rushA, avgB: rushB, ratio: rushRatio, closest, front },
    terr: { grid: g2, owner, dist, counts, share, owned, unreachedPct: passable2 ? unreached2 / passable2 : 0, ratio: terrScore },
    res: { total: resPos.length, perSpawn, resDist, nearest: nearestRes, team: resTeam, unreachable: unreachableRes, ratio: balanceRatio(resTeam.A, resTeam.B) },
    comp: { land: g1.landCells / g1.total, wall: g1.wallCells / g1.total, water: 1 - g1.landCells / g1.total },
    hasBoth, ffa, ffaStats
  };
  if (s === S.snapshot) docCache = { sig, result };
  return result;
}
const pct = v => `${(v * 100).toFixed(1)}%`;
const levelOfRatio = r => r >= 0.9 ? 'ok' : r >= 0.75 ? 'warn' : 'bad';
/** 体检结论列表：{ level: ok|warn|bad|info, title, detail, spawn? } */
function doctorVerdicts(a) {
  const out = [], pl = i => `玩家 ${i + 1}`;
  const names = idx => idx.slice(0, 6).map(i => i + 1).join('、') + (idx.length > 6 ? ` 等 ${idx.length} 个` : '');
  if (a.n === 0) { out.push({ level: 'warn', title: '还没有出生点', detail: '先「智能重新布置」或手动放置出生点，再进行体检。' }); }
  else if (a.n < 2) out.push({ level: 'info', title: '只有 1 个出生点', detail: '至少需要 2 个出生点才能评估连通性与领地平衡。' });
  if (a.n >= 2) {
    const c = a.conn;
    if (c.stuck.length) out.push({ level: 'bad', title: `${c.stuck.length} 个出生点不在可通行陆地上`, detail: `${names(c.stuck)} 号出生点落在水域或墙体内，单位无法行走。请移动它们。`, spawn: c.stuck[0] });
    if (c.allConnected) out.push({ level: 'ok', title: '出生点之间陆路相通', detail: `全部 ${a.n} 个出生点位于同一块可通行陆地。${c.estimated ? '（未获取到墙体数据：按陆地估算，未计入悬崖）' : ''}` });
    else if (c.teamsApart) out.push({ level: 'warn', title: '两队被水域 / 墙体完全隔开', detail: `共 ${c.groups.length} 块互不相连的陆地，每块只有同一队伍的出生点。这是岛屿图的典型布局，地面部队需要海空力量才能交战。`, spawn: c.groups.find(g => g.comp > 0)?.spawns[0] });
    else if (c.groups.filter(g => g.comp > 0).length > 1) {
      const minor = c.groups.filter(g => g.comp > 0).slice(1);
      out.push({ level: 'bad', title: `出生点被分隔成 ${c.groups.filter(g => g.comp > 0).length} 块`, detail: `${minor.map(g => names(g.spawns)).join(' ｜ ')} 号出生点与主陆地不相连，地面部队无法到达。可调低墙体、增加缺口，或移动出生点。`, spawn: minor[0].spawns[0] });
    }
    if (a.hasBoth) {
      const lv = levelOfRatio(a.terr.ratio), A = a.terr.share.A / Math.max(1, a.terr.owned), B = a.terr.share.B / Math.max(1, a.terr.owned);
      out.push({ level: lv, title: `领地 A ${pct(A)} ／ B ${pct(B)}`, detail: lv === 'ok' ? '按行走距离划分，双方可控制的地盘基本对等。' : `双方地盘相差较大（平衡度 ${Math.round(a.terr.ratio * 100)}%）。可开启「领地」图层查看分界，再调整出生点位置。` });
    }
      // 3.36.0：两队总量相等时，旧版不会提示「同队内有人地盘只有别人的几分之一」（山湖 4 对称 8 人图实测 20.9% 对 4.1%，体检仍说没有问题）
    if (a.hasBoth) {
      const small = playerRows(a).filter(r => r.flags.terr).map(r => r.i);
      if (small.length) out.push({ level: 'warn', title: `${small.length} 位玩家的地盘明显偏小`, detail: `${names(small)} 号出生点按行走距离能控制的地盘不到人均的 75%，两队总量虽然接近，队内发展空间差距较大。可拖动出生点拉开间距，或用「一键微调」。`, spawn: small[0] });
    }
    const R = a.rush, F = a.ffaStats;
    if (F) { // 3.19.0：FFA 体检结论
      const lt = levelOfRatio(F.terrBal + 0.15); // 多人混战领地天然有差异，阈值比两队对抗宽 15%
      out.push({ level: lt, title: `领地均衡 ${Math.round(F.terrBal * 100)}%（最小 ${pct(F.terrMin)} ／ 平均 ${pct(F.terrAvg)}）`, detail: lt === 'ok' ? '自由混战：每位玩家按行走距离可控制的地盘大致相当。' : '有玩家的地盘明显小于平均水平，开局发展空间受限。打开「领地」图层（每人一色）查看，或拖动出生点调整。', spawn: lt === 'ok' ? undefined : a.terr.counts.indexOf(Math.min(...a.terr.counts)) });
      if (R && R.closest >= 0) {
        const lv = levelOfRatio(F.rushBal + 0.15), c = R.closest, e = R.list[c].enemy;
        out.push({ level: lv, title: `最近对手：平均 ${Math.round(F.rushAvg)} 格 ／ 最近 ${Math.round(F.rushMin)} 格`, detail: `${lv === 'ok' ? '每位玩家离最近对手的距离比较均匀。' : '有玩家离邻座明显更近，开局就会被夹击。'}最近的一对：${pl(c)} ↔ ${e >= 0 ? pl(e) : '对手'}。按 L 显示每人到最近对手的路线。`, spawn: c });
        if (R.front.length) out.push({ level: 'warn', title: `${R.front.length} 个出生点贴得太近`, detail: `${names(R.front)} 号出生点到最近对手的距离不到中位数的 55%。`, spawn: R.front[0] });
      }
    }
    if (a.hasBoth && R && R.closest >= 0 && R.avgA != null && R.avgB != null) {
      const lv = levelOfRatio(R.ratio), c = R.closest, e = R.list[c].enemy;
      out.push({ level: lv, title: `接敌距离 A 平均 ${Math.round(R.avgA)} ／ B 平均 ${Math.round(R.avgB)} 格`, detail: `${lv === 'ok' ? '双方到最近敌人的行走距离相当。' : `双方到最近敌人的行走距离差距较大（平衡度 ${Math.round(R.ratio * 100)}%），距离近的一方更容易被速攻。`}最近接敌：${pl(c)} ↔ ${e >= 0 ? pl(e) : '敌方'}，约 ${Math.round(R.list[c].d)} 格。按 L 显示路线。`, spawn: c });
      if (R.front.length) out.push({ level: 'warn', title: `${R.front.length} 个出生点处在前线`, detail: `${names(R.front)} 号出生点离敌人明显比队友近（不到本队中位数的 55%），开局压力较大。`, spawn: R.front[0] });
    }
  }
  if (a.res.total) {
    if (a.res.unreachable) out.push({ level: 'warn', title: `${a.res.unreachable} 个资源点无人可达`, detail: '这些资源点与所有出生点都不在同一块可通行陆地上（或被墙体包围）。' });
    if (a.hasBoth && a.res.total - a.res.unreachable > 0) {
      const lv = levelOfRatio(a.res.ratio);
      out.push({ level: lv, title: `资源分配 A ${a.res.team.A} ／ B ${a.res.team.B}`, detail: lv === 'ok' ? '按最近出生点归属，双方资源点数量均衡。' : '双方最近的资源点数量不均，建议开启对称或重新布置资源点。' });
    }
    // 3.6.0：用「到最近资源点的直线距离」判断偏远，而不是「领地内有无资源」（资源常位于双方之间的公共区域，领地内为空很正常）
    const sorted = [...a.res.nearest].sort((x, y) => x - y), med = sorted[Math.floor(sorted.length / 2)] || 0, minDim = Math.min(a.rows, a.cols);
    const far = a.res.nearest.map((d, i) => (a.n >= 3 && d > Math.max(med * 2, minDim * 0.22)) ? i : -1).filter(i => i >= 0);
    if (far.length) out.push({ level: 'warn', title: `${far.length} 个出生点离资源点明显偏远`, detail: `${names(far)} 号出生点到最近资源点的距离是中位数的 2 倍以上，开局采集会比其他玩家慢。`, spawn: far[0] });
  } else if (a.n >= 2) out.push({ level: 'info', title: '地图上没有资源点', detail: '如不是刻意设计，可在「分步编辑 ⑤」放置资源点。' });
  // 3.9.0：近家资源点覆盖情况——与上面「偏远」检查的角度不同：那条看的是「最近一个资源点有多远」，
  // 这条看的是「出生点周边 min~max 格的环带内，是否凑够了设置里要求的数量」，直接对应本功能的目标。
  if (S.nearRes.enabled && a.n >= 1 && S.snapshot) {
    const { min, max, perSpawn } = S.nearRes, sp = currentSpawns(), res = S.snapshot.resource_positions || [];
    const short = [];
    sp.forEach((q, i) => {
      const n = res.filter(p => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); return d >= min && d <= max; }).length;
      if (n < perSpawn) short.push(i);
    });
    if (short.length) out.push({ level: 'warn', title: `${short.length} 个出生点的近家资源不足 ${perSpawn} 个`, detail: `${names(short)} 号出生点周边 ${min}～${max} 格内的资源点数量不到设置值，多见于出生点贴边、周边可用陆地有限的情况。可点击「补齐近家资源」重新尝试，或调整近家资源的距离范围。`, spawn: short[0] });
    else out.push({ level: 'ok', title: '近家资源点已达标', detail: `每个出生点周边 ${min}～${max} 格内都至少有 ${perSpawn} 个可用资源点。` });
  }
  // 3.19.0：对称检查——对称地图上出现明显的单边差异（多为手工改动只改了一边）
  try {
    const sy = S.snapshot ? analyzeSymmetry() : null;
    if (sy?.mode && !sy.clean) {
      const spawnIssue = sy.spawnsOff.length && $('symmetryStrength').value !== 'soft';
      if (sy.counts.land + sy.counts.wall >= Math.max(9, sy.rows * sy.cols * 0.0005) || spawnIssue || sy.resOff.length) {
        out.push({ level: 'warn', title: `对称性：发现单边差异（${MIRROR_LABELS[sy.mode]}）`, detail: `${symmetrySummary(sy).replace(/^对称检查（[^）]*）：/, '')}。按 Y 打开「对称」图层查看具体位置${spawnIssue ? '；出生点可在命令面板执行「对称修复」一键补齐镜像' : ''}。`, spawn: spawnIssue ? sy.spawnsOff[0] : undefined });
      }
    }
  } catch (e) { console.warn('对称检查失败', e); }
  if (a.conn.isolatedPct > 0.05) out.push({ level: a.conn.isolatedPct > 0.2 ? 'warn' : 'info', title: `${pct(a.conn.isolatedPct)} 的陆地是孤岛`, detail: '这部分陆地与所有出生点都不相连，只能通过空运 / 海运到达。' });
  if (!out.some(v => v.level === 'bad' || v.level === 'warn') && a.n >= 2) out.push({ level: 'ok', title: '没有发现明显问题', detail: '连通性、领地与资源分配都在合理范围内。' });
  return out;
}
const DOC_ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
/** 3.7.0：每位玩家的接敌距离柱状图（点击柱子定位到该玩家） */
function rushBarsHtml(a) {
  const L = a.rush?.list || [];
  if ((!a.hasBoth && !a.ffa) || a.rush.closest < 0 || L.length > MAX_SPAWN_POINTS) return '';
  const max = Math.max(1, ...L.map(r => Number.isFinite(r.d) ? r.d : 0));
  const bars = L.map((r, i) => { const ok = Number.isFinite(r.d); return `<i class="team-${a.teams[i]}${ok ? '' : ' none'}${a.rush.front.includes(i) ? ' front' : ''}" style="--h:${ok ? Math.max(5, r.d / max * 100) : 100}%;--d:${Math.min(i, 30) * 16}ms${a.ffa ? `;--tc:${teamColor(a.teams[i])}` : ''}" data-spawn="${i}" title="玩家 ${i + 1}：${ok ? `${Math.round(r.d)} 格` : '无法到达敌人'}"></i>`; }).join('');
  return `<div class="doc-rush"><div class="doc-rush-head"><b>接敌距离</b><small>每位玩家走到最近${a.ffa ? '对手' : '敌人'}的距离 · 最长 ${Math.round(max)} 格 · 点击柱子定位</small></div><div class="doc-rush-bars">${bars}</div></div>`;
}
function doctorHtml(a, verdicts) {
  const lv = a.score >= 80 ? 'good' : a.score >= 60 ? 'warn' : 'bad';
  const nb = verdicts.filter(v => v.level === 'bad').length, nw = verdicts.filter(v => v.level === 'warn').length, no = verdicts.filter(v => v.level === 'ok').length;
  const A = a.hasBoth && a.terr.owned ? a.terr.share.A / a.terr.owned : 0.5, B = a.hasBoth && a.terr.owned ? a.terr.share.B / a.terr.owned : 0.5;
  const items = verdicts.map((v, i) => `<li class="v-${v.level}${v.spawn !== undefined ? ' has-spawn' : ''}" style="--d:${Math.min(i, 12) * 55}ms"${v.spawn !== undefined ? ` data-spawn="${v.spawn}" title="点击定位到玩家 ${v.spawn + 1}"` : ''}><i aria-hidden="true">${DOC_ICON[v.level]}</i><div><b>${escapeHtml(v.title)}</b><small>${escapeHtml(v.detail)}</small></div></li>`).join('');
  return `<div class="doc-head">
      <div class="doc-ring" data-level="${lv}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="doc-ring-bg" cx="18" cy="18" r="15.5"/><circle id="docRing" class="doc-ring-arc" cx="18" cy="18" r="15.5" pathLength="100" style="stroke-dasharray:0 100"/></svg><b id="docScore" data-v="0">0</b><small>健康度</small></div>
      <div class="doc-sum"><b>${a.n} 个出生点 · ${a.rows}×${a.cols}${a.res.total ? ` · ${a.res.total} 个资源点` : ''}</b>
        <span class="doc-chips"><em class="c-ok">${no} 通过</em><em class="c-warn">${nw} 提醒</em><em class="c-bad">${nb} 问题</em></span>
        <small>${a.conn.estimated ? '暂无悬崖数据（多边形分层编辑中）：按陆地估算，完成地图后可精确体检' : a.conn.source === 'tmx' ? '按陆地 + TMX 悬崖瓦片精确计算' : '按陆地 + 画笔墙体计算，缺口可通行'}${a.conn.scale > 1 ? ` · 网格 1:${a.conn.scale}` : ''}</small></div>
    </div>
    ${rushBarsHtml(a)}
    ${playersHtml(a)}
    ${a.hasBoth ? `<div class="doc-split" aria-label="领地分布"><span class="lab a">A 队 ${pct(A)}</span><div class="doc-bar"><i class="a" id="docBarA" style="width:50%"></i><i class="b" id="docBarB" style="width:50%"></i></div><span class="lab b">${pct(B)} B 队</span></div>` : ''}
    <ul class="doc-list">${items}</ul>
    <div class="doc-tiles"><div><b>${pct(a.comp.land)}</b><small>陆地</small></div><div><b>${pct(a.comp.water)}</b><small>水域</small></div><div><b>${pct(a.comp.wall)}</b><small>墙体</small></div><div><b>${pct(a.conn.isolatedPct)}</b><small>孤岛</small></div></div>`;
}
async function showMapDoctor() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (!guard()) return;
  let a;
  S.locked = true;
  try { busy(true, '正在体检地图…', '', null, { cancellable: false }); await nextFrame(); a = analyzeMap(); }
  catch (e) { console.error(e); toast('地图体检失败：' + e.message, 'error'); }
  finally { busy(false); S.locked = false; }
  if (!a) return;
  const verdicts = doctorVerdicts(a);
  const terrOn = S.layers.territory;
  const p = uiChoice('地图体检', doctorHtml(a, verdicts), [
    { key: 'report', label: '复制体检报告', className: 'report-action' },
    { key: 'routes', label: S.layers.routes ? '隐藏路线' : '显示路线' },
    { key: 'terr', label: terrOn ? '隐藏领地图' : '显示领地图' },
    { key: 'ok', label: '知道了', primary: true }
  ], { wide: true, tone: verdicts.some(v => v.level === 'bad') ? 'danger' : 'info' });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const ring = $('docRing'); if (ring) ring.style.strokeDasharray = `${a.score} 100`;
    const sc = $('docScore'); if (sc) animateNumber(sc, a.score);
    if (a.hasBoth && a.terr.owned) {
      const A = a.terr.share.A / a.terr.owned, B = a.terr.share.B / a.terr.owned;
      const ea = $('docBarA'), eb = $('docBarB');
      if (ea && eb) { ea.style.width = `${A * 100}%`; eb.style.width = `${B * 100}%`; }
    }
    $('modalBody').querySelectorAll('[data-spawn]').forEach(li => {
      // 3.19.0：「玩家对比」表的行打开巡视卡片（飞过去并显示该玩家数据）；其余条目保持原来的定位行为
      li.onclick = () => { closeModal('cancel'); const i = Number(li.dataset.spawn); if (li.classList.contains('pr')) { tour.on = true; selectSpawn(i, 'tour'); } else selectSpawn(i, true); };
    });
  }));
  const k = await p;
  if (k === 'report') {
    const sev = { bad: '问题', warn: '提醒', ok: '通过', info: '信息' };
    const report = [
      `TMX MapForge 地图体检报告 v${APP_VERSION}`,
      `生成时间：${new Date().toLocaleString()}`,
      `地图尺寸：${a.cols} × ${a.rows}`,
      `出生点：${a.n}；资源点：${a.res.total}`,
      `健康度：${a.score}/100`,
      `陆地：${pct(a.comp.land)}；水域：${pct(a.comp.water)}；墙体：${pct(a.comp.wall)}；孤岛：${pct(a.conn.isolatedPct)}`,
      ...(mapRecipeCode() ? [`配方码：${mapRecipeCode()}`] : []),
      '', '检查结果：',
      ...verdicts.map((v, i) => `${i + 1}. [${sev[v.level] || v.level}] ${v.title}\n   ${v.detail}`),
      ...playerReportLines(a),
      '', '说明：体检分数是地图布局辅助指标，不代表所有游戏版本、模组或实战策略下的绝对平衡。'
    ].join('\n');
    // 3.19.0：复用 copyText()（旧版在这里重复实现了一遍「异步剪贴板 → execCommand」的回退逻辑）
    if (await copyText(report)) toast('体检报告已复制，可粘贴到备忘录或反馈问题', 'success', 3600);
    else toast('复制失败：请检查系统剪贴板权限后重试', 'warn', 3600);
  }
  if (k === 'terr') setTerritoryLayer(!S.layers.territory);
  if (k === 'routes') setRoutesLayer(!S.layers.routes);
}
/* 领地图层：按出生点归属着色（A 蓝 / B 红），分界线加亮，孤岛陆地标橙色 */
let terrCache = null, terrTimer = 0, terrFade = 0;
/* 3.18.0：图层开关 chip 采用 role="switch"，切换后需同步 aria-checked，读屏才能播报当前开/关状态 */
function syncLayerAria(id) {
  const el = $(id); if (el) el.setAttribute('aria-checked', String(el.classList.contains('active')));
  queueMicrotask(syncViewPresetUI);
}
function setTerritoryLayer(on) {
  S.layers.territory = !!on;
  $('layerTerritory')?.classList.toggle('active', S.layers.territory);
  syncLayerAria('layerTerritory');
  $('mapPanel')?.classList.toggle('terr-on', S.layers.territory);
  if (on) { terrFade = performance.now(); if (!S.snapshot) toast('生成地图后即可查看领地分布', 'info'); }
  scheduleRender();
}
function buildTerritoryNow() {
  const sig = analysisSig(), snap = snapId(S.snapshot);
  let canvas = null;
  try {
    const a = analyzeMap();
    if (a && a.n >= 1) {
      const { grid: g, owner } = a.terr, W = g.cols, H = g.rows;
      canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
      const col = { A: [75, 138, 255], B: [255, 107, 107] };
      for (let i = 0; i < owner.length; i++) {
        const o = owner[i], k = i * 4;
        if (o < 0) { if (g.mask[i]) { d[k] = 255; d[k + 1] = 189; d[k + 2] = 90; d[k + 3] = 92; } continue; }
        const c = a.ffa ? ffaRgb(o) : (col[a.teams[o]] || col.A); // 3.19.0：FFA 每人一色
        const x = i % W, y = (i / W) | 0;
        const edge = (x < W - 1 && owner[i + 1] >= 0 && owner[i + 1] !== o) || (y < H - 1 && owner[i + W] >= 0 && owner[i + W] !== o);
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = edge ? 240 : (o % 2 ? 84 : 108);
      }
      ctx.putImageData(img, 0, 0);
      canvas._grid = g;
    }
  } catch (e) { console.error('领地图层生成失败', e); }
  terrCache = { sig, snap, canvas };
}
function drawTerritory(ctx, rows, cols, fadeK) {
  if (!S.layers.territory || !S.snapshot) return false;
  const snap = snapId(S.snapshot), sig = analysisSig();
  if (!terrCache || terrCache.snap !== snap) buildTerritoryNow();            // 新地图：同步生成一次
  else if (terrCache.sig !== sig) {                                           // 仅出生点变化：防抖重算，期间先显示旧图
    // 3.36.0 修复：选中出生点 / 开着路线时画布每 50～66ms 重绘一次，旧版每次重绘都把 90ms 的定时器推倒重来，领地迟迟不更新
    if (!terrTimer) terrTimer = setTimeout(() => { terrTimer = 0; buildTerritoryNow(); scheduleRender(); }, 90);
  }
  const cv = terrCache?.canvas; if (!cv) return false;
  const g = cv._grid, k = clamp((performance.now() - terrFade) / 420, 0, 1), z = S.view.zoom;
  ctx.save(); ctx.globalAlpha = (0.35 + 0.65 * k) * fadeK; ctx.imageSmoothingEnabled = false;
  // 3.7.0 修复：网格比例不能整除地图尺寸时（如 1000 列 / 1:3），领地图会画出地图右 / 下边界 1～2 格
  ctx.beginPath(); ctx.rect(S.view.x, S.view.y, cols * z, rows * z); ctx.clip();
  ctx.drawImage(cv, S.view.x, S.view.y, g.cols * g.scale * z, g.rows * g.scale * z);
  ctx.restore();
  return k < 1;
}

/* ------------------------------------------------------------------ 体检精确化（3.7.0 新增）：从 TMX 读取悬崖 / 水域瓦片
 * 3.6.0 的体检在没有画笔墙体数据时（导入地图、快速生成、多边形分层）一律「按陆地估算」。实际上 TMX 里的悬崖都是
 * 带 cliff / large-cliff 属性（或属于名为 *cliff* 的瓦片集）的瓦片，水域瓦片带 water 属性。这里逐层（Units 除外）读取：
 *   cliff[i] = 1  该格任一图层是悬崖瓦片（不可通行）；water[i] = 1  该格是水域瓦片。
 * 结果挂在快照上（matrices.cliff_mask），体检 / 领地 / 路线 / 出生点合法性 / 墙体图层 / 小地图都会使用。 */
const CLIFF_PROP_RE = /^(cliff|large-cliff|solid|impassable)$/i;
function tilePropIndex(xmlHead) {
  const blocked = new Set(), water = new Set(), ranges = [];
  for (const ts of parseTilesets(xmlHead)) {
    if (/cliff/i.test(ts.name) && ts.tilecount) ranges.push([ts.firstgid, ts.firstgid + ts.tilecount]);
    for (const [id, p] of ts.tiles) {
      const keys = Object.keys(p);
      if (keys.some(k => CLIFF_PROP_RE.test(k))) blocked.add(ts.firstgid + id);
      if (keys.some(k => /^water$/i.test(k))) water.add(ts.firstgid + id);
    }
  }
  const memo = new Map();
  return g => {
    let v = memo.get(g);
    if (v === undefined) { v = (blocked.has(g) || ranges.some(([a, b]) => g >= a && g < b) ? 1 : 0) | (water.has(g) ? 2 : 0); memo.set(g, v); }
    return v;
  };
}
async function tmxTerrainMasks(bytes) {
  const xml = typeof bytes === 'string' ? bytes : new TextDecoder().decode(bytes);
  const mt = xml.match(/<map\b[^>]*>/); if (!mt) return null;
  const ma = xmlAttrs(mt[0]), rows = Number(ma.height), cols = Number(ma.width);
  if (!rows || !cols) return null;
  const flagOf = tilePropIndex(tmxHeadXml(xml)), n = rows * cols;
  const cliff = new Uint8Array(n), water = new Uint8Array(n);
  let nCliff = 0, nWater = 0;
  const re = /<layer\b([^>]*)>\s*(?:<properties>[\s\S]*?<\/properties>\s*)?<data\b([^>]*)>([\s\S]*?)<\/data>/g;
  for (const m of xml.matchAll(re)) {
    if (/^units$/i.test(xmlAttrs(m[1]).name || '') || /<chunk/.test(m[3])) continue;
    const d = await decodeLayerData(xmlAttrs(m[2]), m[3].trim(), n);
    for (let i = 0; i < n; i++) {
      const g = d[i] & 0x1fffffff; if (!g) continue;
      const f = flagOf(g); if (!f) continue;
      if ((f & 1) && !cliff[i]) { cliff[i] = 1; nCliff++; }
      if ((f & 2) && !water[i]) { water[i] = 1; nWater++; }
    }
  }
  return { rows, cols, cliff, water, nCliff, nWater };
}
/** 生成 / 完成地图后异步读取 TMX 悬崖，挂到对应快照（快照被替换后结果仍挂在原快照上，不影响新地图） */
function attachCliffMask(snap, tmx) {
  if (!snap?.matrices || !tmx?.length) return;
  tmxTerrainMasks(tmx).then(mk => {
    if (!mk) return;
    const [r, c] = dimsOf(snap);
    if (mk.rows !== r || mk.cols !== c) return;
    snap.matrices.cliff_mask = { shape: [r, c], data: mk.cliff, count: mk.nCliff };
    if (snap === S.snapshot) scheduleRender();
  }).catch(e => console.warn('读取 TMX 悬崖失败', e));
}

/* ------------------------------------------------------------------ 接敌路线图层（3.7.0 新增，快捷键 L）
 * 把体检里「每个出生点到最近敌人」的最短行走路径画在地图上：线色 = 出发方队伍，虚线流动表示行进方向。
 * 镜像地图中 A→B 与 B→A 往往是同一条路，只画一次。选中出生点时只高亮它自己的路线并标出距离。 */
let routeCache = null, routeTimer = 0;
function setRoutesLayer(on) {
  S.layers.routes = !!on;
  $('layerRoutes')?.classList.toggle('active', S.layers.routes);
  syncLayerAria('layerRoutes');
  $('mapPanel')?.classList.toggle('routes-on', S.layers.routes);
  if (on && S.snapshot) {
    const a = (() => { try { return analyzeMap(); } catch { return null; } })();
    if (!a?.hasBoth && !(a?.ffa && a.n >= 2)) toast(a?.ffa ? '至少需要 2 个出生点才能计算接敌路线' : '需要两支队伍都有出生点才能计算接敌路线', 'info');
  } else if (on) toast('生成地图后即可查看接敌路线', 'info');
  scheduleRender();
}
function simplifyPath(g, path) {
  const out = [], cols = g.cols, half = g.scale / 2 - 0.5;
  let pdx = 0, pdy = 0;
  for (let i = 0; i < path.length; i++) {
    const y = (path[i] / cols) | 0, x = path[i] - y * cols;
    if (i > 0 && i < path.length - 1) {
      const ny = (path[i + 1] / cols) | 0, nx = path[i + 1] - ny * cols, dx = nx - x, dy = ny - y;
      if (dx === pdx && dy === pdy) continue;
      pdx = dx; pdy = dy;
    } else if (i === 0 && path.length > 1) { const ny = (path[1] / cols) | 0; pdx = path[1] - ny * cols - x; pdy = ny - y; }
    out.push([y * g.scale + half, x * g.scale + half]);
  }
  return out;
}
function buildRoutesNow() {
  const sig = analysisSig(), snap = snapId(S.snapshot), routes = [];
  try {
    const a = analyzeMap();
    if (a?.hasBoth || (a?.ffa && a.n >= 2)) { // 3.36.0 修复：自由混战的路线早已算好，旧版却只在两队模式下绘制
      const g = a.terr.grid, seen = new Set();
      a.rush.list.forEach((r, i) => {
        if (!r.path || r.path.length < 2) return;
        const key = r.enemy >= 0 ? `${Math.min(i, r.enemy)}-${Math.max(i, r.enemy)}` : `x${i}`;
        routes.push({ i, enemy: r.enemy, d: r.d, team: a.teams[i], dup: seen.has(key), pts: simplifyPath(g, r.path) });
        seen.add(key);
      });
    }
  } catch (e) { console.error('接敌路线计算失败', e); }
  routeCache = { sig, snap, routes };
}
function drawRoutes(ctx, now) {
  if (!S.snapshot) return;
  const snap = snapId(S.snapshot), sig = analysisSig();
  if (!routeCache || routeCache.snap !== snap) buildRoutesNow();
  else if (routeCache.sig !== sig) { if (!routeTimer) routeTimer = setTimeout(() => { routeTimer = 0; buildRoutesNow(); scheduleRender(); }, 90); }
  const rs = routeCache?.routes || []; if (!rs.length) return;
  const sel = S.selectedSpawn, z = S.view.zoom, w = clamp(z * 0.5, 1.6, 4);
  const off = S.animate ? -(now / 28) % 16 : 0;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const line = r => { ctx.beginPath(); r.pts.forEach(([rr, cc], k) => { const [x, y] = toScreen(rr, cc); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
  for (const r of rs) {
    const focus = sel >= 0 ? r.i === sel : !r.dup;
    if (!focus && (sel < 0 || r.dup)) continue;
    const col = teamColor(r.team);
    ctx.globalAlpha = sel >= 0 && !focus ? 0.22 : 1;
    line(r); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 3; ctx.setLineDash([]); ctx.stroke();
    line(r); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([w * 3.2, w * 2.2]); ctx.lineDashOffset = off; ctx.stroke();
  }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  const lab = sel >= 0 ? rs.find(r => r.i === sel) : null;
  if (lab && lab.pts.length) {
    const [rr, cc] = lab.pts[Math.floor(lab.pts.length / 2)], [x, y] = toScreen(rr, cc), t = `${Math.round(lab.d)} 格`;
    ctx.font = '700 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(t).width + 12;
    ctx.fillStyle = 'rgba(10,16,28,.88)'; ctx.strokeStyle = teamColor(lab.team); ctx.lineWidth = 1.2;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - tw / 2, y - 10, tw, 20, 10); else ctx.rect(x - tw / 2, y - 10, tw, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(t, x, y + 0.5);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ 择优生成（3.7.0 新增，Ctrl+Shift+Enter）
 * 做图时最常见的操作是「不满意 → 再生成一次」，一张张比较既慢又容易错过更好的那张。
 * 这里一次生成 N 张候选（每张都走与「生成地图」相同的出生点智能布局），逐张自动体检，按
 * 综合分 = 健康度 55% + 出生点公平度 45% 排序，以缩略图并排展示，点选一张即可采用。
 * 在用户采用之前当前地图保持不变；采用时先备份当前地图（可「找回上一张」）。
 * 限制：只有最后生成的那张与引擎内部状态一致，选中其他候选时地形分步编辑不可用（出生点编辑 / 导出不受影响）。 */
const BEST_KEY = 'tmx_bestof_n', BEST_MAX_AREA = 400 * 400;
let bestOfN = (() => { try { return clamp(Number(localStorage.getItem(BEST_KEY)) || 4, 2, 8); } catch { return 4; } })();
function updateBestLabel() { const el = $('bestOfLabel'); if (el) el.textContent = `择优 ×${bestOfN}`; }
/** 在候选快照上临时执行出生点布局 / 体检 / 缩略图（这些函数都读取全局 S），结束后完整恢复当前地图状态 */
function sandbox(s, fn) {
  const keep = { snapshot: S.snapshot, auth: S.spawnAuthority, teams: S.teamOverrides, opt: S.lastOptimized, sel: S.selectedSpawn, pop: new Map(spawnPop), source: S.source };
  S.snapshot = s; S.teamOverrides = new Map(); S.selectedSpawn = -1;
  // 3.30.0：候选是引擎生成的地图，缩略图必须按快照的主题调色板（paletteId 依赖 source === 'engine'）绘制；
  // 旧版在「图片导入」状态下择优时 source 仍是 import，候选缩略图退回通用配色，与采用后的地图颜色对不上。
  S.source = 'engine';
  try { return fn(); }
  finally {
    S.snapshot = keep.snapshot; S.spawnAuthority = keep.auth; S.teamOverrides = keep.teams; S.lastOptimized = keep.opt; S.selectedSpawn = keep.sel; S.source = keep.source;
    spawnPop.clear(); keep.pop.forEach((v, k) => spawnPop.set(k, v));
  }
}
function buildCandidate(r, idx) {
  const s = r?.snapshot; if (!s || !r.tmx_bytes?.length) return null;
  r.quick_frames = null; r.frames = null;
  return sandbox(s, () => {
    applySpawnPolicy(s, 'quick_generate');
    const spawns = currentSpawns();
    // 3.9.0：择优生成的每张候选也要计入近家资源点，否则「资源分配」体检分与实际导出结果对不上，
    // 排序/推荐也会偏向「候选阶段看似资源够、采用后才自动补点」的方案。规划是同步的，sandbox 内可直接调用；
    // 实际写入 TMX 的异步修补延后到 adoptCandidate（只对用户最终选中的那一张做，其余候选直接丢弃不必浪费工作量）。
    const near = planNearSpawnResources(s, spawns);
    const a = analyzeMap(s, spawns), f = spawnFairness(spawns, s);
    const cv = drawExportPng(240, 'dots');
    const health = a?.score ?? 0;
    return {
      idx, snap: s, tmx: r.tmx_bytes, spawns, health, fair: f.score || 0, score: Math.round(health * 0.55 + (f.score || 0) * 0.45),
      sum: { conn: !a || a.n < 2 || a.conn.allConnected || a.conn.teamsApart, rush: a?.rush?.ratio ?? 1, terr: a?.terr?.ratio ?? 1, land: a?.comp?.land ?? 0 },
      thumb: cv ? cv.toDataURL('image/png') : '', epoch: S.engineEpoch, engineSeq: Engine.seq, shapeSeed: r.shapeSeed ?? null, shapeStats: r.shapeStats || null, mapThumb: r.shapeThumb || null,
      nearResAdded: near.added.map(x => x.p)
    };
  });
}
function clearBusyThumbs() { const b = $('busyThumbs'); if (b) { b.innerHTML = ''; b.hidden = true; } }
function addBusyThumb(c) {
  const b = $('busyThumbs'); if (!b || !c.thumb) return;
  b.hidden = false;
  const el = document.createElement('span'); el.className = 'busy-thumb';
  el.innerHTML = `<img src="${c.thumb}" alt=""><b>${c.score}</b>`;
  b.appendChild(el);
}
async function generateBestOf() {
  if (!guard()) return;
  normalizeParamInputs();
  const p = params(), area = p.width * p.height;
  if (area > BEST_MAX_AREA) { toast(`择优生成适用于 400×400 以内的地图（当前 ${p.width}×${p.height}），大地图请直接「生成地图」`, 'warn', 4800); return; }
  if (!await confirmDropEdits() || !guard()) return; // 3.40.0：候选会占用引擎，当前地图即使「保留」也不能再完成
  /* 3.30.0 修复：旧版按面积把张数悄悄砍到 4（`area > 256×256 ? 4 : 8`），
   * 用户在弹窗里选 6 张 / 8 张却只生成 4 张，进度也只跑到 4/4，看起来像「设置没生效」。
   * 现在严格按用户选择生成 2～8 张；失败张数单独统计并如实告知，不再静默少给。 */
  const n = clamp(bestOfN, 2, 8);
  const cands = [];
  let cancelled = false, failed = 0;
  await locked(async () => {
    stopAnimation();
    const bp = await blueprint();
    clearBusyThumbs();
    const seqBefore = Engine.seq; // 3.19.0
    const useShape = shapeActive(), seed0 = useShape ? shapeSeed() : 0;
    for (let i = 0; i < n; i++) {
      busy(true, `正在择优生成 ${i + 1}/${n}…`, useShape ? `「${shapeMeta(shapeState.id).label}」形态 · 每张候选地图都会自动体检评分` : '每张候选地图都会自动体检评分', Math.round(i / n * 100));
      let r;
      try { r = useShape ? await shapeCandidateRaw(p, i === 0 ? seed0 : randSeed(), bp) : await Engine.call('quick_generate', { ...p, blueprintXml: bp }); }
      catch (e) {
        if (e.cancelled) { cancelled = true; break; }
        if (useShape) { console.warn('候选生成失败', e); failed++; continue; }
        try { await Engine.ready; r = await Engine.call('quick_generate', { ...p, numPlayers: 0, blueprintXml: bp }); } // 与「生成地图」相同的引擎布点失败兜底
        catch (e2) { if (e2.cancelled) { cancelled = true; break; } console.warn('候选生成失败', e2); failed++; continue; }
      }
      await nextFrame();
      // 3.36.0：候选图与正常生成走同一套「成图地形真值 + 落点体检」，旧版漏掉了这一步
    try {
      const fin = await finalTerrainFromTmx(r?.tmx_bytes);
      if (fin && applyFinalTerrain(r.snapshot, fin)) r.tmx_bytes = (await repairGroundPlacements(r.snapshot, r.tmx_bytes)).tmx;
    } catch (e) { console.warn('候选落点体检失败', e); }
    const c = buildCandidate(r, i);
      if (c) { c.params = p; cands.push(c); addBusyThumb(c); } // 3.19.0：记下生成参数，采用后配方码以它为准
      else failed++;
    }
    /* 3.19.0 修复（第十七轮审查 · 缺陷 5）：旧版只在「至少有一张候选」时才把当前地图标记为引擎状态失效。
     * 若候选全部失败（如形态候选在导入引擎之后的步骤出错、且未触发引擎重启），引擎里其实已经是半张候选地图，
     * 当前地图却仍被当作「可分步编辑」，之后的画笔 / 资源等操作会作用在错误的引擎状态上。现在只要发出过引擎指令就标记。 */
    if (S.source === 'engine' && Engine.seq !== seqBefore) S.snapshotEpoch = -1; // 引擎状态已被候选覆盖：当前地图不能再做地形分步编辑
    if (cands.length) {
      busy(true, cancelled ? '已取消，整理已生成的方案…' : '正在排序候选方案…', '', 100, { cancellable: false });
      await sleep(420);
    }
    busy(false);
  });
  if (!cands.length) { if (!cancelled) toast('没有生成成功的候选方案', 'error'); return; }
  if (!cancelled && failed) toast(`${n} 张里 ${failed} 张生成失败，已展示其余 ${cands.length} 张`, 'warn', 4200);
  await showCandidates(cands, cancelled, n, failed);
}
async function showCandidates(cands, cancelled, want = cands.length, failed = 0) {
  const ranked = [...cands].sort((a, b) => b.score - a.score || b.health - a.health);
  let pick = ranked[0];
  const card = (c, rank) => `<button type="button" class="cand${rank === 0 ? ' selected best' : ''}" data-i="${c.idx}" style="--d:${rank * 70}ms" aria-label="方案 ${rank + 1}，综合 ${c.score}">
      <span class="cand-img"><img src="${c.thumb}" alt=""></span>
      <span class="cand-rank">${rank === 0 ? '★ 推荐' : '#' + (rank + 1)}</span>
      <span class="cand-score"><b>${c.score}</b><small>综合</small></span>
      <span class="cand-meta"><em>体检 ${c.health}</em><em>公平 ${c.fair}</em><em>${c.spawns.length} 人</em>${c.shapeSeed != null ? `<em>种子 ${c.shapeSeed}</em>` : ''}${c.sum.rush < 0.9 ? `<em class="warn">接敌 ${Math.round(c.sum.rush * 100)}%</em>` : ''}${c.sum.conn ? '' : '<em class="bad">不连通</em>'}</span>
    </button>`;
  const opts = [2, 3, 4, 6, 8].map(v => `<option value="${v}"${v === bestOfN ? ' selected' : ''}>${v} 张</option>`).join('');
  const shortOf = !cancelled && cands.length < want ? `（本次请求 ${want} 张，${failed} 张生成失败）` : '';
  const body = `<p class="help-p">${cancelled ? '已取消，' : ''}共 ${cands.length} 张候选地图${shortOf}，按<b>综合分</b>（体检健康度 55% + 出生点公平度 45%）排序。点选一张后「采用」；当前地图会先备份，可在「项目 / 恢复」找回。双击缩略图可直接采用。</p>
    <div class="cand-grid">${ranked.map(card).join('')}</div>
    <div class="cand-tools"><label class="cand-n"><span>每次择优生成</span><select id="candN" aria-label="每次择优生成的候选数量">${opts}</select></label>
      <button type="button" id="candExport" class="cand-export" title="把这 ${cands.length} 张候选各自的 TMX + 小地图打包成一个 ZIP，方便一次拿走、之后慢慢挑">导出全部 ${cands.length} 张 ZIP</button></div>`;
  const p = uiChoice('择优生成 · 挑一张', body, [{ key: 'cancel', label: S.snapshot ? '保留当前地图' : '都不要' }, { key: 'ok', label: '采用所选', primary: true }], { wide: true });
  requestAnimationFrame(() => {
    const box = $('modalBody');
    box.querySelectorAll('.cand').forEach(el => {
      const c = cands.find(x => x.idx === Number(el.dataset.i));
      el.onclick = () => { box.querySelectorAll('.cand').forEach(x => x.classList.toggle('selected', x === el)); pick = c; };
      el.ondblclick = () => { pick = c; closeModal('ok'); };
    });
    const ex = $('candExport');
    if (ex) ex.onclick = () => exportCandidatesZip(ranked, ex);
    const sel = $('candN');
    if (sel) sel.onchange = () => { bestOfN = clamp(Number(sel.value) || 4, 2, 8); try { localStorage.setItem(BEST_KEY, String(bestOfN)); } catch { /* ignore */ } updateBestLabel(); };
  });
  const k = await p;
  if (k !== 'ok' || !pick) { toast(S.snapshot ? '已保留当前地图，候选方案已丢弃' : '未采用候选方案'); return; }
  /* 3.38.0 修复：旧版只看「是不是最后一张候选」。如果它之后还有一张生成失败，引擎里已经是那张失败地图的半成品，
   * 采用后继续分步编辑会改到另一张地图上。现在比较引擎调用序号：生成这张之后引擎没再动过才允许分步编辑。 */
  await adoptCandidate(pick, !cancelled && pick.epoch === S.engineEpoch && pick.engineSeq === Engine.seq);
}
/* ------------------------------------------------------------------ 导出全部候选（3.14.0 新增）
 * 择优生成一次出 N 张图，过去只能采用其中一张，其余随弹窗关闭而丢弃。做地图包 / 想拿回去慢慢比较时很可惜。
 * 现在可把全部候选各自的 TMX + 同名小地图 + 说明打包成一个 ZIP：每张候选单独补写自己的近家资源点与出生点（与「采用」走同一套补丁，
 * 不改动候选本身，之后仍可正常采用），小地图在沙箱里按各自快照绘制，不会影响当前画布。 */
async function candidateTmx(c) {
  let tmx = c.tmx;
  if (c.nearResAdded?.length) { try { const r = await patchTmxItems(tmx, c.nearResAdded); if (r.changed) tmx = r.tmx; } catch (e) { console.warn('候选写入近家资源点失败', e); } }
  try { const r = await patchTmxUnits(tmx, c.spawns, c.snap); if (r.changed) tmx = r.tmx; } catch (e) { console.warn('候选写入出生点失败', e); } // 3.36.0 修复：建造者落点按候选自己的地形找，旧版用的是当前画布上的地图
  return tmx;
}
async function candidatePng(c) {
  let maxDim = PNG_MAX_DIM;
  for (let step = 0; step < 14; step++) {
    const cv = sandbox(c.snap, () => drawExportPng(maxDim, mapPngStyle()));
    if (!cv) return null;
    const blob = await canvasToPng(cv);
    if (blob && blob.size <= PNG_MAX_BYTES) return new Uint8Array(await blob.arrayBuffer());
    maxDim = Math.max(96, Math.floor(maxDim * 0.92));
  }
  return null;
}
async function exportCandidatesZip(ranked, btn) {
  if (btn?.disabled) return;
  const label = btn?.textContent;
  if (btn) btn.disabled = true;
  try {
    const stampStr = stamp(), custom = sanitizeName($('mapName').value), entries = [], lines = [];
    for (let i = 0; i < ranked.length; i++) {
      const c = ranked[i];
      if (btn) btn.textContent = `打包中 ${i + 1}/${ranked.length}…`;
      await nextFrame();
      const base = `${custom || `[p${c.spawns.length}]铁锈地图_${stampStr}`}_方案${i + 1}`;
      entries.push({ name: `${base}.tmx`, data: await candidateTmx(c) });
      const png = await candidatePng(c);
      if (png) entries.push({ name: `${base}_map.png`, data: png });
      const [rr, cc] = dimsOf(c.snap);
      lines.push(`方案 ${i + 1}${i === 0 ? '（推荐）' : ''}：${base}.tmx　${cc}×${rr}　出生点 ${c.spawns.length}　资源点 ${(c.snap.resource_positions || []).length}　综合 ${c.score}（体检 ${c.health} / 公平度 ${c.fair}）${c.shapeSeed != null ? `　形态种子 ${c.shapeSeed}` : ''}${c.sum.conn ? '' : '　⚠ 出生点陆路不连通'}`);
    }
    entries.push({ name: '候选说明.txt', data: new TextEncoder().encode(`铁锈战争地图生成器离线版 v${APP_VERSION} · 择优生成候选包\r\n导出时间：${new Date().toLocaleString()}\r\n排序依据：综合分 = 体检健康度 55% + 出生点公平度 45%\r\n\r\n${lines.join('\r\n')}\r\n`) });
    if (btn) btn.textContent = '正在保存…';
    beginShareBatch();
    const r = await saveFile(zipStore(entries), `${custom || `铁锈地图_择优候选_${stampStr}`}.zip`, 'application/zip', ExportLoc.target());
    if (r.desktop) window.DesktopBridge.savedToast(r, `已导出 ${ranked.length} 张候选：${r.name}`);
    else toast(r.pending ? '等待存储权限授予后自动保存' : `已导出 ${ranked.length} 张候选${r.where ? `（${r.where}）` : ''}：${r.name || '候选包.zip'}`, 'success', 4200, r.pending ? {} : shareAction());
  } catch (e) { toast('导出候选失败：' + e.message, 'error', 4200); }
  finally { if (btn) { btn.disabled = false; btn.textContent = label; } }
}
async function adoptCandidate(c, editable) {
  await locked(async () => {
    stageCompare(); // 3.26.0
    const backedUp = await backupCurrent();
    const prev = S.snapshot;
    resetEditorState();
    S.source = 'engine';
    S.snapshotEpoch = editable ? S.engineEpoch : -1;
    S.lastTmx = c.tmx; S.tmxDirty = false; S.unitsDirty = true; S.slotVerified = null;
    // 3.9.0：c.snap.resource_positions 在 buildCandidate 阶段已经算过近家资源点，这里只需把同一批点补写进
    // 这一张候选自己的 TMX（c.tmx）；没被选中的候选连同它们的 nearResAdded 一起丢弃，不做多余的 TMX 修补。
    if (c.nearResAdded?.length) {
      S.nearResKeys = new Set([...S.nearResKeys, ...c.nearResAdded.map(keyOf)]);
      try { const r = await patchTmxItems(S.lastTmx, c.nearResAdded); if (r.changed) S.lastTmx = r.tmx; }
      catch (e) { console.warn('择优生成：近家资源点写入 TMX 失败', e); }
    }
    { const nk = new Set((c.nearResAdded || []).map(keyOf)); S.randomResourceKeys = new Set((c.snap.resource_positions || []).map(keyOf).filter(k => !nk.has(k))); } // 3.38.0：登记随机组，删一个不会删掉全部
    setExportEnabled(true);
    c.snap.cc_positions = c.spawns.map(p => [...p]);
    S.spawnAuthority = c.spawns.map(p => [...p]);
    markSpawnPop(c.spawns, true);
    const [nr, nc] = dimsOf(c.snap), [or, oc] = prev ? dimsOf(prev) : [0, 0];
    S.selectedSpawn = -1;
    setSnapshot(c.snap, { fit: nr !== or || nc !== oc || !S.view.fitted, fade: true });
    attachCliffMask(c.snap, c.tmx);
    if (c.shapeSeed != null) afterShapeGenerated(c.shapeSeed, c.shapeStats, c.mapThumb);
    S.mapRecipe = c.params ? recipeFrom(c.params, S.mapShape) : null; // 3.19.0
    releaseImportedName(); commitCompare();
    updateDirtyNote(); queueAutoSave(); pulseMap();
    pushHistorySnapshot('择优采用').catch(() => {}); // 3.11.0：择优采用也入历史
    setStatus(`已采用择优方案（综合 ${c.score} · 体检 ${c.health} · 公平度 ${c.fair}）`);
    toast(`已采用方案 · 综合分 ${c.score}${editable ? '' : ' · 如需地形分步编辑请重新生成'}`, 'success', 4400, backedUp ? { action: { label: '找回上一张', fn: () => restorePrevious() } } : {});
  });
}

/* ------------------------------------------------------------------ 分享海报（3.7.0 新增）
 * 导出一张适合发到群聊 / 论坛的竖版 PNG：地图（地形 + 悬崖 + 资源 + 带编号的出生点，可叠加领地）+ 标题 + 体检数据。
 * 宽 1080px，高度随地图比例变化；所有绘制在本机 Canvas 完成。 */
function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text; while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
function roundRectPath(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function buildPoster() {
  const s = S.snapshot, [rows, cols] = dims(); if (!s || !rows || !cols) return null;
  let a = null; try { a = analyzeMap(); } catch { /* 体检失败时只画地图 */ }
  const f = spawnFairness(), sp = currentSpawns(), res = s.resource_positions || [];
  const W = 1080, pad = 54, maxSide = W - pad * 2;
  const k = maxSide / Math.max(rows, cols), mw = Math.round(cols * k), mh = Math.round(rows * k);
  // 3.38.0：知道生成参数的地图在海报右上角附配方码二维码，别人看到海报扫码就能拿到同一套参数（导入的 TMX 没有配方，不画）
  let qr = null; try { const code = mapRecipeCode(); if (code) { qr = QRLite.encode(code); qr.px = qr.size + 8 <= 45 ? 4 : 3; qr.side = (qr.size + 8) * qr.px; } } catch (e) { console.warn('海报二维码生成失败', e); }
  const headH = Math.max(168, qr ? qr.side + 34 : 0), textW = W - pad * 2 - (qr ? qr.side + 28 : 0), statH = a && a.n >= 2 ? 300 : 90, footH = 76, H = headH + mh + statH + footH;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), FONT = 'system-ui,"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0f2140'); bg.addColorStop(0.55, '#0a1528'); bg.addColorStop(1, '#060c18');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.86, 40, 10, W * 0.86, 40, 520); glow.addColorStop(0, 'rgba(75,138,255,.35)'); glow.addColorStop(1, 'rgba(75,138,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(80, H - 60, 10, 80, H - 60, 460); glow2.addColorStop(0, 'rgba(55,211,155,.20)'); glow2.addColorStop(1, 'rgba(55,211,155,0)');
  ctx.fillStyle = glow2; ctx.fillRect(0, 0, W, H);
  // 标题
  const title = sanitizeName($('mapName').value) || '铁锈战争 · 自定义地图';
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd45c'; ctx.font = `800 20px ${FONT}`; ctx.fillText('RUSTED WARFARE MAP', pad, 62);
  ctx.fillStyle = '#eef4ff'; ctx.font = `800 46px ${FONT}`; ctx.fillText(fitText(ctx, title, textW), pad, 116);
  ctx.fillStyle = '#9fb4d3'; ctx.font = `500 22px ${FONT}`;
  ctx.fillText(fitText(ctx, `${cols} × ${rows} · ${sp.length} 个出生点 · ${res.length} 个资源点 · ${MIRROR_LABELS[s.meta?.mirroring] || '不对称'}`, textW), pad, 150);
  if (qr) {
    const qx = W - pad - qr.side, qy = 17;
    ctx.save(); roundRectPath(ctx, qx, qy, qr.side, qr.side, 10); ctx.clip(); QRLite.draw(ctx, qr, qx, qy, qr.px); ctx.restore();
    if (headH > 180) { ctx.fillStyle = '#8ea5c6'; ctx.font = `500 17px ${FONT}`; ctx.fillText('扫码获取配方码，可用同一套参数生成', pad, 180); }
  }
  // 地图
  const mx = Math.round((W - mw) / 2), my = headH;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 12;
  roundRectPath(ctx, mx, my, mw, mh, 18); ctx.fillStyle = '#050b14'; ctx.fill(); ctx.restore();
  ctx.save(); roundRectPath(ctx, mx, my, mw, mh, 18); ctx.clip(); ctx.imageSmoothingEnabled = false;
  const real = S.layers.tiles ? tilePicture() : null; if (real) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
  const base = real || baseCanvasFor(terrainMatrix() || getMatrix('id_matrix')); if (base) ctx.drawImage(base, mx, my, mw, mh);
  const wall = real ? null : wallLayerFor(); if (wall) ctx.drawImage(wall, mx, my, mw, mh);
  if (S.layers.territory && terrCache?.sig !== analysisSig()) buildTerritoryNow(); // 3.36.0：旧版可能把移动出生点之前的领地画进海报
  if (S.layers.territory && terrCache?.canvas && terrCache.snap === snapId(s)) {
    const g = terrCache.canvas._grid; ctx.globalAlpha = 0.5;
    ctx.drawImage(terrCache.canvas, mx, my, g.cols * g.scale * k, g.rows * g.scale * k); ctx.globalAlpha = 1;
  }
  ctx.imageSmoothingEnabled = true;
  const at = (r, c) => [mx + (c + 0.5) * k, my + (r + 0.5) * k];
  const rr = clamp(Math.min(mw, mh) * 0.012, 4, 9);
  for (const [r, c] of res) { const [x, y] = at(r, c); drawPngResource(ctx, x, y, rr); }
  if (sp.length) {
    const pts = sp.map(q => at(q[0], q[1]));
    let R = clamp(Math.min(mw, mh) * 0.022, 7, 19), dMin = Infinity;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) dMin = Math.min(dMin, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    if (Number.isFinite(dMin)) R = clamp(Math.min(R, dMin * 0.48), 5, 19);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    sp.forEach((q, i) => drawPngSpawn(ctx, pts[i][0], pts[i][1], R, teamOf(q, i), R >= 8 ? String(i + 1) : ''));
  }
  ctx.restore();
  roundRectPath(ctx, mx + 0.5, my + 0.5, mw - 1, mh - 1, 18); ctx.strokeStyle = 'rgba(160,190,240,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  // 数据区
  let y0 = my + mh + 40;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (a && a.n >= 2) {
    const lvCol = a.score >= 80 ? '#55e6a5' : a.score >= 60 ? '#ffbd5a' : '#ff6b6b';
    const cx = pad + 78, cy = y0 + 92, R = 70;
    ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.score / 100); ctx.strokeStyle = lvCol; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `800 48px ${FONT}`; ctx.fillText(String(a.score), cx, cy + 12);
    ctx.fillStyle = '#9fb4d3'; ctx.font = `600 17px ${FONT}`; ctx.fillText('体检健康度', cx, cy + R + 44);
    const tiles = [
      ['出生点公平度', `${f.score ?? 0}`, '/100'],
      ...(a.ffa ? [
        ['领地均衡', `${Math.round(a.ffaStats.terrBal * 100)}`, '%'],
        ['最近对手', a.rush?.closest >= 0 ? `${Math.round(a.ffaStats.rushAvg)}` : '—', '格 · 平均'],
        ['资源点', `${res.length}`, '个']
      ] : [['领地 A / B', a.hasBoth && a.terr.owned ? `${Math.round(a.terr.share.A / a.terr.owned * 100)} : ${Math.round(a.terr.share.B / a.terr.owned * 100)}` : '—', '%'],
      ['接敌距离 A / B', a.rush?.avgA != null && a.rush?.avgB != null ? `${Math.round(a.rush.avgA)} / ${Math.round(a.rush.avgB)}` : '—', '格'],
      ['资源 A / B', a.hasBoth ? `${a.res.team.A} / ${a.res.team.B}` : `${res.length}`, '个']]),
      ['陆路连通', a.conn.allConnected ? '全部连通' : a.conn.teamsApart ? '两岸隔开' : '存在隔断', ''],
      ['地形', `陆地 ${Math.round(a.comp.land * 100)}%`, '']
    ];
    const tx0 = pad + 190, tw = (W - pad - tx0 - 24) / 3, th = 104;
    tiles.forEach(([lab, val, unit], i) => {
      const x = tx0 + (i % 3) * (tw + 12), y = y0 + Math.floor(i / 3) * (th + 12);
      roundRectPath(ctx, x, y, tw, th, 16); ctx.fillStyle = 'rgba(255,255,255,.055)'; ctx.fill(); ctx.strokeStyle = 'rgba(160,190,240,.18)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = '#8ea5c6'; ctx.font = `600 16px ${FONT}`; ctx.fillText(lab, x + 18, y + 32);
      ctx.fillStyle = '#f2f6ff'; ctx.font = `800 30px ${FONT}`; const v = fitText(ctx, val, tw - 60); ctx.fillText(v, x + 18, y + 76);
      if (unit) { const vw = ctx.measureText(v).width; ctx.fillStyle = '#8ea5c6'; ctx.font = `600 16px ${FONT}`; ctx.fillText(unit, x + 24 + vw, y + 76); }
    });
    if (a.hasBoth && a.terr.owned) {
      const by = y0 + 2 * (th + 12) + 14, bw = W - pad * 2, A = a.terr.share.A / a.terr.owned;
      roundRectPath(ctx, pad, by, bw, 12, 6); ctx.fillStyle = TEAM_COLORS.B; ctx.fill();
      roundRectPath(ctx, pad, by, Math.max(12, bw * A), 12, 6); ctx.fillStyle = TEAM_COLORS.A; ctx.fill();
    }
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#6f86a6'; ctx.font = `500 17px ${FONT}`;
  const d = new Date(), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  ctx.fillText(`铁锈战争地图生成器 · TMX MapForge Offline v${APP_VERSION} · ${ds}`, W / 2, H - 32);
  return cv;
}
async function showPoster() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (!guard()) return;
  S.locked = true;
  let cv = null, bytes = null;
  try {
    busy(true, '正在绘制分享海报…', '', null, { cancellable: false }); await nextFrame();
    if (S.layers.tiles) await prepareTilePicture();
    cv = buildPoster();
    const blob = cv && await canvasToPng(cv);
    bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch (e) { console.error(e); toast('海报生成失败：' + e.message, 'error'); }
  finally { busy(false); S.locked = false; }
  if (!bytes) return;
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' })), name = `${exportBaseName()}_poster.png`;
  const k = await uiChoice('分享海报', `<div class="poster-preview"><img src="${url}" alt="分享海报预览"></div>
    <div class="png-meta"><span>${cv.width} × ${cv.height}</span><span>${(bytes.length / 1024).toFixed(0)} KB</span><span>PNG</span></div>
    <p class="help-p">适合发到群聊 / 论坛展示：包含地形、悬崖、带编号的出生点、资源点与体检数据。${S.layers.territory ? '已叠加领地图层。' : '先开启「领地」图层再生成，海报会同时显示双方领地。'}<br>文件名：<code>${escapeHtml(name)}</code></p>`,
  [{ key: 'cancel', label: '关闭' }, { key: 'save', label: '保存海报', primary: true }], { wide: true });
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (k !== 'save') return;
  await locked(async () => {
    try {
      beginShareBatch();
      const r = await saveFile(bytes, name, 'image/png');
      if (r.desktop) window.DesktopBridge.savedToast(r, `海报已保存：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `海报已保存：${r.name || name}`, 'success', 3600, r.pending ? {} : shareAction());
    } catch (e) { toast('保存海报失败：' + e.message, 'error'); }
  });
}

/* ------------------------------------------------------------------ 另存为 / 导出位置（3.8.0 新增）
 * 旧版导出只能静默写进「下载」目录，文件多了很难找，也没法直接存进游戏的地图文件夹。现在：
 *   · Android：可通过系统文件夹选择器（SAF）指定一个导出文件夹并长期授权；「另存为…」面板里可改文件名、
 *     选择导出内容（TMX+小地图 / ZIP / 项目文件）和位置（下载目录 / 导出文件夹），并可设为默认位置。
 *   · PC：位置即「项目 / 恢复」中的导出目录，可在面板里直接更改。
 *   · 浏览器调试：只能交给浏览器下载。
 * 面板本身是应用内对话框，顶部留出安全区（刘海 / 状态栏），在 Android 15 强制边到边时也不会被遮挡；
 * 系统文件夹选择器直接以「下载」或上次选择的文件夹为初始位置打开，无需再从「共享存储」根目录逐级导航。 */
const EXPORT_TARGET_KEY = 'tmx_export_target_v1';
const ExportLoc = {
  folder: { set: false },           // Android 导出文件夹 {set, name, path}
  pref: 'downloads',                 // 默认位置：downloads | folder
  waiters: [],
  android() { return !!window.AndroidBridge?.chooseExportFolder && !window.DesktopBridge; },
  load() {
    try { this.pref = localStorage.getItem(EXPORT_TARGET_KEY) === 'folder' ? 'folder' : 'downloads'; } catch { /* ignore */ }
    this.refresh();
  },
  refresh() {
    if (!this.android()) return this.folder;
    try { this.folder = JSON.parse(window.AndroidBridge.getExportFolder() || '{}') || { set: false }; } catch { this.folder = { set: false }; }
    if (!this.folder.set && this.pref === 'folder') this.setPref('downloads');
    renderExportLocRow();
    return this.folder;
  },
  setPref(p) { this.pref = p === 'folder' ? 'folder' : 'downloads'; try { localStorage.setItem(EXPORT_TARGET_KEY, this.pref); } catch { /* ignore */ } renderExportLocRow(); },
  /** 当前默认写入目标（传给原生层） */
  target() { return this.android() && this.pref === 'folder' && this.folder.set ? 'tree' : 'downloads'; },
  /** 打开系统文件夹选择器；resolve 最新的文件夹信息（取消时 cancelled=true） */
  choose() {
    if (!this.android()) return Promise.resolve(this.folder);
    return new Promise(resolve => { this.waiters.push(resolve); window.AndroidBridge.chooseExportFolder(); });
  },
  clear() { if (this.android()) { window.AndroidBridge.clearExportFolder(); this.refresh(); this.setPref('downloads'); } },
  label(t = this.target()) {
    if (window.DesktopBridge) return '导出目录';
    if (!this.android()) return '浏览器下载';
    return t === 'tree' ? `文件夹「${this.folder.name || '已选择'}」` : '下载目录';
  }
};
/* 原生层回调：选择结果 / 授权失效 */
window.__onExportFolder = raw => {
  let j = {}; try { j = typeof raw === 'string' ? JSON.parse(raw) : (raw || {}); } catch { j = {}; }
  ExportLoc.folder = j.set ? { set: true, name: j.name, path: j.path } : { set: false };
  if (j.lost) { ExportLoc.setPref('downloads'); toast(`导出文件夹已无法访问（${j.error || '授权已失效'}），已改为保存到下载目录`, 'warn', 6000); }
  else if (j.error) toast(j.error, 'warn', 5000);
  renderExportLocRow();
  const ws = ExportLoc.waiters.splice(0); ws.forEach(w => w({ ...ExportLoc.folder, cancelled: !!j.cancelled }));
};
function renderExportLocRow() {
  const row = $('exportLocRow'); if (!row) return;
  row.hidden = !ExportLoc.android();
  if (row.hidden) return;
  const f = ExportLoc.folder;
  $('exportLocName').textContent = ExportLoc.pref === 'folder' && f.set ? (f.path || f.name) : '下载目录（Download）';
  $('exportLocTag').textContent = ExportLoc.pref === 'folder' && f.set ? '自选文件夹' : '默认';
  $('exportLocReset').disabled = !(ExportLoc.pref === 'folder' && f.set);
}
async function pickExportFolder() {
  const f = await ExportLoc.choose();
  if (f.cancelled) return false;
  if (f.set) { ExportLoc.setPref('folder'); toast(`导出位置已设为：${f.path || f.name}`, 'success'); return true; }
  return false;
}
async function showSaveAs() {
  if (!S.lastTmx) { toast('请先生成或导入地图', 'warn'); return; }
  if (S.locked) { guard(); return; }
  const desk = !!window.DesktopBridge, android = ExportLoc.android();
  if (android) ExportLoc.refresh();
  let deskDir = null;
  if (desk) { try { deskDir = await window.DesktopBridge.getDir?.(); } catch { deskDir = null; } }
  let kind = 'pair', target = ExportLoc.target();
  const base0 = exportBaseName();
  const locHtml = () => {
    if (desk) return `<div class="sa-loc-opt active" data-t="downloads"><i class="sa-ico">📁</i><span><b>导出目录</b><small>${escapeHtml(deskDir?.path || '系统下载目录')}</small></span><button type="button" id="saPick" class="sa-pick">更改…</button></div>`;
    if (!android) return `<div class="sa-loc-opt active" data-t="downloads"><i class="sa-ico">⬇</i><span><b>浏览器下载</b><small>由浏览器决定保存位置</small></span></div>`;
    const f = ExportLoc.folder;
    return `<button type="button" class="sa-loc-opt${target === 'downloads' ? ' active' : ''}" data-t="downloads" role="radio" aria-checked="${target === 'downloads'}"><i class="sa-ico">⬇</i><span><b>下载目录</b><small>内部存储/Download</small></span></button>
      <div class="sa-loc-opt${target === 'tree' ? ' active' : ''}${f.set ? '' : ' empty'}" data-t="tree" role="radio" tabindex="0" aria-checked="${target === 'tree'}"><i class="sa-ico">📁</i><span><b>${f.set ? escapeHtml(f.name || '导出文件夹') : '自选文件夹'}</b><small>${f.set ? escapeHtml(f.path || '') : '尚未选择，点「选择…」打开系统文件夹选择器'}</small></span><button type="button" id="saPick" class="sa-pick">${f.set ? '更换…' : '选择…'}</button></div>`;
  };
  const body = `<div class="saveas">
    <label class="wide-label"><span>文件名</span><input id="saName" type="text" maxlength="80" value="${escapeHtml(base0)}" autocomplete="off" spellcheck="false"></label>
    <div class="sa-label">导出内容</div>
    <div class="sa-seg" role="radiogroup" aria-label="导出内容">
      <button type="button" data-k="pair" class="active">TMX + 小地图</button><button type="button" data-k="zip">ZIP 包</button><button type="button" data-k="project">项目文件</button>
    </div>
    <div class="sa-label">保存位置</div>
    <div class="sa-loc" id="saLoc" role="radiogroup" aria-label="保存位置">${locHtml()}</div>
    ${android ? '<label class="sa-remember"><input id="saRemember" type="checkbox"> 设为默认导出位置（「导出 TMX+小地图」等按钮也保存到这里）</label>' : ''}
    <div class="sa-preview" id="saPreview"></div>
  </div>`;
  const pr = uiChoice('另存为', body, [{ key: 'cancel', label: '取消' }, { key: 'ok', label: '保存', primary: true }], { wide: true });
  const files = () => {
    const b = sanitizeName($('saName')?.value) || base0;
    return kind === 'pair' ? [`${b}.tmx`, `${b}_map.png`] : kind === 'zip' ? [`${b}.zip`] : [`${b}_project.json`];
  };
  const refresh = () => {
    const pv = $('saPreview'); if (!pv) return;
    pv.innerHTML = `将保存到 <b>${escapeHtml(desk ? (deskDir?.path || '导出目录') : ExportLoc.label(target))}</b>：${files().map(f => `<code>${escapeHtml(f)}</code>`).join(' ')}`;
    pv.classList.remove('pulse'); void pv.offsetWidth; pv.classList.add('pulse');
  };
  const bindLoc = () => {
    const box = $('saLoc'); if (!box) return;
    box.querySelectorAll('.sa-loc-opt[data-t]').forEach(el => {
      el.onclick = async ev => {
        if (ev.target.closest('#saPick')) return;
        const t = el.dataset.t;
        if (t === 'tree' && !ExportLoc.folder.set) { $('saPick')?.click(); return; }
        target = t; box.innerHTML = locHtml(); bindLoc(); refresh();
      };
    });
    const pick = $('saPick');
    if (pick) pick.onclick = async () => {
      if (desk) { try { const d = await window.DesktopBridge.chooseDir?.(); if (d) { deskDir = d; box.innerHTML = locHtml(); bindLoc(); refresh(); } } catch (e) { toast('选择目录失败：' + e, 'error'); } return; }
      const f = await ExportLoc.choose();
      if (f.set && !f.cancelled) target = 'tree';
      if (!$('saLoc')) return; // 面板已关闭
      box.innerHTML = locHtml(); bindLoc(); refresh();
    };
  };
  requestAnimationFrame(() => {
    document.querySelectorAll('.sa-seg button').forEach(b => b.onclick = () => {
      kind = b.dataset.k; document.querySelectorAll('.sa-seg button').forEach(x => x.classList.toggle('active', x === b)); refresh();
    });
    $('saName')?.addEventListener('input', refresh);
    bindLoc(); refresh();
    $('saName')?.select?.();
  });
  const k = await pr;
  if (k !== 'ok') return;
  const base = sanitizeName($('saName')?.value) || base0;
  if (android && $('saRemember')?.checked) ExportLoc.setPref(target === 'tree' ? 'folder' : 'downloads');
  const t = android ? target : undefined;
  if (kind === 'pair') await exportPair({ base, target: t });
  else if (kind === 'zip') await exportZipFn({ base, target: t });
  else await exportProject({ base, target: t });
}

/* ------------------------------------------------------------------ 地形形态（3.8.0 新增）
 * 11 套形态模板（岛屿 / 半岛 / 群岛 / 双河 / 山湖 / 大陆 / 沙漠 / 雪原 / 火山 / 迷宫 / 两岸狭路）移植自「锈匠地图生成器」，
 * 算法与对战化后处理见 terrain-shapes.js。形态在独立的 shape-worker.js 中计算（不占用引擎 Worker，取消时只结束它自己），
 * 结果是「水 / 平地 / 高地 / 坡道」矩阵，经引擎 set_coastline_from_image 导入后，沿用与大地图相同的分步流水线：
 *   形态 → 高度与海洋 → 资源 → JS 智能出生点 → 完成并生成 TMX。
 * 「经典」即原有的海岸线模板算法（3.31.0 起网格尺寸 5–30 可调，默认 5×5 行为不变）。
 * 所见即所得：预览使用的种子就是下一次生成使用的种子；种子框留空时每次生成后自动换一个新种子。 */
const SHAPE_KEY = 'tmx_shape_v1';
const SHAPE_THEMES = { 1: '丛林', 2: '雪山', 3: '火山', 4: '沙漠', 5: '森林' };
/** 形态计算 RPC：快速预览 / 生成走一个 Worker，精确校准走独立 Worker。
 *  大地图全尺寸 build 需数秒，独立线程可避免校准把快速预览与生成请求堵在队列里。 */
function makeShapeRpc() {
  return {
    w: null, seq: 0, pending: new Map(),
    ensure() {
      if (this.w) return this.w;
      this.w = new Worker('./shape-worker.js');
      this.w.onmessage = e => {
        const m = e.data || {}, p = this.pending.get(m.id);
        if (!p) return;
        if (m.progress != null) { p.onProgress?.(m.stage, m.progress); return; }
        this.pending.delete(m.id);
        if (m.ok) p.resolve(m.result); else p.reject(new Error(m.error || '地形形态计算失败'));
      };
      this.w.onerror = e => { e.preventDefault?.(); this.reset(new Error('地形形态计算失败：' + (e.message || 'Worker 错误'))); };
      return this.w;
    },
    call(action, opts, onProgress) {
      const w = this.ensure();
      return new Promise((resolve, reject) => {
        const id = ++this.seq;
        this.pending.set(id, { resolve, reject, onProgress, action });
        w.postMessage({ id, action, opts });
      });
    },
    /** 取消：结束 Worker（大地图形态计算可能要十几秒），所有等待中的请求以「已取消」拒绝 */
    reset(err = new EngineError('操作已取消', { cancelled: true })) {
      try { this.w?.terminate(); } catch { /* ignore */ }
      this.w = null;
      for (const p of this.pending.values()) p.reject(err);
      this.pending.clear();
    }
  };
}
const ShapeWorker = makeShapeRpc();       // 快速轮廓预览 + 正式生成
const ShapeExactWorker = makeShapeRpc();  // 精确预览校准（与生成同源的全尺寸结果）
const shapeState = { id: 'classic', land: 50, rough: '0.3', seedText: '', previewSeed: 0, auto: true, lastSeed: null, lastStats: null,
  showCurrent: false, currentThumb: null, currentStats: null, exactCache: null };
const shapeMeta = id => (window.TerrainShapes?.SHAPE_MAP.get(id)) || null;
const shapeActive = () => shapeState.id !== 'classic' && !!shapeMeta(shapeState.id);
const randSeed = () => 1 + Math.floor(Math.random() * 999999);
function shapeSeed() {
  const t = String($('shapeSeed')?.value ?? '').trim();
  // 3.24.0 修复：按生成器同一规则折叠到 [1, 2^31-2]（normSeed 对 2^31-1 以下的种子是恒等变换，旧种子不受影响）。
  // 旧版直接返回原值：输入 5000000000 这类大数时，地图用 normSeed 折叠后的种子，配方码却按 u32 截断写入，
  // 对方套用配方码得到的是另一张图；「当前地图种子」显示的也不是实际使用的种子。
  if (t !== '' && Number.isFinite(Number(t))) { const v = Math.abs(Math.trunc(Number(t))) || 1; return window.TerrainShapes ? TerrainShapes.normSeed(v) : v % 2147483647 || 7; }
  if (!shapeState.previewSeed) shapeState.previewSeed = randSeed();
  return shapeState.previewSeed;
}
function shapeOpts(p, seed) {
  // 3.30.0：带上成图用的贴图主题（= 当前 tileset），预览 / 缩略图按成品地图的同一套主题色着色
  // （旧版预览固定绿地蓝水，火山模板的成品却是玄武岩 + 岩浆，同一张图两种颜色 → 「预览与实际不一致」）
  const theme = Number(p.tileset) || Number(shapeMeta(shapeState.id)?.theme) || 0;
  return { shape: shapeState.id, width: p.width, height: p.height, seed, land: shapeState.land / 100, rough: Number(shapeState.rough), mirror: p.mirroring, theme };
}
/** 精确预览 / 生成共用的参数签名：同签名即同一张全尺寸地形矩阵（与生成器内部归一规则一致） */
function shapeKey(o) {
  const TS = window.TerrainShapes;
  const seed = TS?.normSeed ? TS.normSeed(o.seed ?? 42) : (o.seed ?? 42);
  const unit = (v, d) => Number.isFinite(+v) ? Math.max(0, Math.min(1, +v)) : d;
  return [o.shape, o.width | 0, o.height | 0, seed, unit(o.land, 0.5).toFixed(4), unit(o.rough, 0.3).toFixed(4), o.mirror || 'none', o.theme | 0].join('|');
}
/** Worker 回传的是 ArrayBuffer，转成可反复绘制的 Uint8ClampedArray 视图 */
function makeThumb(t) {
  if (!t || !t.rgba) return null;
  return { width: t.width, height: t.height, stride: t.stride, stats: t.stats || null, rgba: new Uint8ClampedArray(t.rgba) };
}
function shapeStatsHtml(s) {
  return `<span><b>${Math.round(s.landRatio * 100)}%</b>陆地</span><span><b>${Math.round(s.mountainRatio * 100)}%</b>高地</span><span><b>${s.landmasses}</b>陆块</span>`;
}
/** 统一绘制形态卡片预览（快速轮廓 / 精确校准 / 当前地图共用同一张画布） */
function paintShapeThumb(thumb, stats, badge, aspect) {
  if (!thumb) return false;
  const cv = $('shapePreview'); if (!cv) return false;
  cv.width = thumb.width; cv.height = thumb.height;
  if (aspect) cv.style.aspectRatio = aspect;
  cv.getContext('2d').putImageData(new ImageData(thumb.rgba, thumb.width, thumb.height), 0, 0);
  if (stats) $('shapeStats').innerHTML = shapeStatsHtml(stats);
  if (badge) $('shapePreviewBadge').textContent = badge;
  $('shapePreviewWrap').classList.remove('loading');
  return true;
}
function saveShapePrefs() {
  try { localStorage.setItem(SHAPE_KEY, JSON.stringify({ id: shapeState.id, land: shapeState.land, rough: shapeState.rough, seed: $('shapeSeed').value, auto: shapeState.auto })); } catch { /* ignore */ }
}
function loadShapePrefs() {
  try {
    const s = JSON.parse(localStorage.getItem(SHAPE_KEY) || 'null');
    if (!s) return;
    if (s.id === 'classic' || shapeMeta(s.id)) shapeState.id = s.id;
    if (Number.isFinite(+s.land)) shapeState.land = clamp(+s.land, 10, 90);
    if (['0', '0.3', '0.8'].includes(String(s.rough))) shapeState.rough = String(s.rough);
    if (typeof s.auto === 'boolean') shapeState.auto = s.auto;
    if (s.seed != null) $('shapeSeed').value = s.seed;
  } catch { /* ignore */ }
}
function renderShapeGrid() {
  const box = $('shapeGrid'); if (!box || !window.TerrainShapes) return;
  const items = [{ id: 'classic', label: '经典', desc: '经典海岸线模板算法（默认 5×5，可调 5–30）' }, ...TerrainShapes.SHAPES];
  box.innerHTML = items.map((s, i) => `<button type="button" class="shape-tile${s.id === shapeState.id ? ' active' : ''}" data-shape="${s.id}" role="radio" aria-checked="${s.id === shapeState.id}" title="${escapeHtml(s.desc)}" style="--d:${i * 28}ms">
      <span class="shape-thumb">${s.id === 'classic' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><rect x="4" y="4" width="9" height="9" rx="2"/><rect x="15.5" y="15.5" width="9" height="9" rx="2"/><rect x="27" y="4" width="9" height="9" rx="2"/><rect x="4" y="27" width="9" height="9" rx="2"/><rect x="27" y="27" width="9" height="9" rx="2"/><rect x="15.5" y="4" width="9" height="9" rx="2" opacity=".35"/><rect x="4" y="15.5" width="9" height="9" rx="2" opacity=".35"/><rect x="27" y="15.5" width="9" height="9" rx="2" opacity=".35"/><rect x="15.5" y="27" width="9" height="9" rx="2" opacity=".35"/></g></svg>' : `<img src="shapes/${s.id}.png" alt="" loading="lazy" decoding="async">`}</span>
      <span class="shape-name">${s.label}</span>${s.from ? '<i class="new-dot" aria-hidden="true">新</i>' : ''}</button>`).join('');
  box.querySelectorAll('.shape-tile').forEach(b => b.onclick = () => selectShape(b.dataset.shape, true));
}
function syncShapeUI() {
  const on = shapeActive(), m = shapeMeta(shapeState.id);
  $('shapeSec').classList.toggle('shape-on', on);
  $('shapeFields').hidden = !on;
  $('shapeDetail').hidden = !on;
  $('gridSec').classList.toggle('dimmed', on);
  $('gridSec').querySelector('.coast-note').hidden = !on;
  // 3.33.0：形态模式下整块网格编辑区不可交互（含新控件；inert 同时阻止键盘 Tab 进入）
  const gridBody = $('gridSec').querySelector('.card-body > div');
  if (gridBody) gridBody.inert = on;
  $('shapeLand').value = shapeState.land; $('shapeLandText').textContent = shapeState.land + '%';
  $('shapeRough').value = shapeState.rough;
  $('shapeAuto').classList.toggle('on', shapeState.auto); $('shapeAuto').setAttribute('aria-checked', String(shapeState.auto));
  $('shapeTag').textContent = on ? m.label : '经典';
  document.querySelectorAll('#shapeGrid .shape-tile').forEach(b => { const a = b.dataset.shape === shapeState.id; b.classList.toggle('active', a); b.setAttribute('aria-checked', String(a)); });
  if (on) {
    $('shapeTitle').textContent = m.label;
    $('shapeDesc').textContent = m.desc;
    $('shapeRec').innerHTML = `推荐：${m.size[0]}×${m.size[1]} · ${SHAPE_THEMES[m.theme]}主题 · ${MIRROR_LABELS[m.mirror]}`;
    // 3.25.0：陆地比例的参照物（陆地少则参照物大，陆地多则参照物小），滑块提示与之对应
    const ref = m.ref ? escapeHtml(m.ref) : '';
    $('shapeLandRef').textContent = m.ref ? `陆地 ↔ ${m.ref}` : '';
    $('shapeLand').closest('label').title = m.ref
      ? `陆地比例在「陆地 ↔ ${m.ref}」之间调节：陆地越少，${m.ref}越大；陆地越多，${m.ref}越小。山脉位置与地表纹理保持不变。`
      : '只改变陆地的多少：山脉位置与地表纹理保持不变';
    if (ref) $('shapeRec').innerHTML += `<br>陆地比例参照：陆地 ↔ ${ref}`;
  }
  const btn = document.querySelector('[data-act="run_coastline"]');
  if (btn) btn.textContent = on ? `生成「${m.label}」形态` : '生成海岸线';
  updateShapeSeedHint();
}
function updateShapeSeedHint() {
  const el = $('shapeSeedHint'); if (!el) return;
  const fixed = String($('shapeSeed').value).trim() !== '';
  el.innerHTML = (fixed ? '已固定种子，每次生成相同形态' : `下一次生成种子 <b>${shapeSeed()}</b>（卡片显示当前地图）`) + (shapeState.lastSeed != null ? ` · 当前地图 <a href="#" id="shapeReuse">${shapeState.lastSeed}</a>` : '');
  $('shapeReuse')?.addEventListener('click', ev => { ev.preventDefault(); $('shapeSeed').value = shapeState.lastSeed; saveShapePrefs(); updateShapeSeedHint(); queueShapePreview(); toast('已固定为当前地图的形态种子', 'success'); });
}
/** 选择形态；auto 开启时同时套用推荐的贴图主题 / 对称方式 / 高度与海洋层级 */
function selectShape(id, user = false) {
  if (id !== 'classic' && !shapeMeta(id)) id = 'classic';
  const changed = id !== shapeState.id;
  shapeState.id = id;
  const m = shapeMeta(id);
  if (user && m && shapeState.auto && changed) {
    const set = (k, v) => { const el = $(k); if (el && String(el.value) !== String(v)) { el.value = v; flashInput(k); } };
    set('tileset', m.theme); set('mirror', m.mirror); set('heightLevels', m.levels); set('oceanLevels', m.ocean);
    updateMirrorHint(); queuePrefs();
    toast(`已套用「${m.label}」推荐：${SHAPE_THEMES[m.theme]}主题 · ${MIRROR_LABELS[m.mirror]} · 高度 ${m.levels} / 海洋 ${m.ocean}`, 'info', 3200);
  }
  syncShapeUI(); saveShapePrefs();
  if (shapeActive()) queueShapePreview(0);
}
let shapePreviewTimer = null, shapeExactTimer = null, shapePreviewSeq = 0;
/** opts.current：生成刚结束，卡片显示「当前地图」的真实缩略图，不切到下一个随机种子 */
function queueShapePreview(delay = 260, opts = {}) {
  clearTimeout(shapePreviewTimer);
  clearTimeout(shapeExactTimer);
  if (!shapeActive()) return;
  if (!opts.current) shapeState.showCurrent = false;
  $('shapePreviewWrap').classList.add('loading');
  shapePreviewTimer = setTimeout(() => renderShapePreview(!!opts.current), delay);
}
/** 精确校准：用与「生成」完全相同的全尺寸 build 结果做 1:N 缩略，替换快速轮廓；
 *  整张矩阵同时缓存在主线程，生成时直接复用，预览即成图且不增加生成耗时。 */
async function runExactPreview(o, key, seq, aspect) {
  // 参数又变了：先停掉上一次尚在计算的精确校准，避免大地图全尺寸任务排队
  if (ShapeExactWorker.pending.size) ShapeExactWorker.reset();
  try {
    const r = await ShapeExactWorker.call('exact', { ...o, maxSide: 160 });
    if (seq !== shapePreviewSeq) return; // 过期结果直接丢弃
    const thumb = makeThumb({ width: r.width, height: r.height, stride: r.stride, rgba: r.rgba, stats: r.stats });
    paintShapeThumb(thumb, r.stats, r.stride > 1 ? `预览 1:${r.stride} · 与生成一致` : '预览 · 与生成一致', aspect);
    shapeState.exactCache = { key, data: new Int32Array(r.data), stats: r.stats, thumb };
  } catch (e) {
    // 校准失败 / 被取消时保留快速轮廓预览，不影响正常使用
    if (!e.cancelled && seq === shapePreviewSeq) console.warn('精确预览失败', e);
  }
}
async function renderShapePreview(showCurrent = false) {
  if (!shapeActive()) return;
  const p = params(), seq = ++shapePreviewSeq, aspect = `${p.width} / ${p.height}`;
  if (showCurrent && shapeState.currentThumb) {
    shapeState.showCurrent = true;
    const t = shapeState.currentThumb;
    paintShapeThumb(t, shapeState.currentStats, t.stride > 1 ? `当前地图 1:${t.stride}` : '当前地图', aspect);
    return;
  }
  shapeState.showCurrent = false;
  const o = shapeOpts(p, shapeSeed()), key = shapeKey(o);
  try {
    const r = await ShapeWorker.call('preview', { ...o, maxSide: 160 });
    if (seq !== shapePreviewSeq) return;
    const thumb = makeThumb({ width: r.width, height: r.height, stride: r.stride, rgba: r.rgba, stats: r.stats });
    paintShapeThumb(thumb, r.stats, r.stride > 1 ? `预览 1:${r.stride} · 校准中…` : '预览 · 校准中…', aspect);
    $('shapePreviewWrap').classList.remove('pop'); void $('shapePreviewWrap').offsetWidth; $('shapePreviewWrap').classList.add('pop');
    shapeExactTimer = setTimeout(() => { if (seq === shapePreviewSeq) runExactPreview(o, key, seq, aspect); }, 180);
  } catch (e) {
    if (seq === shapePreviewSeq) {
      $('shapePreviewWrap').classList.remove('loading');
      if (!e.cancelled) console.warn('形态预览失败', e);
    }
  }
}
/** 计算形态矩阵（带进度），返回 {data:Int32Array, stats} */
async function computeShape(p, seed, stage) {
  const m = shapeMeta(shapeState.id);
  const o = shapeOpts(p, seed), key = shapeKey(o), hit = shapeState.exactCache;
  if (hit && hit.key === key) {
    // 精确预览已算好同一份全尺寸矩阵：直接复用，生成结果必然与预览一致（零额外计算）
    busy(true, `正在生成「${m.label}」地形形态…`, stage, 100);
    shapeState.currentThumb = hit.thumb; shapeState.currentStats = { ...hit.stats };
    return { width: o.width, height: o.height, data: hit.data.slice(), stats: { ...hit.stats }, thumb: hit.thumb };
  }
  ShapeExactWorker.reset(); // 停掉后台校准，避免与本次生成重复做全尺寸计算
  busy(true, `正在生成「${m.label}」地形形态…`, stage, 0);
  const t0 = performance.now();
  const r = await ShapeWorker.call('build', { ...o, maxSide: 160 }, (st, f) => {
    busy(true, st === 'terrain' ? `正在计算「${m.label}」地形噪声…` : `正在整理高地 / 坡道 / 通道…`, stage, Math.round(f * 100));
  });
  r.stats.ms = Math.round(performance.now() - t0);
  const thumb = makeThumb(r.thumb);
  shapeState.currentThumb = thumb; shapeState.currentStats = r.stats;
  // 保留一份未转移的副本，供同参数再次生成复用；原 r.data 会被导入引擎时转移
  shapeState.exactCache = { key, data: r.data.slice(), stats: { ...r.stats }, thumb };
  return r;
}
/** 形态 → 引擎：导入矩阵（作为「① 海岸线」结果） */
async function importShapeToEngine(p, r, m, opts = {}) {
  const payload = { data: r.data, height: p.height, width: p.width, mirroring: p.mirroring, tileset: p.tileset, heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, numPlayers: p.numPlayers, numResources: p.numResources, wallMagnetism: m.magnet };
  return opts.raw ? Engine.call('set_coastline_from_image', payload, [r.data.buffer])
    : run('set_coastline_from_image', payload, `正在导入「${m.label}」形态…`, { transfer: [r.data.buffer], keepBusy: true, stage: opts.stage || '' });
}
function afterShapeGenerated(seed, stats, thumb) {
  shapeState.lastSeed = seed; shapeState.lastStats = stats;
  S.mapShape = { id: shapeState.id, label: shapeMeta(shapeState.id)?.label || shapeState.id, seed, land: shapeState.land, rough: shapeState.rough }; // 3.19.0：补记山地粗糙度（配方码需要）
  if (thumb) { shapeState.currentThumb = thumb; shapeState.currentStats = stats; }
  if (String($('shapeSeed').value).trim() === '') shapeState.previewSeed = randSeed();
  updateShapeSeedHint();
  // 修复：生成后卡片显示「当前地图」的真实缩略图，而不是立刻换成下一个随机种子的预览，
  // 否则「预览图」和刚生成的实际地图完全是两张图
  queueShapePreview(0, { current: true });
}
const shapeSummary = st => st ? [st.fords ? `浅滩 ${st.fords}` : '', st.ramps ? `坡道 ${st.ramps}` : '', st.channels ? `通道 ${st.channels}` : ''].filter(Boolean).join(' · ') : '';
/** 快速生成：形态流水线（与大地图分步流程相同的 5 步） */
async function generateShapePipeline(p) {
  const m = shapeMeta(shapeState.id), seed = shapeSeed();
  const r = await computeShape(p, seed, '1/5');
  await importShapeToEngine(p, r, m, { stage: '2/5' });
  await run('run_height_ocean', { heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, wallMagnetism: m.magnet, seed: seed % 100000 }, '正在生成高度与海洋…', { keepBusy: true, stage: '3/5' });
  await run('place_resource_random', { mirroring: p.mirroring, numResources: p.numResources }, '正在布置资源点…', { keepBusy: true, stage: '4/5' });
  busy(true, '正在智能布置出生点…', '4/5');
  await nextFrame();
  try { await smartPlaceAll(p.numPlayers, { history: false, quiet: true, allowPartial: true }); }
  catch (e) { toast(e.message, 'warn', 5000); }
  await finalizeOnEngine('正在完成地图并生成 TMX…', { stage: '5/5' });
  afterShapeGenerated(seed, r.stats);
  return { seed, stats: r.stats, label: m.label };
}
/** 择优生成用：不更新界面的原始流水线，返回 run_finalize 的结果（含 snapshot 与 tmx_bytes） */
async function shapeCandidateRaw(p, seed, bp) {
  const m = shapeMeta(shapeState.id);
  const r = await ShapeWorker.call('build', { ...shapeOpts(p, seed), maxSide: 160 });
  await importShapeToEngine(p, r, m, { raw: true });
  await Engine.call('run_height_ocean', { heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, wallMagnetism: m.magnet, seed: seed % 100000 });
  await Engine.call('place_resource_random', { mirroring: p.mirroring, numResources: p.numResources });
  const out = await Engine.call('run_finalize', { blueprintXml: bp });
  out.shapeSeed = seed; out.shapeStats = r.stats; out.shapeThumb = makeThumb(r.thumb);
  return out;
}
function bindShapeControls() {
  loadShapePrefs();
  renderShapeGrid();
  $('shapeLand').addEventListener('input', () => { shapeState.land = clamp(Number($('shapeLand').value) || 50, 10, 90); $('shapeLandText').textContent = shapeState.land + '%'; saveShapePrefs(); queueShapePreview(); });
  $('shapeRough').onchange = () => { shapeState.rough = $('shapeRough').value; saveShapePrefs(); queueShapePreview(); };
  $('shapeSeed').addEventListener('input', () => { saveShapePrefs(); updateShapeSeedHint(); queueShapePreview(); });
  $('shapeDice').onclick = () => {
    if (String($('shapeSeed').value).trim() !== '') $('shapeSeed').value = randSeed(); else shapeState.previewSeed = randSeed();
    $('shapeDice').classList.remove('spin'); void $('shapeDice').offsetWidth; $('shapeDice').classList.add('spin');
    saveShapePrefs(); updateShapeSeedHint(); queueShapePreview(0);
  };
  $('shapeAuto').onclick = () => { shapeState.auto = !shapeState.auto; syncShapeUI(); saveShapePrefs(); };
  $('shapeRecSize').onclick = () => {
    const m = shapeMeta(shapeState.id); if (!m) return;
    $('width').value = m.size[0]; $('height').value = m.size[1]; flashInput('width'); flashInput('height');
    updateMirrorHint(); queuePrefs(); queueShapePreview(0);
  };
  $('shapePreviewWrap').onclick = () => { if (shapeActive()) generate(); };
  // 3.30.0：换贴图主题也要重画预览，否则卡片还是上一个主题的颜色
  for (const id of ['width', 'height', 'mirror', 'tileset']) $(id).addEventListener('change', () => queueShapePreview());
  syncShapeUI();
  if (shapeActive()) queueShapePreview(300);
}

/* ------------------------------------------------------------------ 图片导入海岸线 */
async function importImage(file) {
  if (!file) return;
  await locked(async () => {
    // 3.18.0：捕获点声明在 try 之外，保证导入早期失败（如 createImageBitmap 解码失败）时 catch 仍能安全还原
    let kept = null, prevW = '', prevH = '';
    try {
      if (!await confirmDropEdits()) return;
      busy(true, '正在分析地形图片…', file.name, null, { cancellable: false });
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, MAX_MAP_DIMENSION / Math.max(bmp.width, bmp.height));
      const iw = clamp(Math.round(bmp.width * k), 40, MAX_MAP_DIMENSION), ih = clamp(Math.round(bmp.height * k), 40, MAX_MAP_DIMENSION);
      const canvas = document.createElement('canvas'); canvas.width = iw; canvas.height = ih;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bmp, 0, 0, iw, ih);
      bmp.close?.();
      const px = ctx.getImageData(0, 0, iw, ih).data, data = new Int32Array(iw * ih);
      for (let i = 0; i < data.length; i++) {
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 30) data[i] = 0;
        else if (lum > 225) data[i] = 1;
        else if (g > 60 && g > r * 1.5 && g > b * 1.5) data[i] = -2;
        else data[i] = Math.min(9, Math.max(1, Math.round((lum / 255) * 9)));
      }
      /* 3.18.0 修复：与 generateNow() 同款保护。旧版在导入前就 resetEditorState() 并把宽高改成图片尺寸，
       * 若用户在引擎导入阶段点「取消」或引擎失败，队伍 / 撤销历史 / 多边形 / 近家资源标记被清空、宽高被改写，
       * 而地图并未替换。现在失败 / 取消时还原编辑器状态与宽高输入（restoreEditorState 仅在快照未被替换时生效）。 */
      const stash = await stashCurrent(); stageCompare();
      kept = captureEditorState(); prevW = $('width').value; prevH = $('height').value;
      resetEditorState();
      $('width').value = iw; $('height').value = ih;
      const p = params();
      // 优化：以 TypedArray 零拷贝传给 Worker（旧实现 Array.from 400 万元素，主线程卡顿明显）
      await run('set_coastline_from_image', { data, height: ih, width: iw, mirroring: 'none', tileset: p.tileset, heightLevels: p.heightLevels, oceanLevels: p.oceanLevels, numPlayers: p.numPlayers, numResources: p.numResources }, '正在导入图片地形…', { transfer: [data.buffer] });
      S.view.fitted = false; fitView();
      $('imageName').textContent = `已导入：${file.name} · ${iw} × ${ih}`;
      commitCompare();
      toast('图片地形导入完成，下一步请绘制墙体或直接生成高度', 'success', 2800, await commitStash(stash));
      setStep(1);
    } catch (e) {
      // 失败 / 取消：地图未被替换，还原被清空的编辑器状态与宽高输入
      if (kept) { restoreAfterAbort(kept); $('width').value = prevW; $('height').value = prevH; updateMirrorHint(); queuePrefs(); }
      if (!e.cancelled) { setStatus('图片导入失败：' + e.message); toast('图片导入失败：' + e.message, 'error'); }
    }
    finally { busy(false); $('imageFile').value = ''; }
  });
}

/* ------------------------------------------------------------------ 项目存储（IndexedDB）
 * 旧实现：localStorage 存 Base64 TMX，超过约 5MB 配额就保存失败；每次操作后弹「项目已保存」刷屏；
 * 恢复项目时只恢复参数，不显示地图；新建项目依赖 confirm()（WebView 未设置 WebChromeClient 时恒为 false）。
 */
const ProjectStore = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('IndexedDB 不可用')); return; }
      const req = indexedDB.open('tmx_mapforge', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      // 3.36.0：系统回收存储进程或其他窗口升级数据库时连接会被关闭；旧版一直拿着失效的连接，之后每次保存都失败
      req.onsuccess = () => { const db = this.db = req.result; const drop = () => { if (this.db === db) this.db = null; }; db.onclose = drop; db.onversionchange = () => { db.close(); drop(); }; resolve(db); };
      req.onerror = () => reject(req.error);
    });
  },
  async tx(mode, fn, retry = true) {
    const db = await this.open();
    let t; try { t = db.transaction('kv', mode); }
    catch (e) { if (this.db === db) this.db = null; if (retry && e?.name === 'InvalidStateError') return this.tx(mode, fn, false); throw e; }
    return new Promise((resolve, reject) => {
      const st = t.objectStore('kv'), req = fn(st);
      t.oncomplete = () => resolve(req?.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('事务中止'));
    });
  },
  get(k) { return this.tx('readonly', st => st.get(k)); },
  put(k, v) { return this.tx('readwrite', st => st.put(v, k)); },
  del(k) { return this.tx('readwrite', st => st.delete(k)); }
};
function projectPayload() {
  const p = projectPayloadRaw();
  /* 3.20.0 修复：分步生成到一半时，TMX 是上一张完整地图，而出生点 / 队伍 / 近家资源 / 配方码属于画布上的未完成地图。
   * 旧版把两者存在一起，恢复项目 / 草稿 / 历史快照时，会把未完成地图的出生点（通常 0 个）套到上一张地图上。
   * 现在只保存 TMX（恢复后就是上一张完整地图，出生点取自 TMX 本身），并标记 unfinished。 */
  if (mapUnfinished() && p.tmx) { delete p.spawnPositions; delete p.teamOverrides; delete p.nearResKeys; p.recipe = null; p.unfinished = true; }
  return p;
}
function projectPayloadRaw() {
  return {
    version: PROJECT_FORMAT, app: APP_VERSION, savedAt: Date.now(),
    params: params(), mapName: $('mapName').value, preset: $('gamePreset').value,
    symmetryStrength: $('symmetryStrength').value, slotOrder: $('slotOrder').value,
    grid: getGrid(), polygons: clonePolys(), spawnPositions: currentSpawns(),
    teamOverrides: [...S.teamOverrides], tmx: S.lastTmx && S.lastTmx.length < 64e6 ? S.lastTmx : null,
    autoSaveEnabled: S.autoSave, mode: S.mode,
    nearResKeys: [...S.nearResKeys], // 3.14.0：恢复后仍能逐点删除近家资源点
    shape: { id: shapeState.id, land: shapeState.land, rough: shapeState.rough, seed: shapeState.lastSeed },
    recipe: mapRecipeCode(), // 3.19.0：当前地图生成时的配方码（恢复后「复制配方码」仍对应这张地图）
    progress: progressPayload() // 3.40.0：分步编辑进度；旧版本会忽略这个字段，仍按 tmx 载入
  };
}
/** 项目 / 草稿 / 备份里有没有可以显示的地图 */
const hasMap = p => !!(p?.tmx?.length || p?.progress);

/* ------------------------------------------------------------------ 3.40.0：分步编辑进度
 * 旧版的草稿、备份、历史和项目文件只存 TMX：分步编辑到一半的地图关掉就没了，完成后的地图恢复回来也只能改出生点和资源点。
 * 引擎没有「导出 / 导入内部状态」的接口，但每一步都可以重放且结果逐格一致，所以存的是步骤本身：
 *   底稿（海岸线 + 图片 / 形态导入的高地，用 set_coastline_from_image 写回）→ 高度参数与种子 → 每次「完成地图」（引擎会接着上次的结果再平滑，
 *   次数和当时的墙体都影响地形，必须依次重放）→ 当前的笔触 / 多边形 → 资源点。
 * 引擎每次调用都会回传整张地图，大图重放要几十秒，所以已完成的地图恢复时直接打开 TMX（与旧版一样快），步骤留在 S.stepSaved，等要改地形时
 * 再点「恢复分步编辑」重放；没完成的地图没有自己的 TMX，打开时就重放。
 * 重放后用地形校验值与保存时比对；已完成的地图对不上就继续按 TMX 使用，不会让画布与导出文件不一致。
 * 限制：经典地形「快速生成」由引擎一步完成，不回传高度种子，这类地图仍按 TMX 载入。 */
const PROGRESS_V = 1;
/** 引擎 set_coastline_from_image 的取值：0 水；±(高地层数 + 1) 陆地，负数 = 坡道 */
function encodeBase(s) {
  const coast = getMatrix('coastline_height_map', s), hill = s?.meta?.hill_drawing_mode === 'polygon' ? getMatrix('wall_matrix', s) : null;
  if (!coast?.data) return null;
  const out = new Int8Array(coast.data.length);
  for (let i = 0; i < out.length; i++) if (coast.data[i] > 0) { const d = hill ? hill.data[i] : 0; out[i] = d < 0 ? d - 1 : d + 1; }
  return out;
}
const canReplay = () => {
  if (S.stepSaved) return !!S.snapshot;
  const step = S.snapshot?.meta?.completed_step ?? -1;
  return S.source === 'engine' && !!S.snapshot && !!S.stepBase && (step < 2 || !!S.stepHeight) && (step < 5 || S.bakes.length > 0);
};
function wallsNow() {
  const from = S.brushOps.map(o => !!o.clear).lastIndexOf(true) + 1;
  return { mode: S.snapshot?.meta?.hill_drawing_mode || 'brush', ops: S.brushOps.slice(from).map(o => ({ ...o })), polys: S.polyMirror == null ? null : clonePolys(), polyMirror: S.polyMirror };
}
const sigCache = new WeakMap();
function matrixSig(m) {
  if (!m?.data) return 0;
  let v = sigCache.get(m); if (v !== undefined) return v;
  v = 2166136261; for (let i = 0; i < m.data.length; i++) { const x = m.data[i]; if (x) v = Math.imul(v ^ (i * 31 + x), 16777619); }
  v >>>= 0; sigCache.set(m, v); return v;
}
const terrainSigs = s => [matrixSig(terrainMatrix(s)), matrixSig(getMatrix('wall_matrix', s))];
function progressPayload() {
  if (!canReplay()) return null;
  const s = S.snapshot, m = s.meta, [h, w] = dims(), W = wallsNow();
  const points = { res: engineResourcePoints(), near: (s.resource_positions || []).filter(p => S.nearResKeys.has(keyOf(p))).map(p => [p[0], p[1]]), spawns: currentSpawns(), teams: [...S.teamOverrides] };
  if (S.stepSaved) return { ...S.stepSaved, ...points, uiStep: S.step }; // 地形没有变过，只更新出生点和资源点
  return {
    v: PROGRESS_V, w, h, base: S.stepBase, mirroring: m.mirroring, tileset: m.pattern, hl: m.num_height_levels, ol: m.num_ocean_levels, step: m.completed_step, uiStep: S.step,
    mode: W.mode, ops: S.brushOps.map(o => ({ ...o })), polys: W.polys, polyMirror: W.polyMirror, height: S.stepHeight, bakes: S.bakes, imported: !!S.importedDepth, shape: S.mapShape,
    ...points, dirty: !!S.tmxDirty, sigs: terrainSigs(s)
  };
}
/** 校验并规范化（项目文件可能来自别人）；任何一项不合格都返回 null，调用方按 TMX 载入 */
async function readProgress(x) {
  if (!x || x.v !== PROGRESS_V) return null;
  try {
    const int = (v, a, b) => { const n = Number(v); if (!Number.isInteger(n) || n < a || n > b) throw new Error('数值超出范围'); return n; };
    const mir = v => { if (!SYMMETRY_MODES.has(v)) throw new Error('未知的对称方式'); return v; }, mode = v => v === 'polygon' ? 'polygon' : 'brush';
    const w = int(x.w, 1, MAX_MAP_DIMENSION), h = int(x.h, 1, MAX_MAP_DIMENSION), pt = p => [int(p[0], 0, h - 1), int(p[1], 0, w - 1)];
    const list = (a, max) => { if (!Array.isArray(a) || a.length > max) throw new Error('列表无效'); return a; };
    let base = x.base;
    if (typeof base === 'string') base = new Int8Array((await gunzip(base64ToBytes(base))).buffer);
    if (!(base instanceof Int8Array) || base.length !== w * h || base.some(v => v < -10 || v > 10)) throw new Error('底稿无效');
    const ops = a => list(a, 20000).map(o => o.clear ? { clear: true } : { m: mir(o.m), stroke: { points: list(o.stroke.points, 200000).map(pt), value: int(o.stroke.value, 0, 2), brush_size: int(o.stroke.brush_size, 1, 64) } });
    const polys = a => a == null ? null : list(a, 2000).map(p => { const v = list(p.vertices, 5000).map(pt); if (v.length < 3) throw new Error('多边形无效'); return { id: int(p.id, 0, 1e9), vertices: v, edgeGaps: v.map((_, i) => !!p.edgeGaps?.[i]), closed: true }; });
    const walls = q => ({ mode: mode(q.mode), ops: ops(q.ops), polys: polys(q.polys), polyMirror: q.polys == null ? null : mir(q.polyMirror) });
    const H = x.height, step = int(x.step, 0, 5);
    if (step >= 2 && !H) throw new Error('缺少高度参数');
    const bakes = list(x.bakes || [], 60).map(walls); if (step >= 5 && !bakes.length) throw new Error('缺少完成记录');
    return {
      v: PROGRESS_V, ...walls(x), w, h, base, bakes, mirroring: mir(x.mirroring), tileset: int(x.tileset, 1, 5), hl: int(x.hl, 1, 32), ol: int(x.ol, 0, 32), step, uiStep: int(x.uiStep ?? step, 0, 5),
      height: H ? { seed: int(H.seed, -2147483648, 2147483647), hl: int(H.hl, 1, 32), ol: int(H.ol, 0, 32), mag: int(H.mag, 0, 100), walls: H.walls ? walls(H.walls) : null } : null,
      imported: !!x.imported, shape: x.shape && shapeMeta(x.shape.id) ? { id: x.shape.id, label: shapeMeta(x.shape.id).label, seed: Number(x.shape.seed) || 0, land: Number(x.shape.land) || 50, rough: String(x.shape.rough) } : null,
      res: list(x.res, 5000).map(pt), near: list(x.near, 5000).map(pt), spawns: list(x.spawns, MAX_SPAWN_POINTS).map(pt), teams: x.teams, dirty: !!x.dirty, sigs: list(x.sigs, 2).map(Number)
    };
  } catch (e) { console.warn('分步编辑进度无法读取', e); return null; }
}
/** 在引擎里重放一份进度，返回 { snap, tmx, same, lost }；不改动界面状态，失败 / 取消时抛出 */
async function replaySteps(g, needTmx = false) {
  const epoch = S.engineEpoch, jobs = mirrorBatches(g.res, g.mirroring, g.h, g.w), done = g.step >= 5;
  const total = 6 + g.ops.length + g.bakes.length * 2 + jobs.length;
  let n = 0, mir = g.mirroring, last = null, drawn = false, wallKey = '';
  const call = async (a, p = {}, tr) => {
    busy(true, '正在恢复分步编辑进度…', '', Math.min(99, Math.round(n++ / total * 100)));
    let err = null; try { last = await Engine.call(a, p, tr); } catch (e) { err = e; }
    // 两次调用之间点了「取消」：引擎已换成空白实例，返回值或报错都不算数（真正的崩溃 fatal 除外）
    if (S.engineEpoch !== epoch && !err?.fatal) throw new EngineError('操作已取消', { cancelled: true });
    if (err) throw err;
    return last;
  };
  // 引擎没有单独设置对称方式的接口；坐标为负的手动放置只更新对称方式，不放任何东西
  const mirror = async m => { if (m && m !== mir) { await call('place_resource_manual', { row: -1, col: -1, mirrored: false, mirroring: m }); mir = m; } };
  const walls = async q => {
    const ops = q.ops.slice(q.ops.map(x => !!x.clear).lastIndexOf(true) + 1), key = JSON.stringify([q.mode, ops, q.polys, q.polyMirror]);
    if (key === wallKey) return;
    wallKey = key;
    if (drawn) await call('clear_brush_walls');
    for (const o of ops) { await mirror(o.m); await call('draw_brush_walls', o.stroke); }
    drawn = ops.length > 0;
    if (q.polys) { await mirror(q.polyMirror); await call('update_polygons', { polygons: q.polys }); }
    await mirror(g.mirroring); await setMode(q.mode);
  };
  const setMode = async m => { if ((last?.snapshot?.meta?.hill_drawing_mode || 'brush') !== m) await call('set_hill_drawing_mode', { mode: m }); };
  await call('reset_state');
  const data = Int32Array.from(g.base);
  await call('set_coastline_from_image', { data, width: g.w, height: g.h, mirroring: g.mirroring, tileset: g.tileset, heightLevels: g.hl, oceanLevels: g.ol }, [data.buffer]);
  if (g.height && g.step >= 2) {
    const H = g.height;
    if (H.walls) await walls(H.walls); // 墙体吸附：高度按当时的墙体计算
    await call('run_height_ocean', { heightLevels: H.hl, oceanLevels: H.ol, wallMagnetism: H.mag, seed: H.seed });
  }
  let tmx = null;
  if (done) { const xml = await blueprint(g.tileset); for (const q of g.bakes) { await walls(q); tmx = (await call('run_finalize', { blueprintXml: xml })).tmx_bytes; } }
  await walls(g);
  let placed = 0;
  if (g.step === 4) await call('place_resource_random', { numResources: 0, mirroring: g.mirroring }); // 只推进步骤标记，不放资源点
  for (const j of jobs) placed += (await call('place_resource_manual', j)).placed?.length || 0;
  await setMode(g.mode);
  const snap = last.snapshot;
  const [h, w] = terrainSigs(snap);
  let same = w === g.sigs[1] && h === g.sigs[0];
  if (done && !g.dirty) { // 成品以 TMX 的地形为准（与正常完成地图一致）
    const fin = await finalTerrainFromTmx(tmx); if (fin) applyFinalTerrain(snap, fin);
    same ||= w === g.sigs[1] && terrainSigs(snap)[0] === g.sigs[0];
  }
  if (done && needTmx) tmx = (await call('run_finalize', { blueprintXml: await blueprint(g.tileset) })).tmx_bytes; // 超大地图保存时没带 TMX：连资源点一起重新生成
  return { snap, tmx, same, lost: g.res.length - placed };
}
/** 把重放好的引擎状态接到界面上（恢复未完成的地图 / 成品地图开始改地形时共用）；出生点、队伍由调用方处理 */
function linkSteps(g, s) {
  S.source = 'engine'; S.snapshotEpoch = S.engineEpoch; S.stepSaved = null;
  S.stepBase = g.base; S.stepHeight = g.height; S.polyMirror = g.polyMirror; S.bakes = g.bakes; S.importedDepth = g.imported; S.mapShape = g.shape;
  S.brushOps = g.ops; S.brushRedo = []; S.history = [...g.ops.map(() => 'brush'), ...S.history].slice(-200); // 笔触可以继续逐笔撤销；其余撤销记录不随项目保存
  S.polygons = g.polys || []; S.polygonSeq = S.polygons.reduce((m, x) => Math.max(m, x.id), 0) + 1; S.selectedPolygonId = null; S.selectedEdgeIndex = null;
  // 近家资源由界面侧管理；引擎没接受的点（完成后才放到平滑后的陆地上）也按同样方式保留，不会丢
  const have = new Set((s.resource_positions || []).map(keyOf)), extra = [...g.res, ...g.near].filter(q => !have.has(keyOf(q)));
  s.resource_positions = [...(s.resource_positions || []), ...extra];
  if (extra.length) markItemsOccupied(s, extra, g.h, g.w);
  S.nearResKeys = new Set(extra.map(keyOf)); S.randomResourceKeys = new Set();
  showHillMode(g.mode);
}
/** 重放一份进度并显示整张地图；返回 false = 无法还原，调用方按 TMX 载入 */
async function restoreProgress(g, tmx) {
  let out;
  const done = g.step >= 5;
  try { out = await replaySteps(g, !tmx?.length); }
  catch (e) { if (S.source === 'engine') S.snapshotEpoch = -1; if (e.cancelled) throw e; console.warn('分步编辑进度重放失败', e); return false; }
  if (!out.same && done) { if (S.source === 'engine') S.snapshotEpoch = -1; console.warn('重放结果与保存的成品不一致，按 TMX 载入'); return false; }
  const s = out.snap;
  stopAnimation(); stageCompare(); resetEditorState();
  S.lastTmx = tmx?.length ? tmx : out.tmx; S.tmxDirty = done ? g.dirty && !!tmx?.length : !!S.lastTmx; S.unitsDirty = done; S.slotVerified = null; S.importedName = null;
  linkSteps(g, s);
  S.teamOverrides = readTeams(g.teams);
  s.cc_positions = g.spawns.map(q => [...q]); S.spawnAuthority = g.spawns.map(q => [...q]); markSpawnPop(g.spawns, true);
  if (done && !S.tmxDirty) S.bakedWalls = wallStateSig(s);
  $('width').value = g.w; $('height').value = g.h;
  setExportEnabled(!!S.lastTmx);
  setSnapshot(s, { fit: true, fade: true });
  if (done) attachCliffMask(s, S.lastTmx);
  setMode('wizard'); setStep(g.uiStep, false);
  commitCompare(); updatePolygonInfo(); updateUndoButtons(); updateDirtyNote();
  if (!out.same) toast('恢复后的地形与保存时略有差异，请检查一遍再继续', 'warn', 5200);
  return true;
}
/** 让引擎回到画布上这张地图（成品恢复后第一次改地形、引擎重启或被其他生成占用之后）；调用方已加锁。画布与撤销记录都保留 */
async function ensureEngineSteps() {
  if (S.snapshotEpoch === S.engineEpoch) return S.source === 'engine';
  try {
    const g = await readProgress(progressPayload()); if (!g) throw new Error('缺少步骤记录');
    const out = await replaySteps(g);
    if (!out.same) { S.stepSaved = null; if (S.source === 'engine') S.stepBase = null; throw new Error('重放结果与当前地图不一致'); } // 不再反复提示
    if (S.source === 'engine') { // 画布上本来就是引擎的快照，只需要重新接上
      const have = new Set((out.snap.resource_positions || []).map(keyOf));
      for (const q of g.res) if (!have.has(keyOf(q))) S.nearResKeys.add(keyOf(q));
      S.snapshotEpoch = S.engineEpoch; S.randomResourceKeys = new Set();
    } else {
      const s = out.snap, cur = S.snapshot;
      linkSteps(g, s);
      s.cc_positions = (cur.cc_positions || []).map(q => [...q]);
      S.bakedWalls = wallStateSig(s);
      setSnapshot(s); attachCliffMask(s, S.lastTmx);
      updatePolygonInfo(); updateUndoButtons(); updateDirtyNote(); queueAutoSave();
    }
    return true;
  } catch (e) { toast(e.cancelled ? '操作已取消' : '恢复分步编辑失败：' + e.message, e.cancelled ? 'info' : 'error', 4200); return false; }
  finally { busy(false); }
}
async function reviveSteps() { await locked(async () => { if (await ensureEngineSteps()) toast('分步编辑已恢复，可以继续改地形', 'success'); }); }
/** 3.19.0：当前地图「生成时」的配方码；分步编辑 / 导入的地图没有完整生成参数，返回 null */
function mapRecipeCode() { try { return S.snapshot && S.mapRecipe ? encodeRecipe(S.mapRecipe) : null; } catch { return null; } }
let lastAutoSaveFailureToastAt = 0;
function setSaveStatus(state, message) {
  const el = $('saveStatus'); if (!el) return;
  el.hidden = false; el.dataset.state = state; el.textContent = message;
}
/* 3.38.0 修复（会丢数据）：启动时提示「发现上次的项目草稿」，但用户没点恢复、直接生成了新地图时，1.5 秒后的自动保存会把草稿盖掉
 * （页面因内存不足被系统回收后重开，正是这种情形）。现在本次会话第一次写草稿前，先把没恢复过的旧草稿转存到「版本历史」；
 * 历史里已有同一张图（自动记录过且之后没再编辑）则不重复存。 */
const SESSION_START = Date.now();
let draftClaimed = false;
async function rescueDraft() {
  draftClaimed = true;
  try {
    const d = await ProjectStore.get('current');
    if (!hasMap(d) || !(Number(d.savedAt) < SESSION_START)) return;
    const sig = p => JSON.stringify([p.spawnPositions || [], p.teamOverrides || []]);
    for (const e of (await HistoryStore.list()).slice(0, 12)) {
      if (e.bytes !== (d.tmx?.length || 0)) continue;
      const h = await HistoryStore.get(e.id);
      if (h?.tmx && sameBytes(h.tmx, d.tmx) && sig(h) === sig(d)) return;
    }
    const pr = d.params || {}, n = (d.spawnPositions || d.progress?.spawns)?.length || 0;
    await HistoryStore.add({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Number(d.savedAt) || Date.now(), name: sanitizeName(d.mapName) || `[p${n}]铁锈地图`,
      w: Number(pr.width) || 0, h: Number(pr.height) || 0, players: n, thumb: safeThumb(d.thumb), label: '未恢复的草稿', payload: d });
    $('projectInfo').textContent = '上次没有恢复的草稿已存入「版本历史」。';
    toast('上次没有恢复的草稿已存入「版本历史」', 'info', 6000, { action: { label: '查看', fn: () => showHistory() } });
  } catch (e) { console.warn('转存旧草稿失败', e); }
}
const safeThumb = t => typeof t === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(t) ? t : '';
function mapThumb(px) { try { return S.snapshot ? drawExportPng(px, 'dots')?.toDataURL('image/png') || '' : ''; } catch { return ''; } }
async function saveProject(silent = false) {
  try {
    const held = S.locked && heldDraft && heldDraft.tmx === S.lastTmx ? heldDraft.payload : null; // 3.40.0：正在换图，见 captureEditorState
    if (!held && S.unitsDirty && S.lastTmx) await syncTmxUnits();
    if (!draftClaimed) await rescueDraft();
    await ProjectStore.put('current', held || { ...projectPayload(), thumb: mapThumb(160) });
    const t = new Date().toLocaleTimeString();
    setSaveStatus('saved', `${silent ? '草稿已自动保存' : '草稿已保存'} · ${t}${S.lastTmx ? ` · 地图 ${(S.lastTmx.length / 1024).toFixed(0)} KB` : ''}${mapUnfinished() && canReplay() ? ' · 含分步编辑进度' : ''}`);
    lastAutoSaveFailureToastAt = 0;
    if (!silent) toast('项目已保存到本机', 'success');
    return true;
  } catch (e) {
    const detail = String(e?.message || e || '未知错误').replace(/\s+/g, ' ').slice(0, 180);
    setSaveStatus('error', `${silent ? '自动保存失败' : '项目保存失败'}：${detail}。建议立即导出项目文件备份。`);
    console.warn(silent ? '自动保存失败' : '项目保存失败', e);
    const now = Date.now();
    if (!silent) toast(`项目保存失败：${detail}。可先导出项目文件备份。`, 'error', 7000, { action: { label: '导出备份', fn: () => exportProject() } });
    else if (now - lastAutoSaveFailureToastAt > 45000) {
      lastAutoSaveFailureToastAt = now;
      toast(`自动保存失败：${detail}。当前编辑可能尚未可靠保存。`, 'error', 7000, { action: { label: '导出备份', fn: () => exportProject() } });
    }
    return false;
  }
}
let autoSaveTimer = null;
// 3.17.0 修复：关闭「自动保存」后，已排队的那次保存仍会在 1.5 秒后写入；现在关闭时取消计时器，触发时再确认一次开关
function queueAutoSave() { if (!S.autoSave) return; clearTimeout(autoSaveTimer); autoSaveTimer = setTimeout(() => { autoSaveTimer = null; if (!S.autoSave) return; if (!S.locked) saveProject(true); else queueAutoSave(); }, 1500); }
function applyProjectParams(p) {
  const set = (id, v) => { if (v != null && $(id)) $(id).value = v; };
  const pr = p.params || {};
  set('width', pr.width); set('height', pr.height); set('heightLevels', pr.heightLevels); set('oceanLevels', pr.oceanLevels);
  set('players', pr.numPlayers); set('resources', pr.numResources); set('tileset', pr.tileset); set('mirror', pr.mirroring);
  setPresetValue(p.preset); set('symmetryStrength', p.symmetryStrength || 'balanced'); set('slotOrder', p.slotOrder || 'alternate');
  set('mapName', p.mapName || '');
  onTeamModeChange({ quiet: true }); // 3.19.0
  renderGrid(p.grid, { resetHistory: true });
  if (p.shape && (p.shape.id === 'classic' || shapeMeta(p.shape.id))) {
    shapeState.id = p.shape.id;
    if (Number.isFinite(+p.shape.land)) shapeState.land = clamp(+p.shape.land, 10, 90);
    if (['0', '0.3', '0.8'].includes(String(p.shape.rough))) shapeState.rough = String(p.shape.rough);
    shapeState.lastSeed = p.shape.seed ?? null;
    syncShapeUI(); saveShapePrefs();
  }
  updateMirrorHint();
}
const readTeams = list => new Map((Array.isArray(list) ? list : []).filter(x => Array.isArray(x) && (x[1] === 'A' || x[1] === 'B'))); // 3.36.0：旧项目里可能存有混战标记
async function restoreProject(p, label = '项目') {
  let tmx = p.tmx;
  if (typeof tmx === 'string') tmx = base64ToBytes(tmx);
  if (tmx && !(tmx instanceof Uint8Array)) tmx = new Uint8Array(tmx);
  const undoParams = projectPayloadRaw(), steps = p.progress ? await readProgress(p.progress) : null, later = !!steps && steps.step >= 5 && !steps.dirty && tmx?.length > 0;
  if (p.progress && !later) { // 3.40.0：未完成的地图按步骤恢复；做不到再按 TMX 载入。已完成的在下面直接打开 TMX，步骤留到要改地形时再用
    applyProjectParams(p);
    let ok = false;
    try { ok = !!steps && await restoreProgress(steps, tmx); }
    catch (e) { applyProjectParams(undoParams); throw e; }
    if (ok) {
      if (typeof p.recipe === 'string') { const d = decodeRecipe(p.recipe); if (d.data) S.mapRecipe = d.data; }
      toast(`已恢复${label}（含分步编辑进度）`, 'success');
      return;
    }
    applyProjectParams(undoParams);
    if (!tmx?.length) throw new Error('分步编辑进度已损坏，无法还原');
    toast('分步编辑进度无法还原，已载入其中的成品地图', 'warn', 4800);
  }
  // 3.2.0 修复：恢复「仅参数」的项目时，旧实现保留了画布上的上一张地图，并把新项目的队伍数据套在旧出生点上
  if (!tmx?.length) await resetAll({ keepParams: true });
  applyProjectParams(p);
  if (tmx?.length) {
    try { await loadTmxBytes(tmx instanceof Uint8Array ? tmx : new Uint8Array(tmx), p.mapName, { fromProject: true }); }
    catch (e) { applyProjectParams(undoParams); throw e; } // 3.38.0 修复：项目里的 TMX 损坏时，地图没换但左侧参数已被改成项目里的值
    if (Array.isArray(p.nearResKeys) && S.snapshot) {
      const have = new Set((S.snapshot.resource_positions || []).map(keyOf));
      S.nearResKeys = new Set(p.nearResKeys.filter(k => typeof k === 'string' && have.has(k)));
    }
    if (typeof p.recipe === 'string') { const d = decodeRecipe(p.recipe); if (d.data) S.mapRecipe = d.data; } // 3.19.0
    if (Array.isArray(p.spawnPositions)) {
      S.teamOverrides = readTeams(p.teamOverrides);
      const valid = p.spawnPositions.filter(q => Array.isArray(q) && validCell({ row: q[0], col: q[1] }));
      setSpawns(valid, { markDirty: true });
    }
    if (later) { S.stepSaved = steps; S.mapShape = steps.shape; } // 3.40.0
  } else {
    S.teamOverrides = readTeams(p.teamOverrides);
  }
  S.polygons = (p.polygons || []).filter(x => Array.isArray(x?.vertices));
  S.polygonSeq = S.polygons.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  updatePolygonInfo();
  updateSpawnUI();
  if (p.mode === 'quick' || p.mode === 'wizard') setMode(p.mode);
  scheduleRender();
  toast(`已恢复${label}${later ? '（含分步编辑进度）' : tmx?.length ? '（含地图）' : '（仅参数）'}`, 'success');
}
async function loadProject() {
  await locked(async () => {
    try {
      let p = await ProjectStore.get('current').catch(() => null);
      if (!p) { const raw = localStorage.getItem(LEGACY_PROJECT_KEY); if (raw) p = JSON.parse(raw); }
      if (!p) { toast('没有找到本机项目草稿'); return; }
      if (!await confirmDropEdits()) return;
      busy(true, '正在恢复项目…', '', null, { cancellable: false });
      const stash = await stashCurrent(p.tmx instanceof Uint8Array ? p.tmx : null);
      await restoreProject(p, '项目草稿');
      await commitStash(stash); draftClaimed = true; hideDraftCard();
      // 3.30.0：成功恢复后移除一次性「立即恢复」入口，保存状态由独立 saveStatus 展示。
      $('projectInfo').textContent = '已恢复本机项目草稿，可继续编辑。';
    } catch (e) { toast('项目恢复失败：' + e.message, 'error'); }
    finally { busy(false); }
  });
}
async function exportProject(opts = {}) {
  await locked(async () => {
    try {
      busy(true, '正在导出项目文件…', '', null, { cancellable: false }); // 3.8.0：大地图项目 Base64 编码要一两秒，旧版没有任何反馈
      if (S.unitsDirty) await syncTmxUnits();
      const p = projectPayload();
      p.tmx = S.lastTmx ? bytesToBase64(S.lastTmx) : null;
      if (p.progress) { const b = p.progress.base; p.progress = { ...p.progress, base: bytesToBase64(await gzip(new Uint8Array(b.buffer, b.byteOffset, b.byteLength))) }; } // 3.40.0
      beginShareBatch();
      const r = await saveFile(new TextEncoder().encode(JSON.stringify(p)), `${opts.base || exportBaseName()}_project.json`, 'application/json', opts.target || ExportLoc.target());
      if (r.desktop) window.DesktopBridge.savedToast(r, `项目文件已导出：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `项目文件已导出${r.where ? `到${r.where}` : ''}：${r.name || ''}`, 'success', 3600, r.pending ? {} : shareAction());
    } catch (e) { toast('导出项目失败：' + e.message, 'error'); }
    finally { busy(false); }
  });
}
async function importProjectFile(file) {
  await locked(async () => {
    try {
      if (!await confirmDropEdits()) return;
      busy(true, '正在导入项目…', file.name, null, { cancellable: false });
      const p = JSON.parse(await file.text());
      if (!p || typeof p !== 'object' || !p.params) throw new Error('不是有效的项目文件');
      const stash = await stashCurrent();
      await restoreProject(p, '项目文件');
      await commitStash(stash);
      queueAutoSave();
    } catch (e) { toast('项目导入失败：' + e.message, 'error', 4200); }
    finally { busy(false); $('tmxFile').value = ''; }
  });
}

/* ------------------------------------------------------------------ 版本历史快照（3.11.0 新增）
 * 需求：做图最常见的动作是「不满意 → 再生成一次」，而自动保存只有一个草稿槽、「上一张地图」也只能找回最近一张。
 * 现在把每次成功生成、择优采用、导入地图以及手动「保存快照」都记录成一个带缩略图与参数的版本（IndexedDB，最多 10 个），
 * 随时打开「历史版本」面板预览并一键恢复任意一张；单个版本可删除、也可整体清空。
 * 存储：IndexedDB 单键 HISTORY_KEY，值为结构化克隆数组；TMX 以 Uint8Array 原样保存（不经 Base64），
 * 缩略图为 160px 的 PNG dataURL，体积小、够辨认即可。 */
const HISTORY_KEY = 'tmx_history_v1';      // 3.11.0 旧格式：单键保存整个数组（含全部 TMX），仅用于迁移
const HISTORY_INDEX = 'tmx_history_idx_v2'; // 3.14.0：只保存元数据（缩略图 / 名称 / 收藏标记）的索引
const HISTORY_PAYLOAD = id => 'tmx_history_p_' + id; // 3.14.0：每个快照的完整载荷（含 TMX）单独一个键
const HISTORY_MAX = 10;        // 未收藏的快照最多保留的数量
const HISTORY_PIN_MAX = 30;    // 收藏（置顶）的快照上限
/* 3.14.0 重构（修复）：
 *  1. 旧实现每次新增 / 删除都「读出整个数组 → 改 → 整体写回」，而数组里带着 10 份完整 TMX：
 *     大地图每生成一次就要重写几十 MB；「自动生成」的异步写入与手动「保存快照」并发时还会互相覆盖、丢记录。
 *     现在索引与载荷分键存储，新增只写一份载荷 + 一份很小的索引；所有写操作经同一条串行队列执行。
 *  2. 列表 / 打开面板不再把所有载荷读进内存，只读索引。
 *  3. 写入超出浏览器配额时自动淘汰最旧的未收藏快照后重试，仍失败再明确提示（旧版只在控制台警告）。
 *  4. 新增「收藏」：收藏的快照不会被自动淘汰；新增「重命名」。
 *  5. 首次读取时把 3.11.0 的旧格式自动迁移到新格式。 */
const HistoryStore = {
  _q: Promise.resolve(),
  _enqueue(fn) { const job = this._q.then(fn, fn); this._q = job.catch(() => {}); return job; },
  async _readIndex() {
    /* 3.40.0 修复（会丢数据）：读取失败不能当成「没有历史」。旧版在这里吞掉异常返回空数组，紧接着的新增会用「只有 1 条」的索引
     * 覆盖原索引，其余版本从列表里消失、载荷却永远占着空间。现在让异常抛出：本次写入失败，索引保持原样（list() 仍返回空列表）。 */
    const idx = await ProjectStore.get(HISTORY_INDEX);
    if (Array.isArray(idx)) return idx;
    // 迁移旧格式
    const legacy = await ProjectStore.get(HISTORY_KEY);
    if (!Array.isArray(legacy) || !legacy.length) return [];
    const metas = [];
    for (const e of legacy) {
      if (!e?.id || !e.payload) continue;
      try { await ProjectStore.put(HISTORY_PAYLOAD(e.id), e.payload); } catch { continue; }
      const { payload, ...meta } = e;
      metas.push({ ...meta, pinned: false, bytes: payload.tmx?.length || 0 });
    }
    try { await ProjectStore.put(HISTORY_INDEX, metas); await ProjectStore.del(HISTORY_KEY); } catch { /* 下次再迁移 */ }
    return metas;
  },
  async _writeIndex(idx) { await ProjectStore.put(HISTORY_INDEX, idx); },
  /** 只返回元数据（不含载荷） */
  list() { return this._enqueue(() => this._readIndex()).catch(() => []); },
  async get(id) { try { return await ProjectStore.get(HISTORY_PAYLOAD(id)); } catch { return null; } },
  add(entry) {
    return this._enqueue(async () => {
      const { payload, ...meta } = entry;
      meta.pinned = !!meta.pinned; meta.bytes = payload?.tmx?.length || 0;
      const idx = await this._readIndex(), n0 = idx.length;
      const evict = async () => { // 淘汰最旧的未收藏快照；返回是否淘汰了一个
        for (let i = idx.length - 1; i >= 0; i--) if (!idx[i].pinned) { const [gone] = idx.splice(i, 1); try { await ProjectStore.del(HISTORY_PAYLOAD(gone.id)); } catch { /* ignore */ } return true; }
        return false;
      };
      for (let attempt = 0; ; attempt++) {
        try { await ProjectStore.put(HISTORY_PAYLOAD(meta.id), payload); break; }
        catch (e) {
          if (attempt < 6 && await evict()) continue;
          // 3.40.0 修复：腾空间后仍写不下时，被淘汰的载荷已经删了，索引必须同步写回；旧版直接抛出，列表里留下点「恢复」就报错的空条目
          if (idx.length !== n0) { try { await this._writeIndex(idx); } catch { /* 保留原始错误 */ } }
          throw e;
        }
      }
      idx.unshift(meta);
      while (idx.filter(x => !x.pinned).length > HISTORY_MAX) await evict();
      if (idx.length > HISTORY_PIN_MAX + HISTORY_MAX) { const gone = idx.pop(); try { await ProjectStore.del(HISTORY_PAYLOAD(gone.id)); } catch { /* ignore */ } }
      await this._writeIndex(idx);
      return idx;
    });
  },
  del(id) {
    return this._enqueue(async () => {
      const idx = (await this._readIndex()).filter(e => e.id !== id);
      await this._writeIndex(idx);
      try { await ProjectStore.del(HISTORY_PAYLOAD(id)); } catch { /* ignore */ }
    });
  },
  /** 修改元数据（收藏 / 重命名）。收藏数量超过上限时返回 false */
  update(id, patch) {
    return this._enqueue(async () => {
      const idx = await this._readIndex();
      const e = idx.find(x => x.id === id); if (!e) return false;
      if (patch.pinned && !e.pinned && idx.filter(x => x.pinned).length >= HISTORY_PIN_MAX) return false;
      Object.assign(e, patch);
      await this._writeIndex(idx);
      return true;
    });
  },
  clear(keepPinned = false) {
    return this._enqueue(async () => {
      const idx = await this._readIndex();
      const keep = keepPinned ? idx.filter(e => e.pinned) : [];
      for (const e of idx) if (!keep.includes(e)) { try { await ProjectStore.del(HISTORY_PAYLOAD(e.id)); } catch { /* ignore */ } }
      await this._writeIndex(keep);
      try { await ProjectStore.del(HISTORY_KEY); } catch { /* ignore */ }
    });
  }
};
/** 记录当前地图为一个历史快照（同步生成缩略图，异步写入 IndexedDB）。无地图时返回 null。 */
async function pushHistorySnapshot(label = '') {
  if (!S.snapshot && !S.lastTmx) return null;
  let thumb = '';
  try { const cv = drawExportPng(160, 'dots'); if (cv) thumb = cv.toDataURL('image/png'); } catch (e) { console.warn('历史缩略图生成失败', e); }
  const p = projectPayload();
  if (S.lastTmx) p.tmx = S.lastTmx; // 历史快照始终带 TMX（覆盖草稿 64MB 上限）
  const [w, h] = dims();
  const entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), name: exportBaseName(), w, h, players: currentSpawns().length, thumb, label: label + (S.mapShape?.label ? ` · ${S.mapShape.label}` : ''), payload: p };
  try { await HistoryStore.add(entry); } catch (e) { console.warn('历史快照写入失败', e); if (label === '手动保存') toast('快照保存失败：存储空间不足，请先删除一些历史版本', 'error', 4600); return null; }
  return entry;
}
function fmtWhen(t) { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
const fmtBytes = n => !n ? '' : n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6 6.8 19.4l1-5.9L3.5 9.4l5.9-.8z"/></svg>';
/** 通用文本输入对话框（WebView 里没有 prompt()）。取消返回 null */
async function uiPrompt(title, value = '', placeholder = '') {
  const k = await uiChoice(title, `<input id="promptInput" class="prompt-input" type="text" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(value)}">`,
    [{ key: 'cancel', label: '取消' }, { key: 'ok', label: '确定', primary: true }]);
  return k === 'ok' ? String($('promptInput')?.value ?? '').trim() : null;
}
async function showHistory() {
  if (!guard()) return;
  const list = await HistoryStore.list();
  if (!list.length) { toast('还没有历史快照。生成地图后会自动记录，也可以点「保存快照」手动记录当前地图', 'info', 4400); return; }
  // 收藏在前，其余按时间倒序（索引本身已是时间倒序）
  const sorted = [...list.filter(e => e.pinned), ...list.filter(e => !e.pinned)];
  const rows = sorted.map((e, i) => `<li class="hist-row${e.pinned ? ' pinned' : ''}" style="--d:${Math.min(i, 12) * 36}ms" data-id="${e.id}">
      <span class="hist-thumb">${e.thumb ? `<img src="${e.thumb}" alt="">` : '<i>—</i>'}</span>
      <div class="hist-main"><b>${escapeHtml(e.name || '未命名地图')}</b><small>${e.w || '—'}×${e.h || '—'} · ${e.players ?? '—'} 个出生点 · ${fmtWhen(e.at)}${e.bytes ? ` · ${fmtBytes(e.bytes)}` : ''}${e.label ? ` · ${escapeHtml(e.label)}` : ''}</small></div>
      <div class="hist-actions"><button type="button" class="hist-pin${e.pinned ? ' on' : ''}" aria-pressed="${!!e.pinned}" title="收藏：收藏的版本不会被自动清理" aria-label="收藏">${STAR_SVG}</button><button type="button" class="hist-ren" title="重命名">改名</button><button type="button" class="hist-restore">恢复</button><button type="button" class="hist-del ghost-danger">删除</button></div>
    </li>`).join('');
  const pinned = list.filter(e => e.pinned).length;
  const p = uiChoice('版本历史', `<p class="help-p">自动记录最近 ${HISTORY_MAX} 张生成 / 保存的地图（含缩略图）；点 ☆ <b>收藏</b>的版本不会被自动清理（最多 ${HISTORY_PIN_MAX} 个，当前 <b id="pinCount">${pinned}</b> 个）。点击「恢复」回到对应版本，恢复不会删除历史本身；当前地图会先备份到「上一张地图」。</p><ul class="hist-list">${rows}</ul>`,
    [{ key: 'clear', label: '清空未收藏' }, { key: 'ok', label: '关闭', primary: true }], { wide: true });
  requestAnimationFrame(() => {
    const box = $('modalBody'); if (!box) return;
    box.querySelectorAll('.hist-row').forEach(li => {
      const id = li.dataset.id;
      li.querySelector('.hist-restore').onclick = () => { closeModal('ok'); restoreHistoryEntry(id); };
      li.querySelector('.hist-pin').onclick = async ev => {
        const btn = ev.currentTarget, want = !btn.classList.contains('on');
        const ok = await HistoryStore.update(id, { pinned: want });
        if (!ok) { toast(`收藏已达上限（${HISTORY_PIN_MAX} 个），请先取消一些`, 'warn'); return; }
        btn.classList.toggle('on', want); btn.setAttribute('aria-pressed', String(want)); li.classList.toggle('pinned', want);
        const pc = $('pinCount'); if (pc) pc.textContent = String(box.querySelectorAll('.hist-row.pinned').length);
        toast(want ? '已收藏，不会被自动清理' : '已取消收藏', 'info', 1800);
      };
      li.querySelector('.hist-ren').onclick = async () => {
        const cur = list.find(x => x.id === id);
        const name = await uiPrompt('重命名历史版本', cur?.name || '', '给这个版本起个名字');
        if (name) await HistoryStore.update(id, { name: sanitizeName(name) || name.slice(0, 60) });
        showHistory(); // 3.17.0 修复：旧版点「取消」后整个历史面板直接消失，需要重新打开
      };
      li.querySelector('.hist-del').onclick = async () => {
        if (!await uiConfirm('删除历史快照', '删除后无法恢复，确定删除这个历史版本吗？', '删除', true)) { showHistory(); return; } // 3.17.0 修复：取消后回到列表
        await HistoryStore.del(id);
        showHistory();
      };
    });
  });
  const k = await p;
  if (k === 'clear') {
    if (!await uiConfirm('清空未收藏的历史', '将删除全部<b>未收藏</b>的历史版本（收藏的、当前地图与自动保存草稿都不受影响），确定继续吗？', '清空', true)) { showHistory(); return; }
    await HistoryStore.clear(true);
    toast('已清空未收藏的历史版本', 'success');
  }
}
async function restoreHistoryEntry(id) {
  await locked(async () => {
    try {
      const payload = await HistoryStore.get(id);
      if (!payload) { toast('历史快照不存在或已损坏', 'warn'); return; }
      if (!await confirmDropEdits()) return;
      busy(true, '正在恢复历史版本…', '', null, { cancellable: false });
      const cur = await stashCurrent();
      await restoreProject(payload, '历史版本');
      if (cur) await ProjectStore.put('previous', cur);
      updatePrevButton();
      queueAutoSave();
      toast('已恢复历史版本（当前地图已备份到「上一张地图」）', 'success');
    } catch (err) { toast('恢复历史版本失败：' + err.message, 'error'); }
    finally { busy(false); }
  });
}

/* ------------------------------------------------------------------ 惊喜生成（3.11.0 新增）
 * 一键随机出一套「合理且好玩」的参数并立即生成：尺寸 / 地形模板 / 人数 / 对称方式 / 地形形态 / 资源数量等都在
 * 可玩的范围内随机，省去「不知道选什么」的纠结；每次结果都能在历史快照里找回。 */
function randomizeParams() {
  const sizePicks = [80, 120, 160, 160, 256, 400];
  const size = sizePicks[Math.floor(Math.random() * sizePicks.length)];
  $('width').value = size; $('height').value = size;
  const shapeIds = ['classic', ...window.TerrainShapes.SHAPES.map(x => x.id)];
  const shape = Math.random() < 0.45 ? 'classic' : shapeIds[1 + Math.floor(Math.random() * (shapeIds.length - 1))];
  selectShape(shape, false);
  if (shapeActive()) {
    // 形态与推荐主题 / 层级配套，成品观感一致
    const m = shapeMeta(shape);
    $('tileset').value = m.theme; $('heightLevels').value = m.levels; $('oceanLevels').value = m.ocean; $('mirror').value = m.mirror;
    shapeState.land = 10 + Math.floor(Math.random() * 81); // 10..90
    shapeState.rough = ['0.8', '0.3', '0'][Math.floor(Math.random() * 3)];
    $('shapeLand').value = shapeState.land; $('shapeLandText').textContent = shapeState.land + '%';
    $('shapeRough').value = shapeState.rough;
  } else {
    $('tileset').value = 1 + Math.floor(Math.random() * 5);
    $('heightLevels').value = 5 + Math.floor(Math.random() * 8); // 5..12
    $('oceanLevels').value = Math.floor(Math.random() * 5);       // 0..4
    $('mirror').value = ['none', 'horizontal', 'vertical', 'diagonal1', 'diagonal2', 'both'][Math.floor(Math.random() * 6)];
  }
  // 3.19.0：惊喜生成的地图最大 400×400，只抽 20 人以内的预设，另有 20% 概率抽到 4～8 人的自由混战
  const keys = Object.keys(PRESET_COUNTS).filter(k => PRESET_COUNTS[k] <= 20);
  const ffa = Math.random() < 0.2, preset = ffa ? 'ffa' : keys[Math.floor(Math.random() * keys.length)];
  const players = ffa ? 4 + Math.floor(Math.random() * 5) : PRESET_COUNTS[preset];
  $('players').value = players; $('gamePreset').value = preset; onTeamModeChange({ quiet: true });
  $('resources').value = clamp(Math.round(players * (0.8 + Math.random() * 1.6)), 0, MAX_RESOURCES);
  syncShapeUI(); saveShapePrefs(); updateMirrorHint(); syncPresetFromPlayers();
  for (const id of ['width', 'height', 'tileset', 'players', 'resources', 'mirror', 'heightLevels', 'oceanLevels']) flashInput(id);
  queuePrefs(); queueShapePreview(0);
}
function surpriseSummary() {
  const m = $('mirror').value;
  const theme = SHAPE_THEMES[intOf('tileset', 1, 5, 5)] || ('模板' + $('tileset').value);
  return `${$('width').value}×${$('height').value} · ${theme} · ${MIRROR_LABELS[m] || '不对称'} · ${intOf('players', 0, MAX_SPAWN_POINTS, 10)} 人${shapeActive() ? ` · 形态「${shapeMeta(shapeState.id).label}」` : ''}`;
}
async function surpriseGenerate() {
  // 3.38.0 修复：先确认再改参数。旧版先把左侧参数全部随机掉再询问，点「取消」地图没变，参数却已经回不去了
  if (!guard() || !await confirmOverwrite() || !guard()) return;
  randomizeParams();
  toast(`惊喜配方：${surpriseSummary()}`, 'info', 3200);
  await generateNow();
}
async function newProject() {
  if (!guard()) return;
  const ok = await uiConfirm('新建项目', '将清除当前地图、出生点与编辑历史（参数保留）。本机自动保存的草稿也会被清空。', '新建', true);
  if (!ok) return;
  await resetAll({ keepParams: true });
  // 3.36.0 修复：清空前排队的自动保存会在 1.5 秒后把空项目写回来，下次启动又提示「发现草稿」
  clearTimeout(autoSaveTimer); autoSaveTimer = null; clearCompare();
  $('saveStatus').hidden = true;
  draftClaimed = true; hideDraftCard(); // 用户已确认清空草稿
  try { await ProjectStore.del('current'); await ProjectStore.del('previous'); } catch { /* ignore */ }
  updatePrevButton(false);
  try { localStorage.removeItem(LEGACY_PROJECT_KEY); } catch { /* ignore */ }
  $('projectInfo').textContent = '已新建项目 · 草稿已清空';
  toast('已新建项目', 'success');
}
function syncNearResUI() {
  $('nearResToggle').classList.toggle('on', S.nearRes.enabled); $('nearResToggle').setAttribute('aria-checked', String(S.nearRes.enabled));
  $('nearResFields').classList.toggle('dim', !S.nearRes.enabled);
  $('nearResCount').value = String(S.nearRes.perSpawn); $('nearResMin').value = String(S.nearRes.min); $('nearResMax').value = String(S.nearRes.max);
}
async function resetAll({ keepParams = false } = {}) {
  stopAnimation();
  setMeasure(false, { quiet: true }); // 3.17.0 修复：旧版地图已清空，测距按钮仍高亮、光标仍是十字、旧测量点还留着
  resetEditorState();
  Engine.call('reset_state').catch(() => {});
  S.lastTmx = null; S.snapshot = null; S.source = null; S.tmxDirty = false; S.unitsDirty = false; S.slotVerified = null;
  S.view = { zoom: 1, x: 0, y: 0, fitted: false };
  setExportEnabled(false); updateDirtyNote();
  if (!keepParams) {
    $('width').value = DEFAULTS.width; $('height').value = DEFAULTS.height; $('tileset').value = DEFAULTS.tileset;
    $('heightLevels').value = DEFAULTS.heightLevels; $('oceanLevels').value = DEFAULTS.oceanLevels;
    $('players').value = DEFAULTS.players; $('resources').value = DEFAULTS.resources; $('mirror').value = DEFAULTS.mirror;
    $('gamePreset').value = DEFAULTS.preset; $('symmetryStrength').value = DEFAULTS.symmetryStrength; $('slotOrder').value = DEFAULTS.slotOrder; onTeamModeChange({ quiet: true });
    $('mapName').value = ''; S.importedName = null; clearCompare(); $('seed').value = ''; $('wallMagnetism').value = 0; $('magnetText').textContent = '0';
    renderGrid(DEFAULT_GRID, { resetHistory: true });
    // 3.38.0 修复：确认框写着「把所有参数恢复为默认值」，旧版却留下了地形形态、陆地比例、形态种子和近家资源设置
    shapeState.land = 50; shapeState.rough = '0.3'; shapeState.auto = true; $('shapeSeed').value = ''; selectShape('classic');
    S.nearRes = { ...NEAR_RES_DEFAULTS }; syncNearResUI();
    savePrefs();
  }
  // 地图已清空：丢弃「当前地图」缩略图与精确预览缓存，卡片回到「下一次生成」预览
  shapeState.currentThumb = null; shapeState.currentStats = null; shapeState.exactCache = null; shapeState.showCurrent = false;
  if (shapeActive()) queueShapePreview(0);
  $('stats').textContent = '';
  $('emptyState').classList.remove('hide');
  $('mapPanel').classList.add('no-map');
  $('imageName').textContent = '未导入图片 · 暗色=水域，亮色=陆地，绿色=缺口';
  S.step = 0; updateSteps(-1); updateSpawnUI(); updateMirrorHint(); scheduleRender();
  setStatus(keepParams ? '已清空当前地图' : '已恢复默认设置');
}

/* ------------------------------------------------------------------ 我的参数方案（3.6.0 新增）
 * 经常做同一类地图（如「1V1 小图」「5V5 大陆」）时，不必每次重新调 10 个参数：保存为命名方案，下拉一选即用。 */
const PRESETS_KEY = 'tmx_param_presets_v1';
function loadPresets() {
  try { const v = JSON.parse(localStorage.getItem(PRESETS_KEY) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.name === 'string' && x.p && typeof x.p === 'object') : []; }
  catch { return []; }
}
function savePresets(list) { try { localStorage.setItem(PRESETS_KEY, JSON.stringify(list.slice(0, 20))); return true; } catch { toast('无法保存方案：本机存储不可用', 'error'); return false; } }
function renderPresetOptions(selected = '') {
  const el = $('userPreset'); if (!el) return;
  const list = loadPresets();
  el.innerHTML = '';
  const o0 = document.createElement('option'); o0.value = ''; o0.textContent = list.length ? '选择方案…' : '暂无方案'; el.appendChild(o0);
  list.forEach(x => { const o = document.createElement('option'); o.value = x.name; o.textContent = x.name; el.appendChild(o); });
  el.value = list.some(x => x.name === selected) ? selected : '';
  $('presetDel').disabled = !el.value;
}
function presetSnapshot() {
  const p = params();
  return { w: p.width, h: p.height, ts: p.tileset, hl: p.heightLevels, ol: p.oceanLevels, pl: p.numPlayers, rs: p.numResources, mirror: p.mirroring, sym: $('symmetryStrength').value, slot: $('slotOrder').value, grid: p.grid, preset: $('gamePreset').value,
    shape: shapeState.id, land: shapeState.land, rough: shapeState.rough, seed: $('shapeSeed').value };
}
function applyUserPreset(name) {
  const x = loadPresets().find(v => v.name === name); if (!x) return;
  const q = x.p, set = (id, v) => { const el = $(id); if (el && v != null && String(el.value) !== String(v)) { el.value = v; flashInput(id); } };
  set('width', q.w); set('height', q.h); set('tileset', q.ts); set('heightLevels', q.hl); set('oceanLevels', q.ol);
  set('players', q.pl); set('resources', q.rs); set('mirror', q.mirror); set('symmetryStrength', q.sym); set('slotOrder', q.slot);
  if (isValidGrid(q.grid)) renderGrid(q.grid, { resetHistory: true }); // 3.31.0：方案可保存 5–30 任意尺寸的网格模板
  if (q.shape && (q.shape === 'classic' || shapeMeta(q.shape))) {
    shapeState.id = q.shape;
    if (Number.isFinite(+q.land)) shapeState.land = clamp(+q.land, 10, 90);
    if (['0', '0.3', '0.8'].includes(String(q.rough))) shapeState.rough = String(q.rough);
    if (q.seed != null) $('shapeSeed').value = q.seed;
    syncShapeUI(); saveShapePrefs(); queueShapePreview(0);
  }
  if (q.preset) { setPresetValue(q.preset); onTeamModeChange({ quiet: true }); } else syncPresetFromPlayers(); // 3.19.0：方案里的 FFA 等预设原样恢复
  updateMirrorHint(); queuePrefs();
  toast(`已应用方案「${name}」`, 'success');
}
async function saveUserPreset() {
  const list = loadPresets();
  const dft = $('userPreset').value || `方案 ${list.length + 1}`;
  const k = await uiChoice('保存为我的方案',
    `<p class="help-p">保存当前的尺寸、地形模板、高度 / 海洋层级、出生点与资源数量、对称方式、槽位规则、海岸线模板和地形形态（含陆地比例 / 山地 / 固定种子），之后一键套用。同名方案会被覆盖。</p>
     <label class="wide-label"><span>方案名称</span><input id="presetName" type="text" maxlength="24" value="${escapeHtml(dft)}" autocomplete="off" spellcheck="false"></label>`,
    [{ key: 'cancel', label: '取消' }, { key: 'ok', label: '保存', primary: true }]);
  const name = ($('presetName')?.value || '').trim().slice(0, 24);
  if (k !== 'ok') return;
  if (!name) { toast('方案名称不能为空', 'warn'); return; }
  const i = list.findIndex(v => v.name === name), item = { name, p: presetSnapshot(), at: Date.now() };
  if (i >= 0) list[i] = item;
  else { if (list.length >= 20) { toast('最多保存 20 个方案，请先删除不用的', 'warn'); return; } list.push(item); }
  if (savePresets(list)) { renderPresetOptions(name); toast(`已保存方案「${name}」`, 'success'); }
}
async function deleteUserPreset() {
  const v = $('userPreset').value; if (!v) return;
  if (!await uiConfirm('删除方案', `确定删除方案「${escapeHtml(v)}」吗？`, '删除', true)) return;
  if (savePresets(loadPresets().filter(x => x.name !== v))) { renderPresetOptions(); toast('已删除方案'); }
}

/* ------------------------------------------------------------------ 偏好持久化 */
function savePrefs() {
  try {
    const p = params();
    localStorage.setItem(PREF_KEY, JSON.stringify({
      w: p.width, h: p.height, hl: p.heightLevels, ol: p.oceanLevels, pl: p.numPlayers, rs: p.numResources, ts: p.tileset,
      mirror: $('mirror').value, grid: getGrid(), preset: $('gamePreset').value, sym: $('symmetryStrength').value, slot: $('slotOrder').value,
      name: $('mapName').value, smart: S.smartPlacement, autoSave: S.autoSave, animate: S.animate, png: mapPngStyle(), orient: S.orientMode !== 'auto', orientMode: S.orientMode,
      nearRes: { ...S.nearRes }, link: S.linkMirror, tiles: S.layers.tiles
    }));
  } catch { /* 隐私模式等 */ }
}
let prefsTimer = null;
function queuePrefs() { clearTimeout(prefsTimer); prefsTimer = setTimeout(() => { prefsTimer = null; savePrefs(); }, 400); }
/* 3.10.0 修复：偏好写入有 400ms 防抖，旧版在这 400ms 内切到后台 / 被系统回收 / 关闭 PC 窗口，刚改的设置就丢了。
 * 现在切后台（__onAppPause / visibilitychange / pagehide）时立即落盘挂起的写入。 */
function flushPrefs() { if (prefsTimer) { clearTimeout(prefsTimer); prefsTimer = null; savePrefs(); } }
function loadPrefs() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(PREF_KEY) || 'null'); } catch { s = null; }
  if (!s) { renderGrid(DEFAULT_GRID, { resetHistory: true }); return; }
  const set = (id, v) => { const el = $(id); if (el && v != null) el.value = v; };
  set('width', s.w); set('height', s.h); set('heightLevels', s.hl); set('oceanLevels', s.ol); set('players', s.pl); set('resources', s.rs);
  set('tileset', s.ts); set('mirror', s.mirror); setPresetValue(s.preset); set('symmetryStrength', s.sym); set('slotOrder', s.slot); set('mapName', s.name);
  if (typeof s.smart === 'boolean') S.smartPlacement = s.smart;
  if (typeof s.autoSave === 'boolean') S.autoSave = s.autoSave;
  if (typeof s.animate === 'boolean') S.animate = s.animate;
  if (typeof s.link === 'boolean') S.linkMirror = s.link;
  if (typeof s.tiles === 'boolean') S.layers.tiles = s.tiles;
  if (ORIENT_MODES.includes(s.orientMode)) S.orientMode = s.orientMode;
  else if (s.orient === true) S.orientLegacy = true; // 3.9.0 及更早：只知道「锁了」，不知道锁的是哪个方向
  if (PNG_STYLES[s.png]) set('mapPngStyle', s.png);
  if (s.nearRes && typeof s.nearRes === 'object') {
    S.nearRes = { enabled: s.nearRes.enabled !== false, perSpawn: clamp(Number(s.nearRes.perSpawn) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX), min: clamp(Number(s.nearRes.min) || 10, 4, 120), max: clamp(Number(s.nearRes.max) || 20, 4, 160) };
    if (S.nearRes.max < S.nearRes.min) S.nearRes.max = S.nearRes.min;
  }
  renderGrid(isValidGrid(s.grid) ? s.grid : undefined, { resetHistory: true });
}
function syncPresetFromPlayers() {
  if (isFFA()) return; // 3.19.0：FFA 不固定人数，改人数时保持 FFA
  const n = intOf('players', 0, MAX_SPAWN_POINTS, 10);
  const hit = Object.entries(PRESET_COUNTS).find(([, v]) => v === n);
  $('gamePreset').value = hit ? hit[0] : 'free';
}
function applyPreset() {
  const n = PRESET_COUNTS[$('gamePreset').value];
  if (n) { $('players').value = n; flashInput('players'); }
  else if (isFFA() && intOf('players', 0, MAX_SPAWN_POINTS, 10) < 3) { $('players').value = FFA_DEFAULT_PLAYERS; flashInput('players'); } // FFA 至少 3 人才有意义
  updateMirrorHint(); updateDensityHint(); queuePrefs();
  onTeamModeChange();
  // 3.19.0：大人数预设提示地图尺寸（30V30 以上在 160×160 上会挤成一团），提示条上可一键套用
  const w = intOf('width', 40, MAX_MAP_DIMENSION, 160), h = intOf('height', 40, MAX_MAP_DIMENSION, 160), d = densityInfo(w, h, intOf('players', 1, MAX_SPAWN_POINTS, 10));
  if ((n || 0) >= 60 && (d.level === 'bad' || d.level === 'warn')) {
    toast(`${n} 人在 ${w}×${h} 上${d.label}，推荐 ${d.rw}×${d.rh}`, 'info', 6000, { action: { label: '套用推荐尺寸', fn: () => { $('width').value = d.rw; $('height').value = d.rh; flashInput('width'); flashInput('height'); updateMirrorHint(); updateDensityHint(); queuePrefs(); queueShapePreview(0); } } });
  }
}
/** 3.19.0：读取保存的预设值时使用——旧版本保存的「25v25」等已移除的选项落到「自由配置」，不让下拉框变成空白 */
function setPresetValue(v) {
  const sel = $('gamePreset'); if (!sel || v == null) return;
  sel.value = [...sel.options].some(o => o.value === v) ? v : 'free';
}
/** 3.19.0：在「两队对抗」与「自由混战」之间切换时：重排槽位（FFA 顺时针 / 两队按规则）、刷新颜色与分析 */
let lastTeamMode = null;
function onTeamModeChange({ quiet = false } = {}) {
  const ffa = isFFA();
  document.body.classList.toggle('ffa', ffa);
  $('slotOrder')?.closest('label')?.classList.toggle('dim', ffa);
  if (quiet || lastTeamMode === null || lastTeamMode === ffa) { if (lastTeamMode !== ffa) { docCache = null; terrCache = null; } lastTeamMode = ffa; updateSpawnUI(); scheduleRender(); return; }
  lastTeamMode = ffa;
  docCache = null; terrCache = null;
  if (S.snapshot && currentSpawns().length >= 2 && !S.locked && $('slotOrder').value !== 'engine') {
    pushSpawnHistory();
    setSpawns($('slotOrder').value === 'engine' ? currentSpawns() : orderBySlot(currentSpawns(), undefined, { fresh: true }));
    afterSpawnChange();
    toast(ffa ? '已切换为自由混战：玩家槽位改为绕地图中心顺时针编号，每人一种颜色' : '已切换为两队对抗：玩家槽位按 A / B 规则重排', 'info', 4200, spawnUndoAction());
  } else { updateSpawnUI(); scheduleRender(); }
}
function flashInput(id) { const el = $(id); el.classList.remove('flash-input'); void el.offsetWidth; el.classList.add('flash-input'); }

/* ------------------------------------------------------------------ 主题 / 系统栏 */
/* 3.7.0 修复：旧版启动时就把主题写入本机存储，「首次启动跟随系统深浅色」只生效一次，之后系统切换深浅色不再跟随。
 * 现在只有用户点主题按钮才保存；未手动选择过时，系统切换深浅色会实时跟随。
 * 3.16.0：上面的「未手动选择」现在就是显式的「跟随系统」选项（选它 = 删除存储项，与旧版语义一致）；
 *         新增 5 套动态主题与「昼夜流转」，主题按钮改为打开选择面板。 */
const themeById = id => THEMES.find(t => t.id === id);
const themeChoiceById = id => THEME_CHOICES.find(t => t.id === id);
let themeCycleTimer = 0, themeVisualInitialized = false;
function systemPrefersLight() { try { return !!window.matchMedia?.('(prefers-color-scheme: light)').matches; } catch { return false; } }
function cycleSlot(hour) { let slot = THEME_CYCLE[0]; for (const it of THEME_CYCLE) if (hour >= it[0]) slot = it; return slot; }
function resolveTheme(choice, now = new Date()) {
  if (choice === 'system') return systemPrefersLight() ? 'light' : 'dark';
  if (choice === 'cycle') return cycleSlot(now.getHours())[1];
  return themeById(choice) ? choice : 'dark';
}
function readThemeChoice() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  if (saved == null) return 'system';
  if (themeChoiceById(saved)) return saved;
  const n = Number(saved); // 3.15.0 及更早：保存的是下标（0 深空 / 1 青岚 / 2 亮白）
  return Number.isInteger(n) && LEGACY_THEME_ORDER[n] ? LEGACY_THEME_ORDER[n] : 'dark';
}
function fxEnabled() { try { return localStorage.getItem(THEME_FX_KEY) !== '0'; } catch { return true; } }
function setFxEnabled(on) {
  try { on ? localStorage.removeItem(THEME_FX_KEY) : localStorage.setItem(THEME_FX_KEY, '0'); } catch { /* ignore */ }
  document.body.classList.toggle('fx-off', !on);
  renderThemeMenu();
}
function themeLabel() {
  const c = themeChoiceById(S.themeChoice), t = themeById(S.themeId);
  if (S.themeChoice === 'cycle') return `${c.name}（${cycleSlot(new Date().getHours())[2]} · ${t.name}）`;
  return S.themeChoice === 'system' ? `${c.name}（${t.name}）` : t.name;
}
function applyTheme(choice, announce = false, persist = announce, renderNow = false) {
  if (!themeChoiceById(choice)) choice = 'dark';
  const id = resolveTheme(choice), t = themeById(id), b = document.body;
  // S.themeId 初始值默认为 dark，但首次启动时 DOM / 系统栏还未同步；不能把这一帧误判成无变化。
  const visualChanged = !themeVisualInitialized || S.themeId !== id;
  S.themeChoice = choice;
  S.themeId = id;
  // 只有真实配色发生变化才改写全局样式 / 原生系统栏；例如「跟随系统」切为外观相同的「深空」时，
  // 只更新所选模式与提示，不触发 WebView 样式树和系统栏的重复刷新。
  if (visualChanged) {
    b.dataset.theme = id;
    b.dataset.tone = t.tone;
    if (t.fx) b.dataset.fx = id; else delete b.dataset.fx;
    const themeMeta = document.querySelector('meta[name=theme-color]');
    if (themeMeta && themeMeta.content !== t.bar) themeMeta.setAttribute('content', t.bar);
    canvasBg = cssVar('--canvas-bg') || '#050b14';
    canvasClear = !!t.fx;
    themeVisualInitialized = true;
  }
  /* 3.37.0：PC 版「跟随系统」——告诉桥接当前是否跟随系统，桥接据此让窗口标题栏跟随系统深浅色
   * （旧版每次都把窗口主题固定成解析后的浅 / 深色，之后系统切换深浅色时标题栏不再跟随）。
   * 选「跟随系统」但解析结果与当前外观相同时 visualChanged 为 false，也必须通知桥接解除固定。 */
  if (choice === 'system' || visualChanged) {
    window.__tmxFollowSystem = choice === 'system';
    try { window.AndroidBridge?.setSystemBars?.(t.bar, t.tone === 'light'); } catch { /* 旧版桥接 */ }
  }
  if (persist) try { choice === 'system' ? localStorage.removeItem(THEME_KEY) : localStorage.setItem(THEME_KEY, choice); } catch { /* ignore */ }
  const label = themeLabel();
  const toggle = $('themeToggle');
  if (toggle) {
    toggle.title = `主题：${label}（点击选择）`;
    toggle.setAttribute('aria-label', `选择主题，当前：${label}`);
  }
  clearInterval(themeCycleTimer); themeCycleTimer = 0;
  if (choice === 'cycle') themeCycleTimer = setInterval(refreshAutoTheme, 60000);
  renderThemeMenu();
  if (announce) toast(`主题：${label}${t.fx && !fxEnabled() ? '（动态背景已暂停）' : ''}`);
  // 每次主题变更只重绘一次。主题面板点击使用同步绘制，避免动态图层透明化后旧画布多保留一帧。
  if (visualChanged) {
    if (renderNow) renderMapImmediately();
    else scheduleRender();
  }
}
/** 自动主题（跟随系统 / 昼夜流转）的实际主题变了才重新应用；不写存储、不弹提示 */
function refreshAutoTheme() {
  if (S.themeChoice !== 'system' && S.themeChoice !== 'cycle') return;
  if (resolveTheme(S.themeChoice) !== S.themeId) applyTheme(S.themeChoice, false, false);
}
function buildThemeMenu() {
  const m = $('themeMenu'); if (!m || m.dataset.built) return;
  m.dataset.built = '1';
  const groups = [['经典', '静态配色'], ['动态', '带动态背景'], ['自动', '随系统 / 时间变化']];
  let delay = 0;
  m.innerHTML = '<div class="om-head">界面主题</div>' + groups.map(([g, note]) => `<div class="tm-group">${g}${note ? `<em>${note}</em>` : ''}</div><div class="tm-grid">` +
    THEME_CHOICES.filter(t => t.group === g).map(t => `<button type="button" role="menuitemradio" aria-checked="false" data-theme-id="${t.id}" style="animation-delay:${(delay++ * 0.025).toFixed(3)}s" title="${t.desc}"><span class="tm-sw" data-sw="${t.id}"><i></i></span><b>${t.name}</b></button>`).join('') +
    '</div>').join('') +
    '<div class="tm-desc" id="themeDesc" aria-live="polite"></div>' +
    '<label class="switch-row tm-fx"><span>动态背景<small>关闭后停在静止画面，更省电</small></span><button id="themeFxToggle" class="switch" role="switch" aria-checked="true" type="button"><i></i></button></label>';
  m.addEventListener('click', e => {
    const it = e.target.closest('[data-theme-id]');
    if (it) { // 面板保持打开，方便连续试几套
      if (it.dataset.themeId !== S.themeChoice) applyThemeAnimated(it.dataset.themeId, it); // 3.28.0：稳定的轻量颜色过渡
      return;
    }
    if (e.target.closest('#themeFxToggle')) { const on = !fxEnabled(); setFxEnabled(on); toast(on ? '动态背景：开' : '动态背景：已暂停'); }
  });
  const showDesc = id => { const c = themeChoiceById(id); if (c) $('themeDesc').innerHTML = `<b>${c.name}</b> · ${c.desc}`; };
  m.addEventListener('pointerover', e => { const it = e.target.closest('[data-theme-id]'); if (it) showDesc(it.dataset.themeId); });
  m.addEventListener('focusin', e => { const it = e.target.closest('[data-theme-id]'); if (it) showDesc(it.dataset.themeId); });
  m.addEventListener('pointerleave', () => renderThemeMenu());
  m.addEventListener('keydown', e => { // 方向键在网格里移动焦点
    const items = [...m.querySelectorAll('[data-theme-id]')], i = items.indexOf(document.activeElement);
    if (i < 0) return;
    let to = -1;
    if (e.key === 'ArrowRight') to = Math.min(i + 1, items.length - 1);
    else if (e.key === 'ArrowLeft') to = Math.max(i - 1, 0);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') to = themeGridMove(m, items, items[i], e.key === 'ArrowDown' ? 1 : -1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = items.length - 1;
    if (to < 0) return;
    e.preventDefault(); items[to].focus();
  });
}
/* 3.17.0 修复：三组主题的数量分别是 3 / 5 / 2，旧版上下键固定按 ±3 跳，跨组时焦点落到错误的列（例如「深潮」下面是「昼夜流转」）。
 * 现在按每组的实际网格计算：组内上下移一行；越过组边界时进入相邻组、保持同一列（该组这一列不存在时取最后一个）。 */
function themeGridMove(menu, items, el, dir) {
  const grids = [...menu.querySelectorAll('.tm-grid')].map(g => [...g.querySelectorAll('[data-theme-id]')]);
  const gi = grids.findIndex(g => g.includes(el)); if (gi < 0) return -1;
  const cols = Math.max(1, (getComputedStyle(el.parentElement).gridTemplateColumns || '').split(' ').filter(Boolean).length || 3);
  const g = grids[gi], idx = g.indexOf(el), col = idx % cols, row = Math.floor(idx / cols), lastRow = Math.floor((g.length - 1) / cols);
  let target = el;
  if (dir > 0) {
    if (row < lastRow) target = g[Math.min(idx + cols, g.length - 1)];
    else if (grids[gi + 1]) target = grids[gi + 1][Math.min(col, grids[gi + 1].length - 1)];
  } else if (row > 0) target = g[idx - cols];
  else if (grids[gi - 1]) { const p = grids[gi - 1], pr = Math.floor((p.length - 1) / cols) * cols; target = p[Math.min(pr + col, p.length - 1)]; }
  return items.indexOf(target);
}
function renderThemeMenu() {
  const m = $('themeMenu'); if (!m || !m.dataset.built) return;
  m.querySelectorAll('[data-theme-id]').forEach(it => {
    const on = it.dataset.themeId === S.themeChoice;
    it.classList.toggle('current', on);
    it.setAttribute('aria-checked', String(on));
  });
  const c = themeChoiceById(S.themeChoice), t = themeById(S.themeId);
  const now = S.themeChoice === 'cycle' ? `现在是${cycleSlot(new Date().getHours())[2]}，使用「${t.name}」。` : S.themeChoice === 'system' ? `当前使用「${t.name}」。` : '';
  $('themeDesc').innerHTML = `<b>${c.name}</b> · ${c.desc}${now ? '<br>' + now : ''}`;
  const on = fxEnabled(), sw = $('themeFxToggle');
  sw.classList.toggle('on', on); sw.setAttribute('aria-checked', String(on));
  sw.disabled = !t.fx && S.themeChoice !== 'cycle';
  sw.title = sw.disabled ? '当前主题没有动态背景' : '';
}
const themeMenuOpen = () => !!$('themeMenu')?.classList.contains('show');
function openThemeMenu() {
  const m = $('themeMenu'); if (!m) return;
  closeOrientMenu();
  buildThemeMenu(); renderThemeMenu();
  clearTimeout(m._hideT);
  m.hidden = false;
  requestAnimationFrame(() => m.classList.add('show'));
  $('themeToggle').setAttribute('aria-expanded', 'true');
  (m.querySelector('.current') || m.querySelector('[data-theme-id]'))?.focus({ preventScroll: true });
}
function closeThemeMenu() {
  const m = $('themeMenu'); if (!m || !m.classList.contains('show')) return false;
  m.classList.remove('show');
  $('themeToggle').setAttribute('aria-expanded', 'false');
  m._hideT = setTimeout(() => { m.hidden = true; }, 220);
  return true;
}
function nextTheme(d = 1) { // 只在具体主题间轮换（命令面板「下一个主题」）
  const i = THEMES.findIndex(t => t.id === S.themeId);
  applyTheme(THEMES[(i + d + THEMES.length) % THEMES.length].id, true);
}

/* ------------------------------------------------------------------ 屏幕方向（3.10.0 重写）
 * 旧版：按钮只是一个开关，调用原生 setOrientationLock(true) = SCREEN_ORIENTATION_LOCKED（锁定为「此刻」的方向），
 *       网页 localStorage 里只记了 orient=true。冷启动时 App 先按手机姿态显示，网页加载完再锁一次——锁住的是
 *       启动时手机恰好的方向，而不是上次锁定的竖屏 / 横屏，于是「横屏锁定」重开后经常变成「竖屏锁定」。
 * 现在：方向模式（auto / portrait / landscape）由 Android 原生层用 SharedPreferences 持久化，Activity onCreate
 *       时就恢复（第一帧即正确方向），网页启动时只「读取」原生状态来显示，不再在启动时调用任何锁定接口；
 *       只有用户在菜单里选择时才写入。原生通过 window.__onOrientationMode(mode) 回传实际生效的模式。 */
const ORIENT_MODES = ['auto', 'portrait', 'landscape'];
const ORIENT_TEXT = { auto: '自动旋转', portrait: '已锁定竖屏', landscape: '已锁定横屏' };
let orientAnnounce = false;
const orientBridge = () => {
  const b = window.AndroidBridge;
  return b && typeof b.setOrientationMode === 'function' ? b : null;
};
function renderOrientation() {
  const b = $('orientToggle'); if (!b) return;
  const m = S.orientMode, locked = m !== 'auto';
  if (b.dataset.mode && b.dataset.mode !== m) { b.classList.remove('orient-swap'); void b.offsetWidth; b.classList.add('orient-swap'); }
  b.dataset.mode = m;
  b.classList.toggle('active', locked);
  b.setAttribute('aria-pressed', String(locked));
  b.title = `屏幕方向：${ORIENT_TEXT[m]}（点击更改）`;
  b.setAttribute('aria-label', `屏幕方向：${ORIENT_TEXT[m]}`);
  document.querySelectorAll('#orientMenu [data-orient]').forEach(it => {
    const on = it.dataset.orient === m;
    it.classList.toggle('current', on);
    it.setAttribute('aria-checked', String(on));
  });
}
/** 原生回调：实际生效的方向模式（用户选择「锁定当前方向」时由原生解析为 portrait / landscape） */
window.__onOrientationMode = mode => {
  S.orientMode = ORIENT_MODES.includes(mode) ? mode : 'auto';
  renderOrientation();
  savePrefs(); // 网页侧备份立即写入（不走防抖）
  if (orientAnnounce) {
    orientAnnounce = false;
    toast(S.orientMode === 'auto' ? '已恢复自动旋转' : `${ORIENT_TEXT[S.orientMode]}，下次打开会保持此方向`, 'success');
  }
};
function setOrientationMode(mode, announce = true) {
  const br = orientBridge(); if (!br) return;
  orientAnnounce = announce;
  // 明确的模式先乐观更新界面；「当前方向」等原生回调后再更新
  if (ORIENT_MODES.includes(mode)) { S.orientMode = mode; renderOrientation(); }
  try { br.setOrientationMode(mode); }
  catch (e) { orientAnnounce = false; toast('无法设置屏幕方向：' + (e?.message || e), 'error'); }
}
function initOrientation() {
  const btn = $('orientToggle'); if (!btn) return;
  const br = orientBridge();
  if (!br) { btn.closest('.orient-wrap')?.setAttribute('hidden', ''); return; } // PC / 浏览器：没有屏幕方向的概念
  let st = null;
  try { st = JSON.parse(br.getOrientationMode?.() || 'null'); } catch { st = null; }
  if (st && st.stored && ORIENT_MODES.includes(st.mode)) {
    S.orientMode = st.mode; // 原生已持久化：以原生为准
    renderOrientation();
    savePrefs();
  } else if (ORIENT_MODES.includes(S.orientMode) && S.orientMode !== 'auto') {
    setOrientationMode(S.orientMode, false); // 原生数据被清除但网页备份还在：以网页备份恢复
  } else if (S.orientLegacy) {
    setOrientationMode('current', false);    // 从 3.9.0 升级：只能按此刻方向迁移一次，之后由原生持久化
    S.orientLegacy = false;
  } else {
    S.orientMode = 'auto';
    renderOrientation();
  }
  btn.onclick = e => { e.stopPropagation(); toggleOrientMenu(); };
  $('orientMenu').addEventListener('click', e => {
    const it = e.target.closest('[data-orient]'); if (!it) return;
    closeOrientMenu();
    const m = it.dataset.orient;
    if (m === S.orientMode) return;
    setOrientationMode(m, true);
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('.orient-wrap')) closeOrientMenu(); }, true);
}
const orientMenuOpen = () => !!$('orientMenu')?.classList.contains('show');
function toggleOrientMenu() { orientMenuOpen() ? closeOrientMenu() : openOrientMenu(); }
function openOrientMenu() {
  const m = $('orientMenu'); if (!m) return;
  closeThemeMenu(); // 3.16.0：两个顶栏菜单互斥
  clearTimeout(m._hideT);
  m.hidden = false;
  requestAnimationFrame(() => m.classList.add('show'));
  $('orientToggle').setAttribute('aria-expanded', 'true');
  (m.querySelector('.current') || m.querySelector('[data-orient]'))?.focus({ preventScroll: true });
}
function closeOrientMenu() {
  const m = $('orientMenu'); if (!m || !m.classList.contains('show')) return false;
  m.classList.remove('show');
  $('orientToggle').setAttribute('aria-expanded', 'false');
  m._hideT = setTimeout(() => { m.hidden = true; }, 220);
  return true;
}

/* ------------------------------------------------------------------ 抽屉 / 折叠卡片 */
const isNarrow = () => window.matchMedia('(max-width:900px)').matches;
function openDrawer() { $('sidebar').classList.add('open'); $('drawerBackdrop').classList.add('show'); $('menuBtn').setAttribute('aria-expanded', 'true'); }
function closeDrawer() { $('sidebar').classList.remove('open'); $('drawerBackdrop').classList.remove('show'); $('menuBtn').setAttribute('aria-expanded', 'false'); }
function loadUiState() { try { return JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch { return {}; } }
function saveUiState(st) { try { localStorage.setItem(UI_KEY, JSON.stringify(st)); } catch { /* ignore */ } }
function bindAccordion() {
  const st = loadUiState(); st.collapsed ||= {};
  document.querySelectorAll('.card[data-card]').forEach(card => {
    const key = card.dataset.card;
    if (st.collapsed[key]) card.classList.add('collapsed');
    card.querySelector('.section-title').addEventListener('click', () => {
      card.classList.toggle('collapsed');
      st.collapsed[key] = card.classList.contains('collapsed');
      saveUiState(st);
    });
  });
}

/* ------------------------------------------------------------------ 模式切换 */
function setMode(m) {
  S.mode = m;
  $('quickTab').classList.toggle('active', m === 'quick');
  $('wizardTab').classList.toggle('active', m === 'wizard');
  // 3.18.0：标签页补齐 aria-selected，与 role="tablist/tab" 语义保持一致
  $('quickTab').setAttribute('aria-selected', String(m === 'quick'));
  $('wizardTab').setAttribute('aria-selected', String(m === 'wizard'));
  document.querySelector('.tabs').dataset.active = m;
  $('wizardSec').hidden = m !== 'wizard';
  $('toolPalette').hidden = m !== 'wizard';
  if (m === 'wizard') { $('wizardSec').classList.add('reveal'); setStep(S.step, false); }
  else setTool('pan', false);
  updateSteps();
  if (S.view.fitted) fitView(true); else scheduleRender();
}

/* ------------------------------------------------------------------ 帮助 */
function showHelp() {
  uiChoice('快捷键与操作说明', `
    <div class="help-grid">
      <div><kbd>Ctrl</kbd>+<kbd>Enter</kbd></div><div>生成地图</div>
      <div><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd></div><div>择优生成：一次生成多张，自动体检后挑一张</div>
      <div><kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>/</kbd></div><div>命令面板：搜索并执行任意功能（支持拼音首字母，如 dc = 导出；空格分隔多个关键词，如 xt zonglan）</div>
      <div><kbd>Shift</kbd>+<kbd>V</kbd></div><div>循环切换视图方案：编辑 / 战术 / 体检 / 纯净，一键组合图层开关（命令面板里也可直接选某一套）</div>
      <div><kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Y</kbd></div><div>全局撤销 / 重做（<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> 也可重做）</div>
      <div><kbd>Ctrl</kbd>+<kbd>S</kbd></div><div>保存项目</div>
      <div><kbd>Ctrl</kbd>+<kbd>E</kbd></div><div>导出 TMX + 小地图</div>
      <div><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd></div><div>另存为：改文件名 / 选内容 / 选保存位置</div>
      <div><kbd>F</kbd> / <kbd>0</kbd></div><div>适应画布 / 1:1 像素</div>
      <div><kbd>+</kbd> / <kbd>-</kbd></div><div>放大 / 缩小</div>
      <div><kbd>V</kbd> <kbd>B</kbd> <kbd>P</kbd> <kbd>C</kbd> <kbd>R</kbd></div><div>分步模式：平移 / 画笔 / 多边形 / 出生点 / 资源</div>
      <div><kbd>Del</kbd></div><div>删除选中的出生点</div>
      <div><kbd>M</kbd></div><div>打开出生点槽位映射表</div>
      <div><kbd>I</kbd></div><div>预览导出的小地图 PNG</div>
      <div><kbd>D</kbd></div><div>地图体检：连通性 / 领地平衡 / 资源分配</div>
      <div><kbd>T</kbd></div><div>显示 / 隐藏领地图层</div>
      <div><kbd>L</kbd></div><div>显示 / 隐藏接敌路线（选中出生点时只看它自己的）</div>
      <div><kbd>U</kbd></div><div>测距：点两个点（或拖动画线）量直线 / 步行距离，出生点自动吸附；量完显示沿线地形剖面</div>
      <div><kbd>N</kbd></div><div>显示 / 隐藏近家资源范围</div>
      <div><kbd>Z</kbd></div><div>专注模式：收起侧栏和顶栏，画布铺满（<kbd>Z</kbd> / <kbd>Esc</kbd> 退出）</div>
      <div><kbd>Y</kbd></div><div>对称检查：标出与镜像位置成片不一致的地形（红 = 陆地 / 水域，橙 = 墙体 / 悬崖；引擎平滑留下的 1～2 格边缘误差会被忽略）以及没有镜像对应点的出生点 / 资源点</div>
      <div><kbd>O</kbd></div><div>公平度一键微调：在当前布局附近移动出生点提高公平度，对称地图仍保持对称，近家资源不受影响（可撤销）</div>
        <div><kbd>J</kbd></div><div>实景贴图：用 TMX 自带的贴图显示游戏里的样子（命令面板可导出整张实景大图）</div>
      <div><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></div><div>选中出生点时逐格微调（<kbd>Shift</kbd> = 5 格），未选中时平移画布；拖动出生点时按住 <kbd>Shift</kbd> 可临时切换镜像联动</div>
      <div><kbd>Enter</kbd> / <kbd>Backspace</kbd></div><div>绘制多边形时：闭合 / 退回一个顶点</div>
      <div>拖动顶点</div><div>多边形工具下移动已画好或正在画的顶点，可撤销</div>
      <div><kbd>K</kbd></div><div>落点热力：暖色 = 宽敞、冷色 = 拥挤，准星为最佳落点，可一键放置</div>
      <div><kbd>X</kbd></div><div>新旧对比：拖动分界线对照上一张与当前地图，查看健康度 / 公平度等指标的变化，不满意可一键换回</div>
      <div><kbd>G</kbd></div><div>形态种子画廊：同一套参数一次预览 6 个种子的轮廓，挑中后固定种子或直接生成</div>
      <div><kbd>Shift</kbd>+<kbd>G</kbd></div><div>形态总览：以当前参数一次预览全部 15 套地形形态，横向比较后选用；画廊里的 ☆ 可按形态收藏种子</div>
      <div><kbd>,</kbd> / <kbd>.</kbd></div><div>出生点巡视：飞到上一个 / 下一个出生点，并显示该玩家的领地、资源与接敌数据</div>
      <div><kbd>Ctrl</kbd>+<kbd>V</kbd></div><div>在画布区粘贴配方码（TMX1-…）：直接打开「使用配方码」</div>
      <div><kbd>Ctrl</kbd>+<kbd>K</kbd> 后输入 <code>120 85</code></div><div>跳到指定坐标（行 列）；输入 <code>7</code> 跳到玩家 7。点状态栏右侧的坐标牌也可以</div>
    <div><kbd>[</kbd> / <kbd>]</kbd></div><div>画笔变小 / 变大</div>
      <div><kbd>H</kbd> / <kbd>?</kbd></div><div>打开本帮助</div>
      <div><kbd>Space</kbd>+拖动</div><div>任意工具下临时平移</div>
      <div><kbd>Esc</kbd></div><div>取消绘制 / 取消选择 / 关闭面板</div>
    </div>
    <p class="help-p">槽位规则：<b>出生点 N = 游戏玩家 N = 瓦片 team 属性 N-1</b>。导出前会按 team 属性写入 GID 并读回校验；修改队伍会自动重排槽位，「设为玩家 1」只交换槽位、不影响其他玩家。</p>
    <p class="help-p">地图体检：检查所有出生点之间是否有陆路相通、双方能控制多大的地盘（按行走距离划分，蓝 = A 队、红 = B 队、橙 = 无人可达的孤岛）、资源点分配是否均衡；点击问题项可直接定位到对应出生点。重新生成前会自动备份当前地图，可在「项目 / 恢复」中找回。</p>
    <p class="help-p">3.7.0：「择优」按钮一次生成多张候选地图并按体检分排序；体检新增接敌（Rush）距离——每位玩家走到最近敌人要多远，「路线」图层把这些最短路径画在地图上；导入的地图会读取 TMX 中的悬崖 / 水域瓦片，体检更精确；底部「海报」可导出带体检数据的分享图。</p>
    <p class="help-p">3.8.0：「地形形态」提供 15 套模板（岛屿 / 半岛 / 群岛 / 双河 / 山湖 / 大陆 / 沙漠 / 雪原 / 火山 / 迷宫 / 两岸狭路，3.27.0 新增环礁 / 三角洲 / 高原要塞 / 沼泽），生成时自动对称、加浅滩渡口、为高地开坡道并打通被围死的空地；预览即成图（同一种子），种子可固定复用。山地会生成为带悬崖的高地，坡道处可通行。「另存为…」可自定义文件名、导出内容和保存位置（Android 可选导出文件夹）；画布与小地图按所选地形模板的贴图着色。</p>
    <p class="help-p">资源点：分步模式选「资源」工具点击放置，右键 / 长按删除；导入、恢复、择优采用的地图也可以这样改，改动直接写进 TMX。出生点、墙体、多边形、资源点共用一个撤销栈（<kbd>Ctrl</kbd>+<kbd>Z</kbd>）。</p>
  <p class="help-p">触屏：单指拖动平移，双指缩放（抬起一指可继续平移）；长按删除出生点/资源点；拖动出生点可直接移动。手机上右下角的悬浮按钮可直接生成 / 导出 / 撤销。</p>
    ${window.DesktopBridge ? '<p class="help-p">PC 版：<kbd>F11</kbd> 全屏；<kbd>Ctrl</kbd>+<kbd>O</kbd> 导入；把 TMX / 项目文件 / 地形图片拖进窗口即可导入；导出文件保存在「项目 / 恢复」卡片中设置的导出目录（默认系统下载目录）；关闭窗口前自动保存草稿。</p>' : ''}
    <p class="help-p">版本 v${APP_VERSION}${window.DesktopBridge ? ' · PC 版' : ''} · 所有计算均在本机完成，不联网。</p>`, [{ key: 'ok', label: '知道了', primary: true }]);
}

/* ------------------------------------------------------------------ Android 返回键 / 生命周期 */
window.__onAndroidBack = () => {
  if (closeThemeMenu()) return true; // 3.16.0
  if (closeOrientMenu()) return true;
  if (closeModal('cancel')) return true;
  if (cmdkOpen()) { closeCmdk(); return true; } // 3.15.0：命令面板
  // 3.15.0：与 Esc 一致——有测量结果时第一次返回只清除测量，第二次才退出测距（旧版一次就退出，测量结果直接丢失）
  if (measure.on) { if (measure.a) { clearMeasurePoints(); scheduleRender(); setStatus('已清除测量，再按一次返回退出测距'); } else setMeasure(false); return true; }
  if (!$('busy').hidden && animTimer) { stopAnimation(); return true; }
  // 3.7.0 修复：旧版生成大地图途中按返回键会直接退出 App；现在与对话框一致——可取消时取消当前操作，否则提示稍候
  if (S.locked && !$('busy').hidden) {
    if (!$('busyCancel').hidden) $('busyCancel').click(); else toast('正在处理中，请稍候…', 'warn');
    return true;
  }
  if ($('sidebar').classList.contains('open')) { closeDrawer(); return true; }
  if (S.drawingPolygon) { S.drawingPolygon = null; updatePolygonInfo(); scheduleRender(); return true; }
  if (S.selectedSpawn >= 0) { selectSpawn(-1); return true; }
  if (closeSpawnCard()) return true; // 3.19.0
  if (focusOn()) { setFocusMode(false); return true; } // 3.17.0
  return false;
};
/* 3.2.0：原生侧异步保存结果回调（Android 9 及以下等待存储权限后才真正写入，旧版网页永远不知道结果） */
window.__onNativeSaveResult = (ok, msg) => {
  if (ok) toast(`已保存到下载目录：${msg}`, 'success', 3600);
  else toast(`保存失败：${msg}`, 'error', 4600);
};
// 3.5.0：返回 Promise，PC 版关闭窗口时可等待保存完成（Android 端忽略返回值，行为不变）
window.__onAppPause = () => { flushPrefs(); return (S.autoSave && (S.snapshot || S.lastTmx)) ? saveProject(true) : Promise.resolve(); };
// 3.10.0：浏览器 / WebView 被切到后台或页面卸载时同样立即落盘挂起的偏好写入
document.addEventListener('visibilitychange', () => { if (document.hidden) flushPrefs(); });
window.addEventListener('pagehide', flushPrefs);
// 3.5.0：供 desktop-bridge.js 使用的最小接口（Toast 提示）
window.TMXApp = { toast: (...a) => toast(...a), version: APP_VERSION };

/* ------------------------------------------------------------------ 按钮涟漪 */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('cell') || b.matches(RIPPLE_SEL) || reduceMotion()) return; // 3.36.0：主按钮由 bindRipples 负责，避免两层涟漪叠加
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.2;
  const rip = document.createElement('span');
  rip.className = 'ripple';
  rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(rip);
  setTimeout(() => rip.remove(), 600);
}, { passive: true });

/* ================================================================== 3.15.0 新功能 */

/* ------------------------------------------------------------------ ① 命令面板（Ctrl+K / 「/」 / 顶栏搜索按钮）
 * 功能越来越多：生成、择优、惊喜、测距、体检、领地、接敌路线、近家资源、槽位表、海报、历史版本……分散在侧栏七八张卡片里，
 * 手机上还要先打开抽屉再滚动找。命令面板把所有操作集中到一个可搜索的列表：输入「导出」「测距」「dc」都能找到，
 * 显示快捷键，最近用过的排在最前；需要地图的命令在没有地图时置灰并说明原因。
 * 搜索：标题子串 > 关键词（含拼音首字母 / 英文）子串 > 标题字符按序出现（子序列），同分按最近使用排序。 */
/* 「视图方案」：把 10 个图层开关组合成 4 个一键场景（编辑 / 战术 / 体检 / 纯净）。
 * 实现上直接点击现有的图层 chip，而不是自己写状态赋值 —— 领地 / 路线 / 对称 / 落点这些图层
 * 各自带有缓存、异步计算、aria 同步与渲染调度，复用点击才不会绕过任何既有逻辑。
 * 方案只记录「最后一次选择」，启动时不会强行覆盖项目里保存的图层状态。 */
const VIEW_PRESET_KEY = 'tmx_view_preset_v1';
const LAYER_TOGGLES = [
  ['terrain', 'layerTerrain'], ['spawns', 'layerSpawns'], ['resources', 'layerResources'],
  ['walls', 'layerWalls'], ['grid', 'layerGrid'], ['nearRes', 'layerNearRes'],
  ['tiles', 'layerTiles'], ['territory', 'layerTerritory'], ['routes', 'layerRoutes'], ['symmetry', 'layerSymmetry'], ['spots', 'layerSpots']
];
const VIEW_PRESETS = [
  { id: 'edit', name: '编辑', layers: ['terrain', 'spawns', 'resources', 'walls', 'nearRes'] },
  { id: 'tactic', name: '战术', layers: ['terrain', 'spawns', 'resources', 'walls', 'nearRes', 'territory', 'routes'] },
  { id: 'audit', name: '体检', layers: ['terrain', 'spawns', 'resources', 'walls', 'grid', 'nearRes', 'symmetry', 'spots'] },
  { id: 'clean', name: '纯净', layers: ['terrain'] },
  { id: 'real', name: '实景', layers: ['terrain', 'tiles', 'spawns'] } // 3.36.0
];
function viewPresetId() {
  try { const v = localStorage.getItem(VIEW_PRESET_KEY); return VIEW_PRESETS.some(p => p.id === v) ? v : 'edit'; } catch { return 'edit'; }
}
/* 3.38.0 修复：旧版高亮的是「上次点过的方案」，手动开关图层之后、或重新打开 App（图层回到默认）之后，高亮仍停在「战术」等方案上，与画面不符。
 * 现在按当前图层实际状态匹配，哪个方案都不符合就不高亮。 */
const matchedViewPreset = () => VIEW_PRESETS.find(p => LAYER_TOGGLES.every(([n]) => !!S.layers[n] === p.layers.includes(n)))?.id || '';
function syncViewPresetUI() {
  const cur = matchedViewPreset();
  document.querySelectorAll('#viewPresetRow .vpr-btn').forEach(b => {
    const on = b.dataset.vp === cur;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
  });
}
function applyViewPreset(id, { quiet = false } = {}) {
  const p = VIEW_PRESETS.find(x => x.id === id) || VIEW_PRESETS[0], want = new Set(p.layers);
  let changed = 0;
  for (const [name, btn] of LAYER_TOGGLES) {
    if (!!S.layers[name] === want.has(name)) continue;
    $(btn)?.click(); changed++;
  }
  try { localStorage.setItem(VIEW_PRESET_KEY, p.id); } catch { /* 存储不可用时仍能切换 */ }
  syncViewPresetUI();
  const b = document.querySelector(`#viewPresetRow .vpr-btn[data-vp="${p.id}"]`);
  if (b && !reduceMotion()) { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }
  if (!quiet && changed) toast(`视图方案：${window.I18N?.t?.(p.name) || p.name} · 切换 ${changed} 个图层`, 'success');
  return p;
}
function cycleViewPreset() {
  const i = VIEW_PRESETS.findIndex(p => p.id === (matchedViewPreset() || viewPresetId()));
  return applyViewPreset(VIEW_PRESETS[(i + 1) % VIEW_PRESETS.length].id);
}
function bindViewPresets() {
  const row = $('viewPresetRow'); if (!row) return;
  row.addEventListener('click', e => { const b = e.target.closest('.vpr-btn'); if (b) applyViewPreset(b.dataset.vp); });
  syncViewPresetUI();
}

const CMDK_RECENT_KEY = 'tmx_cmdk_recent_v1';
const clickId = id => () => $(id)?.click();
const CMDS = [
  { id: 'generate', g: '地图', t: '生成地图', k: 'Ctrl+Enter', kw: 'scdt generate shengcheng', run: () => generate() },
  { id: 'bestof', g: '地图', t: '择优生成（多张候选自动评分）', k: 'Ctrl+Shift+Enter', kw: 'zy best of zeyou houxuan', run: () => generateBestOf() },
  { id: 'surprise', g: '地图', t: '惊喜生成（随机一套好玩的参数）', kw: 'jx surprise random suiji jingxi', run: clickId('surprise') },
  { id: 'lang', g: '系统', t: '切换界面语言（Language）', kw: 'yy qhyy language lang yuyan english 繁體 日本語 한국어', run: () => window.I18N?.openMenu() },
  { id: 'gallery', g: '地图', t: '形态种子画廊：一次预览 6 个种子，挑一个生成', k: 'G', kw: 'zzhl gallery seed zhongzi hualang xingtai', run: () => showSeedGallery() },
  { id: 'overview', g: '地图', t: '形态总览：一次预览全部地形形态，横向比较后选用', k: 'Shift+G', kw: 'xtzl overview shape xingtai zonglan quanbu bijiao', run: () => showShapeOverview() },
  { id: 'name', g: '地图', t: '随机起一个地图名', kw: 'qm name mingzi suiji qiming', run: () => rollMapName(true) },
  { id: 'import', g: '地图', t: '导入 TMX / 项目文件', kw: 'dr import daoru tmx json', run: clickId('tmxImport') },
  { id: 'export', g: '导出', t: '导出 TMX + 小地图', k: 'Ctrl+E', kw: 'dc export daochu png', map: 1, run: () => exportPair() },
  { id: 'zip', g: '导出', t: '导出 ZIP（TMX + 小地图 + 说明）', kw: 'zip dabao daochu', map: 1, run: () => exportZipFn() },
  { id: 'saveas', g: '导出', t: '另存为…（改名 / 选内容 / 选位置）', k: 'Ctrl+Shift+S', kw: 'lcw save as lingcunwei', map: 1, run: () => showSaveAs() },
  { id: 'shot', g: '导出', t: '保存当前视图截图（含已开启的图层）', kw: 'jt screenshot jietu shitu dangqian tuceng', map: 1, run: () => saveViewShot() },
  { id: 'recipecopy', g: '地图', t: '复制配方码（分享整套参数）', kw: 'pfm recipe peifang fuzhi fenxiang code canshu', run: () => copyRecipe() },
  { id: 'recipeqr', g: '地图', t: '配方码二维码（手机扫码获取）', kw: 'ewm qr erweima saoma pfm recipe peifang fenxiang', run: () => showRecipeQr() },
  { id: 'recipepaste', g: '地图', t: '使用配方码…', kw: 'pfm recipe peifang zhantie paste shiyong', run: () => pasteRecipe() },
  { id: 'png', g: '导出', t: '预览 / 复制小地图图片', k: 'I', kw: 'xdt minimap png yulan fuzhi copy', map: 1, run: () => showMapPngPreview() },
  { id: 'poster', g: '导出', t: '生成分享海报', kw: 'hb poster haibao fenxiang', map: 1, run: () => showPoster() },
  { id: 'projexp', g: '导出', t: '导出项目文件（.json）', kw: 'xm project json xiangmu', map: 1, run: () => exportProject() },
  { id: 'doctor', g: '分析', t: '地图体检', k: 'D', kw: 'tj doctor tijian jiancha', map: 1, run: () => showMapDoctor() },
  { id: 'tiles', g: '视图', t: '显示 / 隐藏实景贴图（游戏内效果）', k: 'J', kw: 'sj sjtt tiles real shijing tietu youxi xiaoguo', map: 1, run: () => setTilesLayer(!S.layers.tiles) },
  { id: 'tilespng', g: '导出', t: '导出实景大图（PNG，最长边 4096）', kw: 'sjdt dc tiles png shijing datu daochu', map: 1, run: () => exportTilesImage() },
  { id: 'link', g: '出生点', t: '开 / 关镜像联动（移动出生点时对称玩家一起动）', kw: 'jxld link mirror jingxiang liandong', run: clickId('linkToggle') },
  { id: 'measure', g: '分析', t: '测距 + 地形剖面', k: 'U', kw: 'cj measure ceju juli poumian', map: 1, run: () => setMeasure(!measure.on) },
  { id: 'territory', g: '分析', t: '显示 / 隐藏领地图层', k: 'T', kw: 'ld territory lingdi', map: 1, run: () => setTerritoryLayer(!S.layers.territory) },
  { id: 'routes', g: '分析', t: '显示 / 隐藏接敌路线', k: 'L', kw: 'jd rush route jiedi luxian', map: 1, run: () => setRoutesLayer(!S.layers.routes) },
  { id: 'nearlayer', g: '分析', t: '显示 / 隐藏近家资源范围', k: 'N', kw: 'jj near jinjia fanwei', map: 1, run: clickId('layerNearRes') },
  { id: 'symmetry', g: '分析', t: '对称检查（标出不对称的地形 / 出生点 / 资源）', k: 'Y', kw: 'dc symmetry duicheng jiancha jingxiang mirror', map: 1, run: () => setSymmetryLayer(!S.layers.symmetry) },
  { id: 'tune', g: '出生点', t: '公平度一键微调（保持对称与近家资源）', k: 'O', kw: 'gpd wt tune youhua weitiao fairness gongping', map: 1, run: () => tuneFairness() },
  { id: 'spots', g: '分析', t: '落点热力：哪里放下一个出生点最宽敞', k: 'K', kw: 'ld rl spots luodian reli heatmap tuijian', map: 1, run: () => setSpotLayer(!S.layers.spots) },
  { id: 'symrepair', g: '出生点', t: '对称修复：补齐缺失的镜像出生点', kw: 'dcxf symmetry repair buqi jingxiang xiufu', map: 1, run: () => repairSpawnSymmetry() },
  { id: 'tournext', g: '出生点', t: '出生点巡视：下一个', k: '.', kw: 'xs tour xunshi xiayige next player wanjia kapian', map: 1, run: () => tourSpawn(1) },
  { id: 'tourprev', g: '出生点', t: '出生点巡视：上一个', k: ',', kw: 'xs tour xunshi shangyige prev player wanjia kapian', map: 1, run: () => tourSpawn(-1) },
  { id: 'slots', g: '出生点', t: '出生点槽位映射表', k: 'M', kw: 'cw slot caowei yingshe', map: 1, run: () => showSlotTable() },
  { id: 'spawnauto', g: '出生点', t: '智能重新布置出生点', kw: 'zn auto spawn zhineng buzhi chushengdian', map: 1, run: clickId('spawnAuto') },
  { id: 'reorder', g: '出生点', t: '按队伍重排玩家槽位', kw: 'cp reorder chongpai duiwu', map: 1, run: clickId('spawnReorder') },
  { id: 'nearfill', g: '出生点', t: '补齐近家资源点', kw: 'bq near resource buqi ziyuan', map: 1, run: () => fillNearSpawnResourcesManual() },
  { id: 'fit', g: '视图', t: '适应画布', k: 'F', kw: 'sy fit shiying', map: 1, run: () => fitView(true) },
  { id: 'zoom1', g: '视图', t: '1:1 像素', k: '0', kw: 'zoom 1:1 xiangsu', map: 1, run: clickId('zoomReset') },
  { id: 'focus', g: '视图', t: '专注模式（收起侧栏，画布铺满）', k: 'Z', kw: 'zz focus zhuanzhu quanping pumang fullscreen', run: () => setFocusMode(!focusOn()) },
  { id: 'grid', g: '视图', t: '显示 / 隐藏网格', kw: 'wg grid wangge', map: 1, run: clickId('layerGrid') },
  { id: 'vpnext', g: '视图', t: '下一个视图方案（一键切换图层组合）', k: 'Shift+V', kw: 'st vp view preset shitu tuceng fangan qiehuan xunhuan', run: () => cycleViewPreset() },
  ...VIEW_PRESETS.map(p => ({ id: 'vp-' + p.id, g: '视图', t: `视图方案：${p.name}`, kw: `st vp preset shitu tuceng fangan ${p.id}`, run: () => applyViewPreset(p.id) })),
  { id: 'theme', g: '主题', t: '选择主题…', kw: 'zt xz theme zhuti xuanze yanse pifu', run: () => openThemeMenu() },
  { id: 'themenext', g: '主题', t: '下一个主题', kw: 'zt xyg next theme zhuti xiayige qiehuan', run: () => nextTheme(1) },
  ...THEME_CHOICES.map(t => ({ id: 'theme-' + t.id, g: '主题', t: `主题：${t.name}${t.fx ? '（动态）' : ''}`, kw: `zt theme zhuti ${t.id} ${t.fx ? 'dt dongtai' : ''}`, run: () => applyTheme(t.id, true) })),
  { id: 'themefx', g: '主题', t: '开 / 关动态背景', kw: 'dt bj fx dongtai beijing donghua shengdian', run: () => { const on = !fxEnabled(); setFxEnabled(on); toast(on ? '动态背景：开' : '动态背景：已暂停'); } },
  { id: 'mode', g: '视图', t: '切换「快速生成 / 分步编辑」', kw: 'fb wizard mode fenbu kuaisu', run: () => setMode(S.mode === 'quick' ? 'wizard' : 'quick') },
  { id: 'save', g: '项目', t: '保存项目到本机', k: 'Ctrl+S', kw: 'bc save baocun xiangmu', run: () => saveProject(false) },
  { id: 'load', g: '项目', t: '恢复项目草稿', kw: 'hf load huifu caogao', run: () => loadProject() },
  { id: 'snap', g: '项目', t: '保存当前地图为历史快照', kw: 'kz snapshot kuaizhao lishi', map: 1, run: clickId('histSave') },
  { id: 'history', g: '项目', t: '版本历史', kw: 'ls history lishi banben', run: () => showHistory() },
  { id: 'prev', g: '项目', t: '找回上一张地图', kw: 'zh previous zhaohui shangyizhang', run: () => restorePrevious() },
  { id: 'compare', g: '项目', t: '新旧对比：与上一张地图左右对照', k: 'X', kw: 'db xjdb compare duibi shangyizhang qianhou', map: 1, run: () => showCompare() },
  { id: 'new', g: '项目', t: '新建项目', kw: 'xj new xinjian', run: () => newProject() },
  { id: 'engine', g: '系统', t: '重新启动本地引擎', kw: 'yq engine restart yinqing chongqi', run: () => Engine.manualRestart() },
  { id: 'help', g: '系统', t: '快捷键与帮助', k: '?', kw: 'bz help bangzhu kuaijiejian', run: () => showHelp() }
];
const cmdk = { open: false, items: [], active: 0, lastFocus: null };
const cmdkOpen = () => cmdk.open;
function cmdkRecent() { try { const v = JSON.parse(localStorage.getItem(CMDK_RECENT_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function cmdkTouch(id) { try { localStorage.setItem(CMDK_RECENT_KEY, JSON.stringify([id, ...cmdkRecent().filter(x => x !== id)].slice(0, 6))); } catch { /* ignore */ } }
/** 返回 { score, at, len }：at / len 为标题中命中的子串位置（用于高亮），0 分表示不匹配。
 *  空格分隔的多个关键词按 AND 处理（例如「xt zonglan」「导出 zip」），每个词都要在标题 / 关键词 / 分组里命中，
 *  得分累加；单关键词仍保留原有的高亮与优先级。 */
/** 3.38.0：输入「120 85」跳到坐标（行 列），输入「7」或「p7」跳到玩家 7 */
function cmdkJumps(q) {
  if (!q || !S.snapshot) return [];
  const out = [], [rows, cols] = dims(), xy = /^(\d{1,4})\s*[,，、\s]\s*(\d{1,4})$/.exec(q), pl = /^(?:p|player|玩家)?\s*#?(\d{1,3})$/i.exec(q);
  if (xy) {
    const r = Number(xy[1]), c = Number(xy[2]), ok = r >= 1 && c >= 1 && r <= rows && c <= cols;
    out.push({ id: 'jump-cell', g: '跳转', t: ok ? `跳到坐标 ${r}, ${c}` : `坐标超出地图范围（${rows}×${cols}）`, bad: !ok, run: () => flyToCell(r - 1, c - 1) });
  }
  if (pl) { const i = Number(pl[1]) - 1; if (currentSpawns()[i]) out.push({ id: 'jump-player', g: '跳转', t: `跳到玩家 ${i + 1}`, run: () => { const p = currentSpawns()[i]; if (!p) return; selectSpawn(i); flyToCell(p[0], p[1]); } }); }
  return out.map(c => ({ c, m: { score: 1000 } }));
}
/** 命令标题在当前界面语言下的写法（简体中文下即原文） */
const cmdTitle = c => window.I18N?.t?.(c.t) || c.t;
function cmdkScore(c, q) {
  if (!q) return { score: 1 };
  // 3.38.0 修复：旧版只拿中文标题和拼音匹配，英文 / 日文等界面下照着屏幕上的字输入也搜不到
  const src = cmdTitle(c), t = src.toLowerCase(), kw = `${(c.kw || '').toLowerCase()} ${src === c.t ? '' : c.t.toLowerCase()}`, g = `${c.g || ''} ${window.I18N?.t?.(c.g) || ''}`.toLowerCase();
  const parts = q.split(/\s+/).filter(Boolean);
  const one = p => {
    const at = t.indexOf(p);
    if (at >= 0) return { score: 100 - at, at, len: p.length };
    if (kw.split(/\s+/).some(w => w.startsWith(p))) return { score: 60 };
    if (kw.includes(p) || g.includes(p)) return { score: 40 };
    let i = 0; for (const ch of t) if (ch === p[i]) i++;
    return { score: i === p.length ? 20 : 0 };
  };
  if (parts.length === 1) return one(parts[0]);
  let total = 0;
  for (const p of parts) { const m = one(p); if (!m.score) return { score: 0 }; total += m.score; }
  return { score: total };
}
function renderCmdk() {
  const q = $('cmdkInput').value.trim().toLowerCase(), recent = cmdkRecent(), hasMap = !!S.snapshot;
  let list = CMDS.map(c => ({ c, m: cmdkScore(c, q) })).filter(x => x.m.score > 0);
  const rank = id => { const i = recent.indexOf(id); return i < 0 ? 99 : i; };
  if (q) list.sort((a, b) => b.m.score - a.m.score || rank(a.c.id) - rank(b.c.id));
  else { const rc = list.filter(x => rank(x.c.id) < 99).sort((a, b) => rank(a.c.id) - rank(b.c.id)).map(x => ({ ...x, recent: true })); list = [...rc, ...list.filter(x => rank(x.c.id) >= 99)]; }
  list = [...cmdkJumps(q), ...list];
  cmdk.items = list;
  cmdk.active = Math.min(cmdk.active, Math.max(0, list.length - 1));
  let lastG = '';
  const html = list.map((x, i) => {
    const { c, m } = x, off = c.map && !hasMap, g = x.recent ? '最近使用' : c.g;
    const head = !q && g !== lastG ? `<li class="cmdk-group" role="presentation">${g}</li>` : '';
    lastG = g;
    const tt = m.at != null ? cmdTitle(c) : c.t;
    const title = m.at != null ? `${escapeHtml(tt.slice(0, m.at))}<mark>${escapeHtml(tt.slice(m.at, m.at + m.len))}</mark>${escapeHtml(tt.slice(m.at + m.len))}` : escapeHtml(tt);
    return `${head}<li class="cmdk-item${i === cmdk.active ? ' active' : ''}${off ? ' off' : ''}" role="option" id="cmdk-${i}" data-i="${i}" aria-selected="${i === cmdk.active}" style="--d:${Math.min(i, 14) * 14}ms"><span class="cmdk-g">${escapeHtml(c.g)}</span><span class="cmdk-t">${title}${off ? '<small>需要先生成或导入地图</small>' : ''}</span>${c.k ? `<kbd>${escapeHtml(c.k)}</kbd>` : ''}</li>`;
  }).join('');
  $('cmdkList').innerHTML = html || '<li class="cmdk-empty">没有匹配的功能，换个关键词试试（支持拼音首字母，如 dc = 导出）</li>';
  $('cmdkInput').setAttribute('aria-activedescendant', list.length ? `cmdk-${cmdk.active}` : '');
}
function moveCmdk(d) {
  if (!cmdk.items.length) return;
  cmdk.active = (cmdk.active + d + cmdk.items.length) % cmdk.items.length;
  $('cmdkList').querySelectorAll('.cmdk-item').forEach(li => { const on = Number(li.dataset.i) === cmdk.active; li.classList.toggle('active', on); li.setAttribute('aria-selected', String(on)); if (on) li.scrollIntoView({ block: 'nearest' }); });
  $('cmdkInput').setAttribute('aria-activedescendant', `cmdk-${cmdk.active}`);
}
function openCmdk() {
  if (cmdk.open) return;
  closeOrientMenu(); closeThemeMenu(); closeModal('cancel'); if (isNarrow()) closeDrawer();
  cmdk.open = true; cmdk.active = 0; cmdk.lastFocus = document.activeElement;
  const el = $('cmdk'); el.hidden = false; requestAnimationFrame(() => el.classList.add('show'));
  const ph = $('cmdkInput'); ph.dataset.ph ||= ph.placeholder; ph.placeholder = ph.dataset.ph;
  ph.value = ''; renderCmdk();
  setTimeout(() => $('cmdkInput').focus({ preventScroll: true }), 30);
}
function closeCmdk() {
  if (!cmdk.open) return false;
  cmdk.open = false;
  const el = $('cmdk'); el.classList.remove('show');
  setTimeout(() => { if (!cmdk.open) el.hidden = true; }, 180);
  try { cmdk.lastFocus?.focus?.({ preventScroll: true }); } catch { /* ignore */ }
  return true;
}
function runCmdk(i = cmdk.active) {
  const x = cmdk.items[i]; if (!x) return;
  if (x.c.map && !S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (x.c.bad) { toast(x.c.t, 'warn'); return; }
  closeCmdk(); if (!x.c.id.startsWith('jump-')) cmdkTouch(x.c.id);
  setTimeout(() => { try { const r = x.c.run(); r?.catch?.(() => {}); } catch (e) { console.error(e); toast('操作失败：' + e.message, 'error'); } }, 120); // 等面板淡出后再弹出可能的对话框
}
function bindCmdk() {
  $('cmdkBtn')?.addEventListener('click', openCmdk);
  $('cmdk').addEventListener('click', e => { if (e.target === $('cmdk')) closeCmdk(); });
  $('cmdkInput').addEventListener('input', () => { cmdk.active = 0; renderCmdk(); });
  $('cmdkInput').addEventListener('keydown', e => {
    if (imeKey(e)) return; // 3.40.0
    if (e.key === 'ArrowDown') { e.preventDefault(); moveCmdk(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveCmdk(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmdk(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCmdk(); }
    else if (e.key === 'Tab') { e.preventDefault(); moveCmdk(e.shiftKey ? -1 : 1); } // 焦点留在输入框，Tab 也用来切换选项
  });
  $('cmdkList').addEventListener('click', e => { const li = e.target.closest('.cmdk-item'); if (li) runCmdk(Number(li.dataset.i)); });
  $('cmdkList').addEventListener('pointermove', e => { const li = e.target.closest('.cmdk-item'); if (li && Number(li.dataset.i) !== cmdk.active) { cmdk.active = Number(li.dataset.i) - 1; moveCmdk(1); } });
}

/* ------------------------------------------------------------------ ② 测距升级：沿线地形剖面
 * 测距只给出「多远」，看不出「好不好走」：两点之间是平地、要翻几道悬崖、还是要过一片海。
 * 量完两点后，画布底部弹出一条剖面图：沿 A→B 直线等距采样高度矩阵，陆地按海拔着色、水域蓝色、墙体 / 悬崖处打红色刻度，
 * 并汇总「海拔范围 · 跨越水域 N 段 · 墙体 / 悬崖 N 处 · 累计爬升 N 级」。鼠标 / 手指在剖面上移动时，画布上同步标出对应位置。 */
const profileHover = { t: -1 };
function measureProfile() {
  const m = measure, s = S.snapshot, h = terrainMatrix(s);
  if (!m.a || !m.b || !h?.data || m.straight < 1) return null;
  const cols = h.shape[1], rows = h.shape[0];
  const wm = getMatrix('wall_matrix', s), cm = getMatrix('cliff_mask', s);
  const useWall = !!wm?.data && wm.shape?.[1] === cols && (s?.meta?.hill_drawing_mode || 'brush') !== 'polygon';
  const useCliff = !!cm?.data && cm.shape?.[1] === cols;
  const n = clamp(Math.ceil(m.straight) + 1, 2, 240);
  const pts = [];
  let waterRuns = 0, cliffs = 0, climb = 0, wasWater = false, wasCliff = false, prevH = null;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), r = clamp(Math.round(m.a.r + (m.b.r - m.a.r) * t), 0, rows - 1), c = clamp(Math.round(m.a.c + (m.b.c - m.a.c) * t), 0, cols - 1);
    const k = r * cols + c, v = h.data[k], water = v <= 0;
    const cliff = !water && ((useWall && wm.data[k] === 1) || (useCliff && !!cm.data[k]));
    if (water && !wasWater) waterRuns++;
    if (cliff && !wasCliff) cliffs++;
    if (!water && prevH != null && v > prevH) climb += v - prevH;
    if (!water) prevH = v;
    wasWater = water; wasCliff = cliff;
    pts.push({ t, v, water, cliff });
  }
  const land = pts.filter(p => !p.water).map(p => p.v);
  return { pts, waterRuns, cliffs, climb, lo: land.length ? Math.min(...land) : 0, hi: land.length ? Math.max(...land) : 0, min: Math.min(...pts.map(p => p.v)), max: Math.max(...pts.map(p => p.v)) };
}
function renderProfile() {
  const box = $('measureProfile'); if (!box) return;
  const m = measure, pf = m.on && m.a && m.b && m.final ? measureProfile() : null;
  if (!pf) { box.classList.remove('show'); box.setAttribute('aria-hidden', 'true'); return; }
  const W = 320, H = 70, pad = 4, span = Math.max(1, pf.max - Math.min(0, pf.min));
  const y = v => H - pad - ((Math.max(v, Math.min(0, pf.min)) - Math.min(0, pf.min)) / span) * (H - pad * 2);
  const x = t => pad + t * (W - pad * 2);
  let area = `M${x(0)},${H} `, line = '';
  pf.pts.forEach((p, i) => { const px = x(p.t).toFixed(1), py = y(p.water ? Math.min(0, pf.min) : p.v).toFixed(1); area += `L${px},${py} `; line += `${i ? 'L' : 'M'}${px},${py} `; });
  area += `L${x(1)},${H} Z`;
  const step = (W - pad * 2) / (pf.pts.length - 1);
  const water = pf.pts.map(p => p.water ? `<rect x="${(x(p.t) - step / 2).toFixed(1)}" y="${(H * 0.55).toFixed(1)}" width="${(step + 0.6).toFixed(1)}" height="${(H * 0.45).toFixed(1)}"/>` : '').join('');
  const cliff = pf.pts.map(p => p.cliff ? `<line x1="${x(p.t).toFixed(1)}" x2="${x(p.t).toFixed(1)}" y1="${(y(p.v) - 7).toFixed(1)}" y2="${(y(p.v) + 3).toFixed(1)}"/>` : '').join('');
  const facts = [`海拔 ${pf.lo === pf.hi ? `L${pf.lo}` : `L${pf.lo}–L${pf.hi}`}`, pf.waterRuns ? `跨越水域 <b>${pf.waterRuns}</b> 段` : '全程陆地', pf.cliffs ? `墙体 / 悬崖 <b>${pf.cliffs}</b> 处` : '无墙体', pf.climb ? `累计爬升 <b>${pf.climb}</b> 级` : '无爬升'];
  box.innerHTML = `<div class="mp-head"><b>地形剖面</b><span>${escapeHtml(m.a.label || 'A')} → ${escapeHtml(m.b.label || 'B')} · 直线 ${m.straight.toFixed(1)} 格</span><button type="button" class="mp-close" aria-label="关闭剖面">✕</button></div>
    <svg class="mp-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="沿线海拔剖面"><defs><linearGradient id="mpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity=".85"/><stop offset="1" stop-color="var(--accent-2)" stop-opacity=".25"/></linearGradient></defs>
      <g class="mp-water">${water}</g><path class="mp-area" d="${area}" fill="url(#mpg)"/><path class="mp-line" d="${line}"/><g class="mp-cliff">${cliff}</g>
      <circle class="mp-a" cx="${x(0)}" cy="${y(pf.pts[0].water ? 0 : pf.pts[0].v)}" r="3.4"/><circle class="mp-b" cx="${x(1)}" cy="${y(pf.pts[pf.pts.length - 1].water ? 0 : pf.pts[pf.pts.length - 1].v)}" r="3.4"/><line class="mp-cursor" x1="-10" x2="-10" y1="0" y2="${H}"/></svg>
    <div class="mp-facts">${facts.map(f => `<span>${f}</span>`).join('')}</div>`;
  box.querySelector('.mp-close').onclick = () => { m.final = false; renderProfile(); };
  const svg = box.querySelector('.mp-chart'), cur = box.querySelector('.mp-cursor');
  const hover = e => { const r = svg.getBoundingClientRect(); const t = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1); profileHover.t = t; const px = x(t); cur.setAttribute('x1', px); cur.setAttribute('x2', px); scheduleRender(); };
  svg.addEventListener('pointermove', hover); svg.addEventListener('pointerdown', hover);
  svg.addEventListener('pointerleave', () => { profileHover.t = -1; cur.setAttribute('x1', -10); cur.setAttribute('x2', -10); scheduleRender(); });
  box.classList.add('show'); box.setAttribute('aria-hidden', 'false');
}
/** 画布上标出剖面光标对应的位置（在 drawMeasure 之后调用） */
function drawProfileCursor(ctx) {
  const m = measure; if (profileHover.t < 0 || !m.a || !m.b || !m.final) return;
  const t = profileHover.t, [x, y] = toScreen(m.a.r + (m.b.r - m.a.r) * t, m.a.c + (m.b.c - m.a.c) * t);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ff8a3d'; ctx.stroke(); ctx.restore();
}

/* ------------------------------------------------------------------ ③ 随机地图起名
 * 导出文件名默认是「[p10]铁锈地图_20261019_1313」，在群里发了十几张图之后谁也分不清哪张是哪张。
 * 点地图名称旁的骰子（或命令面板「随机起名」），按「地形主题 + 地形形态 + 人数」生成一个好记的中文名，如「赤焰峡湾·5v5」。 */
const NAME_PREFIX = { 1: ['翠影', '藤蔓', '雨林', '蛇牙', '密林', '绿谷'], 2: ['霜峰', '冰川', '白狼', '寒鸦', '雪线', '凛冬'], 3: ['熔岩', '赤焰', '焦土', '炎狱', '灰烬', '火脊'], 4: ['黄沙', '烈日', '蝎尾', '流沙', '旱海', '金丘'], 5: ['松涛', '暮林', '鹿角', '青苔', '晨雾', '橡木'] };
const NAME_NOUN = { atoll: ['环礁', '潟湖'], delta: ['三角洲', '河口'], highland: ['高原', '要塞'], wetland: ['沼泽', '泽国'], island: ['孤岛', '海屿'], peninsula: ['半岛', '海角'], archipelago: ['群岛', '列岛'], river: ['双河', '河口'], mountain_lake: ['山湖', '天池'], continent: ['大陆', '平原'], desert: ['沙海', '绿洲'], snowland: ['雪原', '冻土'], volcano: ['火山口', '熔炉'], labyrinth: ['迷城', '回廊'], two_sides: ['狭路', '对岸'] };
const NAME_CLASSIC = ['峡湾', '要塞', '走廊', '高地', '海峡', '防线', '盆地', '前哨', '港湾', '隘口', '战线', '河谷'];
const pick = a => a[Math.floor(Math.random() * a.length)];
function rollMapName(announce = false) {
  const theme = intOf('tileset', 1, 5, 5), n = intOf('players', 0, MAX_SPAWN_POINTS, 10);
  const noun = shapeActive() ? pick(NAME_NOUN[shapeState.id] || NAME_CLASSIC) : pick(NAME_CLASSIC);
  let pre = pick(NAME_PREFIX[theme] || NAME_PREFIX[5]);
  if (noun.startsWith(pre.slice(-1))) pre = pick(NAME_PREFIX[theme] || NAME_PREFIX[5]); // 避免「雪原雪原」式的重字
  const mode = isFFA() ? (n ? `${n}人混战` : '') : n >= 2 && n % 2 === 0 ? `${n / 2}v${n / 2}` : n ? `${n}人` : '';
  const name = `${pre}${noun}${mode ? '·' + mode : ''}`;
  const el = $('mapName'); el.value = name; flashInput('mapName');
  el.dispatchEvent(new Event('input', { bubbles: true }));
  const d = $('nameDice'); if (d) { d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); }
  if (announce) toast(`地图名：${name}`, 'info', 2200);
  return name;
}

/* ------------------------------------------------------------------ ④ 复制小地图图片（剪贴板）
 * PC 上做图后经常要把预览图贴到群聊 / 论坛帖子里；小地图预览弹窗新增「复制图片」。仅在系统支持图片剪贴板时显示。 */
const canCopyImage = () => !!(navigator.clipboard?.write && window.ClipboardItem && window.isSecureContext);
async function copyPngToClipboard(bytes) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Blob([bytes], { type: 'image/png' }) })]);
    toast('小地图图片已复制，可直接粘贴到聊天窗口', 'success');
  } catch (e) { toast('复制失败：当前环境不允许写入图片剪贴板（' + (e?.message || e) + '）', 'warn', 4200); }
}

/* ================================================================== 3.17.0 新功能 */

/* ------------------------------------------------------------------ ① 配方码
 * 群里交流地图时常说「我用的 256、群岛、XY 对称、6 人……」，对方要逐项照着填，形态种子还经常抄错。
 * 配方码把整套参数（尺寸 / 主题 / 层级 / 人数 / 资源 / 对称 / 海岸线模板 / 地形形态 + 陆地比例 + 山地 + 种子 /
 * 模式预设 / 对称强度 / 槽位顺序 / 近家资源设置）按固定字段压成 27 字节，再加 2 字节 CRC 校验，
 * Base64URL 编码后共 44 个字符（TMX1- + 39 位）。复制、截断、误改都能被校验发现；夹在聊天文字里整段粘贴也能识别。
 * 形态模式下种子一并写入，对方套用后地形轮廓完全一致；经典模式只保证参数一致（引擎的海岸线随机性不受种子控制）。
 * 字段表只能在末尾追加（RECIPE_* 列表的顺序就是编码值），保证旧码永远可解。 */
const RECIPE_SHAPES = ['classic', 'island', 'peninsula', 'archipelago', 'river', 'mountain_lake', 'continent', 'desert', 'snowland', 'volcano', 'labyrinth', 'two_sides', 'atoll', 'delta', 'highland', 'wetland']; // 3.27.0：末尾追加 4 套新形态
const RECIPE_MIRRORS = ['none', 'horizontal', 'vertical', 'diagonal1', 'diagonal2', 'both'];
const RECIPE_PRESETS = ['1v1', '2v2', '3v3', '4v4', '5v5', '10v10', '20v20', '25v25', 'free', '30v30', '40v40', '50v50', 'ffa']; // 只能在末尾追加；25v25 保留用于解码旧码（套用时落到「自由配置」）
const RECIPE_SYM = ['strict', 'balanced', 'soft'];
const RECIPE_SLOT = ['alternate', 'grouped', 'engine'];
const RECIPE_ROUGH = ['0', '0.3', '0.8'];
const RECIPE_LEN = 29; // v1–v4：27 字节参数 + 2 字节 CRC（固定长度）
/* 3.24.0：首字节为配方格式版本。地形形态模板在 3.24.0 重写，旧版（版本 1）的形态配方码参数仍然可解，
 * 但同一种子生成的轮廓与当年不同；写入版本 2 以便解码时识别并提示。字段布局两版完全相同。 */
/* 3.25.0：山湖 / 火山 / 两岸狭路 / 群岛 / 沙漠 / 大陆六个模板按「陆地比例参照物」重做（其余五个模板逐格不变），
 * 写入版本 3；版本 2 的这六个模板的形态码在解码时提示轮廓已更新。字段布局三版完全相同。 */
/* 3.27.0：新增 4 套形态（环礁 / 三角洲 / 高原要塞 / 沼泽），编码值追加在 RECIPE_SHAPES 末尾。用到新形态的码写版本 4，
 * 其余仍写版本 3 —— 旧版 App 读到版本 4 会提示「请升级」，而不是笼统的「参数超出范围」；不用新形态的码在旧版里照常可用。 */
/* 3.31.0：海岸线网格模板可调为 5–30。网格不是 5×5 时写版本 5：把原来 4 字节位图换成
 * 「1 字节尺寸 + ceil(尺寸² / 8) 字节位图」，其余字段与版本 3 / 4 完全相同；5×5 仍写版本 3 / 4（29 字节），
 * 保证旧版 App 对常用配方码照常可读。 */
const RECIPE_VERSION = 5;
const RECIPE_SHAPES_V4 = ['atoll', 'delta', 'highland', 'wetland'];
const RECIPE_SHAPES_V3 = ['mountain_lake', 'volcano', 'two_sides', 'archipelago', 'desert', 'continent'];
const RECIPE_RE = /TMX1-([A-Za-z0-9_-]{39,})/;
const toB64Url = bytes => bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** 3.19.0：由「一组生成参数 + 形态信息」组成配方数据。ms = 地图实际使用的形态（S.mapShape），为空时取界面上的形态设置 */
function recipeFrom(p, ms = null) {
  const shape = ms ? ms.id : (shapeActive() ? shapeState.id : 'classic');
  return {
    w: p.width, h: p.height, ts: p.tileset, mirror: p.mirroring, hl: p.heightLevels, ol: p.oceanLevels, pl: p.numPlayers, rs: p.numResources,
    grid: (p.grid || DEFAULT_GRID).map(r => [...r]),
    shape, land: ms ? ms.land : shapeState.land, rough: ms?.rough ?? shapeState.rough,
    seed: shape === 'classic' ? 0 : ((ms ? ms.seed : shapeSeed()) >>> 0),
    preset: $('gamePreset').value, sym: $('symmetryStrength').value, slot: $('slotOrder').value, near: { ...S.nearRes }
  };
}
/* 3.19.0 修复（第十七轮审查 · 缺陷 2）：旧版有地图时只把「形态 / 种子 / 陆地比例」取自地图，宽高、对称、粗糙度、人数等
 * 仍取自界面。生成后改了任意一项（如把 160 改成 200 但还没重新生成）再复制配方码，得到的是「旧种子 + 新尺寸」的组合——
 * 既不是当前地图，也不是界面参数；形态地图的轮廓随尺寸变化，对方套用后得到的是另一张图，与「地形完全一致」的承诺相违背。
 * 现在每次成功生成 / 择优采用时把整套参数记入 S.mapRecipe，有地图时配方码一律以它为准；
 * 分步编辑 / 导入的地图没有完整的生成参数，仍按旧规则（形态取地图、其余取界面）。 */
function recipeData() {
  if (S.snapshot && S.mapRecipe) return { ...S.mapRecipe, grid: S.mapRecipe.grid.map(r => [...r]), near: { ...S.mapRecipe.near } };
  return recipeFrom(params(), S.snapshot && S.mapShape ? S.mapShape : null);
}
function encodeRecipe(d = recipeData()) {
  const grid = normalizeGrid(d.grid), size = grid.length;
  const wide = size !== 5; // 3.31.0：非 5×5 网格用版本 5 可变长网格位图；5×5 保持旧版 29 字节格式
  const gridBytes = wide ? Math.ceil(size * size / 8) : 0;
  const len = wide ? RECIPE_LEN - 4 + 1 + gridBytes : RECIPE_LEN;
  const b = new Uint8Array(len), v = new DataView(b.buffer);
  let o = 0;
  const u8 = x => { v.setUint8(o, x & 255); o += 1; }, u16 = x => { v.setUint16(o, x & 65535); o += 2; }, u32 = x => { v.setUint32(o, x >>> 0); o += 4; };
  const idx = (list, x, dft) => { const i = list.indexOf(String(x)); return i < 0 ? dft : i; };
  u8(wide ? RECIPE_VERSION : (RECIPE_SHAPES_V4.includes(String(d.shape)) ? 4 : 3)); u16(d.w); u16(d.h);
  u8((clamp(d.ts | 0, 1, 5) << 4) | idx(RECIPE_MIRRORS, d.mirror, 2));
  u8(d.hl); u8(d.ol); u8(d.pl); u16(d.rs);
  if (wide) {
    u8(size);
    const bits = new Uint8Array(gridBytes);
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c]) { const i = r * size + c; bits[i >> 3] |= 1 << (i & 7); }
    for (const x of bits) u8(x);
  } else {
    let g = 0; grid.flat().forEach((x, i) => { if (Number(x)) g |= 1 << i; }); u32(g);
  }
  u8(idx(RECIPE_SHAPES, d.shape, 0)); u8(clamp(Math.round(Number(d.land) || 50), 10, 90)); u8(idx(RECIPE_ROUGH, d.rough, 1)); u32(d.seed || 0);
  u8(idx(RECIPE_PRESETS, d.preset, 255)); u8((idx(RECIPE_SYM, d.sym, 1) << 4) | idx(RECIPE_SLOT, d.slot, 0));
  const n = d.near || NEAR_RES_DEFAULTS;
  u8((n.enabled !== false ? 1 : 0) | (clamp(n.perSpawn | 0 || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX) << 1)); u8(clamp(n.min | 0 || 10, 4, 160)); u8(clamp(n.max | 0 || 20, 4, 160));
  u16(crc32(b.subarray(0, o)));
  if (o !== len) throw new Error('配方码字段长度不一致'); // 防止以后增删字段时忘记同步长度计算
  return 'TMX1-' + toB64Url(b);
}
/** 从任意文本中找出配方码并解码：{ data, code } 或 { error } */
function decodeRecipe(text) {
  const m = RECIPE_RE.exec(String(text || ''));
  if (!m) return { error: /TMX\d+-/.test(String(text || '')) ? '配方码不完整：请确认整段复制（TMX1- 后面应有 39 个字符）' : '没有找到配方码（格式：TMX1-…）' };
  // 3.40.0 修复：聊天文字紧跟在配方码后面（如「…AbC-by-Tom」）时会被一起匹配进来。按版本算出应有长度，只取这一段，正确与否仍由校验码判断
  let b, code = m[1];
  try {
    const head = base64ToBytes(code.slice(0, 16)), wide = head[0] === RECIPE_VERSION; // 前 12 字节：版本在 0，网格尺寸在 11
    code = code.slice(0, Math.ceil((wide ? RECIPE_LEN - 3 + Math.ceil(head[11] * head[11] / 8) : RECIPE_LEN) * 4 / 3));
    b = base64ToBytes(code);
  } catch { return { error: '配方码已损坏' }; }
  if (b.length < RECIPE_LEN) return { error: '配方码已损坏' };
  const ver = b[0];
  if (ver > RECIPE_VERSION) return { error: '这是更新版本生成的配方码，请升级 App 后再使用' };
  if (ver < 1) return { error: '配方码已损坏' };
  // 3.31.0：版本 5 的网格区 = 1 字节尺寸 + ceil(尺寸² / 8) 字节位图；尺寸位于固定偏移 11
  let total = RECIPE_LEN;
  if (ver >= 5) {
    const gs = b[11];
    if (gs < GRID_MIN || gs > GRID_MAX) return { error: '配方码已损坏' };
    total = RECIPE_LEN - 4 + 1 + Math.ceil(gs * gs / 8);
  }
  if (b.length !== total) return { error: '配方码已损坏' };
  const v = new DataView(b.buffer, b.byteOffset, b.length);
  if ((crc32(b.subarray(0, total - 2)) & 65535) !== v.getUint16(total - 2)) return { error: '配方码校验失败：可能复制不完整或被改动过' };
  let o = 1;
  const u8 = () => v.getUint8(o++), u16 = () => { const x = v.getUint16(o); o += 2; return x; }, u32 = () => { const x = v.getUint32(o); o += 4; return x; };
  const d = { w: u16(), h: u16() };
  const tm = u8(); d.ts = tm >> 4; d.mirror = RECIPE_MIRRORS[tm & 15];
  d.hl = u8(); d.ol = u8(); d.pl = u8(); d.rs = u16();
  if (ver >= 5) {
    const size = u8(), bits = new Uint8Array(Math.ceil(size * size / 8));
    for (let i = 0; i < bits.length; i++) bits[i] = u8();
    d.grid = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => { const i = r * size + c; return (bits[i >> 3] >> (i & 7)) & 1; }));
  } else {
    const g = u32(); d.grid = Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => (g >>> (r * 5 + c)) & 1));
  }
  d.shape = RECIPE_SHAPES[u8()]; d.land = u8(); d.rough = RECIPE_ROUGH[u8()]; d.seed = u32();
  d.preset = RECIPE_PRESETS[u8()] || null;
  const ss = u8(); d.sym = RECIPE_SYM[ss >> 4]; d.slot = RECIPE_SLOT[ss & 15];
  const nf = u8(); d.near = { enabled: !!(nf & 1), perSpawn: nf >> 1, min: u8(), max: u8() };
  const ok = d.w >= 40 && d.h >= 40 && d.w <= MAX_MAP_DIMENSION && d.h <= MAX_MAP_DIMENSION && d.ts >= 1 && d.ts <= 5 && d.mirror && d.hl >= 1 && d.hl <= 32 && d.ol <= 32
    && d.pl <= MAX_SPAWN_POINTS && d.rs <= MAX_RESOURCES && d.shape && d.land >= 10 && d.land <= 90 && d.rough && d.sym && d.slot
    && d.near.perSpawn >= NEAR_RES_PER_SPAWN_MIN && d.near.perSpawn <= NEAR_RES_PER_SPAWN_MAX && d.near.min >= 4 && d.near.max >= d.near.min;
  if (!ok) return { error: '配方码中的参数超出范围（可能来自不兼容的版本）' };
  // 版本 1 = 3.24.0 之前生成（全部形态）；版本 2 = 3.24.x 生成（3.25.0 重做的六个模板）：参数照常套用，但地形轮廓算法已更新
  d.legacyShape = d.shape !== 'classic' && (b[0] < 2 || (b[0] < 3 && RECIPE_SHAPES_V3.includes(d.shape)));
  // 3.26.0：只有旧码才带 legacyFrom（旧版对所有码都写 '3.25.0'，当前码的解码结果因此多出一个误导性的版本字段）
  if (d.legacyShape) d.legacyFrom = b[0] < 2 ? '3.24.0' : '3.25.0';
  return { data: d, code: 'TMX1-' + code };
}
function recipeSummary(d) {
  const shape = d.shape === 'classic' ? '经典地形' : `「${shapeMeta(d.shape)?.label || d.shape}」形态 · 种子 ${d.seed}`;
  const n = d.pl, mode = d.preset === 'ffa' ? `${n} 人混战` : n >= 2 && n % 2 === 0 ? `${n / 2}v${n / 2}` : `${n} 人`;
  const gs = Array.isArray(d.grid) ? d.grid.length : 5;
  return `${d.w}×${d.h} · ${SHAPE_THEMES[d.ts] || '模板' + d.ts}主题 · ${shape} · ${MIRROR_LABELS[d.mirror] || d.mirror} · ${mode} · 资源 ${d.rs}${gs !== 5 ? ` · 网格 ${gs}×${gs}` : ''}`;
}
function applyRecipe(d) {
  const set = (id, val) => { const el = $(id); if (el && val != null && String(el.value) !== String(val)) { el.value = val; flashInput(id); } };
  set('width', d.w); set('height', d.h); set('tileset', d.ts); set('mirror', d.mirror); set('heightLevels', d.hl); set('oceanLevels', d.ol);
  set('players', d.pl); set('resources', d.rs);
  if (d.preset) setPresetValue(d.preset); else { if (isFFA()) setPresetValue('free'); syncPresetFromPlayers(); }
  onTeamModeChange({ quiet: true });
  set('symmetryStrength', d.sym); set('slotOrder', d.slot);
  renderGrid(d.grid, { resetHistory: true });
  S.nearRes = { enabled: d.near.enabled, perSpawn: clamp(Number(d.near.perSpawn) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX), min: d.near.min, max: Math.max(d.near.min, d.near.max) };
  syncNearResUI();
  const shape = d.shape === 'classic' || shapeMeta(d.shape) ? d.shape : 'classic';
  shapeState.land = d.land; shapeState.rough = d.rough;
  $('shapeSeed').value = shape !== 'classic' && d.seed ? String(d.seed) : '';
  selectShape(shape, false); // user=false：不再套用形态的推荐主题 / 对称（以配方码为准）
  updateMirrorHint(); updateDensityHint(); savePrefs();
  return shape === d.shape;
}
/** 复制文本到剪贴板（WebView 不支持异步剪贴板时退回 execCommand） */
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* 退回旧方法 */ }
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return !!ok;
  } catch { return false; }
}
async function copyRecipe() {
  const d = recipeData(), code = encodeRecipe(d);
  // 3.19.0：配方码按当前地图的生成参数编码；界面参数改过但还没重新生成时说明一下，避免用户以为复制的是界面参数
  let uiDiff = false; try { if (S.snapshot && S.mapRecipe) {
    const ui = recipeFrom(params(), null);
    if (String($('shapeSeed').value).trim() === '' && ui.shape === d.shape) ui.seed = d.seed; // 3.36.0 修复：种子留空时生成后会换成下一个随机种子，旧版因此总是误报「参数改过」
    uiDiff = encodeRecipe(ui) !== code;
  } } catch { /* ignore */ }
  const ok = await copyText(code);
  const btn = $('recipeCopy');
  if (btn) { btn.classList.remove('copied'); void btn.offsetWidth; btn.classList.add('copied'); clearTimeout(btn._t); btn._t = setTimeout(() => btn.classList.remove('copied'), 1600); }
  if (ok) { toast(`配方码已复制：${recipeSummary(d)}${uiDiff ? '（按当前地图的生成参数；界面上改过的参数尚未生成，未计入）' : ''}`, 'success', uiDiff ? 5600 : 4200); return code; }
  await uiChoice('配方码', `<p class="help-p">当前环境不允许写入剪贴板，请长按 / 全选下面的配方码手动复制：</p><input class="prompt-input recipe-code" type="text" readonly value="${escapeHtml(code)}" onfocus="this.select()"><p class="help-p">${escapeHtml(recipeSummary(d))}</p>`, [{ key: 'ok', label: '知道了', primary: true }]);
  return code;
}
/* 3.38.0：配方码二维码。电脑上调好的参数，手机扫一下就能拿到配方码（微信 / QQ / 系统相机扫出来是文本，复制后在 App 里「使用配方码」）。
 * 编码在本机完成（qr.js），黑码白底固定不随主题变化，保证能扫出来。 */
async function showRecipeQr() {
  if (!guard()) return;
  // 3.39.0：编码 / 绘制失败（例如未来配方码超出二维码版本 15 的 412 字节容量）时给出提示，而不是未捕获的 Promise 拒绝
  let d, code, q, n, sum;
  try { d = recipeData(); code = encodeRecipe(d); q = QRLite.encode(code); n = q.size + 8; sum = recipeSummary(d); }
  catch (e) { toast('无法生成二维码：' + (e?.message || e), 'warn', 4200); return; }
  const k = await uiChoice('配方码二维码', `<div class="qr-card"><svg class="qr-svg" viewBox="-4 -4 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="配方码二维码"><rect x="-4" y="-4" width="${n}" height="${n}" fill="#fff"/><path d="${q.path}" fill="#0b1220"/></svg></div>
    <p class="help-p qr-sum">${escapeHtml(sum)}</p>
    <p class="help-p">用手机扫码会得到一段 <code>TMX1-</code> 开头的文字，复制后在 App 里点「使用配方码」即可套用同一套参数。</p>
    <input class="prompt-input recipe-code" type="text" readonly value="${escapeHtml(code)}" aria-label="配方码" onfocus="this.select()">`,
    [{ key: 'cancel', label: '关闭' }, { key: 'copy', label: '复制配方码' }, { key: 'save', label: '保存二维码图片', primary: true }]);
  if (k === 'copy') { toast(await copyText(code) ? '配方码已复制' : '当前环境不允许写入剪贴板，请长按配方码手动复制', 'info'); return; }
  if (k !== 'save') return;
  await locked(async () => {
    try {
      const px = Math.max(6, Math.floor(640 / n)), cv = document.createElement('canvas'), side = n * px, FONT = 'system-ui,"Microsoft YaHei","PingFang SC",sans-serif';
      cv.width = side; cv.height = side + 74;
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      QRLite.draw(ctx, q, 0, 0, px);
      ctx.fillStyle = '#0b1220'; ctx.textAlign = 'center'; ctx.font = `700 20px ${FONT}`; ctx.fillText('铁锈战争地图生成器 · 配方码', side / 2, side + 14);
      ctx.fillStyle = '#4a5a70'; ctx.font = `500 15px ${FONT}`; ctx.fillText(fitText(ctx, sum, side - 40), side / 2, side + 42);
      const blob = await canvasToPng(cv); if (!blob) throw new Error('无法编码 PNG');
      beginShareBatch();
      const name = `${exportBaseName()}_qr.png`, r = await saveFile(new Uint8Array(await blob.arrayBuffer()), name, 'image/png');
      if (r.desktop) window.DesktopBridge.savedToast(r, `二维码已保存：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `二维码已保存：${r.name || name}`, 'success', 3600, r.pending ? {} : shareAction());
    } catch (e) { toast('保存二维码失败：' + e.message, 'error'); }
  });
}
async function pasteRecipe(prefill = '') {
  if (!guard()) return;
  if (!prefill) { try { if (navigator.clipboard?.readText && window.isSecureContext) { const t = await navigator.clipboard.readText(); if (RECIPE_RE.test(t)) prefill = t; } } catch { /* 无剪贴板读取权限：让用户手动粘贴 */ } }
  const p = uiChoice('使用配方码', `<p class="help-p">粘贴别人分享的配方码（以 <code>TMX1-</code> 开头）；可以连同聊天文字整段粘贴，会自动识别。</p>
    <textarea id="recipeInput" class="prompt-input recipe-input" rows="3" spellcheck="false" autocomplete="off" placeholder="TMX1-…">${escapeHtml(prefill)}</textarea>
    <div id="recipePreview" class="recipe-preview" aria-live="polite"></div>`,
  [{ key: 'cancel', label: '取消' }, { key: 'apply', label: '只套用参数' }, { key: 'gen', label: '套用并生成', primary: true }]);
  requestAnimationFrame(() => {
    const ta = $('recipeInput'), pv = $('recipePreview'); if (!ta || !pv) return;
    const show = () => {
      const r = decodeRecipe(ta.value);
      pv.dataset.state = !ta.value.trim() ? '' : r.error ? 'bad' : 'ok';
      pv.textContent = !ta.value.trim() ? '' : r.error ? r.error : `✓ ${recipeSummary(r.data)}${r.data.legacyShape ? `（旧版配方码：该地形形态的算法已在 ${r.data.legacyFrom} 更新，参数一致但轮廓会与原图不同）` : ''}`;
    };
    ta.addEventListener('input', show); show();
    if (!prefill) ta.focus({ preventScroll: true });
  });
  const k = await p;
  if (k !== 'apply' && k !== 'gen') return;
  const r = decodeRecipe($('recipeInput')?.value);
  if (r.error) { toast(r.error, 'warn', 4200); return; }
  const full = applyRecipe(r.data);
  if (!full) toast('配方码里的地形形态在当前版本中不存在，已改用经典地形', 'warn', 4200);
  else if (r.data.legacyShape) toast(`这是 ${r.data.legacyFrom} 之前的配方码：该地形形态的算法已更新，同一种子的地形轮廓会与原图不同`, 'warn', 5200);
  toast(`已套用配方：${recipeSummary(r.data)}`, 'success', 3600);
  if (k === 'gen') await generate();
}

/* ------------------------------------------------------------------ ② 实时体检徽章
 * 体检原本要手动点「地图体检」才知道分数，拖完出生点并不知道变好还是变坏。现在状态栏常驻一个健康分徽章：
 * 每次编辑后（出生点 / 队伍 / 资源 / 地形）防抖 0.9 秒，在浏览器空闲时重新评分；数字滚动到新值，并显示 ▲/▼ 涨跌，
 * 点击打开完整体检。评分复用 analyzeMap()（同一个 docCache，体检面板随后打开是瞬时的）；签名不变时不重复计算；
 * 处理中（S.locked）或页面在后台时延后。实测 1000×1000 地图单次约 0.47 秒，所以必须防抖、且只在空闲时跑。 */
const health = { timer: 0, score: null, sig: '' };
function resetHealthBadge() {
  clearTimeout(health.timer); health.score = null; health.sig = '';
  const b = $('healthBadge'); if (b) { b.hidden = true; const d = b.querySelector('.hb-delta'); if (d) { d.textContent = ''; d.dataset.dir = ''; } }
}
function queueHealthBadge(delay = 900) { clearTimeout(health.timer); health.timer = setTimeout(runHealthBadge, delay); }
function runHealthBadge() {
  const b = $('healthBadge'); if (!b) return;
  if (!S.snapshot || currentSpawns().length < 2) { b.hidden = true; return; }
  if (S.locked || document.hidden || drag) { queueHealthBadge(1200); return; }
  const idle = window.requestIdleCallback ? fn => window.requestIdleCallback(fn, { timeout: 1500 }) : fn => setTimeout(fn, 16);
  idle(() => {
    if (!S.snapshot || S.locked || currentSpawns().length < 2) { if (!S.snapshot) b.hidden = true; else queueHealthBadge(1200); return; }
    const sig = analysisSig();
    if (sig === health.sig && !b.hidden) return;
    let a = null;
    try { a = analyzeMap(); } catch (e) { console.warn('实时体检失败', e); }
    if (!a) return;
    health.sig = sig;
    const prev = health.score, diff = prev == null ? 0 : a.score - prev;
    health.score = a.score;
    const lv = a.score >= 85 ? 'ok' : a.score >= 65 ? 'warn' : 'bad';
    const wasHidden = b.hidden;
    b.hidden = false; b.dataset.level = lv;
    if (wasHidden) { b.classList.remove('enter'); void b.offsetWidth; b.classList.add('enter'); }
    animateNumber(b.querySelector('.hb-num'), a.score);
    const d = b.querySelector('.hb-delta');
    if (diff) { d.textContent = (diff > 0 ? '▲' : '▼') + Math.abs(diff); d.dataset.dir = diff > 0 ? 'up' : 'down'; d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); }
    b.title = `地图健康度 ${a.score}/100${diff ? `（较上次 ${diff > 0 ? '+' : ''}${diff}）` : ''} · 点击查看完整体检（D）`;
    b.setAttribute('aria-label', b.title);
  });
}

/* ------------------------------------------------------------------ ③ 触屏放大镜
 * 手指拖动出生点、拖线测距或画墙时，指尖正好挡住落点，只能凭感觉松手。现在在手指上方弹出一个放大 2 倍的圆镜：
 * 每帧画布渲染完后从主画布直接截取指尖周围的像素（drawImage，不重新绘制地图），叠加十字准星；
 * 靠近顶部时镜子自动翻到手指下方，左右不超出画布。只在 pointerType = touch 时出现，鼠标操作不受影响。 */
const loupe = { on: false, x: 0, y: 0 };
const LOUPE_SIZE = 124, LOUPE_ZOOM = 2;
function updateLoupe(g, e) {
  if (!g || !g.touch || g.cancelled || !g.moved || !['spawn', 'measure', 'paint', 'vertex'].includes(g.type) || pointers.size !== 1) { hideLoupe(); return; }
  const r = $('map').getBoundingClientRect();
  loupe.x = e.clientX - r.left; loupe.y = e.clientY - r.top;
  if (!loupe.on) {
    loupe.on = true;
    const el = $('loupe'); clearTimeout(el._t); el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
  }
  scheduleRender();
}
function hideLoupe() {
  if (!loupe.on) return;
  loupe.on = false;
  const el = $('loupe'); if (!el) return;
  el.classList.remove('show'); clearTimeout(el._t);
  el._t = setTimeout(() => { if (!loupe.on) el.hidden = true; }, 200);
}
function drawLoupe() {
  if (!loupe.on) return;
  const el = $('loupe'), src = $('map'); if (!el || !src) return;
  const cw = src.clientWidth || 1, ch = src.clientHeight || 1, dpr = src.width / cw;
  const px = Math.round(LOUPE_SIZE * dpr);
  if (el.width !== px) { el.width = px; el.height = px; }
  const ctx = el.getContext('2d'), half = LOUPE_SIZE / LOUPE_ZOOM / 2;
  ctx.save();
  ctx.fillStyle = canvasBg; ctx.fillRect(0, 0, px, px);
  ctx.imageSmoothingEnabled = false;
  const sx = (loupe.x - half) * dpr, sy = (loupe.y - half) * dpr, sw = half * 2 * dpr;
  try { ctx.drawImage(src, sx, sy, sw, sw, 0, 0, px, px); } catch { /* 画布尺寸为 0 */ }
  const c = px / 2, u = dpr;
  ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.moveTo(c - 14 * u, c); ctx.lineTo(c - 5 * u, c); ctx.moveTo(c + 5 * u, c); ctx.lineTo(c + 14 * u, c);
  ctx.moveTo(c, c - 14 * u); ctx.lineTo(c, c - 5 * u); ctx.moveTo(c, c + 5 * u); ctx.lineTo(c, c + 14 * u); ctx.stroke();
  ctx.lineWidth = 1.5 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(c, c, 2 * u, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  const panel = $('mapPanel').getBoundingClientRect(), mr = src.getBoundingClientRect();
  const fx = loupe.x + mr.left - panel.left, fy = loupe.y + mr.top - panel.top;
  let top = fy - LOUPE_SIZE - 44;
  const below = top < 8;
  if (below) top = fy + 44;
  const left = clamp(fx - LOUPE_SIZE / 2, 6, Math.max(6, panel.width - LOUPE_SIZE - 6));
  el.style.left = left + 'px'; el.style.top = clamp(top, 6, Math.max(6, panel.height - LOUPE_SIZE - 6)) + 'px';
  el.classList.toggle('below', below);
}

/* ------------------------------------------------------------------ ④ 专注模式（Z）
 * 大地图细调时侧栏和顶栏占掉三分之一屏幕。专注模式收起侧栏和顶栏，画布铺满；画面中心对应的地图位置保持不变
 * （由已有的 ResizeObserver → onResize 逐帧跟随，不会跳）。手机上侧栏本来就是抽屉，只收起顶栏、关闭抽屉。
 * 退出：Z / Esc / Android 返回键 / 顶部胶囊按钮。状态不持久化（下次启动总是正常布局，避免用户找不到侧栏）。
 * 注意（3.17.0 自查修复）：首版在手机上也把网格列改成「0 1fr」，而手机布局只有一列、侧栏是 fixed 抽屉不占网格，
 * 画布被挤进宽度为 0 的第一列，整屏空白。现在列宽变化只在桌面布局（> 900px）生效。 */
const focusOn = () => document.body.classList.contains('focus-mode');
function setFocusMode(on, { quiet = false } = {}) {
  on = !!on;
  if (focusOn() === on) return;
  if (on) { closeDrawer(); closeThemeMenu(); closeOrientMenu(); }
  const body = document.body;
  body.classList.add('focus-anim'); clearTimeout(setFocusMode._t);
  setFocusMode._t = setTimeout(() => body.classList.remove('focus-anim'), 420);
  body.classList.toggle('focus-mode', on);
  const b = $('focusBtn'); if (b) { b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
  if (!quiet) setStatus(on ? '专注模式：按 Z 或 Esc 退出' : '已退出专注模式');
}

/* ------------------------------------------------------------------ ⑤ 当前视图截图
 * 「小地图 PNG」和「海报」都是整张地图的固定样式；讨论某个局部（「这条路线太近了」「这里卡住了」）时需要的是
 * 「我现在看到的画面」：当前缩放与位置，连同已开启的领地 / 接敌路线 / 测距 / 近家范围等图层。直接复制主画布像素，
 * 动态主题下透明的空白处补上底色，右下角加水印（地图名 · 尺寸 · 版本），保存方式与海报相同（Android 可「分享」）。 */
async function saveViewShot() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  if (!guard()) return;
  const src = $('map');
  hoverCell = null; renderMap(); // 同步画一帧最新画面（去掉鼠标悬停格）
  const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  const ctx = cv.getContext('2d'), dpr = src.width / Math.max(1, src.clientWidth);
  ctx.fillStyle = canvasBg; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.drawImage(src, 0, 0);
  const [rows, cols] = dims();
  const mark = `${sanitizeName($('mapName').value) || '未命名地图'} · ${cols}×${rows} · 出生点 ${currentSpawns().length} · TMX MapForge v${APP_VERSION}`;
  // 3.19.0：窄屏（手机竖屏）上水印可能比画布还宽，左边被裁掉；按可用宽度缩小字号，仍放不下再截断
  let fs = 12 * dpr;
  ctx.font = `600 ${Math.round(fs)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const maxW = cv.width - 36 * dpr;
  if (ctx.measureText(mark).width > maxW) { fs = Math.max(8 * dpr, fs * maxW / ctx.measureText(mark).width); ctx.font = `600 ${Math.round(fs)}px system-ui, -apple-system, "Segoe UI", sans-serif`; }
  const markText = fitText(ctx, mark, maxW);
  const tw = ctx.measureText(markText).width, pad = 8 * dpr, h = 24 * dpr, x = cv.width - tw - pad * 2 - 10 * dpr, y = cv.height - h - 10 * dpr;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRectPath(ctx, x, y, tw + pad * 2, h, 8 * dpr); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.textBaseline = 'middle'; ctx.fillText(markText, x + pad, y + h / 2);
  const panel = $('mapPanel'); panel.classList.remove('shot-flash'); void panel.offsetWidth; panel.classList.add('shot-flash');
  setTimeout(() => panel.classList.remove('shot-flash'), 600);
  const blob = await canvasToPng(cv);
  if (!blob) { toast('截图失败：无法编码 PNG', 'error'); return; }
  const bytes = new Uint8Array(await blob.arrayBuffer()), name = `${exportBaseName()}_view_${stamp()}.png`;
  await locked(async () => {
    try {
      beginShareBatch();
      const r = await saveFile(bytes, name, 'image/png');
      if (r.desktop) window.DesktopBridge.savedToast(r, `视图截图已保存：${r.name}`);
      else toast(r.pending ? '等待存储权限授予后自动保存' : `视图截图已保存：${r.name || name}（${cv.width}×${cv.height}）`, 'success', 3600, r.pending ? {} : shareAction());
    } catch (e) { toast('保存截图失败：' + e.message, 'error'); }
  });
}

/* ================================================================== 3.19.0 新功能 */
const reduceMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ ① 对称检查图层（Y）
 * 做图时最常见的「不公平」来源不是算法，而是手工改动：画笔补了一段墙、拖了一个出生点、补了几个资源点，只改了一边。
 * 对称地图上肉眼很难发现这种单边差异。本图层逐格把地形与它的镜像位置比较，把不一致处按严重程度着色：
 *   红 = 一边是陆地、一边是水域；橙 = 一边有墙体 / 悬崖、另一边没有。高度层级不参与比较（引擎的高度本来就是噪声生成、并不对称），并用形态学开运算滤掉 1～2 格宽的边缘误差。
 * 同时画出对称轴，并把「找不到镜像对应点」的出生点 / 资源点圈出来（容差 2 格）。镜像模式取地图自身的
 * meta.mirroring（引擎生成的地图来自参数，导入的地图来自 detectSymmetry 自动识别）；不对称的地图不做检查。
 * 结果按 analysisSig()（快照 + 悬崖 + 出生点 + 资源点）缓存：地形 / 出生点 / 资源每次变化都会重新计算。
 * 2000×2000 的地图单次约 0.1 秒，图层用 ≤1024 像素的降采样画布绘制（块内取最严重的等级）。 */
const SYM_TOL = 2;
const SYM_COLORS = { 3: [255, 77, 94, 210], 2: [255, 159, 67, 190] };
let symCache = null, symTimer = 0, symFade = 0;
function symmetryModeOf(s = S.snapshot) {
  const m = s?.meta?.mirroring, [rows, cols] = dimsOf(s);
  if (!SYMMETRY_MODES.has(m) || m === 'none') return null;
  if ((m === 'diagonal1' || m === 'diagonal2') && rows !== cols) return null;
  return m;
}
/** 该镜像模式下的全部变换（index → 镜像 index） */
function symTransforms(mode, rows, cols) {
  const H = k => { const r = (k / cols) | 0, c = k - r * cols; return (rows - 1 - r) * cols + c; };
  const V = k => { const r = (k / cols) | 0, c = k - r * cols; return r * cols + (cols - 1 - c); };
  const R = k => rows * cols - 1 - k;
  const D1 = k => { const r = (k / cols) | 0, c = k - r * cols; return c * cols + r; };
  const D2 = k => { const r = (k / cols) | 0, c = k - r * cols; return (cols - 1 - c) * cols + (rows - 1 - r); };
  return { horizontal: [H], vertical: [V], both: [H, V, R], diagonal1: [D1], diagonal2: [D2] }[mode] || [];
}
function analyzeSymmetry(s = S.snapshot) {
  const mode = symmetryModeOf(s);
  /* 3.40.0 修复：换成不对称的地图时要清掉旧结果。旧版留着上一张图的缓存，图层会把旧地图的对称轴和红色差异块画到新地图上，
   * 而且缓存签名永远对不上，每 120ms 重算并重绘一次，直到关闭图层。 */
  if (!s || !mode) { if (s === S.snapshot) symCache = null; return { mode: null }; }
  const sig = analysisSig(s) + '|' + mode;
  if (symCache && symCache.sig === sig) return symCache.result;
  const h = terrainMatrix(s); if (!h?.data) return { mode: null };
  const [rows, cols] = dimsOf(s), n = rows * cols, hd = h.data;
  const wm = getMatrix('wall_matrix', s), cm = getMatrix('cliff_mask', s);
  const wd = wm?.data && (s?.meta?.hill_drawing_mode || 'brush') !== 'polygon' && wm.shape?.[0] === rows && wm.shape?.[1] === cols ? wm.data : null;
  const cd = cm?.data && cm.shape?.[0] === rows && cm.shape?.[1] === cols ? cm.data : null;
  const blocked = k => (wd && wd[k] === 1) || (cd && cd[k]) ? 1 : 0;
  /* 实测：引擎的「对称」只作用于海岸线模板与出生点 / 资源，高度层级是噪声生成的（约 1/3 的格子与镜像不同），
   * 海岸线经过平滑后也有约 1～2% 的格子在边缘差一格。逐格比较会把每张地图都标满，所以：
   *   · 不比较高度层级，只比较「陆地 / 水域」和「墙体 / 悬崖」；
   *   · 对差异做形态学开运算（3×3 先腐蚀再膨胀）：1～2 格宽的细带（引擎平滑的边缘误差）被消掉，
   *     成片的单边差异（手工补墙、改地形、导入后修改）保留下来并恢复原来的形状。 */
  const raw = new Uint8Array(n), tf = symTransforms(mode, rows, cols);
  for (let k = 0; k < n; k++) {
    let v = 0;
    const land = hd[k] > 0, wall = blocked(k);
    for (const t of tf) {
      const j = t(k);
      if (j === k) continue;
      if ((hd[j] > 0) !== land) { v = 3; break; }
      if (blocked(j) !== wall) v = 2;
    }
    raw[k] = v;
  }
  const core = new Uint8Array(n);
  for (let r = 1; r < rows - 1; r++) for (let c = 1; c < cols - 1; c++) {
    const k = r * cols + c; if (!raw[k]) continue;
    let all = true;
    for (let dr = -1; dr <= 1 && all; dr++) for (let dc = -1; dc <= 1; dc++) if (!raw[k + dr * cols + dc]) { all = false; break; }
    if (all) core[k] = 1;
  }
  const sev = new Uint8Array(n), cnt = [0, 0, 0, 0];
  for (let r = 1; r < rows - 1; r++) for (let c = 1; c < cols - 1; c++) {
    if (!core[r * cols + c]) continue;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const j = (r + dr) * cols + c + dc; if (!sev[j]) { sev[j] = raw[j]; cnt[raw[j]]++; } }
  }
  let first = sev.findIndex(v => v === 3);
  if (first < 0) first = sev.findIndex(v => v > 0);
  // 出生点 / 资源点：每个镜像位置附近（容差 SYM_TOL 格）都应有对应点
  const unmatched = (list, tol) => {
    const out = [];
    list.forEach((p, i) => {
      const imgs = mirrorPoint(p, mode, rows, cols);
      if (imgs.some(q => !list.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) <= tol))) out.push(i);
    });
    return out;
  };
  const spawns = currentSpawns(), res = s.resource_positions || [];
  const spawnsOff = unmatched(spawns, SYM_TOL), resOff = unmatched(res, SYM_TOL).map(i => res[i]);
  // 降采样画布（块内取最严重的等级）
  const scale = Math.max(1, Math.ceil(Math.max(rows, cols) / 1024)), W = Math.ceil(cols / scale), Hh = Math.ceil(rows / scale);
  let canvas = null;
  if (cnt[2] + cnt[3] > 0) {
    const blk = scale > 1 ? new Uint8Array(W * Hh) : sev;
    if (scale > 1) for (let k = 0; k < n; k++) if (sev[k]) { const r = (k / cols) | 0, c = k - r * cols, b = ((r / scale) | 0) * W + ((c / scale) | 0); if (sev[k] > blk[b]) blk[b] = sev[k]; }
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = Hh;
    const ctx = canvas.getContext('2d'), img = ctx.createImageData(W, Hh), d = img.data;
    for (let b = 0; b < blk.length; b++) { const col = SYM_COLORS[blk[b]]; if (!col) continue; d.set(col, b * 4); }
    ctx.putImageData(img, 0, 0);
  }
  const land = hd.reduce((a, v) => a + (v > 0 ? 1 : 0), 0) || 1;
  const result = {
    mode, rows, cols, scale, canvas, counts: { land: cnt[3], wall: cnt[2] },
    pct: { land: cnt[3] / n, wall: cnt[2] / land },
    spawnsOff, resOff, first: first >= 0 ? [(first / cols) | 0, first % cols] : null,
    clean: !cnt[3] && !cnt[2] && !spawnsOff.length && !resOff.length
  };
  if (s === S.snapshot) symCache = { sig, result };
  return result;
}
function symmetrySummary(r) {
  if (!r?.mode) return '当前地图不是对称地图，无需对称检查';
  if (r.clean) return `对称检查（${MIRROR_LABELS[r.mode]}）：地形、出生点与资源点完全对称 ✓`;
  const parts = [];
  if (r.counts.land) parts.push(`陆地 / 水域不一致 ${r.counts.land} 格`);
  if (r.counts.wall) parts.push(`墙体 / 悬崖不一致 ${r.counts.wall} 格`);
  if (r.spawnsOff.length) parts.push(`${r.spawnsOff.length} 个出生点无镜像`);
  if (r.resOff.length) parts.push(`${r.resOff.length} 个资源点无镜像`);
  return `对称检查（${MIRROR_LABELS[r.mode]}）：${parts.join(' · ')}`;
}
function setSymmetryLayer(on, { quiet = false } = {}) {
  S.layers.symmetry = !!on;
  $('layerSymmetry')?.classList.toggle('active', S.layers.symmetry);
  syncLayerAria('layerSymmetry');
  $('mapPanel')?.classList.toggle('sym-on', S.layers.symmetry);
  if (on) {
    symFade = performance.now();
    if (!S.snapshot) { if (!quiet) toast('生成地图后即可检查对称性', 'info'); }
    else if (!quiet) {
      let r = null; try { r = analyzeSymmetry(); } catch (e) { console.warn('对称检查失败', e); }
      const msg = symmetrySummary(r);
      setStatus(msg);
      const where = r?.spawnsOff?.length ? (() => { const q = currentSpawns()[r.spawnsOff[0]]; return q ? [q[0], q[1]] : null; })() : (r?.first || (r?.resOff?.[0] ? [...r.resOff[0]] : null));
      toast(msg, r?.mode ? (r.clean ? 'success' : 'warn') : 'info', 4600,
        r?.mode && r.spawnsOff?.length ? { action: { label: '补齐镜像', fn: () => repairSpawnSymmetry() } } // 3.20.0
          : r?.mode && !r.clean && where ? { action: { label: '定位', fn: () => flyToCell(where[0], where[1]) } } : {});
    }
  }
  scheduleRender();
}
function drawSymmetry(ctx, rows, cols, fadeK) {
  if (!S.layers.symmetry || !S.snapshot) return false;
  const sig = analysisSig() + '|' + symmetryModeOf();
  if (!symCache || symCache.snap !== snapId(S.snapshot)) { try { analyzeSymmetry(); } catch (e) { console.warn(e); } if (symCache) symCache.snap = snapId(S.snapshot); }
  else if (symCache.sig !== sig) { if (!symTimer) symTimer = setTimeout(() => { symTimer = 0; try { analyzeSymmetry(); if (symCache) symCache.snap = snapId(S.snapshot); } catch (e) { console.warn(e); } scheduleRender(); }, 120); }
  const r = symCache?.result; if (!r?.mode) return false;
  const k = clamp((performance.now() - symFade) / 420, 0, 1), z = S.view.zoom, x0 = S.view.x, y0 = S.view.y;
  ctx.save(); ctx.globalAlpha = (0.3 + 0.7 * k) * fadeK;
  if (r.canvas) {
    ctx.beginPath(); ctx.rect(x0, y0, cols * z, rows * z); ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(r.canvas, x0, y0, r.canvas.width * r.scale * z, r.canvas.height * r.scale * z);
  }
  // 对称轴（虚线 + 柔光）
  const W = cols * z, H = rows * z, axes = [];
  if (r.mode === 'horizontal' || r.mode === 'both') axes.push([x0, y0 + H / 2, x0 + W, y0 + H / 2]);
  if (r.mode === 'vertical' || r.mode === 'both') axes.push([x0 + W / 2, y0, x0 + W / 2, y0 + H]);
  if (r.mode === 'diagonal1') axes.push([x0, y0, x0 + W, y0 + H]);
  if (r.mode === 'diagonal2') axes.push([x0 + W, y0, x0, y0 + H]);
  ctx.setLineDash([10, 7]); ctx.lineDashOffset = -k * 34;
  for (const [ax, ay, bx, by] of axes) {
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(184,140,255,.95)'; ctx.stroke();
  }
  ctx.setLineDash([]);
  // 无镜像对应点的出生点 / 资源点：品红虚线圈
  const ring = (rr, cc, rad) => { const [sx, sy] = toScreen(rr, cc); ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.stroke(); };
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff5bd1'; ctx.setLineDash([5, 4]);
  const sp = currentSpawns();
  r.spawnsOff.forEach(i => { const q = sp[i]; if (q) ring(q[0], q[1], Math.max(12, spawnRadius() + 9)); });
  r.resOff.forEach(q => ring(q[0], q[1], Math.max(9, 2.6 * z)));
  ctx.restore();
  return k < 1;
}
/** 平滑飞到某一格（用于「定位」） */
function flyToCell(r, c, zoom) {
  const rect = $('map').getBoundingClientRect(), [rows, cols] = dims();
  if (!rows || !cols) return;
  const z = zoom || clamp(Math.min(rect.width, rect.height) / 48, S.view.zoom, 40);
  flyViewTo(rect.width / 2 - (c + 0.5) * z, rect.height / 2 - (r + 0.5) * z, z);
  pingCell(r, c);
}
/* 3.38.0：飞到某个坐标后用两圈收拢的光环标出落点，不必在画面中央自己找 */
const ping = { r: 0, c: 0, t0: 0 }, PING_MS = 1500;
function pingCell(r, c) { ping.r = r; ping.c = c; ping.t0 = performance.now(); scheduleRender(); }
function drawPing(ctx, now) {
  if (!ping.t0) return false;
  const k = (now - ping.t0) / PING_MS; if (k >= 1 || !validCell({ row: ping.r, col: ping.c })) { ping.t0 = 0; return false; }
  const [x, y] = toScreen(ping.r, ping.c), z = S.view.zoom, calm = reduceMotion();
  ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
  for (const d of calm ? [1] : [0, 0.22]) {
    const e = calm ? 1 : 1 - Math.pow(1 - clamp((k - d) / 0.45, 0, 1), 3), R = Math.max(9, z * 0.9) + (1 - e) * 60;
    if (!calm && k < d) continue;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd45c'; ctx.stroke();
  }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(S.view.x + ping.c * z, S.view.y + ping.r * z, Math.max(3, z), Math.max(3, z));
  ctx.restore(); return true;
}
/** 3.19.0：「跃迁式」相机：距离较远时先略微拉远、再推近到目标（类似地图应用的飞行定位），近距离时退化为普通缓动 */
function flyViewTo(x, y, zoom, dur = 520) {
  if (reduceMotion()) { cancelAnimationFrame(viewAnim); S.view.zoom = zoom; S.view.x = x; S.view.y = y; S.view.fitted = false; scheduleRender(); return; }
  cancelAnimationFrame(viewAnim);
  const rect = $('map').getBoundingClientRect(), cx = rect.width / 2, cy = rect.height / 2;
  const from = { ...S.view }, t0 = performance.now();
  // 以「屏幕中心对应的地图坐标」插值，再按当前缩放换算回平移量，避免缩放与平移叠加时画面先甩出去再回来
  const u0 = (cx - from.x) / from.zoom, v0 = (cy - from.y) / from.zoom, u1 = (cx - x) / zoom, v1 = (cy - y) / zoom;
  const travel = Math.hypot(u1 - u0, v1 - v0) * Math.min(from.zoom, zoom) / Math.max(1, Math.min(rect.width, rect.height));
  const hop = clamp(travel * 0.35, 0, 0.45); // 远距离时中途最多拉远 45%
  S.view.fitted = false;
  const tick = now => {
    const t = Math.min(1, (now - t0) / dur), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const zl = Math.exp(Math.log(from.zoom) + (Math.log(zoom) - Math.log(from.zoom)) * e) * (1 - hop * Math.sin(Math.PI * t));
    const u = u0 + (u1 - u0) * e, v = v0 + (v1 - v0) * e;
    S.view.zoom = zl; S.view.x = cx - u * zl; S.view.y = cy - v * zl;
    renderMap();
    if (t < 1) viewAnim = requestAnimationFrame(tick);
  };
  viewAnim = requestAnimationFrame(tick);
}

/* ------------------------------------------------------------------ ② 出生点巡视（, / . 键 · 画布右侧按钮 · 命令面板）
 * 检查一张 10～50 人的地图时，要一个个点出生点、缩放、看周边，再去体检里对照数据。巡视模式下按「.」飞到下一个、
 * 「,」回到上一个：相机以跃迁动画飞过去并放大到合适的观察尺度，顶部弹出「玩家卡片」，显示该玩家的队伍、领地占比、
 * 领地内资源、最近资源距离与接敌距离（与体检同一份数据），明显偏离的项会标黄提醒。卡片上也有 ‹ › 按钮。 */
const tour = { on: false };
function tourSpawn(dir = 1) {
  const sp = currentSpawns();
  if (!S.snapshot || !sp.length) { toast(S.snapshot ? '当前地图没有出生点' : '请先生成或导入地图', 'warn'); return; }
  const cur = S.selectedSpawn;
  const i = cur < 0 || cur >= sp.length ? (dir > 0 ? 0 : sp.length - 1) : (cur + dir + sp.length) % sp.length;
  tour.on = true;
  $('tourBtn')?.classList.add('touring'); $('mapPanel')?.classList.add('touring');
  selectSpawn(i, 'tour');
}
function closeSpawnCard() {
  $('tourBtn')?.classList.remove('touring'); $('mapPanel')?.classList.remove('touring');
  const el = $('spawnCard'); if (!el || el.hidden) { tour.on = false; return false; }
  tour.on = false;
  el.classList.remove('show'); clearTimeout(el._t);
  el._t = setTimeout(() => { if (!tour.on) el.hidden = true; }, 220);
  return true;
}
/** 每位玩家的对比数据（体检卡片与巡视卡片共用） */
function playerRows(a) {
  if (!a || a.n < 1) return [];
  const owned = Math.max(1, a.terr.owned), n = a.n;
  const near = a.res.nearest.filter(Number.isFinite).sort((x, y) => x - y), nearMed = near[Math.floor(near.length / 2)] || 0;
  const minDim = Math.min(a.rows, a.cols);
  return Array.from({ length: n }, (_, i) => {
    const rush = a.rush?.list?.[i]?.d, terr = a.terr.counts[i] / owned, nr = a.res.nearest[i];
    return {
      i, team: a.teams[i], terr, res: a.res.perSpawn[i] || 0, near: nr, rush: Number.isFinite(rush) ? rush : null,
      flags: {
        terr: n >= 2 && a.terr.owned > 0 && terr < 0.75 / n, // 与体检结论同一口径：低于平均值的 75% 即提示
        near: n >= 3 && Number.isFinite(nr) && nr > Math.max(nearMed * 2, minDim * 0.22),
        rush: !!a.rush?.front?.includes(i),
        stuck: !!a.conn?.stuck?.includes(i)
      }
    };
  });
}
const fmtCells = v => v == null || !Number.isFinite(v) ? '—' : `${Math.round(v)} 格`;
function playerReportLines(a) {
  const rows = playerRows(a); if (rows.length < 2) return [];
  return ['', '玩家对比：', ...rows.map(r => `  玩家 ${String(r.i + 1).padStart(2)}（${teamLabel(r.team)}）领地 ${pct(r.terr)} · 领地内资源 ${r.res} · 最近资源 ${fmtCells(r.near)} · 接敌 ${fmtCells(r.rush)}${Object.values(r.flags).some(Boolean) ? '  ⚠' : ''}`)];
}
function playersHtml(a) {
  const rows = playerRows(a); if (rows.length < 2) return '';
  const maxT = Math.max(...rows.map(r => r.terr), 1e-6), maxR = Math.max(...rows.map(r => r.res), 1), maxN = Math.max(...rows.map(r => Number.isFinite(r.near) ? r.near : 0), 1), maxK = Math.max(...rows.map(r => r.rush || 0), 1);
  const bar = (v, max, flag, txt) => `<span class="pc${flag ? ' flag' : ''}"><i style="--w:${Math.max(4, Math.round((v || 0) / max * 100))}%"></i><em>${txt}</em></span>`;
  const body = rows.map((r, k) => `<button type="button" class="pr team-${r.team}" data-spawn="${r.i}" style="--d:${Math.min(k, 24) * 28}ms" title="点击飞到玩家 ${r.i + 1}">
      <span class="pn"${r.team[0] === 'P' ? ` style="--tc:${teamColor(r.team)}"` : ''}><b>${r.i + 1}</b><small>${r.team[0] === 'P' ? 'FFA' : r.team}</small></span>
      ${bar(r.terr, maxT, r.flags.terr || r.flags.stuck, pct(r.terr))}${bar(r.res, maxR, false, String(r.res))}${bar(Number.isFinite(r.near) ? r.near : 0, maxN, r.flags.near, fmtCells(r.near))}${bar(r.rush || 0, maxK, r.flags.rush, fmtCells(r.rush))}
    </button>`).join('');
  const flagged = rows.filter(r => Object.values(r.flags).some(Boolean)).length;
  return `<details class="doc-players"${rows.length <= 12 ? ' open' : ''}><summary><b>玩家对比</b><small>${rows.length} 位玩家${flagged ? ` · <em>${flagged} 位有偏差</em>` : ' · 无明显偏差'} · 点击一行飞到该玩家</small></summary>
    <div class="pt"><div class="ph"><span>玩家</span><span>领地</span><span>领地资源</span><span>最近资源</span><span>接敌</span></div>${body}</div></details>`;
}
function renderSpawnCard(i) {
  const el = $('spawnCard'); if (!el) return;
  const sp = currentSpawns(), q = sp[i];
  if (!tour.on || !q) { closeSpawnCard(); return; }
  let a = null; try { a = analyzeMap(); } catch (e) { console.warn('巡视卡片体检失败', e); }
  const r = a ? playerRows(a)[i] : null, team = r?.team || teamOf(q, i);
  const stat = (lab, v, flag, tip) => `<span class="sc-stat${flag ? ' flag' : ''}"${tip ? ` title="${tip}"` : ''}><b>${v}</b><small>${lab}</small></span>`;
  el.dataset.team = team[0] === 'P' ? 'P' : team;
  el.style.setProperty('--tc', teamColor(team));
  el.innerHTML = `<button type="button" class="sc-nav" data-dir="-1" aria-label="上一个出生点（,）"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
    <div class="sc-main"><div class="sc-head"><span class="sc-dot"></span><b>玩家 ${i + 1}</b><small>/ ${sp.length} · ${team[0] === 'P' ? '自由混战' : team + ' 队'} · (${q[0] + 1}, ${q[1] + 1})</small></div>
    <div class="sc-stats">${r ? stat('领地', pct(r.terr), r.flags.terr, '按行走距离划分的地盘占比') + stat('领地资源', r.res, false, '归属该玩家的资源点数量') + stat('最近资源', fmtCells(r.near), r.flags.near, '到最近资源点的直线距离') + stat('接敌', fmtCells(r.rush), r.flags.rush, '走到最近敌人的距离') : '<span class="sc-stat"><small>体检数据不可用</small></span>'}</div></div>
    <button type="button" class="sc-nav" data-dir="1" aria-label="下一个出生点（.）"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
    <button type="button" class="sc-close" aria-label="关闭玩家卡片">✕</button>`;
  el.querySelectorAll('.sc-nav').forEach(b => { b.onclick = () => tourSpawn(Number(b.dataset.dir)); });
  el.querySelector('.sc-close').onclick = () => { closeSpawnCard(); selectSpawn(-1); };
  if (el.hidden) { el.hidden = false; requestAnimationFrame(() => el.classList.add('show')); }
  else { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
  clearTimeout(el._t);
}

/* ------------------------------------------------------------------ ③ 按钮涟漪反馈
 * 主按钮 / 悬浮按钮 / 图层开关 / 画布工具按下时，从手指位置扩散一圈涟漪，触屏上能明确感到「按到了」。
 * 涟漪画在按钮内一个独立的裁剪层里（不改变按钮自身的 overflow，避免裁掉按钮上的角标 / 光晕），系统减少动态效果时不显示。 */
const RIPPLE_SEL = 'button.primary,button.primary-soft,.tune-btn,.fab,.chip,.tool-palette button,.map-controls button,.mode-tabs button,.sc-nav';
function bindRipples() {
  document.addEventListener('pointerdown', e => {
    if (e.button > 0 || reduceMotion()) return;
    const b = e.target.closest?.(RIPPLE_SEL); if (!b || b.disabled) return;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    let box = b.querySelector(':scope > .ripple-box');
    if (!box) { box = document.createElement('span'); box.className = 'ripple-box'; box.setAttribute('aria-hidden', 'true'); b.appendChild(box); }
    const r = b.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
    const dot = document.createElement('i');
    dot.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    box.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
    setTimeout(() => dot.remove(), 900);
  }, { passive: true });
  // 图层开关切换时的「弹跳」反馈
  document.addEventListener('click', e => {
    const c = e.target.closest?.('.layer-row .chip'); if (!c || reduceMotion()) return;
    c.classList.remove('toggled'); void c.offsetWidth; c.classList.add('toggled');
  });
}

/* ================================================================== 3.20.0 新功能 */

/* ------------------------------------------------------------------ ① 公平度一键微调（O · 公平度卡片「一键微调」· 命令面板）
 * 「智能重新布置」是推倒重来；而手工摆好的布局往往只差一点：某两个点挨得近、某个点贴边。微调在当前布局附近做局部搜索：
 *   · 把出生点按「谁是谁的镜像」分组（复用近家资源的 groupSpawnOrbits）：每组只移动第一个点，其余成员按各自的翻转方式
 *     （水平 / 垂直 / 双轴 / 两条对角线）同步移动，所以对称地图微调后仍然严格对称；落单的点独立移动；
 *   · 爬山法：每轮对每组尝试若干个随机偏移（半径从地图短边的 8% 逐轮收缩到 2 格），只接受让公平度（未取整的 raw 值，
 *     两队 / FFA 各用自己的口径）变高的移动；
 *   · 硬约束：新位置必须通过 spawnCellValid（陆地、墙线 / 悬崖 / 物品距离），与其他出生点保持最小间距，
 *     且「近家资源」范围内的资源点数量不少于移动前（不破坏 3.9.0 的近家资源保证）；
 *   · 出生点编号不变（只改坐标），整个操作是一步，可撤销；移动过程用 520ms 补间动画展示。 */
let spawnTween = null;
function spawnTweenPositions(p) {
  const t = spawnTween; if (!t) return null;
  const k = (performance.now() - t.t0) / t.dur;
  if (k >= 1 || t.from.length !== p.length) { spawnTween = null; return null; }
  const e = 1 - Math.pow(1 - k, 3);
  return p.map((q, i) => [t.from[i][0] + (q[0] - t.from[i][0]) * e, t.from[i][1] + (q[1] - t.from[i][1]) * e]);
}
function startSpawnTween(from) { if (!reduceMotion()) { spawnTween = { from: from.map(p => [...p]), t0: performance.now(), dur: 520 }; scheduleRender(); } }
function nearResCount(p, res) {
  const { min, max } = S.nearRes || NEAR_RES_DEFAULTS;
  let n = 0; for (const q of res) { const d = dist2(p, q); if (d >= min - 0.5 && d <= max + 0.5) n++; }
  return n;
}
/** 按地图自身的对称模式把出生点分成镜像组（容差 2.5 格）。每组 [{ idx, flip }]，flip 为相对首个成员的翻转方式（RESOURCE_FLIPS 的键）。
 * 不用 groupSpawnOrbits 的原因：它要求坐标严格相等，手工拖动 / 取整造成的 1 格偏差会让镜像组散开，微调后对称被破坏。
 * 这里容差配对，而移动时按翻转公式精确计算成员位置——微调后的布局反而是「严格」对称的。 */
const MODE_FLIPS = { horizontal: ['h', 'v'], vertical: ['h', 'v'], both: ['h', 'v', 'b'], diagonal1: ['d1'], diagonal2: ['d2'] };
function mirrorGroups(list, rows, cols) {
  const mode = effectiveSpawnMode(S.snapshot?.meta?.mirroring || $('mirror').value);
  const keys = MODE_FLIPS[mode] || [], used = new Array(list.length).fill(false), groups = [];
  // 只保留该模式真正对应的翻转：用「把首点翻过去后是否等于 mirrorPoint 给出的镜像」来确认，避免 h / v 命名约定不一致
  const imgs0 = p => mirrorPoint(p, mode, rows, cols).map(keyOf);
  for (let i = 0; i < list.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const g = [{ idx: i, flip: null }], want = new Set(imgs0(list[i]));
    for (const k of keys) {
      const q = RESOURCE_FLIPS[k](list[i][0], list[i][1], rows, cols);
      if (!want.has(keyOf(q)) || (q[0] === list[i][0] && q[1] === list[i][1])) continue;
      let bj = -1, bd = 2.5;
      for (let j = 0; j < list.length; j++) if (!used[j]) { const d = dist2(list[j], q); if (d <= bd) { bd = d; bj = j; } }
      if (bj >= 0) { used[bj] = true; g.push({ idx: bj, flip: k }); }
    }
    groups.push(g);
  }
  return groups;
}
/* 搜索半径：起始为短边的 25%，某一轮有成功的移动就保持半径（还在「赶路」），没有才收缩 ×0.72。
 * 实测（6 张挤压过的 220×220 XY 对称 FFA 地图，各取 4 次中最好）：起始 15% 且每轮收缩时 81/84/68/74/88/76；
 * 现方案 81/95/97/95/94/76。15% 的方案在第 3 张图上一步都走不动——中心周围 15% 半径内全是水域，所有候选都不合法。 */
function optimizeSpawnLayout(start, { rounds = 10, tries = 14, seed = 1, r0 = 0.25, adaptive = true } = {}) {
  const s = S.snapshot, [rows, cols] = dimsOf(s), minDim = Math.min(rows, cols);
  const groups = mirrorGroups(start, rows, cols), rng = seededRng(seed);
  // 评估次数预算 2400：≤30 人时每轮每组 14 次不受影响；100 人时自动降到每组约 4～5 次，单次耗时约 1 秒（未设预算时约 3.4 秒，界面卡顿）
  tries = clamp(Math.floor(2400 / Math.max(1, groups.length * rounds)), 4, tries);
  const res = s.resource_positions || [], guardNear = !!(S.nearRes?.enabled && res.length);
  const sep = Math.max(4, minDim * 0.03), target = Math.max(4, Math.sqrt(rows * cols / start.length) * 0.62);
  // 目标函数 = 公平度（未取整）+ 「每个人到最近邻居的间距」的平滑项。只看公平度时，分数由最近的那一对决定，
  // 移动其他点不改变分数，爬山会卡在平台上；平滑项让「把所有人都拉开一点」也算进步。最终是否采用仍以公平度本身为准。
  const teams = isFFA() ? null : start.map((q, i) => teamOf(q, i)); // 3.36.0：微调只改位置，队伍固定为微调前的分配
  const obj = list => {
    const f = spawnFairness(list, s, teams).raw ?? 0;
    let soft = 0;
    for (let i = 0; i < list.length; i++) { let d = Infinity; for (let j = 0; j < list.length; j++) if (j !== i) d = Math.min(d, dist2(list[i], list[j])); soft += Math.min(1, d / target); }
    return f + 6 * soft / list.length;
  };
  let cur = start.map(p => [...p]), best = obj(cur), radius = Math.max(3, Math.round(minDim * r0));
  const movedIdx = new Set();
  let improved = false;
  for (let round = 0; round < rounds; round++) {
    for (const g of groups) {
      const rep = cur[g[0].idx];
      for (let k = 0; k < tries; k++) {
        const a = rng() * Math.PI * 2, d = radius * (0.25 + 0.75 * rng());
        const q = [Math.round(rep[0] + Math.sin(a) * d), Math.round(rep[1] + Math.cos(a) * d)];
        const pts = g.map(m => m.flip ? RESOURCE_FLIPS[m.flip](q[0], q[1], rows, cols) : q);
        if (!pts.every(p => spawnCellValid(s, p[0], p[1]))) continue;
        const cand = cur.slice();
        g.forEach((m, j) => { cand[m.idx] = pts[j]; });
        let ok = true;
        for (const m of g) { for (let i = 0; i < cand.length && ok; i++) if (i !== m.idx && dist2(cand[i], cand[m.idx]) < sep) ok = false; if (!ok) break; }
        if (!ok) continue;
        if (guardNear) for (const m of g) { const need = Math.min(S.nearRes.perSpawn, nearResCount(start[m.idx], res)); if (nearResCount(cand[m.idx], res) < need) { ok = false; break; } }
        if (!ok) continue;
        const v = obj(cand);
        if (v > best + 1e-6) { best = v; cur = cand; g.forEach(m => movedIdx.add(m.idx)); improved = true; }
      }
    }
    if (!adaptive || !improved) radius = Math.max(2, Math.round(radius * 0.72));
    improved = false;
  }
  return { list: cur, raw: spawnFairness(cur, s, teams).raw, moves: movedIdx.size, groups: groups.length, teams };
}
async function tuneFairness() {
  if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; }
  const start = currentSpawns();
  if (start.length < 2) { toast('至少需要 2 个出生点', 'warn'); return; }
  if (!guard()) return;
  const f0 = spawnFairness(start);
  /* 3.38.0 修复：旧版只盖了忙碌遮罩、没有加锁，快捷键仍然有效。微调期间按 Delete 删掉一个出生点，算完后整份旧列表写回，
   * 删掉的出生点又回来了；连按两次 O 会同时跑两轮。 */
  S.locked = true;
  busy(true, '正在微调出生点位置…', '', null, { cancellable: false });
  await sleep(30); // 让忙碌提示先画出来
  // 多起点：爬山结果对随机种子很敏感（实测同一布局单次 75～93 不等），取多次中最好的一次。
  // 起点数按人数自适应：≤30 人 4 次（每次约 10～40ms），≤60 人 2 次，100 人 1 次（约 0.7 秒）。
  const starts = start.length <= 30 ? 4 : start.length <= 60 ? 2 : 1, seed0 = hashSeed(start.length, Date.now() & 0xffff, f0.score);
  let r = null;
  try {
    for (let k = 0; k < starts; k++) {
      const x = optimizeSpawnLayout(start, { seed: seed0 + k * 7919 });
      if (!r || x.raw > r.raw) r = x;
      await sleep(0); // 每次之间让出主线程，忙碌提示保持流畅
    }
  } finally { busy(false); S.locked = false; }
  const f1 = spawnFairness(r.list, S.snapshot, r.teams);
  if (!r.moves || f1.raw <= f0.raw + 0.05) { toast(`当前布局已接近最优（公平度 ${f0.score}），没有找到更好的位置`, 'info', 3600); return; }
  pushSpawnHistory();
  startSpawnTween(start);
  // 3.36.0 修复：手动改过的队伍、导入地图按槽位写入的队伍都以坐标为键，微调挪动后旧版会丢失，玩家悄悄换队
  if (r.teams) carryTeams(start, r.list, r.teams);
  setSpawns(r.list);
  afterSpawnChange();
  pulseGauge();
  toast(`公平度 ${f0.score} → ${f1.score}：微调了 ${r.moves} 个出生点（对称关系与近家资源保持不变）`, 'success', 5200, spawnUndoAction());
}
function pulseGauge() { const g = $('fairnessGauge') || $('gaugeArc')?.closest('svg'); if (!g || reduceMotion()) return; g.classList.remove('gauge-pop'); void g.getBoundingClientRect(); g.classList.add('gauge-pop'); }

/* ------------------------------------------------------------------ ② 落点热力图层（K）
 * 手动加出生点时，最难的是判断「哪里离所有人都远、又是合法地形」。本图层在 ≤160×160 的采样网格上，对每个合法格计算
 * 「它（连同对称模式下的镜像点）到最近已有出生点的距离」，按目标间距归一后上色（冷色 = 太挤，暖色 = 宽敞），
 * 非法地形不着色；得分最高处画一个呼吸的准星，并给出「在此放置」按钮（按当前对称设置自动补镜像）。 */
let spotCache = null;
function analyzeSpots(s = S.snapshot) {
  if (!s) return null;
  const sig = analysisSig(s) + '|' + $('mirror').value + '|' + $('symmetryStrength').value;
  if (spotCache?.sig === sig) return spotCache.r;
  const [rows, cols] = dimsOf(s), sp = currentSpawns(), mode = effectiveSpawnMode(s.meta?.mirroring || $('mirror').value);
  const scale = Math.max(1, Math.ceil(Math.max(rows, cols) / 160)), W = Math.ceil(cols / scale), H = Math.ceil(rows / scale);
  const n = Math.max(1, sp.length + 1), target = Math.max(4, Math.sqrt(rows * cols / n) * 0.7);
  const val = new Float32Array(W * H).fill(-1);
  let best = -1, bestCell = null;
  for (let by = 0; by < H; by++) for (let bx = 0; bx < W; bx++) {
    const r = Math.min(rows - 1, by * scale + (scale >> 1)), c = Math.min(cols - 1, bx * scale + (scale >> 1));
    if (!spawnCellValid(s, r, c)) continue;
    const pts = [[r, c], ...mirrorPoint([r, c], mode, rows, cols)];
    if (pts.length > 1 && !pts.every(p => spawnCellValid(s, p[0], p[1]))) continue;
    let d = Infinity;
    for (const p of pts) for (const q of sp) d = Math.min(d, dist2(p, q));
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) d = Math.min(d, dist2(pts[i], pts[j]));
    if (!Number.isFinite(d)) d = Math.min(r, c, rows - 1 - r, cols - 1 - c) * 2; // 一个出生点都没有时：偏好远离边缘
    const edge = Math.min(r, c, rows - 1 - r, cols - 1 - c) / Math.max(1, Math.min(rows, cols) * 0.14);
    const ef = 0.6 + 0.4 * clamp(edge, 0, 1);
    val[by * W + bx] = clamp(d / target, 0, 1.4) * ef; // 着色用（超过 1.4 倍目标间距都算「很宽敞」）
    const rank = (d / target) * ef;                   // 选最佳落点用未截断的值：截断会让大片格子并列，扫描顺序决定结果（偏向左上角）
    if (rank > best) { best = rank; bestCell = [r, c]; }
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
  const ramp = t => t < 0.5 ? [40 + 60 * t, 110 + 240 * t, 255 - 120 * t] : [100 + 310 * (t - 0.5), 230 - 30 * (t - 0.5), 195 - 330 * (t - 0.5)];
  for (let k = 0; k < val.length; k++) {
    if (val[k] < 0) continue;
    const t = clamp(val[k] / 1.2, 0, 1), [r, g, b] = ramp(t);
    d[k * 4] = r; d[k * 4 + 1] = g; d[k * 4 + 2] = Math.max(0, b); d[k * 4 + 3] = 60 + 120 * t;
  }
  ctx.putImageData(img, 0, 0);
  const r = { canvas: cv, scale, best: bestCell, score: best, mode };
  spotCache = { sig, r };
  return r;
}
function setSpotLayer(on, { quiet = false } = {}) {
  S.layers.spots = !!on;
  $('layerSpots')?.classList.toggle('active', S.layers.spots);
  syncLayerAria('layerSpots');
  $('mapPanel')?.classList.toggle('spots-on', S.layers.spots);
  if (on && S.snapshot && !quiet) {
    let r = null; try { r = analyzeSpots(); } catch (e) { console.warn('落点分析失败', e); }
    if (!r?.best) toast('当前地形上已没有可放置出生点的合法位置', 'warn');
    else toast(`暖色 = 宽敞、冷色 = 拥挤；准星是当前最佳落点（${r.best[0] + 1}, ${r.best[1] + 1}）`, 'info', 5200,
      { action: { label: '在此放置', fn: () => { const b = analyzeSpots()?.best; if (b) placeSpawnAt({ row: b[0], col: b[1] }); } } });
  }
  scheduleRender();
}
function drawSpots(ctx, rows, cols, now, fadeK) {
  if (!S.layers.spots || !S.snapshot) return false;
  let r = null; try { r = analyzeSpots(); } catch { return false; }
  if (!r) return false;
  const z = S.view.zoom;
  ctx.save(); ctx.globalAlpha = 0.85 * fadeK; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(r.canvas, S.view.x, S.view.y, r.canvas.width * r.scale * z, r.canvas.height * r.scale * z);
  ctx.restore();
  if (!r.best) return false;
  const [x, y] = toScreen(r.best[0], r.best[1]), still = reduceMotion();
  const ph = still ? 0.5 : (now % 1400) / 1400, R = Math.max(10, spawnRadius() + 6);
  ctx.save();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * (R - 4), y + dy * (R - 4)); ctx.lineTo(x + dx * (R + 6), y + dy * (R + 6)); ctx.stroke(); }
  ctx.globalAlpha = 1 - ph; ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd45c';
  ctx.beginPath(); ctx.arc(x, y, R + ph * 16, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  return !still;
}

/* ------------------------------------------------------------------ ③ 对称修复：补齐出生点镜像
 * 对称检查标出「没有镜像对应点」的出生点后，可以一键在镜像位置补上缺失的出生点（位置必须合法、与已有出生点保持间距，
 * 不超过 100 个上限），再按当前规则整理槽位。地形差异需要重新生成，这里不改地形。 */
function repairSpawnSymmetry() {
  if (!S.snapshot || !guard()) return;
  const sy = analyzeSymmetry();
  if (!sy?.mode) { toast('当前地图不是对称地图', 'info'); return; }
  if (!sy.spawnsOff.length) { toast('出生点已全部对称，无需修复', 'success'); return; }
  const [rows, cols] = dims(), list = currentSpawns(), sep = Math.max(4, Math.min(rows, cols) * 0.03);
  let added = 0, skipped = 0;
  for (const i of sy.spawnsOff) {
    for (const q of mirrorPoint(list[i], sy.mode, rows, cols)) {
      if (list.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) <= SYM_TOL)) continue;
      if (list.length >= MAX_SPAWN_POINTS || !spawnCellValid(S.snapshot, q[0], q[1]) || list.some(o => dist2(o, q) < sep)) { skipped++; continue; }
      list.push([q[0], q[1]]); added++;
    }
  }
  if (!added) { toast(`镜像位置都无法放置（地形不合法或太挤），共 ${skipped} 处`, 'warn', 4200); return; }
  pushSpawnHistory();
  const next = normalizeSlots(list);
  next.forEach(p => { if (!currentSpawns().some(o => keyOf(o) === keyOf(p))) spawnPop.set(keyOf(p), performance.now()); });
  setSpawns(next); afterSpawnChange();
  $('players').value = next.length; syncPresetFromPlayers(); updateMirrorHint(); queuePrefs(); // 3.38.0：对战预设跟着人数走（旧版仍显示原来的 5v5）
  toast(`已补齐 ${added} 个镜像出生点${skipped ? `，${skipped} 处位置不合法未补` : ''}（现共 ${next.length} 个）`, 'success', 4800, spawnUndoAction());
}

/* ------------------------------------------------------------------ 控件绑定 */
function bindControls() {
  $('versionBadge').textContent = 'v' + APP_VERSION + (window.DesktopBridge ? ' · PC' : '');
  bindShapeControls();
  bindCmdk(); // 3.15.0
  // 3.17.0：配方码 / 实时体检徽章 / 专注模式 / 视图截图
  $('recipeCopy').onclick = () => copyRecipe();
  $('recipePaste').onclick = () => pasteRecipe();
  $('healthBadge').onclick = () => showMapDoctor();
  $('focusBtn').onclick = () => setFocusMode(!focusOn());
  $('focusExit').onclick = () => setFocusMode(false);
  $('shotBtn').onclick = () => saveViewShot();
  // 在画布区（非输入框）直接 Ctrl+V 粘贴含配方码的文字 → 打开「使用配方码」并预填
  document.addEventListener('paste', e => {
    if (e.target.closest?.('input,textarea,select,[contenteditable="true"]') || modalOpen() || cmdk.open) return;
    const t = e.clipboardData?.getData('text') || '';
    if (RECIPE_RE.test(t)) { e.preventDefault(); pasteRecipe(t); }
  });
  $('nameDice')?.addEventListener('click', () => rollMapName());
  // 3.15.0：引擎停用 / 初始化失败时，点击顶栏红色状态胶囊即可手动重启
  $('runtimePill').addEventListener('click', () => { if ($('runtimePill').dataset.level === 'err') Engine.manualRestart(); });
  $('runtimePill').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && $('runtimePill').dataset.level === 'err') { e.preventDefault(); Engine.manualRestart(); } });
  $('menuBtn').onclick = () => $('sidebar').classList.contains('open') ? closeDrawer() : openDrawer();
  $('drawerBackdrop').onclick = closeDrawer;
  $('drawerClose')?.addEventListener('click', closeDrawer);
  $('measureBtn')?.addEventListener('click', () => { if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; } setMeasure(!measure.on); });
  $('densityHint')?.addEventListener('click', e => {
    const b = e.target.closest('.dh-apply'); if (!b) return;
    $('width').value = b.dataset.w; $('height').value = b.dataset.h;
    flashInput('width'); flashInput('height'); updateMirrorHint(); queuePrefs(); queueShapePreview();
    toast(`已套用推荐尺寸 ${b.dataset.w}×${b.dataset.h}`, 'success', 2200);
  });
  // 修复：旧实现抽屉内任何按钮（包括海岸线方格、图层开关）点击后都会收起抽屉
  $('sidebar').addEventListener('click', e => {
    if (!isNarrow()) return;
    if (e.target.closest('#generate,[data-act],#spawnAuto,#ccRandom,#resRandom,#fitMap,#imageImport,#tmxImport,#export,#exportZip,#pngPreview')) setTimeout(closeDrawer, 160);
  });
  // 3.6.0 修复：旧实现只在 pointerup 时移除 pointermove 监听，触屏手势被系统打断（pointercancel）或指针捕获丢失后，
  // 监听器永久残留，之后鼠标仅仅悬停在小地图上视图也会跟着乱跳；且 setPointerCapture 抛异常会让整个处理函数中断。
  $('minimap').addEventListener('pointerdown', e => {
    if (!S.snapshot) return;
    const mm = $('minimap'), pid = e.pointerId;
    try { mm.setPointerCapture(pid); } catch { /* 指针已结束 / 合成事件 */ }
    minimapNavigate(e);
    const mv = ev => { if (ev.pointerId === pid) minimapNavigate(ev); };
    const end = ev => {
      if (ev && ev.pointerId !== undefined && ev.pointerId !== pid) return;
      for (const t of ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) mm.removeEventListener(t, t === 'pointermove' ? mv : end);
    };
    mm.addEventListener('pointermove', mv);
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) mm.addEventListener(t, end);
  });
  ['width', 'height', 'heightLevels', 'oceanLevels', 'players', 'resources', 'tileset', 'mirror', 'symmetryStrength', 'slotOrder', 'mapName'].forEach(id => {
    const el = $(id);
    const fn = () => { queuePrefs(); if (['players', 'mirror', 'width', 'height', 'symmetryStrength'].includes(id)) updateMirrorHint(); if (id === 'players') syncPresetFromPlayers(); if (id === 'mirror') gridUpdatePreview(); };
    el.addEventListener('change', fn); el.addEventListener('input', fn);
  });
  // 3.14.0：除失焦外，「回车 / 确认」（change）时也立刻约束，生成前再统一约束一次（见 normalizeParamInputs）
  PARAM_LIMITS.forEach(([id, mn, mx, dft]) => {
    const fix = () => { clampInput(id, mn, mx, dft); updateMirrorHint(); updateDensityHint(); };
    $(id).addEventListener('focus', () => { if (String($(id).value).trim() !== '') lastValid.set(id, intOf(id, mn, mx, dft)); }); // 3.38.0：空白时退回到这里
    $(id).addEventListener('blur', fix); $(id).addEventListener('change', fix);
  });
  document.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { $('width').value = b.dataset.size; $('height').value = b.dataset.size; flashInput('width'); flashInput('height'); updateMirrorHint(); queuePrefs(); queueShapePreview(); });
  $('gridRandom').onclick = randomGrid;
  $('gridInvert').onclick = () => { gridPushUndo(); renderGrid(getGrid().map(r => r.map(v => v ? 0 : 1))); queuePrefs(); };
  $('gridDefault').onclick = () => { gridPushUndo(); renderGrid(DEFAULT_GRID); queuePrefs(); };
  // 3.31.0：网格编辑器控件（尺寸 / 画笔 / 橡皮 / 撤销重做 / 清空 / 指针绘制 / 悬停预览）
  $('gridUndo').onclick = gridUndo;
  $('gridRedo').onclick = gridRedo;
  $('gridClear').onclick = gridClear;
  $('gridBrush').onclick = () => setGridTool('brush');
  $('gridErase').onclick = () => setGridTool('erase');
  $('gridBrushSize').oninput = e => { S.gridBrushSize = clamp(Math.round(Number(e.target.value) || 1), 1, Math.min(10, (S.grid || DEFAULT_GRID).length)); syncGridUI(); };
  $('gridSize').addEventListener('change', () => { const v = clamp(Math.round(Number($('gridSize').value) || GRID_MIN), GRID_MIN, GRID_MAX); $('gridSize').value = String(v); gridResize(v); });
  const gridBox = $('grid');
  gridBox.addEventListener('pointerdown', gridPointerDown);
  gridBox.addEventListener('pointermove', gridPointerMove);
  gridBox.addEventListener('pointerup', gridPointerEnd);
  gridBox.addEventListener('pointercancel', gridPointerEnd);
  gridBox.addEventListener('pointerleave', () => { if (!S.gridStroke) gridSetHover(null); });
  gridBox.addEventListener('click', e => {
    if (e.detail !== 0) return; // 键盘触发（Enter / 空格）时按格切换；指针绘制由 pointer 事件处理
    const b = e.target.closest?.('.cell'); if (b) gridKeyboardToggle(Number(b.dataset.r), Number(b.dataset.c));
  });

  $('generate').onclick = () => generate();
  $('bestOf').onclick = () => generateBestOf();
  $('surprise').onclick = () => { $('surprise').classList.remove('spin'); void $('surprise').offsetWidth; $('surprise').classList.add('spin'); surpriseGenerate(); };
  $('exportZipQuick').onclick = () => exportZipFn();
  $('saveAsBtn').onclick = () => showSaveAs();
  $('exportLocChange').onclick = () => pickExportFolder();
  $('exportLocReset').onclick = () => { ExportLoc.setPref('downloads'); toast('导出位置已恢复为下载目录'); };
  ExportLoc.load();
  $('posterBtn').onclick = () => showPoster();
  $('layerRoutes').onclick = () => setRoutesLayer(!S.layers.routes);
  updateBestLabel();
  // 3.2.0：手机端悬浮操作按钮，无需打开抽屉即可生成 / 导出 / 撤销
  $('fabGenerate').onclick = () => generate();
  $('fabExport').onclick = () => exportPair();
  $('fabUndo').onclick = () => globalUndo();
  $('reset').onclick = async () => { if (await uiConfirm('恢复默认', '将清除当前地图，并把所有参数恢复为默认值。', '恢复默认', true)) { await resetAll(); toast('已恢复默认设置'); } };
  $('export').onclick = () => exportPair();
  $('pngPreview').onclick = () => showMapPngPreview();
  $('mapPngStyle').onchange = () => { queuePrefs(); toast(`小地图样式：${PNG_STYLES[mapPngStyle()]}`); };
  $('exportZip').onclick = () => exportZipFn();
  $('quickTab').onclick = () => setMode('quick');
  // 3.36.0：切到分步编辑时把步骤卡片滚到眼前；它排在侧栏最下方，旧版点了标签后看不出任何变化
  $('wizardTab').onclick = () => { setMode('wizard'); requestAnimationFrame(() => $('wizardSec').scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' })); };
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => action(b.dataset.act).catch(() => {}));
  document.querySelectorAll('#toolPalette [data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));

  $('brushSize').oninput = e => { S.brushSize = Number(e.target.value); $('brushSizeText').textContent = S.brushSize; scheduleRender(); };
  $('wallMagnetism').oninput = e => { $('magnetText').textContent = e.target.value; };
  const setBrush = (v, erase) => { S.brushValue = v; S.brushErasing = erase; [$('wallBrush'), $('gapBrush'), $('eraseBrush')].forEach(x => x.classList.remove('active')); $(erase ? 'eraseBrush' : v === 2 ? 'gapBrush' : 'wallBrush').classList.add('active'); if (S.mode === 'wizard') setTool('brush'); };
  $('wallBrush').onclick = () => setBrush(1, false);
  $('gapBrush').onclick = () => setBrush(2, false);
  $('eraseBrush').onclick = () => setBrush(S.brushValue, true);
  const setHill = async m => {
    if (m === 'brush' && S.importedDepth && !(await confirmReplaceImportedDepth('切换到画笔模式'))) return;
    showHillMode(m);
    if (S.mode === 'wizard') setTool(m, false);
    updatePolygonInfo();
    if (S.source === 'engine' && S.snapshotEpoch === S.engineEpoch) {
      try { const r = await Engine.call('set_hill_drawing_mode', { mode: m }); await applyEngineResult('set_hill_drawing_mode', r, ''); } catch { /* ignore */ }
    }
  };
  $('brushMode').onclick = () => setHill('brush');
  $('polygonMode').onclick = () => setHill('polygon');
  $('cancelPolygon').onclick = () => { S.drawingPolygon = null; updatePolygonInfo(); scheduleRender(); };
  $('deletePolygon').onclick = () => deleteSelectedPolygon();
  $('toggleGap').onclick = () => toggleGap();
  $('ccManual').onclick = () => { $('ccManual').classList.add('active'); $('ccRandom').classList.remove('active'); S.step = 3; setTool('cc'); };
  $('ccRandom').onclick = () => { $('ccRandom').classList.add('active'); $('ccManual').classList.remove('active'); action('place_cc_random'); };
  $('resManual').onclick = () => { $('resManual').classList.add('active'); $('resRandom').classList.remove('active'); S.step = 4; setTool('resource'); };
  $('resRandom').onclick = () => { $('resRandom').classList.add('active'); $('resManual').classList.remove('active'); action('place_resource_random'); };
  $('imageImport').onclick = () => $('imageFile').click();
  $('imageFile').onchange = e => importImage(e.target.files?.[0]);
  $('fitMap').onclick = () => fitView(true);
  $('zoomIn').onclick = () => zoomAt(1.3);
  $('zoomOut').onclick = () => zoomAt(1 / 1.3);
  $('zoomReset').onclick = () => { const r = $('map').getBoundingClientRect(), [rows, cols] = dims(); S.view.fitted = false; animateViewTo((r.width - cols) / 2, (r.height - rows) / 2, 1); };
  $('clearView').onclick = () => fitView(true);

  $('gamePreset').onchange = applyPreset;
  $('humanSlot').onchange = () => {
    const v = $('humanSlot').value; if (v === '') return;
    const idx = Number(v);
    $('humanSlot').value = '';
    makePlayerOne(idx);
  };
  $('slotTable').onclick = () => showSlotTable();
  $('mapDoctor').onclick = () => showMapDoctor();
  $('projectPrev').onclick = () => restorePrevious();
  $('cmpBtn').onclick = () => showCompare();           // 3.26.0
  $('shapeGallery').onclick = () => showSeedGallery(); // 3.26.0
  $('shapeOverview').onclick = () => showShapeOverview(); // 3.27.0
  $('userPreset').onchange = () => { const v = $('userPreset').value; $('presetDel').disabled = !v; if (v) applyUserPreset(v); };
  $('presetSave').onclick = () => saveUserPreset();
  $('presetDel').onclick = () => deleteUserPreset();
  $('spawnAuto').onclick = async () => {
    if (!guard()) return;
    if (!S.snapshot) { toast('请先生成地图', 'warn'); return; }
    const n = intOf('players', 0, MAX_SPAWN_POINTS, 10);
    if (n < 1) { toast('「出生点数量」为 0，请先在参数中设置出生点数量', 'warn'); return; }
    try {
      const got = await smartPlaceAll(n, { quiet: true, allowPartial: true });
      toast(`已智能布置 ${got.length} 个出生点 · 公平度 ${spawnFairness().score}`, 'success', 4000, spawnUndoAction());
    } catch (e) { toast('智能重新布置失败：' + e.message, 'error', 4200); }
  };
  $('spawnReorder').onclick = () => {
    if (!guard()) return;
    const p = currentSpawns(); if (p.length < 2) { toast('出生点不足'); return; }
    const mode = $('slotOrder').value === 'engine' ? 'alternate' : $('slotOrder').value;
    const next = orderBySlot(p, mode, { fresh: true });
    if (next.every((q, i) => keyOf(q) === keyOf(p[i]))) { toast('槽位顺序已符合当前规则，无需重排'); return; }
    pushSpawnHistory(); setSpawns(next); S.selectedSpawn = -1; afterSpawnChange();
    toast(mode === 'grouped' ? '已按「A 队在前」重排玩家槽位' : '已按「A/B 交替 + 镜像对位」重排玩家槽位', 'success', 3600, spawnUndoAction());
  };
  $('smartToggle').onclick = () => {
    S.smartPlacement = !S.smartPlacement;
    $('smartToggle').textContent = `自动优化：${S.smartPlacement ? '开' : '关'}`;
    $('smartToggle').classList.toggle('active', S.smartPlacement);
    toast(S.smartPlacement ? '已开启：生成后自动优化出生点分布' : '已关闭：保留引擎原始出生点布局');
    queuePrefs();
  };
  const syncLink = () => { const b = $('linkToggle'); b.textContent = `镜像联动：${S.linkMirror ? '开' : '关'}`; b.classList.toggle('active', S.linkMirror); b.setAttribute('aria-pressed', String(S.linkMirror)); };
  $('linkToggle').onclick = () => {
    S.linkMirror = !S.linkMirror; syncLink(); queuePrefs();
    toast(S.linkMirror ? '镜像联动已开启：移动一个出生点时，对称位置的玩家一起移动' : '镜像联动已关闭：只移动选中的出生点（拖动时按住 Shift 可临时联动）', 'info', 3600);
  };
  syncLink();
  $('spawnAnalyze').onclick = () => { renderFairness(); $('fairnessReport').classList.remove('flash-box'); void $('fairnessReport').offsetWidth; $('fairnessReport').classList.add('flash-box'); };
  $('spawnUndo').onclick = () => undoSpawn();
  $('spawnRedo').onclick = () => redoSpawn();
  $('nearResFill').onclick = () => fillNearSpawnResourcesManual();
  $('nearResToggle').onclick = () => {
    S.nearRes.enabled = !S.nearRes.enabled;
    $('nearResToggle').classList.toggle('on', S.nearRes.enabled);
    $('nearResToggle').setAttribute('aria-checked', String(S.nearRes.enabled));
    $('nearResFields').classList.toggle('dim', !S.nearRes.enabled);
    toast(S.nearRes.enabled ? '已开启：生成地图时自动补齐近家资源点' : '已关闭：生成地图不再自动补齐近家资源点（可用「补齐近家资源」手动触发）');
    queuePrefs();
  };
  $('nearResCount').onchange = () => { S.nearRes.perSpawn = clamp(Math.round(Number($('nearResCount').value)) || 2, NEAR_RES_PER_SPAWN_MIN, NEAR_RES_PER_SPAWN_MAX); $('nearResCount').value = String(S.nearRes.perSpawn); queuePrefs(); };
  const syncNearResRange = () => {
    let mn = clamp(Math.round(Number($('nearResMin').value)) || 10, 4, 120), mx = clamp(Math.round(Number($('nearResMax').value)) || 20, 4, 160);
    if (mx < mn) mx = mn;
    S.nearRes.min = mn; S.nearRes.max = mx; $('nearResMin').value = mn; $('nearResMax').value = mx; queuePrefs();
  };
  $('nearResMin').onchange = syncNearResRange; $('nearResMax').onchange = syncNearResRange;
  const layerBtn = (name, id) => $(id).onclick = () => { S.layers[name] = !S.layers[name]; $(id).classList.toggle('active', S.layers[name]); syncLayerAria(id); scheduleRender(); };
  layerBtn('terrain', 'layerTerrain'); layerBtn('spawns', 'layerSpawns'); layerBtn('resources', 'layerResources'); layerBtn('walls', 'layerWalls'); layerBtn('grid', 'layerGrid'); layerBtn('nearRes', 'layerNearRes');
  $('layerTerritory').onclick = () => setTerritoryLayer(!S.layers.territory);
  $('layerTiles').onclick = $('tilesBtn').onclick = () => setTilesLayer(!S.layers.tiles);
  if (S.layers.tiles) setTilesLayer(true, { quiet: true });
  try { if (!localStorage.getItem('tmx_tiles_seen')) $('tilesBtn').classList.add('is-new'); } catch { }
  $('layerSymmetry').onclick = () => setSymmetryLayer(!S.layers.symmetry); // 3.19.0
  $('layerSpots').onclick = () => setSpotLayer(!S.layers.spots);             // 3.20.0
  $('spawnTune').onclick = () => tuneFairness();                              // 3.20.0
  $('tourBtn').onclick = e => tourSpawn(e.shiftKey ? -1 : 1);                // 3.19.0：Shift+点击 = 上一个
  bindRipples(); // 3.19.0
  bindViewPresets(); // 视图方案：一键切换图层组合
  $('projectNew').onclick = () => newProject();
  $('projectSave').onclick = () => saveProject(false);
  $('projectLoad').onclick = () => loadProject();
  $('projectExport').onclick = () => exportProject();
  $('histSave').onclick = async () => { if (!guard()) return; const e = await pushHistorySnapshot('手动保存'); if (e) toast('已把当前地图保存到历史快照', 'success'); else if (!S.snapshot && !S.lastTmx) toast('保存快照失败：当前还没有地图', 'warn'); };
  $('histOpen').onclick = () => showHistory();
  $('tmxImport').onclick = () => $('tmxFile').click();
  $('tmxFile').onchange = e => importFile(e.target.files?.[0]);
  $('undoGlobal').onclick = () => globalUndo();
  $('redoGlobal').onclick = () => globalRedo();
  $('autoSaveToggle').onclick = () => {
    S.autoSave = !S.autoSave;
    $('autoSaveToggle').textContent = `自动保存：${S.autoSave ? '开' : '关'}`;
    $('autoSaveToggle').classList.toggle('active', S.autoSave);
    if (S.autoSave) saveProject(true);
    else { clearTimeout(autoSaveTimer); autoSaveTimer = null; }
    queuePrefs();
  };
  $('animToggle').onclick = () => { S.animate = !S.animate; $('animToggle').classList.toggle('on', S.animate); $('animToggle').setAttribute('aria-checked', String(S.animate)); queuePrefs(); };
  $('themeToggle').onclick = e => { e.stopPropagation(); themeMenuOpen() ? closeThemeMenu() : openThemeMenu(); };
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('.theme-wrap')) closeThemeMenu(); }, true);
  $('helpBtn').onclick = showHelp;
  $('coord').addEventListener('click', () => { if (!S.snapshot) { toast('请先生成或导入地图', 'warn'); return; } openCmdk(); $('cmdkInput').placeholder = '输入坐标（如 120 85）或玩家编号'; });
  $('recipeQr').onclick = () => showRecipeQr();
  // 3.8.0：取消时只结束真正在工作的线程 —— 旧逻辑无条件重启引擎，形态计算阶段（引擎空闲）取消也会让当前地图的分步编辑失效
  $('busyCancel').onclick = () => { if (!S.locked) return; const shapeBusy = ShapeWorker.pending.size > 0; ShapeWorker.reset(); ShapeExactWorker.reset(); if (Engine.pending.size || !shapeBusy) Engine.restart('cancel'); };
  $('busySkip').onclick = () => stopAnimation();
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal('cancel'); });

  // 同步开关类按钮的初始文案
  $('smartToggle').textContent = `自动优化：${S.smartPlacement ? '开' : '关'}`; $('smartToggle').classList.toggle('active', S.smartPlacement);
  $('autoSaveToggle').textContent = `自动保存：${S.autoSave ? '开' : '关'}`; $('autoSaveToggle').classList.toggle('active', S.autoSave);
  $('animToggle').classList.toggle('on', S.animate); $('animToggle').setAttribute('aria-checked', String(S.animate));
  initOrientation();
  syncNearResUI();

  let resizeRaf = 0, lastMapW = $('map').clientWidth, lastMapH = $('map').clientHeight;
  // 3.10.0 修复：旋转屏幕 / 改变窗口大小后，未「适应画布」的视图以左上角为锚点，原来屏幕中央的内容会跑偏甚至移出画面；
  // 现在保持画布中心对应的地图位置不变
  const onResize = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(() => {
    if (!isNarrow()) closeDrawer();
    closeOrientMenu(); closeThemeMenu();
    const w = $('map').clientWidth, h = $('map').clientHeight;
    if (S.view.fitted) fitView();
    else {
      if (w && h && lastMapW && lastMapH) { S.view.x += (w - lastMapW) / 2; S.view.y += (h - lastMapH) / 2; }
      scheduleRender();
    }
    if (w && h) { lastMapW = w; lastMapH = h; }
  }); };
  window.addEventListener('resize', onResize);
  // 3.10.0：屏幕旋转时给画布 / 顶栏一个短暂的淡入过渡，掩盖 WebView 重排瞬间的闪动
  try {
    let orientT = 0;
    window.matchMedia('(orientation: landscape)').addEventListener('change', () => {
      document.body.classList.remove('orient-changed'); void document.body.offsetWidth;
      document.body.classList.add('orient-changed');
      clearTimeout(orientT); orientT = setTimeout(() => document.body.classList.remove('orient-changed'), 480);
    });
  } catch { /* 旧 WebView 的 MediaQueryList 不支持 addEventListener */ }
  if (window.ResizeObserver) new ResizeObserver(onResize).observe($('mapPanel'));
}

/* ------------------------------------------------------------------ 键盘快捷键 */
/* 3.40.0 修复：输入法组字时的回车 / 方向键属于输入法（确认候选词）。旧版不区分，macOS / Linux 上在命令面板里用拼音打字、按回车上屏
 * 会直接执行当前高亮的命令，在改名弹窗里会直接提交。229 = 部分 WebView 在组字期间上报的键码。 */
const imeKey = e => e.isComposing || e.keyCode === 229;
function bindKeyboard() {
  document.addEventListener('keydown', e => {
    if (imeKey(e)) return;
    const typing = e.target.closest?.('input,select,textarea');
    const mod = e.ctrlKey || e.metaKey;
    // 3.15.0：命令面板 —— Ctrl+K 开关；打开时其余快捷键一律不响应（方向键 / 回车由面板输入框自己处理）
    if (mod && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); cmdk.open ? closeCmdk() : openCmdk(); return; }
    if (cmdk.open) { if (e.key === 'Escape') { e.preventDefault(); closeCmdk(); } return; }
    if (e.key === '/' && !typing && !mod && !modalOpen()) { e.preventDefault(); openCmdk(); return; }
    // 3.16.0：焦点在主题面板里时，字母快捷键不作用到画布；3.17.0 修复：屏幕方向菜单同样处理（旧版按 D / T / L 会作用到画布）
    if (e.key !== 'Escape' && e.target.closest?.('#themeMenu,#orientMenu,#langMenu')) return;
    if (e.key === 'Escape') {
      if (window.I18N?.closeMenu?.()) { $('langToggle')?.focus(); return; } // 3.26.0：语言菜单
      if (closeThemeMenu()) { $('themeToggle')?.focus(); return; } // 3.16.0
      if (closeOrientMenu()) { $('orientToggle')?.focus(); return; }
      if (closeModal('cancel')) return;
      if (measure.on) { if (measure.a) { clearMeasurePoints(); scheduleRender(); } else setMeasure(false); return; }
      if (S.drawingPolygon) { S.drawingPolygon = null; updatePolygonInfo(); scheduleRender(); return; }
      if (S.selectedSpawn >= 0) { selectSpawn(-1); return; }
      if (closeSpawnCard()) return; // 3.19.0
      if (focusOn()) { setFocusMode(false); return; } // 3.17.0
      closeDrawer(); return;
    }
    /* 3.27.0 修复：形态总览的网格自己处理 Enter（= 选用），这里跳过；否则本监听（捕获阶段，先于网格执行）会先点主按钮「选用并生成」 */
    if (modalOpen()) { if (e.key === 'Tab') trapModalTab(e); if (e.key === 'Enter' && !e.target.closest?.('.modal-actions button,#ovGrid')) { e.preventDefault(); $('modal').querySelector('.primary-soft,.danger')?.click(); } return; }
    if (mod && e.key === 'Enter') { e.preventDefault(); if (e.shiftKey) generateBestOf(); else generate(); return; }
    // 3.6.0：保存 / 导出快捷键在输入框内同样有效（旧版焦点在「地图名称」等输入框时 Ctrl+S 没反应）
    if (mod && e.shiftKey && (e.key === 's' || e.key === 'S')) { e.preventDefault(); showSaveAs(); return; } // 3.8.0：另存为
    if (mod && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveProject(false); return; }
    if (mod && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); if (S.lastTmx) exportPair(); return; }
    if (typing) return;
    if (mod && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); e.shiftKey ? globalRedo() : globalUndo(); return; }
    if (mod && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); globalRedo(); return; }
    if (mod || e.altKey) return;
    if (e.key === ' ') {
      // 3.6.0 修复：旧版无条件拦截空格，用 Tab 聚焦到按钮后按空格既不能「点击」按钮也不能平移。
      // 现在键盘聚焦（:focus-visible）的按钮 / 开关 / 标签页保留原生的空格激活，其余情况仍是空格 + 拖动平移。
      const kbControl = e.target.closest?.('button,a[href],[role="switch"],[role="tab"],summary') && e.target.matches?.(':focus-visible');
      if (kbControl) return;
    }
      // 3.36.0：方向键 —— 选中出生点时逐格微调（Shift = 5 格），否则平移画布；正在画多边形时 Enter 闭合、Backspace 退回一个顶点
    const arrow = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (arrow) {
      if (!S.snapshot || S.locked) return;
      if (S.selectedSpawn >= 0) { e.preventDefault(); const n = e.shiftKey ? 5 : 1; nudgeSpawn(arrow[0] * n, arrow[1] * n); }
      else if (e.target === document.body || e.target.closest?.('#mapPanel')) { e.preventDefault(); const d = e.shiftKey ? 200 : 64; stopViewAnim(); S.view.fitted = false; S.view.x -= arrow[1] * d; S.view.y -= arrow[0] * d; scheduleRender(); }
      return;
    }
    if (S.drawingPolygon && (e.key === 'Enter' || e.key === 'Backspace')) { e.preventDefault(); e.key === 'Enter' ? closeDrawingPolygon() : undoPolygonVertex(); return; }
    if (e.key === ' ' && !spaceHeld) { spaceHeld = true; $('map').classList.add('space-pan'); e.preventDefault(); return; }
    const k = e.key.toLowerCase();
    if (k === 'f') fitView(true);
    else if (k === '0') $('zoomReset').click();
    else if (k === '+' || k === '=') zoomAt(1.3);
    else if (k === '-' || k === '_') zoomAt(1 / 1.3);
    else if ((k === 'delete' || k === 'backspace') && S.selectedSpawn >= 0) removeSpawnIndex(S.selectedSpawn);
    else if (k === '[' || k === ']') { const v = clamp(S.brushSize + (k === ']' ? 2 : -2), 1, 9); $('brushSize').value = v; $('brushSize').dispatchEvent(new Event('input')); setStatus(`画笔大小：${v}`); }
    else if (k === '?' || k === 'h') showHelp();
    else if (k === 'm') showSlotTable();
    else if (k === 'i') showMapPngPreview();
    else if (k === 'd') showMapDoctor();
    else if (k === 't') setTerritoryLayer(!S.layers.territory);
    else if (k === 'l') setRoutesLayer(!S.layers.routes);
    else if (k === 'n') $('layerNearRes')?.click();
    else if (k === 'u') setMeasure(!measure.on);
    else if (k === 'z') setFocusMode(!focusOn()); // 3.17.0：专注模式
    else if (k === 'y') setSymmetryLayer(!S.layers.symmetry); // 3.19.0：对称检查
    else if (k === 'o') tuneFairness();                        // 3.20.0：公平度一键微调
    else if (k === 'k') setSpotLayer(!S.layers.spots);        // 3.20.0：落点热力
    else if (k === 'x') showCompare();
    else if (k === 'j') setTilesLayer(!S.layers.tiles);                         // 3.26.0：新旧对比
    else if (k === 'v' && e.shiftKey) cycleViewPreset();       // 视图方案：Shift+V 循环（放在 wizard 工具键之前）
    else if (k === 'g' && e.shiftKey) showShapeOverview();     // 3.27.0：形态总览
    else if (k === 'g') showSeedGallery();                     // 3.26.0：形态种子画廊
    else if (k === '.' || k === '>') tourSpawn(1);            // 3.19.0：出生点巡视
    else if (k === ',' || k === '<') tourSpawn(-1);
    else if (S.mode === 'wizard' && { v: 1, b: 1, p: 1, c: 1, r: 1 }[k]) setTool({ v: 'pan', b: 'brush', p: 'polygon', c: 'cc', r: 'resource' }[k]);
  });
  document.addEventListener('keyup', e => { if (e.key === ' ') { spaceHeld = false; $('map').classList.remove('space-pan'); } });
  // 3.2.0 修复：按住空格时切换窗口（Alt+Tab），keyup 不会触发，空格平移状态会一直卡住
  window.addEventListener('blur', () => { spaceHeld = false; $('map').classList.remove('space-pan'); });
  /* 3.18.0：实时体检徽章在后台会每 1.2s 自我续期（runHealthBadge 的 document.hidden / S.locked 分支）。
   * 切到后台时清掉挂起的计时器，回到前台再补算一次，避免后台常驻空转。 */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { scheduleRender(); queueHealthBadge(); } else clearTimeout(health.timer); });
}

/* ------------------------------------------------------------------ 启动 */
async function migrateLegacyProject() {
  try {
    const raw = localStorage.getItem(LEGACY_PROJECT_KEY);
    if (!raw) return;
    const existing = await ProjectStore.get('current');
    if (!existing) { await ProjectStore.put('current', JSON.parse(raw)); }
    localStorage.removeItem(LEGACY_PROJECT_KEY);
  } catch { /* 保留旧数据 */ }
}
/* 3.38.0：空画布上的「继续上次的地图」卡片。旧版只有一条 9 秒后消失的提示和藏在「项目 / 恢复」里的链接，手机上要先拉开抽屉才能看到 */
function showDraftCard(p) {
  const b = $('draftCard'); if (!b) return;
  const thumb = safeThumb(p.thumb), pr = p.params || {}, n = (p.spawnPositions || p.progress?.spawns)?.length || 0;
  $('draftThumb').hidden = !thumb; if (thumb) $('draftThumb').src = thumb;
  $('draftName').textContent = sanitizeName(p.mapName) || '未命名地图';
  $('draftMeta').textContent = `${Number(pr.width) || '—'}×${Number(pr.height) || '—'} · ${n} 个出生点 · ${fmtWhen(p.savedAt || Date.now())}`;
  b.hidden = false; $('emptyState').classList.add('has-draft');
  b.onclick = () => loadProject();
}
function hideDraftCard() { const b = $('draftCard'); if (b) b.hidden = true; $('emptyState')?.classList.remove('has-draft'); }
async function boot() {
  // 3.2.0：首次启动（未手动选择过主题）时跟随系统深浅色；3.16.0：读取主题 id（兼容旧版下标），并恢复「动态背景」开关
  document.body.classList.toggle('fx-off', !fxEnabled());
  applyTheme(readThemeChoice());
  try {
    window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', refreshAutoTheme);
  } catch { /* 旧 WebView 不支持 */ }
  // 昼夜流转：从后台回来（定时器可能被挂起）立即按当前时间校正一次
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAutoTheme(); });
  loadPrefs();
  onTeamModeChange({ quiet: true }); // 3.19.0：按保存的预设恢复「两队 / 自由混战」状态（不重排、不提示）
  bindAccordion();
  bindControls();
  window.__tmxToast = (m) => toast(m, 'info', 2400); // 3.26.0：供 i18n.js 提示「已切换语言」
  bindCanvas();
  bindKeyboard();
  syncPresetFromPlayers();
  updateMirrorHint();
  updateSteps(-1);
  updateSpawnUI();
  setTool('pan', false);
  updateUndoButtons();
  renderPresetOptions();
  updatePrevButton();
  scheduleRender();
  const splashOff = () => { const sp = $('splash'); if (!sp || sp.classList.contains('hide')) return; sp.classList.add('hide'); setTimeout(() => sp.remove(), 600); };
  setTimeout(splashOff, 2600);
  try {
    await Engine.start();
    setRuntime('本地运行 · 无网络依赖', 'ok');
    setStatus('本地地图生成引擎已就绪');
  } catch (e) {
    setStatus('本地引擎初始化失败：' + e.message);
    setRuntime('引擎初始化失败 · 点此重试', 'err');
    toast('本地引擎初始化失败：' + e.message, 'error', 5000);
  }
  splashOff();
  migrateLegacyProject().then(async () => {
    const p = await ProjectStore.get('current').catch(() => null);
    if (hasMap(p) && !S.snapshot) {
      showDraftCard(p);
      $('projectInfo').innerHTML = `发现上次的项目草稿（${new Date(p.savedAt || Date.now()).toLocaleString()}）· <a href="#" id="quickRestore">立即恢复</a>`;
      $('quickRestore')?.addEventListener('click', ev => { ev.preventDefault(); loadProject(); });
      // 3.2.0：旧版只在「项目」卡片里放一个链接，卡片折叠或手机抽屉关闭时用户根本看不到
      const crashed = /[?&]recovered\b/.test(location.search);
      // 3.38.0：平时由画布中央的草稿卡片提示，不再重复弹提示条；只有页面被系统回收过才说明原因
      if (crashed) toast('页面因内存不足被系统回收，已自动重启。可恢复上次的项目草稿', 'warn', 9000, { action: { label: '立即恢复', fn: () => loadProject() } });
    }
  });
}

/* ================================================================== 3.26.0 新功能 */

/* ------------------------------------------------------------------ ① 新旧对比（X / 命令面板 / 生成完成提示里的「对比上一张」）
 * 重新生成之后，「这张是不是比刚才那张好」以前只能靠记忆，或者先「找回上一张」看一眼、再换回来（两次整图载入）。
 * 现在每次地图被替换前（生成 / 择优采用 / 找回上一张 / 恢复历史版本），把即将被替换的那张地图画成一张小图并记下关键指标，
 * 替换成功后可以打开「新旧对比」：拖动分界线左右对照两张图，下面的表格列出尺寸 / 形态 / 出生点 / 资源 / 陆地占比 /
 * 健康度 / 公平度的变化（▲ 更好 / ▼ 更差），不满意直接「换回上一张」。
 * 实现要点：
 *  · 摘要在替换前同步生成（drawExportPng 与导出小地图同一套绘制，≤ 360 像素），先放进 pending，只有替换成功才提交；
 *    取消 / 失败回滚时 pending 被丢弃，不会出现「拿当前地图和它自己对比」。
 *  · 体检分数复用 analyzeMap 的缓存（与体检、实时徽章同一个数），对比时不会重新寻路。
 *  · 「换回上一张」直接走 restorePrevious（项目 / 恢复里的同一条路径），换回后对比方向自动对调，可以来回比较。 */
const cmp = { prev: null, pending: null };
function mapDigest() {
  if (!S.snapshot) return null;
  let url = '';
  try { const cv = drawExportPng(360, 'dots'); if (cv) url = cv.toDataURL('image/png'); } catch (e) { console.warn('对比缩略图生成失败', e); }
  if (!url) return null;
  const [w, h] = dims(), sp = currentSpawns();
  let land = null;
  try {
    const m = terrainMatrix();
    if (m?.data?.length) { let n = 0; for (const v of m.data) if (v > 0) n++; land = n / m.data.length; }
  } catch { /* ignore */ }
  let score = null, fair = null;
  try { score = analyzeMap()?.score ?? null; } catch { /* ignore */ }
  try { fair = sp.length >= 2 ? Math.round(spawnFairness().score) : null; } catch { /* ignore */ }
  return { url, w, h, spawns: sp.length, res: S.snapshot.resource_positions?.length || 0, land, score, fair,
    shape: S.mapShape?.label || '经典', name: sanitizeName($('mapName').value) || '', at: Date.now() };
}
function stageCompare() { try { cmp.pending = mapDigest(); } catch { cmp.pending = null; } }
function commitCompare() {
  if (cmp.pending) cmp.prev = cmp.pending;
  cmp.pending = null;
  updateCompareButton();
}
function clearCompare() { cmp.prev = cmp.pending = null; updateCompareButton(); }
function updateCompareButton() { const b = $('cmpBtn'); if (b) b.disabled = !(cmp.prev && S.snapshot); }
async function showCompare() {
  if (!cmp.prev || !S.snapshot) { toast('还没有可对比的上一张地图：重新生成一次地图后即可对比', 'info', 3800); return; }
  const a = cmp.prev, b = mapDigest();
  if (!b) { toast('当前地图无法生成对比图', 'warn'); return; }
  const pct = v => v == null ? '—' : Math.round(v * 100) + '%';
  const num = v => v == null ? '—' : String(v);
  const delta = (x, y, good = 0, fmt = v => v) => {
    if (x == null || y == null || x === y) return '<td class="cmp-d">—</td>';
    const up = y > x, cls = !good ? 'n' : (up === (good > 0) ? 'g' : 'b');
    return `<td class="cmp-d ${cls}">${up ? '▲' : '▼'} ${fmt(Math.abs(y - x))}</td>`;
  };
  const row = (k, x, y, d = '<td class="cmp-d">—</td>') => `<tr><th>${k}</th><td>${x}</td><td>${y}</td>${d}</tr>`;
  const rows = [
    row('尺寸', `${a.w}×${a.h}`, `${b.w}×${b.h}`, a.w === b.w && a.h === b.h ? '<td class="cmp-d">相同</td>' : '<td class="cmp-d n">变化</td>'),
    row('地形', escapeHtml(a.shape), escapeHtml(b.shape), a.shape === b.shape ? '<td class="cmp-d">相同</td>' : '<td class="cmp-d n">变化</td>'),
    row('出生点', num(a.spawns), num(b.spawns), delta(a.spawns, b.spawns)),
    row('资源点', num(a.res), num(b.res), delta(a.res, b.res)),
    row('陆地占比', pct(a.land), pct(b.land), delta(a.land == null ? null : Math.round(a.land * 100), b.land == null ? null : Math.round(b.land * 100), 0, v => v + '%')),
    row('健康度', num(a.score), num(b.score), delta(a.score, b.score, 1)),
    row('公平度', num(a.fair), num(b.fair), delta(a.fair, b.fair, 1))
  ].join('');
  const canSwap = !$('projectPrev')?.disabled;
  const verdict = a.score != null && b.score != null
    ? (b.score > a.score ? `当前地图健康度高 <b>${b.score - a.score}</b> 分` : b.score < a.score ? `上一张地图健康度高 <b>${a.score - b.score}</b> 分${canSwap ? '，可以一键换回' : ''}` : '两张地图健康度相同')
    : '';
  const p = uiChoice('新旧对比', `
    <div class="cmp-stage" id="cmpStage" style="--x:100%;aspect-ratio:${Math.max(b.w, 1)} / ${Math.max(b.h, 1)};width:min(100%, calc(min(56vh, 520px) * ${(Math.max(b.w, 1) / Math.max(b.h, 1)).toFixed(4)}))" role="img" aria-label="左：上一张地图；右：当前地图">
      <img class="cmp-img" src="${b.url}" alt="" draggable="false">
      <img class="cmp-img cmp-prev" src="${a.url}" alt="" draggable="false">
      <span class="cmp-tag l">上一张</span><span class="cmp-tag r">当前</span>
      <span class="cmp-handle" aria-hidden="true"><i></i></span>
    </div>
    <input id="cmpRange" class="cmp-range" type="range" min="0" max="100" value="50" aria-label="对比分界线位置（左 = 上一张，右 = 当前）">
    ${verdict ? `<p class="cmp-verdict">${verdict}</p>` : ''}
    <table class="cmp-table"><thead><tr><th></th><th>上一张</th><th>当前</th><th>变化</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="help-p cmp-note">拖动画面上的分界线（或下方滑块）左右对照；▲▼ 绿色表示变好、红色表示变差。</p>`,
    [{ key: 'cancel', label: '关闭' }, { key: 'swap', label: '换回上一张', hidden: !canSwap }, { key: 'ok', label: '保留当前', primary: true }].filter(x => !x.hidden), { wide: true });
  const st = $('cmpStage'), rg = $('cmpRange');
  if (st && rg) {
    const set = v => { v = clamp(v, 0, 100); st.style.setProperty('--x', v + '%'); rg.value = String(Math.round(v)); };
    const fromEvent = e => { const r = st.getBoundingClientRect(); return (e.clientX - r.left) / Math.max(1, r.width) * 100; };
    let drag = false, touched = false;
    st.addEventListener('pointerdown', e => { drag = touched = true; st.classList.remove('intro'); st.classList.add('dragging'); st.setPointerCapture?.(e.pointerId); set(fromEvent(e)); e.preventDefault(); });
    st.addEventListener('pointermove', e => { if (drag) set(fromEvent(e)); });
    const end = () => { drag = false; st.classList.remove('dragging'); };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    rg.addEventListener('input', () => { touched = true; st.classList.remove('intro'); set(Number(rg.value)); });
    // 打开时分界线从右向左扫到中间：先完整显示「上一张」，再揭开「当前」
    // 用户在开场动画开始前就拖动时，不再被开场动画拉回中间
    requestAnimationFrame(() => requestAnimationFrame(() => { if (touched) return; st.classList.add('intro'); set(50); setTimeout(() => st.classList.remove('intro'), 900); }));
  }
  const k = await p;
  if (k === 'swap') await restorePrevious();
}

/* ------------------------------------------------------------------ ② 形态种子画廊（G / 形态卡片「种子画廊」按钮）
 * 地形形态的轮廓由种子决定。以前想挑一个满意的轮廓，只能反复点骰子、每次看一张预览、记不住上一个更好的种子。
 * 画廊一次排出 6 个预览（第一个是当前种子，方便对照），每张标出陆地占比与陆块数；「换一批」再来 5 个新种子。
 * 点选后「固定此种子」只改种子（参数与比例不变），「用它生成」直接按这个种子生成整张地图；双击预览也可直接生成。
 * 预览走形态 Worker 的同一个 preview 接口（与卡片里的预览完全一致，所见即所得），逐张串行计算、算好一张显示一张；
 * 换一批 / 关闭后，尚未返回的结果按批次号丢弃，不会画到新一批的格子里。 */
const GALLERY_SIZE = 6;
let galleryBatch = 0;
/* ================================================================== 3.27.0 新功能 */
/* ------------------------------------------------------------------ ① 种子收藏
 * 种子画廊里挑到满意的轮廓后，以前只能「固定此种子」——换一个种子试别的就丢了。现在可以按形态收藏（每个形态最多 12 个，
 * 保存在本机），画廊底部列出收藏夹，点选即放回第一格对照。只存种子数字，不影响项目文件与配方码。 */
const SEED_FAV_KEY = 'tmx_seed_fav_v1', SEED_FAV_MAX = 12;
function loadSeedFavs() { try { const o = JSON.parse(localStorage.getItem(SEED_FAV_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }
function seedFavs(id) { const a = loadSeedFavs()[id]; return Array.isArray(a) ? a.filter(x => Number.isInteger(x) && x > 0).slice(0, SEED_FAV_MAX) : []; }
function toggleSeedFav(id, seed) {
  seed = Number(seed); if (!Number.isInteger(seed) || seed <= 0) return false;
  const all = loadSeedFavs(); let a = seedFavs(id);
  const on = !a.includes(seed);
  a = on ? [seed, ...a].slice(0, SEED_FAV_MAX) : a.filter(x => x !== seed);
  if (a.length) all[id] = a; else delete all[id];
  try { localStorage.setItem(SEED_FAV_KEY, JSON.stringify(all)); } catch { /* 存储不可用时仅本次有效 */ }
  return on;
}
/* ------------------------------------------------------------------ ② 形态总览（Shift+G）
 * 15 套形态各有特点，以前只能逐个点选、看卡片里那一张预览，比较起来要来回切。总览以当前尺寸 / 陆地比例 / 山地 / 种子
 * 一次排出全部形态的预览（同一形态 Worker 接口，逐张计算、算好一张显示一张）。「自动套用推荐」开启时每张按该形态的
 * 推荐对称方式预览 —— 与选用后实际生成的一致（所见即所得）；关闭时统一用当前的对称方式。 */
async function showShapeOverview() {
  if (!guard() || !window.TerrainShapes) return;
  const p0 = params(), seed = shapeSeed(), items = TerrainShapes.SHAPES;
  let picked = shapeActive() ? shapeState.id : items[0].id;
  const mirrorOf = sh => shapeState.auto ? sh.mirror : p0.mirroring;
  const pr = uiChoice(`形态总览 · ${items.length} 套`, `
    <p class="help-p">以当前参数（${p0.width}×${p0.height} · 陆地 ${shapeState.land}% · 种子 ${seed}${shapeState.auto ? ' · 各形态按推荐对称' : ' · ' + MIRROR_LABELS[p0.mirroring]}）预览全部形态，方便横向比较。点选一张后「选用」；双击直接生成。</p>
    <div class="gal-grid ov-grid" id="ovGrid" role="listbox" aria-label="地形形态"></div>`,
    [{ key: 'cancel', label: '取消' }, { key: 'use', label: '选用此形态' }, { key: 'gen', label: '选用并生成', primary: true }], { wide: true });
  const grid = $('ovGrid'), batch = ++galleryBatch;
  if (grid) {
    grid.innerHTML = items.map((sh, i) => `<button type="button" class="gal-tile loading${sh.id === picked ? ' on' : ''}${shapeActive() && sh.id === shapeState.id ? ' cur' : ''}" role="option" aria-selected="${sh.id === picked}" data-shape="${sh.id}" title="${escapeHtml(sh.desc)}" style="--d:${i * 32}ms">
      <span class="gal-cv"><canvas width="8" height="8"></canvas><i class="gal-spin" aria-hidden="true"></i></span>
      <span class="gal-meta"><b>${sh.label}${sh.from ? '<em>新</em>' : ''}</b><small>计算中…</small></span></button>`).join('');
    const select = t => { picked = t.dataset.shape; grid.querySelectorAll('.gal-tile').forEach(x => { const on = x === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); }); };
    grid.addEventListener('click', e => { const t = e.target.closest('.gal-tile'); if (t) select(t); });
    grid.addEventListener('dblclick', e => { const t = e.target.closest('.gal-tile'); if (t) { select(t); closeModal('gen'); } });
    grid.addEventListener('keydown', e => {
      const tiles = [...grid.querySelectorAll('.gal-tile')], i = tiles.indexOf(document.activeElement); if (i < 0) return;
      // Enter = 选用（不生成）；阻止冒泡，否则全局「弹窗内 Enter = 主按钮」会再触发一次「选用并生成」
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); select(tiles[i]); closeModal('use'); return; }
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: tiles.length - 1 }[e.key];
      if (to == null) return; e.preventDefault(); const t = tiles[clamp(to, 0, tiles.length - 1)]; t.focus(); select(t);
    });
    // uiChoice 会在 60ms 后把焦点交给主按钮；总览以浏览网格为主，稍后把焦点放回当前形态，方向键可直接使用
    setTimeout(() => { if (grid.isConnected) (grid.querySelector('.gal-tile.on') || grid.querySelector('.gal-tile'))?.focus({ preventScroll: true }); }, 90);
    (async () => {
      for (const tile of grid.querySelectorAll('.gal-tile')) {
        const sh = TerrainShapes.SHAPE_MAP.get(tile.dataset.shape);
        try {
          const r = await ShapeWorker.call('preview', { shape: sh.id, width: p0.width, height: p0.height, seed, land: shapeState.land / 100, rough: Number(shapeState.rough), mirror: mirrorOf(sh), maxSide: 110,
            theme: shapeState.auto ? sh.theme : p0.tileset }); // 3.40.0 修复：漏传主题，火山 / 沙漠等在总览里仍是绿地蓝水，与选用后的配色不符
          if (batch !== galleryBatch || !tile.isConnected) return;
          const cv = tile.querySelector('canvas');
          cv.width = r.width; cv.height = r.height; cv.style.aspectRatio = `${p0.width} / ${p0.height}`;
          cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.rgba), r.width, r.height), 0, 0);
          tile.querySelector('small').textContent = `陆地 ${Math.round(r.stats.landRatio * 100)}% · 陆块 ${r.stats.landmasses} · 高地 ${Math.round(r.stats.mountainRatio * 100)}%`;
          tile.classList.remove('loading'); tile.classList.add('ready');
        } catch (e) {
          if (batch !== galleryBatch || !tile.isConnected) return;
          tile.classList.remove('loading'); tile.querySelector('small').textContent = e.cancelled ? '已取消' : '预览失败';
        }
      }
    })();
  }
  const k = await pr;
  galleryBatch++; // 关闭后丢弃尚未返回的预览
  if (k !== 'use' && k !== 'gen') return;
  selectShape(picked, true);
  if (k === 'gen') generate();
}

async function showSeedGallery() {
  if (!guard()) return;
  if (!shapeActive()) {
    toast('种子画廊用于「地形形态」：先在「地形形态」里选择一个形态（如岛屿、群岛）', 'info', 4200);
    document.querySelector('[data-card="shape"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  const m = shapeMeta(shapeState.id), p0 = params();
  let picked = shapeSeed();
  const p = uiChoice(`种子画廊 · ${m.label}`, `
    <p class="help-p">同一套参数（${p0.width}×${p0.height} · 陆地 ${shapeState.land}% · ${MIRROR_LABELS[p0.mirroring]}）下不同种子的轮廓。点选一张，再选择「固定此种子」或「用它生成」；双击预览直接生成。</p>
    <div class="gal-grid" id="galGrid" role="listbox" aria-label="候选种子"></div>
    <div class="gal-bar"><div class="gal-actions"><button type="button" id="galReroll" class="gal-reroll"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>换一批</button>
      <button type="button" id="galStar" class="gal-star" aria-pressed="false" title="收藏 / 取消收藏所选种子（按形态分别保存在本机）"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/></svg><span>收藏</span></button></div>
      <span id="galPick" class="gal-pick" aria-live="polite"></span></div><div class="fav-row" id="galFavs" hidden></div>`,
    [{ key: 'cancel', label: '取消' }, { key: 'fix', label: '固定此种子' }, { key: 'gen', label: '用它生成', primary: true }], { wide: true });
  const grid = $('galGrid');
  /* 3.27.0：种子收藏 —— 选中种子的收藏状态、收藏夹（点选即把该种子放到第一格并重新排一批） */
  const renderFavs = () => {
    const box = $('galFavs'); if (!box) return;
    const favs = seedFavs(m.id);
    box.hidden = !favs.length;
    box.innerHTML = favs.length ? `<small>收藏的种子</small>` + favs.map((sd, i) => `<span class="chip fav-chip${sd === picked ? ' on' : ''}" style="--d:${i * 30}ms"><button type="button" class="fav-go" data-fav="${sd}" title="载入种子 ${sd}" style="all:unset;cursor:pointer">${sd}</button><button type="button" class="fav-x" data-unfav="${sd}" aria-label="移除收藏 ${sd}" title="移除收藏">✕</button></span>`).join('') : '';
  };
  const showPick = () => {
    const el = $('galPick'); if (el) el.innerHTML = `已选种子 <b>${picked}</b>`;
    const st = $('galStar'); if (st) { const on = seedFavs(m.id).includes(picked); st.classList.toggle('on', on); st.setAttribute('aria-pressed', String(on)); st.querySelector('span').textContent = on ? '已收藏' : '收藏'; }
    renderFavs();
  };
  const fill = async (seeds) => {
    const batch = ++galleryBatch;
    grid.innerHTML = seeds.map((sd, i) => `<button type="button" class="gal-tile loading${sd === picked ? ' on' : ''}" role="option" aria-selected="${sd === picked}" data-seed="${sd}" style="--d:${i * 50}ms">
      <span class="gal-cv"><canvas width="8" height="8"></canvas><i class="gal-spin" aria-hidden="true"></i></span>
      <span class="gal-meta"><b>${i === 0 && sd === shapeSeed() ? '当前 · ' : ''}${sd}</b><small>计算中…</small></span></button>`).join('');
    for (const tile of grid.querySelectorAll('.gal-tile')) {
      const sd = Number(tile.dataset.seed);
      try {
        const r = await ShapeWorker.call('preview', { ...shapeOpts(p0, sd), maxSide: 132 });
        if (batch !== galleryBatch || !tile.isConnected) return;
        const cv = tile.querySelector('canvas');
        cv.width = r.width; cv.height = r.height; cv.style.aspectRatio = `${p0.width} / ${p0.height}`;
        cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.rgba), r.width, r.height), 0, 0);
        tile.querySelector('small').textContent = `陆地 ${Math.round(r.stats.landRatio * 100)}% · 陆块 ${r.stats.landmasses} · 高地 ${Math.round(r.stats.mountainRatio * 100)}%`;
        tile.classList.remove('loading'); tile.classList.add('ready');
      } catch (e) {
        if (batch !== galleryBatch || !tile.isConnected) return;
        tile.classList.remove('loading'); tile.querySelector('small').textContent = e.cancelled ? '已取消' : '预览失败';
      }
    }
  };
  const fresh = (n) => { const out = new Set(); while (out.size < n) out.add(randSeed()); return [...out]; };
  if (grid) {
    grid.addEventListener('click', e => {
      const t = e.target.closest('.gal-tile'); if (!t) return;
      picked = Number(t.dataset.seed);
      grid.querySelectorAll('.gal-tile').forEach(x => { const on = x === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
      showPick();
    });
    grid.addEventListener('dblclick', e => { const t = e.target.closest('.gal-tile'); if (t) { picked = Number(t.dataset.seed); closeModal('gen'); } });
    grid.addEventListener('keydown', e => {
      const tiles = [...grid.querySelectorAll('.gal-tile')], i = tiles.indexOf(document.activeElement); if (i < 0) return;
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols }[e.key];
      if (to == null) return; e.preventDefault();
      // 3.27.0 修复：方向键移动焦点的同时选中该种子。旧版只移动焦点，而弹窗里的 Enter 会直接触发「用它生成」，
      // 生成的是之前用鼠标点过的那个种子，而不是键盘焦点所在的那张 —— 纯键盘无法挑选种子
      const t = tiles[clamp(to, 0, tiles.length - 1)]; t.focus(); t.click();
    });
    $('galStar')?.addEventListener('click', () => {
      const on = toggleSeedFav(m.id, picked), st = $('galStar');
      st.classList.remove('pop'); void st.offsetWidth; if (on) st.classList.add('pop');
      showPick(); toast(on ? `已收藏「${m.label}」种子 ${picked}` : `已取消收藏种子 ${picked}`, on ? 'success' : 'info', 2000);
    });
    $('galFavs')?.addEventListener('click', e => {
      const x = e.target.closest('[data-unfav]');
      if (x) { toggleSeedFav(m.id, Number(x.dataset.unfav)); showPick(); return; }
      const g = e.target.closest('[data-fav]'); if (!g) return;
      picked = Number(g.dataset.fav);
      const favs = seedFavs(m.id).filter(v => v !== picked);
      fill([picked, ...favs, ...fresh(GALLERY_SIZE)].filter((v, i, a) => a.indexOf(v) === i).slice(0, GALLERY_SIZE)); showPick();
    });
    $('galReroll')?.addEventListener('click', () => { const ic = $('galReroll').querySelector('svg'); ic?.classList.remove('spin'); void ic?.offsetWidth; ic?.classList.add('spin'); fill([picked, ...fresh(GALLERY_SIZE - 1).filter(x => x !== picked)].slice(0, GALLERY_SIZE)); });
    showPick();
    fill([picked, ...fresh(GALLERY_SIZE - 1).filter(x => x !== picked)].slice(0, GALLERY_SIZE));
  }
  const k = await p;
  galleryBatch++; // 关闭后丢弃尚未返回的预览
  if (k !== 'fix' && k !== 'gen') return;
  $('shapeSeed').value = String(picked); flashInput('shapeSeed');
  saveShapePrefs(); updateShapeSeedHint(); queueShapePreview(0);
  if (k === 'gen') generate(); else toast(`已固定形态种子 ${picked}`, 'success', 2400);
}

/* ------------------------------------------------------------------ ③ 主题切换：稳定的轻量过渡（3.28.0）
 * 不再为整页（尤其是持续绘制的 Canvas / 动态背景）建立 View Transition 快照。
 * 部分 Android WebView 在快速连续选择主题时，会因旧过渡被取消而清理新过渡的标记，出现一帧闪白 / 闪旧主题；
 * 同时旧实现安排一次 RAF 重绘后又同步 renderMap，重地图会被重复绘制。
 * 现在只对关键表面属性做短过渡，颜色改变后一次同步重绘画布；用递增 token + 单个计时器收尾，连点不会互相清理状态。 */
let themeTransitionTimer = 0, themeTransitionToken = 0;
function applyThemeAnimated(choice, fromEl) {
  if (!themeChoiceById(choice) || choice === S.themeChoice) return;
  const root = document.documentElement;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const alreadySwitching = !!themeTransitionTimer && root.classList.contains('theme-switching');
  const targetId = resolveTheme(choice);
  clearTimeout(themeTransitionTimer); themeTransitionTimer = 0;
  const token = ++themeTransitionToken;
  if (reduce) {
    root.classList.remove('theme-switching');
    applyTheme(choice, true, true, true);
    return;
  }
  if (targetId === S.themeId) {
    // 比如「跟随系统」切为当前外观相同的具体主题：仅更新选择与持久化。
    // 若另一个颜色过渡仍在进行，保留它并延长清理时间，不在中途强制跳到终态。
    applyTheme(choice, true, true, false);
    if (alreadySwitching) {
      themeTransitionTimer = setTimeout(() => {
        if (token !== themeTransitionToken) return;
        root.classList.remove('theme-switching'); themeTransitionTimer = 0;
      }, 240);
    }
    return;
  }
  if (!alreadySwitching) {
    root.classList.remove('theme-switching');
    root.classList.add('theme-switching');
    // 建立旧主题的过渡起点；连续切换时不移除该类，避免属性动画被重置到起始值。
    void root.offsetWidth;
  }
  // 首次切换同步重绘一次；快速连点期间将重绘合并到同一 RAF，只绘制最后选中的主题。
  applyTheme(choice, true, true, !alreadySwitching);
  themeTransitionTimer = setTimeout(() => {
    if (token !== themeTransitionToken) return;
    root.classList.remove('theme-switching'); themeTransitionTimer = 0;
  }, 240);
}

if (/[?&]debug\b/.test(location.search)) window.__tmx = { exportProject, canReplay, progressPayload, readProgress, replaySteps, reviveSteps, stashCurrent, movePolygonVertex, polygonVertexNear, matrixSig, resDirect, resPlaceIssue, stepResource, patchResources, matchedViewPreset, gridSteps, cmdkJumps, showRecipeQr, startTide, tideState: () => tide, ping, stashCurrent, rescueDraft, surpriseGenerate, tuneFairness, showCandidates, showDraftCard, hideDraftCard, HistoryStore, ProjectStore, runtimeDiagnostics, S, Engine, currentSpawns, dims, getMatrix, patchTmxUnits, parseTmx, finalTerrainFromTmx, applyFinalTerrain, groundFootprintOk, repairGroundPlacements, spawnCellValid, resourceCellValid, uiChoice, uiConfirm, globalUndo, globalRedo, removeSpawnIndex, spawnFairness, buildCcMap, ccMapFor, verifySpawnMapping, orderBySlot, makePlayerOne, showSlotTable, buildMapPngInfo, drawExportPng, showMapPngPreview, normalizeSlots, analyzeMap, doctorVerdicts, buildGrid, labelGrid, territoryBfs, showMapDoctor, setTerritoryLayer, hasManualWork, backupCurrent, restorePrevious, generate, loadPresets, saveUserPreset, applyUserPreset, deleteUserPreset, renderPresetOptions, syncTmxUnits, exportPair, rushAnalysis, costField, tmxTerrainMasks, setRoutesLayer, generateBestOf, buildPoster, showPoster, saveProject, wallLayerFor, shapeState, selectShape, ShapeWorker, shapeSeed, generateShapePipeline, queueShapePreview, showSaveAs, ExportLoc, patchTmxItems, resourcePoolGids, planNearSpawnResources, pickResourcePoints, groupSpawnOrbits, autoApplyNearSpawnResources, HistoryStore, pushHistorySnapshot, showHistory, randomizeParams, surpriseGenerate, removeNearSpawnResourceAt, mutateTmx, measure, setMeasure, densityInfo, openCmdk, closeCmdk, cmdkScore, CMDS, measureProfile, applyTheme, resolveTheme, readThemeChoice, cycleSlot, THEMES, THEME_CHOICES, openThemeMenu, closeThemeMenu, setFxEnabled, rollMapName, spawnUndoAction, profileHover, encodeRecipe, decodeRecipe, applyRecipe, recipeData, copyRecipe, pasteRecipe, health, runHealthBadge, loupe, setFocusMode, focusOn, saveViewShot, captureEditorState, restoreEditorState, restoreAfterAbort, resetAll, analyzeSymmetry, setSymmetryLayer, tourSpawn, closeSpawnCard, tour, playerRows, isFFA, tuneFairness, optimizeSpawnLayout, analyzeSpots, setSpotLayer, repairSpawnSymmetry, mapUnfinished, finishRemainingSteps, ccExtendableCap, onTeamModeChange, extendCcTileset, rushAnalysisFFA, recipeFrom, mapRecipeCode, flyViewTo, setPresetValue, ENGINE_MAX_CC, MAX_SPAWN_POINTS, projectPayload, restoreProject, loadTmxBytes, themeGridMove, showCompare, mapDigest, cmp, stageCompare, commitCompare, showSeedGallery, applyThemeAnimated, releaseImportedName, showShapeOverview, seedFavs, toggleSeedFav, tileScene, renderMap, setTilesLayer, ensureTiles, exportTilesImage, prepareTilePicture, moveSpawn, nudgeSpawn, mirrorMates, wallStateSig, finalizeOnEngine, ProjectStore, newProject, placeResourceAt, removeResourceAt, polygonClickAt, setMode, selectSpawn, buildCandidate, teamOf, candidateTmx, flyToCell, analysisSig, tilesUsable, mirrorBatches, rehomeSpawns, get routeCache() { return routeCache; } };
boot();
