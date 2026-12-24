# 铁锈战争地图生成器 · TMX MapForge Offline

> **改版声明**
>
> 本项目是开源项目 **[TMX MapForge](https://github.com/STORM-33/tmx-mapforge)**（Copyright © 2024 Hlib Vovod，MIT License）的**离线改版**，提供 **Android 版**（Kotlin WebView）和 **PC 版**（Rust + Tauri 2），两者共用同一份网页前端与 Rust/WASM 生成引擎。
> 移植、缺陷修复与功能开发均由 **Anthropic Claude（AI 编程助手）** 辅助完成。许可证沿用上游 MIT，见 [LICENSE](LICENSE)。
> 3.8.0 新增的 `terrain-shapes.js` 中，最初的 11 套形态模板参考自用户提供的「铁图工坊 0.12」APK 内置的「锈匠地图生成器」，噪声曾按 **FastNoiseLite**（© Jordan Peck，MIT License）的 OpenSimplex2S / Cellular 算法重写；3.24.0 起模板层全部重新设计，只保留经典 Perlin 噪声；3.27.0 新增的 4 套（环礁 / 三角洲 / 高原要塞 / 沼泽）由已有模板衍生。

---

**版本：3.38.0**（Android：`3.38.0-offline` / versionCode **52**　｜　PC：`3.38.0`）　｜　上一版本：3.37.0（versionCode 51）

> **3.38.0 本轮更新摘要：误删全部资源点与草稿丢失修复 · 导入地图可编辑资源点 · 资源点可撤销 · 配方码二维码 · 坐标标尺与跳转**
>
> - **修复误删**：在生成好的地图上右键 / 长按一个资源点，旧版会不加提示地删光全部，且不能撤销。现在只删点中的那一组，并可撤销。
> - **不再丢图**：没点「恢复」的旧草稿会转存到「版本历史」；导入 TMX / 项目、恢复草稿、从图片导入、重跑「① 海岸线」之前自动备份当前地图，提示条可一键找回。
> - **导入的地图也能改资源点**：导入、恢复、择优采用的地图可直接增删资源点，改动写进 TMX；资源点操作进入全局撤销（`Ctrl+Z`）。
> - **配方码二维码**：参数卡片一键出码，分享海报自动附码；编码在本机完成。
> - **定位更方便**：网格在任何缩放下可见并带行列标尺；点坐标牌或在命令面板输入 `120 85` / `p7` 直接跳转。
> - **界面**：空画布显示上次草稿卡片、恢复 / 导入地图时的退潮显影、撤销按钮写明下一步与剩余步数、步骤名不再截断。
> - **版本**：Android `3.38.0-offline` / versionCode `52`，PC `3.38.0`，前端项目记录版本 `3380`；项目 / TMX / 配方码格式不变。**引擎 WASM、Kotlin 与 Rust 代码本轮没有改动**。
>
> 完整实现与验证见下方「3.38.0 更新说明」。上一版本保留在「3.37.0 更新说明」。

---

> **3.37.0 更新摘要：引擎侧根治旧墙残留 · 镜像轨道不重叠 · PC 版「跟随系统」· 实景贴图刷新修复**
>
> - **引擎侧根治旧墙残留**：`run_finalize` 改为从「只含资源池」的 items 图层重新构建，不再沿用上次完成时写回的旧墙体瓦片；被当前墙体压住的资源点同步从位置 / 分组移除。3.36.0 的界面侧清空重放方案仍保留，引擎修复同时覆盖界面没走那条路径的情况（例如重跑海岸线 / 高度后再次完成）。
> - **修复镜像轨道重叠**：`add_resource_pulls` / `add_command_centers` 的对称轨道现在检查轨道内两两间距（Chebyshev ≥ 3）且兜底也不允许 3×3 footprint 重叠；对称轴两侧相邻格不再组成重叠的资源池 / 指挥中心（3.36.0 浏览器回归 21a 因此失败：资源池叠在一起、TMX 读回少一个点）。
> - **PC 版「跟随系统」**：`set_window_theme` 参数改为 `Option<bool>`，选「跟随系统」时传 `None` 解除窗口主题固定，系统切换深浅色时标题栏自动跟随；具体主题 / 昼夜流转仍固定为对应深浅色。
> - **实景贴图刷新**：出生点写回 TMX（`syncTmxUnitsNow`）后通知实景图层重新读取 / 重绘（3.36.0 浏览器回归 21m 因此失败：写回后实景仍是旧单位）；旧版需等用户下一次操作才刷新。
> - **补位出生点间距**：`rehomeSpawns` 用 `Math.hypot` 与 sep 比较（旧版把线性距离与平方距离 `dist2` 比较，实际只要求 √sep）；镜像批量放置（`mirrorBatches`）每项显式携带镜像模式，避免引擎沿用旧 `state.mirroring` 把镜像点放到错误位置。
> - **回归**：`placement-ground-test.js` 新增「镜像轨道不重叠（20 组 × 5 种对称）」与「引擎侧旧墙清理（含墙体压住资源点）」两节；浏览器回归新增第 22 节（补位间距 / 镜像批量参数 / PC 跟随系统标记）。全量浏览器回归 204 项通过。
> - **版本**：Android `3.37.0-offline` / versionCode `51`，PC `3.37.0`，前端项目记录版本 `3370`；项目 / 配方码格式不变，WASM 重新编译（576,138 字节）。
>
> 完整实现与验证见下方「3.37.0 更新说明」。上一版本保留在「3.36.0 更新说明」。

---

> **3.36.0 更新摘要：实景贴图 · 镜像联动与方向键微调 · 旧墙残留等 20 余处缺陷修复**
>
> - **实景贴图（新）**：用 TMX 自带的贴图把画布画成游戏里的样子（`J` 或画布右侧按钮），打开时从中央向外擦亮；小地图、海报可用实景样式，命令面板可导出整张实景大图（最长边 4096）。
> - **编辑增强（新）**：镜像联动移动出生点、方向键逐格微调、画多边形时逐点撤销 / Enter 闭合、随机资源点可以只删一个、清空墙体可以撤销。
> - **导出正确性修复**：完成地图后再擦掉的墙，重新导出时旧墙瓦片不再残留；近家资源池不再互相重叠；保存后恢复 / 导入不再丢失资源点；择优候选包的建造者按候选自己的地形落点。
> - **编号与队伍修复**：随机资源不再挤走出生点；玩家编号、手动队伍在微调 / 搬家 / 重新完成后保持不变；自由混战切回两队不再出现 `P4` 队伍和 `NaN`。
> - **版本**：Android `3.36.0-offline` / versionCode `50`，PC `3.36.0`，前端项目记录版本 `3360`；项目文件与配方码格式不变，旧项目、旧配方码照常使用。**引擎 WASM、Kotlin 与 Rust 原生代码本轮没有改动**（引擎侧旧墙清理与 PC 跟随系统已在 3.37.0 完成）。
>
> 完整实现与验证见下方「3.36.0 更新说明」。上一版本保留在「3.35.0 更新说明」。

---

> **3.35.0 更新摘要：修复 3.34.0 引擎语法错误并重编译 WASM · 恢复配方码地形确定性 · 落点体检不再误迁合法落点**
>
> - **引擎修复（关键）**：3.34.0 快照的 Rust 改动有 3 处语法错误（`let rr = ..., cc = ...;`），引擎根本无法编译，`wasm-pkg` 仍是 3.33.0 的旧二进制——3.34.0 的 3×3 陆地硬约束实际没有进入 WASM。本轮修复语法错误、抽取公共判定 `footprint_all_land`，并重新编译 `wasm-pkg`（3×3 约束真正生效：经典地图的自动布点不再出现落在水/岩浆上的落点）。
> - **恢复地形确定性**：移除 3.34.0 随落点随机的平滑保护掩码（保留「平滑后高度场写回状态」）。3.34.0 的保护掩码依赖随机出生点 / 资源点，导致同一配方码两次生成的地形不一致（第 11k 项回归失败）；移除后同种子地形逐格一致，残余的极少数落点边角被削平由落点体检兜底。
> - **手动放置同规则**：`run_place_cc_manual` / `run_place_resource_manual` 补 3×3 陆地校验，与自动布点、落点体检一致。
> - **落点体检精确化**：审计只看「3×3 footprint 是否全为陆地」，不再把墙边 / 多边形分层高地上的合法落点误判成「落在水/岩浆」并迁移（3.34.0 在山湖 / 迷宫形态下会误迁 2～8 个出生点与 8～12 个矿点并弹出误导提示）；迁移目标仍用完整合法性校验，资源池与出生点间距改为与引擎一致的 Chebyshev > 4；无 `res_pool` 瓦片的第三方 TMX 跳过资源迁移，避免快照与 TMX 不一致。
> - **回归**：`placement-ground-test.js` 新增「无误迁移」断言与合成注入迁移用例；浏览器回归新增第 20 节（形态模板无误迁提示 / 同种子地形逐格一致 / 快照与 TMX Ground 一致）。全量浏览器回归 176 项通过。
> - **版本**：Android `3.35.0-offline` / versionCode `49`，PC `3.35.0`，前端项目记录版本 `3350`；项目 / 配方码格式不变。
>
> 完整实现与验证见下方「3.35.0 更新说明」。上一版本保留在「3.34.0 更新说明」。

---

> **3.34.0 更新摘要：修复出生点 / 矿点建在水面或火山岩浆上 · 成图地形真值与落点体检**
>
> - **缺陷修复**：以最终 TMX 的 Ground 图层为「成图地形真值」，生成收口处统一体检；落在水/岩浆（火山模板的水即岩浆贴图）上的出生点与矿点就近移到合法陆地，实在无位置则移除，画面、Units / Items 图层与导出文件同步。
> - **判定统一**：布点、补矿、起始建造者、手动放置、公平度与地图体检全部读同一份最终地形，消除「界面是陆地、成品是水」的割裂。
> - **引擎侧补强**：`add_command_centers` 增加 3×3 陆地硬约束（旧版完全不检查高度）、资源池整块 3×3 判定、成图高度场写回状态（平滑保护掩码已在 3.35.0 移除，见上）。
> - **回归**：新增 `tools/placement-ground-test.js`，用真实 WASM 引擎跑 9 组经典 / 形态（含火山）组合；多次实测修复前不合格落点 32～41 个（引擎随机种子），修复后均为 0 个，Ground 图层逐格不变、Units 槽位一致。
> - **补充调整**：「每个出生点」近家资源补足个数由 2/3/4 三档改为 **2～20 连续可调**（数字输入框），偏好、UI 事件、配方码编解码与范围校验同步放宽；算法本身不变，配方码长度 / 结构 / 旧码兼容均不变。详见「3.34.0 更新说明 · 五」。
> - **版本**：Android `3.34.0-offline` / versionCode `48`，PC `3.34.0`，前端项目记录版本 `3340`；项目 / 配方码格式不变。
>
> 完整实现与验证见下方「3.34.0 更新说明」。上一版本保留在「3.33.0 更新说明」。

---

> **3.33.0 本轮更新摘要：网格编辑器修复 · 可访问性与多语言完善 · 50+ 人边界验证**
>
> - **修复间隙落笔**：点在海岸线方格之间的间隙时按网格几何反推最近格，不再无响应（对齐上游「按下间隙也能起笔」）。
> - **修复残留预览**：拖出网格外松开鼠标后清除残留落点预览；切换画笔 / 橡皮时旧预览配色立即切换。
> - **预览性能优化**：悬停落点预览改为差量更新，只切换新旧足迹差集（30×30 网格 + 10 格画笔不再整格重建 classList）。
> - **形态模式禁用完善**：地形形态激活时新增的网格控件一并变灰不可点，并用 `inert` 阻止键盘 Tab 进入网格编辑区。
> - **多语言与无障碍**：方格无障碍标签「海岸线方格 N,M：陆地 / 水域」新增 7 种语言翻译；英文界面下网格控件 / 提示 / aria-label 全部翻译。
> - **边界与回归**：新增第 19 节浏览器回归 9 项（含 60 人边界：自动补 `_ext` 瓦片集 firstgid 401、60 个指挥中心、仅 team 0–49 有建造者；360px 手机侧栏不溢出）；`.gitignore` 排除 `.screenshots/`。
> - **版本**：Android `3.33.0-offline` / versionCode `47`，PC `3.33.0`，前端项目记录版本 `3330`。
>
> 完整实现与验证见下方「3.33.0 更新说明」。上一版本保留在「3.32.0 更新说明」。

---

> **3.32.0 更新摘要：起始建造者（移植上游 cf837daa）· 蓝图更新 · 出生点编辑后建造者自动跟随**
>
> - **参考上游新特性**：5 份内置蓝图加入 `starting_builders` 瓦片集（firstgid 351，50 格，`unit="builder"` + `team=0..49`，内嵌贴图与上游一致）；Rust 引擎 `write_tmx` 在导出时为每个指挥中心在附近空地放置同队起始建造者（优先地图内侧 5 格，避开水面、资源池与其他单位）。
> - **离线版适配完善**：离线版的智能布点 / 大图分步 / 地形形态模板由 JS 侧放置出生点，引擎写 TMX 时 Units 图层还是空的；现在 `patchTmxUnits` 会按与 Rust 相同的落点规则重建建造者，增删 / 移动出生点后建造者自动跟随槽位，重复同步保持幂等（不会无谓重压缩 TMX）。
> - **兼容性**：导入 / 解析 TMX 时建造者不会被误判为出生点；没有 `starting_builders` 瓦片集的第三方 TMX 自动跳过建造者逻辑；项目载荷结构不变，项目格式标记 `3320`。
> - **版本**：Android `3.32.0-offline` / versionCode `46`，PC `3.32.0`，前端项目记录版本 `3320`。
>
> 完整实现与验证见下方「3.32.0 更新说明」。上一版本保留在「3.31.0 更新说明」。

---

> **3.31.0 更新摘要：可调海岸线网格编辑器 · 引擎细分次数按种子尺寸计算 · 配方码 v5**
>
> - **参考上游新特性**：移植上游 `GridEditor`（提交 d8417a71 / 39b4104c）：海岸线种子网格从固定 5×5 升级为 5–30 可调，支持画笔 / 橡皮拖动绘制、悬停落点预览（画笔金色、橡皮红色）、撤销 / 重做 / 清空；尺寸变化按「格心采样」缩放（10→9→10 不漂移），对称模式下镜像方格同步联动。
> - **引擎修复**：移植上游 f66a61ef：`run_coastline` 的细分次数不再使用固定 `UPSCALES` 表，而是按种子网格边长计算 `upscale_passes`；5×5 种子的细分次数与旧版完全一致，更大的种子网格不再产生低于地图瓦片粒度的冗余细分（例如 30×30 种子在 160×160 地图上只需 3 次细分）。
> - **兼容性**：默认仍为 5×5 经典棋盘；5×5 配方码继续写 29 字节版本 3 / 4（旧版 App 仍可读取），非 5×5 网格写版本 5 可变长位图；旧项目、旧偏好、旧方案照常读取，项目格式标记 `3310`。
> - **版本**：Android `3.31.0-offline` / versionCode `45`，PC `3.31.0`，前端项目记录版本 `3310`。
>
> 完整实现与验证见下方「3.31.0 更新说明」。上一版本保留在「3.30.0 更新说明」。

---

> **3.30.0 更新摘要：自动保存可见化 · 恢复入口保护 · 运行时错误诊断**
>
> - **修复草稿状态覆盖**：自动保存不再覆盖 `projectInfo` 中的「立即恢复」入口；保存状态放到独立的无障碍状态行。
> - **保存失败有反馈**：自动保存 / 手动保存失败会显示具体原因；自动保存错误按 45 秒节流，提示可直接触发「导出备份」，降低因 IndexedDB 配额或写入失败造成编辑丢失的风险。
> - **运行时诊断**：新增未处理脚本错误与 Promise 拒绝的统一记录和节流提示；不吞掉错误，完整上下文仍留在控制台，调试模式可查看最近一条诊断。
> - **工程可用性**：补齐 Unix 下 `gradlew` 可执行权限；Android / Web / PC 版本号统一滚动。
> - **版本**：Android `3.30.0-offline` / versionCode `44`，PC `3.30.0`，前端项目记录版本 `3300`。
>
> 本轮回归以当前实际运行结果为准；完整实现与限制见下方「3.30.0 更新说明」。上一版本保留在「3.29.0 更新说明」。

---

> **3.28.0 更新摘要：第二十二轮 · 主题切换闪帧修复 + 画布重绘去重 + 快速连点稳定性优化**
>
> - **修复闪烁**：取消整页 View Transition 截图和扩散式涟漪遮罩，避免动态背景 / Canvas 画面与快照不同步，以及旧过渡清理新过渡标记的竞态。
> - **平滑切换**：对页面主表面、卡片、按钮、输入框等可插值颜色属性使用 180ms 轻量过渡；不创建全屏动画合成层，不引入额外的全屏截图开销；遵循系统「减少动态效果」设置。
> - **画布优化**：主题发生实际变化时仅重绘一次；需要立即同步画布的切换会取消已排队帧，防止动态主题透明画布下出现一帧旧画面；快速连点时把绘制合并到同一帧。
> - **重复操作优化**：切换到视觉上相同的主题时，只更新选择模式、存储和无障碍提示，不重复刷新原生系统栏 / CSS 状态 / 地图画布。
> - **兼容性**：主题 ID、20 套具体主题、跟随系统 / 昼夜流转、动态背景开关与旧版主题存储迁移方式全部保留；项目文件格式和配方码格式不变，旧项目继续兼容。
> - **版本**：Android `3.28.0-offline` / versionCode `42`，PC `3.28.0`，前端项目记录版本 `3280`。
>
> 完整修复思路、实现方法和测试结果见下方「3.28.0 更新说明」；上一版本说明保留在「3.27.0 更新说明」。

---

## 3.38.0 更新说明

本轮审查以前端为主：通读了 `app.js` 的大部分、三个 Worker / 桥接脚本、`tile-view.js`、Android 与 PC 宿主代码，以及 Rust 引擎中与资源点相关的部分。`style.css` 与 `terrain-shapes.js` 没有逐行审，只做了交叉检查（未定义的变量 / 动画 / 控件 ID）并靠现有测试把关。疑似缺陷先在真实浏览器里复现，再修改，再写成回归用例。

### 一、新功能

| 功能 | 用法 | 说明 |
|---|---|---|
| **导入地图编辑资源点** | 分步模式选「资源」工具点击放置；右键 / 长按删除 | 适用于导入、恢复、择优采用以及引擎重启后的地图。直接修改 TMX 的 Items 图层，自动放置 / 删除镜像点；没有资源池贴图的第三方 TMX 会提示无法编辑 |
| **资源点撤销 / 重做** | `Ctrl+Z` / `Ctrl+Y`、全局撤销按钮、提示条「撤销」、⑤ 的「撤销」 | 放置、删除、随机布置、清空都可撤销，与出生点 / 墙体 / 多边形共用一个撤销栈 |
| **配方码二维码** | 参数卡片「配方码」右侧的二维码按钮；命令面板搜 `qr` | 手机扫码得到 `TMX1-` 开头的文字，复制后「使用配方码」。可保存为图片；分享海报右上角自动附码（导入的 TMX 没有配方，不附） |
| **坐标 / 玩家跳转** | 点状态栏右侧坐标牌，或 `Ctrl+K` 后输入 `120 85`（行 列）、`7` / `p7` | 画面飞过去并用光环标出落点 |
| **自适应网格与标尺** | 图层「网格」 | 按缩放自动选格距，主线对应的行号 / 列号标在地图上边和左边，与坐标牌一致（从 1 起） |
| **草稿卡片** | 打开 App 时自动出现在空画布中央 | 显示上次地图的缩略图、名称、尺寸和时间，点一下继续；取代原来 9 秒后消失的提示条 |
| **退潮显影** | 恢复 / 导入 / 采用地图时自动播放，约 1 秒 | 水位从最高处逐级下降，先露出山顶，最后是海岸。「生成过程动画」关闭或系统要求减少动态效果时不播放 |
| **撤销说明** | 悬停撤销 / 重做按钮 | 写明下一步会撤销什么，角标显示剩余步数 |

命令面板在外语界面下可以按屏幕上的标题搜索（旧版只认中文和拼音）。新增控件与主要提示有 7 种外语译文（繁体自动转换）；帮助面板新增的说明和少数带数字的状态文字仍显示中文，与此前同类文字一致。

### 二、发现并修复的问题

**会丢数据**

1. **删一个资源点删光全部**：引擎把一次随机布置的资源点当成一组，删其中一个等于整组删除。3.36.0 加了「只删这一个 / 全部删除」的询问，但只对「⑤ 随机布置」按钮生效；快速生成、地形形态、大图分步生成的地图没有登记随机组（实测 20 个 → 0 个，无提示）。现在在引擎结果的统一入口登记，择优采用的地图同样处理。
2. **没恢复的草稿被覆盖**：启动时提示有草稿，但用户直接生成了新地图，1.5 秒后自动保存就把草稿盖掉。页面因内存不足被系统回收后重开正是这种情形。现在本次会话第一次写草稿前，先把旧草稿转存到「版本历史」（历史里已有同一张则不重复存）。
3. **换图前没有备份**：只有「生成地图」会备份当前地图；导入 TMX / 项目、恢复草稿、图片导入、重跑「① 海岸线」都直接替换。「新旧对比」里的「换回上一张」也因此会换回一张更早的、与对比图不同的地图。现在这些入口统一先取备份，换图成功后才写入，失败时不动原备份。
4. **微调期间删掉的出生点复活**：公平度微调只盖了遮罩、没有加锁，快捷键仍然有效，算完后把旧列表整份写回。

**编辑结果不正确**

5. 在已有资源点上或旁边再点，会叠出第二个（2 → 4 → 6 个）。现在按 3×3 重叠检查并说明原因；镜像位置逐个检查，不合法的跳过。
6. 清空资源点后，近家资源立刻又被补回来。
7. 3 格内有近家资源点时，删的总是它，而不是点中的那个。
8. 资源点「撤销」按钮会弹出引擎最后一组，对生成好的地图等于清空全部。
9. 刚改完多边形就点「完成」，排队中的那次同步晚于完成地图执行，TMX 缺最后一笔。
10. 导出时「补完剩余步骤」忽略界面上的墙体吸附强度和随机种子。
11. 择优生成的最后一张失败时，采用前一张后继续分步编辑，改到的是引擎里那张失败地图的半成品。

**界面与参数**

12. 清空「宽度」离开输入框会变成 40，清空「出生点」会变成 0；现在恢复为原来的值。
13. 点「惊喜」后在确认框取消，左侧参数已经全部随机掉。
14. 「恢复默认」没有重置地形形态、陆地比例、形态种子和近家资源。
15. 项目文件里的 TMX 损坏时，地图没换，左侧参数却已被改掉。
16. 海岸线网格绘制途中第二根手指碰到，这一笔就再也撤销不了。
17. 视图方案的高亮停在上次点过的方案，与实际图层不符；现在按当前图层匹配。
18. 网格图层在缩放低于 4 倍时完全不画，大地图开了也看不到。
19. 三指缩放抬起一指后画面跳开；只画一半的多边形点「清空」会留下一条按了没反应的撤销记录；对称修复后对战预设不更新；步骤名「墙体与丘陵」「高度与海洋」被截断。
20. 系统要求减少动态效果时，选中出生点仍以每 50ms 一次重绘整张画布；现在画成静态。

### 三、实现细节

| 文件 | 修改 |
|---|---|
| `app/src/main/assets/app.js` | 资源点编辑重写：`resPlaceIssue`（落点检查）、`patchResources`（直改 TMX）、`recordRes` / `applyResDelta` / `stepResource`（按增量撤销，引擎与直改两条路径共用）；`stashCurrent` / `commitStash`（换图前备份）、`rescueDraft`（草稿转存）；`confirmOverwrite`、`heightPayload`、`commitGridStroke`、`matchedViewPreset`；`drawGrid` / `gridSteps`、`drawTide`、`drawPing`、`cmdkJumps`、`showRecipeQr`、草稿卡片 |
| `app/src/main/assets/qr.js`（新） | 离线二维码编码器：字节模式、纠错等级 M、版本 1～15，无第三方依赖 |
| `index.html` / `style.css` | 二维码按钮、草稿卡片、坐标牌改为按钮、步数角标；配方码一行改为标题独占一行，手机上按钮文字不再折行 |
| `tools/i18n/part5.txt`（新）、`engine.js`、`build.py` → `i18n.js` | 新增词条与句式，由 `build.py` 重新生成 |
| `tools/qr-test.py`（新） | 二维码核对：独立结构解码（逐块校验纠错码）+ OpenCV 图像识别 |
| `tools/browser-tests/run.py` | 新增第 23 节 36 项；`ONLY=23` 单独运行 |
| `tools/smoke-test.mjs`、`tools/near-res-tests/extracted.js`、版本号各处 | 锚点与版本同步 |

撤销记录的是「增加了哪些点、移除了哪些点」，不是整份快照，因此引擎重启、地图转为直改模式后，之前的步骤仍能继续撤销。撤销随机组中的点时，引擎只能整组删除，会先清空再把留下的点放回去，点多时有短暂进度提示。

### 四、兼容性与行为变化

- 项目文件、TMX 结构、配方码格式均不变（`PROJECT_FORMAT = 3380` 仅版本标记）。草稿多了可选的 `thumb` 缩略图字段，旧版会忽略。
- 「上一张地图」仍只有一个备份位，连续导入多张时只保留最近一张；更早的请用「版本历史」。
- 分步编辑到一半时重跑「① 海岸线」：画过墙体 / 多边形，或出生点、资源点操作超过两步，会先询问；只是反复试形状不会打扰。
- 退潮显影与坐标标尺只影响画布显示，不进入导出的 TMX 与小地图；「视图截图」会包含已开启的网格标尺。

### 五、本轮验证

| 检查 | 结果 |
|---|---|
| `node --check`（全部前端脚本）、`py_compile` | 通过 |
| `node tools/smoke-test.mjs` | 通过 |
| Playwright 浏览器回归第 1～23 节（逐节运行） | 通过：240 项（原有 204 项 + 新增 36 项） |
| `placement-ground-test` / `land-ratio-test` / `shape-sweep` / `preview-consistency-test` / `near-res-tests/run_all` | 通过：全部场景 / 225 组比例 + 270 组镜像 / 1080 组形态 / 14 组预览 / 全部 |
| `python3 tools/qr-test.py` | 通过：106 个二维码、版本 1～15，两种读回均一致；海报与弹窗截图也能识别 |
| Android / PC 构建、真机运行 | **未执行**：本环境没有 Android SDK、Kotlin 与 Rust 工具链。原生代码只改了版本号，请自行构建 |

发布前建议在真机上确认：长按删除资源点、网格双指绘制、二维码用微信 / 系统相机扫描、旧草稿转存。

### 六、当前快捷键（完整）

| 快捷键 | 功能 |
|---|---|
| `Ctrl+Enter` / `Ctrl+Shift+Enter` | 生成地图 / 择优生成 |
| `Ctrl+K` 或 `/` | 命令面板；输入 `120 85` 跳到坐标，`7` 或 `p7` 跳到玩家 |
| `Ctrl+Z` / `Ctrl+Y` | 全局撤销 / 重做（出生点、墙体、多边形、资源点） |
| `Ctrl+S` / `Ctrl+E` / `Ctrl+Shift+S` | 保存项目 / 导出 TMX 与小地图 / 另存为 |
| `Ctrl+V`（画布区） | 粘贴配方码 |
| `V` `B` `P` `C` `R` | 分步模式工具：平移 / 画笔 / 多边形 / 出生点 / 资源 |
| `[` / `]` | 画笔变小 / 变大 |
| 方向键（`Shift` = 5 格） | 微调选中的出生点；未选中时平移画布 |
| `Enter` / `Backspace` | 绘制多边形时闭合 / 退回一点 |
| `Del` | 删除选中的出生点 |
| `F` / `0` / `+` / `-` | 适应画布 / 1:1 像素 / 放大 / 缩小 |
| `Shift+V` | 切换视图方案 |
| `J` `T` `L` `N` `Y` `K` | 实景 / 领地 / 接敌路线 / 近家范围 / 对称检查 / 落点热力 |
| `D` `M` `I` `U` `X` `O` | 体检 / 槽位表 / 小地图预览 / 测距 / 新旧对比 / 公平度微调 |
| `G` / `Shift+G` | 种子画廊 / 形态总览 |
| `,` / `.` | 出生点巡视 |
| `Z`、`H` 或 `?`、`Esc` | 专注模式、帮助、取消 / 关闭 |

---

## 3.37.0 更新说明

本轮在 3.36.0 基础上做全量审查并重新编译 WASM / Android / PC：修复引擎侧旧墙残留与镜像轨道重叠两处根源缺陷，补上 PC 版「跟随系统」标题栏，修正实景贴图刷新与两处 JS 细节；项目文件、TMX 数据结构与配方码格式均不变。

### 一、发现并修复的问题

1. **旧墙残留的引擎根源（3.36.0 已知未改）**：`run_finalize` 之前克隆上次完成时写回的 `state.items_matrix` 作为起点，墙体 / 悬崖瓦片混在图层里；完成后再擦墙 / 撤销 / 改多边形重新完成，旧墙仍在（界面侧 3.36.0 的「清空并放回资源」只覆盖了走那条路径的操作；重跑海岸线 / 高度等会清掉界面记录却保留引擎 items 图层）。现在 `run_finalize` 从 `state.resource_positions` 重建只含 3×3 资源池的 items 图层，被当前墙体压住的资源点同步从 `resource_positions` / `resource_groups` 移除（提示「资源点被新画的墙体压住，已移除」），与界面侧行为一致且覆盖所有入口。
2. **镜像轨道内部重叠（浏览器回归 21a 失败）**：`add_resource_pulls` / `add_command_centers` 构建对称轨道时只检查候选点与已选点的间距，没有检查同一轨道内镜像点之间的距离。垂直 / 水平对称轴两侧相邻的 `(r,c)` 与 `(r,c+1)` 会组成 2 点轨道一起放下，两个 3×3 资源池（或指挥中心）重叠：实测 120×120、垂直对称、12 随机资源 + 每点 10 个近家资源时出现中心相距 1 格的资源对，TMX 读回 64 个只剩 63 个。现在轨道内任意两点 Chebyshev < 3 时跳过该轨道（由后续逐个补位仍按最小间距挑选一侧），最后兜底也不再允许 3×3 footprint 重叠。
3. **PC 版「跟随系统」固定窗口主题（3.36.0 已知未改）**：`set_window_theme(light: bool)` 每次都把窗口主题固定为当前解析出的浅 / 深色，之后系统切换深浅色标题栏不再跟随。现在参数改为 `Option<bool>`：`light: None` 表示跟随系统（`window.set_theme(None)`）；`app.js` 在主题为「跟随系统」时置 `window.__tmxFollowSystem`，`desktop-bridge.js` 据此传 `null`。选「跟随系统」但解析外观与当前一致（`visualChanged` 为 false）时也会通知桥接解除固定；具体主题 / 昼夜流转仍固定为对应深浅色。
4. **实景贴图写回后不刷新（浏览器回归 21m 失败）**：`syncTmxUnitsNow` 把出生点写回 TMX（含起始建造者等 Units 变化）后没有排帧，实景图层继续显示写回前的旧单位，要等用户下一次操作才更新。现在写回后若实景图层开启即 `scheduleRender()`，场景只更新变化的块、不重画地形。
5. **补位出生点间距判定单位错误**：`rehomeSpawns` 的 `sep` 是线性距离（`max(3, 短边×0.04)`），旧版却用 `dist2`（平方距离）与它比较，实际只要求 √sep；160 图实测补位出生点可能只隔 2.5 格。现在统一用 `Math.hypot(...) >= sep`，与落点体检一致。
6. **镜像批量放置漏传镜像模式**：`mirrorBatches` 生成的 `place_cc_manual` / `place_resource_manual` 请求不带 `mirroring`，引擎沿用自己的 `state.mirroring`；用户改过对称下拉框或手动放置资源点后两者可能不一致，镜像点会被放到错误位置。现在每个请求显式携带快照的镜像模式。

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `original-rust-map-gen/src/pipeline.rs` | `run_finalize` 从 `resource_positions` 重建 items 图层；被当前墙体压住的资源点从位置 / 分组移除 | 引擎侧根治旧墙残留，覆盖界面未记录的情况 |
| `original-rust-map-gen/src/algorithms/placement.rs` | 新增 `orbit_ok` / `overlaps_any`；`add_resource_pulls` / `add_command_centers` 校验轨道内间距与兜底不重叠 | 对称轴两侧相邻格不再生成重叠的资源池 / 指挥中心 |
| `app/src/main/assets/wasm-pkg/*` | 重新编译生成（wasm-bindgen 0.2.114，`rust_map_gen_bg.wasm` 576,138 字节） | 上述引擎修复生效 |
| `desktop/src/main.rs` | `set_window_theme(window, light: Option<bool>)` | PC 版「跟随系统」解除窗口主题固定 |
| `app/src/main/assets/desktop-bridge.js` | `setSystemBars` 按 `window.__tmxFollowSystem` 传 `light: null / true / false` | 桥接跟随系统状态 |
| `app/src/main/assets/app.js` | `applyTheme` 维护 `window.__tmxFollowSystem` 并在「跟随系统」时也通知桥接；`syncTmxUnitsNow` 写回后通知实景刷新；`rehomeSpawns` 用 `Math.hypot`；`mirrorBatches` 请求带 `mirroring`；版本号 / 注释滚动；调试接口导出 `mirrorBatches` / `rehomeSpawns` | 修复上述 3–6 |
| `tools/placement-ground-test.js` | 新增第 5 节「镜像轨道不重叠」（20 组 × 5 种对称 + TMX 读回中心计数）与第 6 节「引擎侧旧墙清理」（画墙 → 清空重新完成后 Items 逐格还原、墙体压住资源点后移除） | 把引擎修复固化为回归 |
| `tools/browser-tests/run.py` | 新增第 22 节（3 项）：补位间距 / 镜像批量参数 / PC 跟随系统标记；`ONLY=22` | 端到端覆盖本轮修复 |
| `tools/smoke-test.mjs` | 版本锚点升级到 3.37.0 / versionCode 51 / PROJECT_FORMAT 3370；新增 3.37.0 引擎 / 桌面 / 前端锚点 | 防止版本滚动遗漏 |
| 版本相关 | `app.js` / `app/build.gradle.kts` / `desktop/Cargo.toml` / `Cargo.lock` / `tauri.conf.json` / `worker.js` / `desktop-bridge.js` | 跨端版本一致 |
| `tools/near-res-tests/extracted.js` | 由 `extract.js` 重新生成 | 与 app.js 保持同步 |

### 三、兼容性与行为边界

- **旧数据**：项目文件、偏好、参数方案、配方码格式均不变（`PROJECT_FORMAT = 3370` 仅版本标记），3.36.0 及更早的项目 / 配方码照常读取。
- **对称资源点**：靠近对称轴、无法同时保持镜像且不重叠的候选现在只放一侧（由逐个补位挑选），不再生成叠在一起的两个池；总数量不变。
- **墙体压住资源点**：引擎完成地图时会移除被当前墙体压住的资源点（界面侧 3.36.0 已有的提示与行为在引擎侧也生效）。
- **PC 标题栏**：主题为「跟随系统」时标题栏跟随系统深浅色；选具体主题或昼夜流转时按当前解析结果固定。

### 四、本轮验证与构建

| 检查 | 本轮执行结果 |
|---|---|
| `node --check`（app.js / worker.js / desktop-bridge.js / i18n.js / shape-worker.js / terrain-shapes.js / tile-view.js / smoke-test.mjs / placement-ground-test.js）、`python -m py_compile tools/browser-tests/run.py` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.37.0 版本 / 引擎旧墙清理 / 镜像轨道 / PC 跟随系统 / 实景刷新 / 补位间距锚点 |
| `node tools/placement-ground-test.js` | **通过**：9 组场景 + 合成注入 + 镜像轨道不重叠（20 组 × 5 种对称，2400 资源对重叠 0、TMX 读回不一致 0）+ 引擎侧旧墙清理（新增瓦片 39 → 清空后差异 0；墙体压住资源点已移除） |
| `node tools/land-ratio-test.js` / `shape-sweep.js` / `preview-consistency-test.js` / `near-res-tests/run_all.js` | **通过**：225 组比例 + 270 组镜像（failures=0）/ 1080 组形态（bad=0）/ 14 组预览一致性 / 全部近家资源测试 |
| Playwright 全量浏览器回归（第 1～22 节） | **通过**：204 项检查全部通过（含修复的 21a / 21m 与新增第 22 节） |
| WASM 重编译（`cargo build --target wasm32-unknown-unknown --release` + `wasm-bindgen --target web`） | **通过**：576,138 字节 |
| Android `assembleRelease` + `assembleDebug`（JDK 17） | **通过**：`app-release.apk`（已签名）/ `app-debug.apk` |
| PC `cargo build --release` + `cargo tauri build` | **通过**：`tmx-mapforge.exe` / NSIS 安装包 / MSI 安装包 |

---

## 3.36.0 更新说明

本轮通读了 `app.js`（去注释约 7800 行）、三个 Worker / 桥接脚本、Android 宿主与 PC 宿主，以及 Rust 引擎中与画笔、资源、完成地图相关的部分；`terrain-shapes.js` 与 `style.css` 没有逐行审，靠现有测试把关。疑似缺陷先在真实浏览器或真实 WASM 上复现，再修改，再写成回归用例。

### 一、新功能

| 功能 | 用法 | 说明 |
|---|---|---|
| **实景贴图** | `J`、画布右侧按钮、图层「实景」、视图方案「实景」 | 读取将要导出的那份 TMX，用瓦片集内嵌的贴图（`embedded_png`）逐格绘制 Ground / Items 图层，再叠加指挥中心与建造者图标，因此看到的就是游戏会加载的内容。放大后资源点变成空心框、出生点变成描边圈加编号角标，不遮挡贴图 |
| **实景图片** | 小地图样式「实景贴图 + 编号」；开着实景生成海报；命令面板「导出实景大图」 | 大图最长边不超过 4096、每格最多 20 像素（160×160 的地图为 3200×3200） |
| **镜像联动** | 出生点卡片「镜像联动」开关；拖动时按住 `Shift` 临时切换 | 对称地图上移动一个出生点，镜像玩家一起移动，拖动时同时预览全部去向；任一镜像位置不合法则整体不动 |
| **方向键** | 选中出生点时微调 1 格，`Shift` 为 5 格；未选中时平移画布 | 连续微调合并成一步撤销 |
| **多边形逐点撤销** | `Backspace` / `Ctrl+Z` / 撤销按钮退回一个顶点，`Enter` 闭合 | 旧版点错一下只能取消重画 |
| **随机资源点单独删除** | 右键 / 长按随机资源点 | 可选「只删这一个（含镜像点）」或「全部删除」；旧版只能整组删除 |
| **体检新提示** | 地图体检 | 两队总量接近、但同队内有人地盘不到人均 75% 时给出提示并可定位 |

切换到「分步编辑」时会自动滚动到步骤卡片；「视图方案」整行补齐了此前缺失的译文，本轮新增的控件、命令和主要提示有 7 种外语译文（繁体自动转换）；帮助面板新增的说明和少数动态提示仍显示中文，与此前同类文字一致。

### 二、发现并修复的问题

**导出内容不正确**

1. **旧墙瓦片残留**：引擎完成地图时会把墙体瓦片写回自己的 items 图层，下次完成又从这份图层开始。完成后擦掉 / 撤销墙体再「重新生成并导出」，画布上墙没了，TMX 里旧墙仍在（实测一段墙的 186 个瓦片一个不少）。现在重新完成前比较墙体状态，变过就清空 items 图层并放回资源点。
2. **资源点读回丢失、错位**：旧版用 8 连通分量识别资源池，斜角相邻的两个会并成一个。近家资源每点 10 个时，110 个资源点保存后恢复只剩 85 个，坐标正确的 70 个。现在直接定位带 `res_pool` 属性的中心瓦片，实测 112 / 112 一致。
3. **近家资源池重叠**：不同出生点的环带重叠时会选中同一格或相邻格，瓦片互相覆盖。现在所有出生点共用已选点并保持间距。
4. **候选包的建造者落点错误**：「导出全部候选」按当前画布上的地图找建造者位置，而不是候选自己的地形。
5. **候选图漏了落点体检**：现在与正常生成走同一流程。

**出生点编号与队伍**

6. **编号错乱**：出生点与资源 / 新地形冲突时，旧版先剔除再追加到末尾，后面所有玩家编号前移（实测挪动 2 个，6 位玩家的编号改变）。现在原位替换，队伍一并保留。
7. **随机资源挤走出生点**：引擎不知道界面侧放置的出生点。现在先同步给引擎再布置资源（人数 × 面积过大时跳过，退回第 6 条的原位替换）；手动放资源时同样检查 4 格间距。
8. **用户编辑被引擎旧数据覆盖**：重新完成时只要引擎保留的旧出生点有一个不合格，就会用整份旧列表替换用户的出生点。
9. **落点体检误删出生点**：旧版先迁移资源点，可能占掉出生点附近唯一的合法位置（合成用例原版 8 次失败 4 次）。现在出生点优先，资源点搜索半径由 8 格放宽到 20 格。
10. **一键微调丢队伍**：手动改过的队伍以坐标为键，微调后丢失。
11. **自由混战标记泄漏**：混战中拖动出生点后切回两队，队伍变成 `P4`，领地统计出现 `NaN`，队伍下拉框空白。

**编辑与界面**

12. **清空墙体无法撤销**：确认框写着「可用撤销恢复」，但引擎清空时删掉了笔触历史。现在由界面侧记录画笔操作，撤销清空会按顺序重画，之后仍可逐笔撤销。
13. **自由混战看不到接敌路线**：路线已算好，但只在两队模式下绘制。
14. **图层刷新被推迟**：选中出生点时画布每 50ms 重绘，旧版每次都重置 90ms 的重建定时器，领地 / 路线 / 对称图层可能迟迟不更新。
15. **视图动画覆盖用户操作**：飞行动画途中滚轮缩放会被弹回。
16. **新建项目后草稿复活**：清空前排队的自动保存把空项目写了回来。
17. **数据库连接失效后一直保存失败**：IndexedDB 连接被系统关闭后现在会自动重连。
18. **配方码误报**「界面上改过的参数尚未生成」：种子留空时必现。
19. **导出小地图偶尔很慢**：`toBlob` 会被页面动画推迟；中小尺寸改为同步编码（测试环境约 0.5 秒，此前 0.8～1.7 秒）。
20. **其他**：主按钮涟漪叠加两层；分数清空后又被旧动画盖回；海报可能画出移动前的领地，混战海报缺少指标；混战地图名和配方摘要写成「4v4」；配方码不含玩法时，出生点数量与预设不同步。

### 三、实现细节

| 文件 | 修改 |
|---|---|
| `app/src/main/assets/tile-view.js`（新） | 实景渲染器：32×32 格分块缓存、每格 20 / 8 / 4 像素三级细节加平均色底图、每帧限时、按像素总量淘汰、只重画变化的块；支持 Tiled 翻转标志；不依赖应用状态 |
| `app/src/main/assets/app.js` | 实景衔接（`ensureTiles` / `drawTiles` / `setTilesLayer` / `exportTilesImage`）；`finalizeOnEngine` 统一所有完成入口；`stepBrush`、`rehomeSpawns`、`carryTeams`、`mirrorMates`、`syncSpawnsToEngine`；`repairGroundPlacements` 调整顺序；其余见上 |
| `index.html` / `style.css` | 实景按钮与图层、联动开关、视图方案、样式；动画遵循「减少动态效果」 |
| `tools/i18n/part4.txt`（新）、`engine.js`、`build.py` → `i18n.js` | 新增词条与句式，由 `build.py` 重新生成 |
| `tools/browser-tests/run.py` | 新增第 21 节 24 项；`ONLY=1` 可单独跑第 1～10 节 |
| `tools/placement-ground-test.js` | 断言计入引擎自身偶发的不合格落点，消除误报 |
| `tools/smoke-test.mjs`、`tools/near-res-tests/extracted.js`、版本号各处 | 锚点与版本同步 |

实景图层在地图被改动、尚未重新生成 TMX 时自动退回色块，避免显示与画布不一致的内容；没有内嵌贴图的第三方 TMX 会提示并保持色块。

### 四、兼容性与已知限制

- 项目文件、TMX 结构、配方码格式均不变；旧项目里残留的混战队伍标记读取时会被过滤。
- 从本版起重新生成的近家资源会避开重叠，因此同一配方码的近家资源位置可能与旧版不同；地形不受影响。
- 清除旧墙需要逐组放回资源点，引擎每次调用都回传整张快照：160×160 每组约 50ms，1000×1000 约 0.5 秒。只在完成后又改过墙体时发生，过程有进度、可取消。
- **已知未改（需要改 Rust / 重编译，本轮环境没有工具链）**：
  - 引擎侧根治旧墙残留：`run_finalize` 应从只含资源池的图层开始，而不是从写入过墙体的 `state.items_matrix` 开始。（已在 3.37.0 完成并重编译 WASM）
  - PC 版「跟随系统」：`set_window_theme` 会固定窗口主题，之后系统切换深浅色可能不再生效。建议把参数改为 `Option<bool>`，跟随系统时传 `None`。这是读代码得出的推断，没有实机验证。（已在 3.37.0 完成）

### 五、本轮验证

| 检查 | 结果 |
|---|---|
| `node --check`（7 个前端脚本）、`py_compile run.py` | 通过 |
| `node tools/smoke-test.mjs` | 通过：65 项 |
| `node tools/placement-ground-test.js` | 通过：连续运行 60 次无失败 |
| `land-ratio-test` / `shape-sweep` / `preview-consistency-test` / `near-res-tests/run_all` | 通过：225 组比例 + 270 组镜像 / 1080 组形态 / 14 组预览 / 全部 |
| Playwright 浏览器回归第 1～21 节（逐节运行） | 通过：200 项 |
| Android / PC 构建、真机运行 | **未执行**：本环境没有 Android SDK、Kotlin 与 Rust 工具链；请自行构建后在真机上确认实景贴图的流畅度与大图导出 |

---

## 3.35.0 更新说明

本轮针对 3.34.0 快照做全量审查：修复引擎源码语法错误并重新编译 WASM，恢复被破坏的配方码地形确定性，修正落点体检误迁合法落点的问题，并补齐手动放置的 3×3 陆地校验；项目文件、TMX 数据结构与配方码格式均不变。

### 一、发现并修复的问题

1. **3.34.0 引擎源码无法编译，WASM 仍是旧版**：`placement.rs`（2 处）与 `pipeline.rs`（1 处）写成了 `let rr = r as isize + dr, cc = c as isize + dc;`，不是合法 Rust；3.34.0 快照没有重编译 WASM，`app/src/main/assets/wasm-pkg/*` 仍是 3.33.0 的二进制。结果是 3.34.0 的 `add_command_centers` / `add_resource_pulls` 3×3 陆地硬约束**完全没有生效**，只靠 JS 落点体检事后补救。现在修正语法并抽取公共函数 `footprint_all_land`，重新编译 WASM（`rust_map_gen_bg.wasm` 569,516 → 573,420 字节）；实测 9 组回归里引擎直接布点的不合格落点从旧 WASM 的 31 个（多次实测 32～41）降到 0～1 个（仅极少数 footprint 边角被对角平滑削平），15 套形态模板 45 组抽样为 0 个，残余个例由落点体检就近迁移兜底。
2. **配方码地形确定性被破坏**：3.34.0 在 `run_finalize` 中把「已放置出生点 / 资源点的 3×3 footprint」加入平滑保护掩码。出生点（`placeSpawns` 随机挑候选）与资源点（引擎随机）每次生成位置不同 → 保护掩码不同 → 平滑后的成图地形不同。浏览器回归第 11k 项「配方码套用并生成地形完全一致」因此失败（两次生成 `height_map` 哈希不同）。3.35.0 移除落点保护掩码，平滑只依赖地形与手绘墙体（确定性），保留「平滑后高度场写回状态」；残余的极少数 footprint 边角被对角平滑削平的情况由 JS 落点体检就近迁移兜底。
3. **落点体检误迁合法落点**：3.34.0 的体检对已放置资源点调用 `resTerrainValid`（额外检查墙线 / 多边形分层边界半径 2）、对出生点调用 `spawnCellValid`（额外检查 items 半径 2 / 分层墙线），而引擎自动布点按自己的规则（资源距墙 1 格、出生点距墙 1 格、多边形模式用边界矩阵）放点。在火山 / 山湖 / 迷宫等带分层高地与坡道的形态模板上，3.34.0 会把大量本来合法（3×3 全是陆地）的落点判为「落在水/岩浆上」并迁移（山湖：2 出生点 + 12 矿点；迷宫：8 出生点 + 8 矿点；火山：2 矿点），还会弹出误导提示。现在体检只审计「3×3 footprint 是否全是陆地」；迁移目标仍用完整合法性规则校验。
4. **资源迁移后可能让邻近出生点变非法**：3.34.0 迁移资源点时只要求与出生点欧氏距离 ≥ 4，斜向 `(3,3)` 距离 4.24 也满足，但资源池 3×3 会压进出生点半径 2 的 items 检查圈，导致原本合法的出生点被迫二次迁移。现在改为与引擎 `has_positive_in_radius(units, r, c, 4)` 一致的 Chebyshev 距离 > 4。
5. **无 `res_pool` 瓦片时快照与 TMX 不一致**：第三方 TMX 找不到 `res_pool` 瓦片时 `patchTmxItems` 无法写入，但 3.34.0 仍会修改快照的 `resource_positions` 并计入迁移数。现在 `poolGidSet` 为空时跳过资源修补（保持快照与 TMX 一致）。
6. **手动放置未检查 3×3 陆地**：`run_place_cc_manual` / `run_place_resource_manual` 只检查中心格 `height_map > 0`，与自动布点的 3×3 规则不一致。现在两处都调用 `footprint_all_land`，直接调用引擎接口也无法把落点放到水/岩浆上。
7. **悬崖掩码读取的 TMX 版本**：`applyEngineResult` 里 `attachCliffMask(s, r.tmx_bytes)` 改为读取修补后的 `S.lastTmx`，保证悬崖掩码与当前导出基底一致。

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `original-rust-map-gen/src/algorithms/placement.rs` | 修正 2 处 `let a = ..., b = ...;` 语法错误；新增 `footprint_all_land`；`add_resource_pulls` / `add_command_centers` 复用 | 引擎可编译，3×3 陆地硬约束真正进入 WASM |
| `original-rust-map-gen/src/pipeline.rs` | 修正 1 处语法错误；移除落点平滑保护掩码（保留 `state.height_map` 写回）；`run_place_cc_manual` / `run_place_resource_manual` 增加 `footprint_all_land` 校验 | 恢复地形确定性 + 手动放置同规则 |
| `app/src/main/assets/wasm-pkg/*` | 重新编译生成（wasm-bindgen 0.2.114） | 3.34.0 + 3.35.0 引擎改动生效 |
| `app/src/main/assets/app.js` | `repairGroundPlacements` 改为只按 `groundFootprintOk` 判定不合格落点、资源与出生点 Chebyshev 间距 > 4、无 `res_pool` 跳过资源修补；移除不再使用的 `resTerrainValid`；`attachCliffMask` 改用 `S.lastTmx`；版本号 / 注释滚动；调试接口导出体检函数 | 修复误迁、不一致与测试可观测性 |
| `tools/placement-ground-test.js` | 新增「修复前无不合格落点时不得迁移任何落点」断言；新增合成注入用例（把出生点 / 资源点挪到水域，验证迁移后落点全在陆地、Ground 不变、Units / Items 一致）；抽取列表同步 | 把本轮修复固化为回归 |
| `tools/browser-tests/run.py` | 新增第 20 节（3 项）：形态模板固定种子生成无误迁提示 / 8 出生点齐全 / 落点全陆地 / 同种子地形逐格一致；经典生成快照与 TMX Ground 逐格一致 | 端到端覆盖本轮修复 |
| `tools/smoke-test.mjs` | 版本锚点升级到 3.35.0 / versionCode 49 / PROJECT_FORMAT 3350；更新 3.34.0 引擎锚点；新增 3.35.0 锚点 | 防止版本滚动遗漏 |
| 版本相关 | `app.js` / `app/build.gradle.kts` / `desktop/Cargo.toml` / `Cargo.lock` / `tauri.conf.json` / `worker.js` / `desktop-bridge.js` | 跨端版本一致 |
| `tools/near-res-tests/extracted.js` | 由 `extract.js` 重新生成 | 与 app.js 保持同步 |

### 三、兼容性与行为边界

- **旧数据**：项目文件、偏好、参数方案、配方码格式均不变（`PROJECT_FORMAT = 3350` 仅版本标记），3.34.0 及更早的项目 / 配方码照常读取。
- **引擎与体检分工**：引擎自动布点与手动放置都保证 3×3 陆地；平滑不再因落点而改变地形；若平滑仍削平了某个 footprint 边角（实测约每几十张经典图 1 个出生点边角，形态模板 45 组抽样 0 个），`applyEngineResult` 的落点体检会就近迁移并提示。
- **第三方 TMX**：Ground 瓦片无法识别（>40% 未知）或缺少 `res_pool` 瓦片时跳过对应修补，行为与旧版一致。
- **配方码可复现性**：同一配方码两次生成的地形（`height_map`）逐格一致；出生点 / 资源点仍保留随机挑选多样性。

### 四、本轮验证与构建

| 检查 | 本轮执行结果 |
|---|---|
| `node --check`（app.js / worker.js / desktop-bridge.js / i18n.js / shape-worker.js / terrain-shapes.js / smoke-test.mjs / placement-ground-test.js）、`python -m py_compile tools/browser-tests/run.py` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.35.0 版本 / WASM 重编译 / 确定性平滑 / 手动放置 3×3 / 体检精确化锚点 |
| `node tools/placement-ground-test.js` | **通过**：9 组真实 WASM 场景修复后不合格落点 0、无误迁移；合成注入出生点 / 资源点均迁移成功且 Ground 不变、Units / Items 一致 |
| `node tools/land-ratio-test.js` / `shape-sweep.js` / `preview-consistency-test.js` / `near-res-tests/run_all.js` | **通过**：225 组比例 + 270 组镜像（failures=0）/ 1080 组形态（bad=0）/ 14 组预览一致性 / TMX · 资源点 · 对称 · 确定性 · 配方码每点个数往返全部通过 |
| Playwright 全量浏览器回归（第 1～20 节） | **通过**：176 项检查全部通过（含修复的 11k 配方码地形一致性与新增第 20 节） |
| WASM 重编译（`cargo build --target wasm32-unknown-unknown --release` + `wasm-bindgen --target web`） | **通过** |
| Android `assembleRelease` + `assembleDebug`（JDK 17） | **通过**：`app-release.apk`（已签名）/ `app-debug.apk` |
| PC `cargo build --release` + `cargo tauri build` | **通过**：`tmx-mapforge.exe` / NSIS 安装包 / MSI 安装包 |

---

## 3.34.0 更新说明

本轮修复「出生点 / 矿点几率会建造在水面或火山岩浆上，位置不合理且没办法使用」，并把落点判定统一到最终成图地形；项目文件、TMX 数据结构与配方码格式均不变。

### 一、发现并修复的问题

1. **引擎布点不检查地形**：`add_command_centers` 只接收 `height_map_shape`（行列数），完全没有高度场，只把低分辨率海岸线矩阵当排序偏好，因此精确到地图格后指挥中心可以直接落在水/岩浆上。现在改为接收 `&Matrix`，候选格要求中心 3×3 全是陆地。
2. **资源池只查中心一格**：`add_resource_pulls` 的 `walkable` 只判断 `height_map.get(r,c) > 0`，而资源池实际占 3×3，池边压到水/岩浆时游戏里那一片不可用。现在整块 3×3 都要求陆地。
3. **成图平滑偷改地形**：`run_finalize` 的 `smooth_terrain_tiles` 会把孤立的 level=1 陆地削成 level=0（水/岩浆），而布点用的是平滑前的 `height_map`，快照导出的也是同一份旧高度场。出现「界面判定陆地、Ground 图层却是水」的割裂。现在把已放置落点的 3×3 footprint 加入保护掩码，并把平滑后的成图高度场写回 `state.height_map`。
4. **火山主题的「水」其实是岩浆**：模板 3 的水体瓦片在游戏里是岩浆贴图，落在水上既不能建造也不能通行，症状更明显；上一问题在火山 / 山湖等中心水体模板上尤其高发。
5. **离线版 JS 侧同样读到旧地形**：`spawnCellValid` / `resourceCellValid` / 智能布点 / 近家资源 / 起始建造者都读引擎快照的 `height_map`。现在在 `applyEngineResult` 这个所有生成流程的唯一收口处，先按最终 TMX 的 Ground 图层（复用既有 `TILE_HEIGHT` 反查表）还原成图高度场覆盖快照，再统一体检修复，之后所有逻辑自然读到正确地形。

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `app/src/main/assets/app.js` | 新增 `finalTerrainFromTmx` / `applyFinalTerrain` / `groundFootprintOk` / `resTerrainValid` / `nearestValidCell` / `syncUnitsMatrix` / `poolGidSet` / `mutateItemsFootprint` / `patchTmxItemsRemove` / `repairGroundPlacements`；`patchTmxUnits` 增加 `snap` 参数；`applyEngineResult` 接入成图真值同步与落点体检 | 修复层在 WASM 之外生效，覆盖 `quick_generate` / 分步 / 大地图 / 形态模板 / 择优生成 / 导出前重新生成全部路径 |
| `original-rust-map-gen/src/algorithms/placement.rs` | 指挥中心 3×3 陆地硬约束、资源池 3×3 陆地判定 | 引擎源码与 JS 修复层同规则 |
| `original-rust-map-gen/src/pipeline.rs` | 落点保护掩码、成图高度场写回、调用点传 `&height_map` | 平滑不再改写已放置落点，起始建造者与快照读到成图地形 |
| `tools/placement-ground-test.js` | 新增端到端回归：按顶层语句切片抽取 app.js 真实函数 + 真实 WASM 引擎，9 组经典 / 形态组合，核对修复前后落点、Ground 图层逐格不变、Units 槽位一致 | 把缺陷固化为回归 |
| `tools/smoke-test.mjs` | 版本锚点升级到 3.34.0 / versionCode 48 / PROJECT_FORMAT 3340，新增 3.34.0 JS / Rust / 测试脚本锚点 | 防止版本滚动遗漏关键入口 |
| 版本相关 | `app.js` / `app/build.gradle.kts` / `desktop/Cargo.toml` / `Cargo.lock` / `tauri.conf.json` / `worker.js` / `desktop-bridge.js` | 跨端版本一致 |

**落点体检流程**：读 Ground 图层 → 覆盖快照 `height_map` → 审计已放置的资源点（只看地形 / 墙线 / 悬崖，避免 `items_matrix` 自查误判）→ 清掉不合法点的 3×3 footprint → 在半径 8 / 14 格内按距离升序找合规位置重生（保留间距约束）→ 实在无空间则移除 → 同步 `items_matrix` / `units_matrix` 与 TMX 的 Items / Units 图层 → 提示用户迁移数量。修补只动 Units / Items 图层，Ground 图层逐格不变。

### 三、兼容性与行为边界

- **旧数据**：项目文件、偏好、参数方案、配方码格式均不变（`PROJECT_FORMAT = 3340` 仅版本标记），3.33.0 及更早的项目 / 配方码照常读取；导入的第三方 TMX 若 Ground 瓦片无法识别（>40% 未知）则跳过覆盖与体检，行为与旧版一致。
- **WASM 未重编译**：本轮环境没有 Rust / wasm-bindgen 工具链，`app/src/main/assets/wasm-pkg/*` 保持 3.33.0 的二进制；Rust 源码改动在下次重编译时生效。**当前 APK / PC 构建无需重编译也已被 JS 侧修复层完整覆盖**——所有产出 TMX 的操作都经过 `applyEngineResult`。（3.35.0 已修复引擎源码语法错误并重新编译 WASM，见「3.35.0 更新说明」。）
- **用户可见变化**：生成结束后可能提示「已把落在水面/岩浆上的 N 个出生点 / 矿点自动移到陆地」；极少数极端受限地形下合法区域不足时，会移除个别落点并如实计入提示。

### 四、本轮验证

| 检查 | 本轮执行结果 |
|---|---|
| `node --check`（app.js / worker.js / desktop-bridge.js / i18n.js / shape-worker.js / terrain-shapes.js / smoke-test.mjs / placement-ground-test.js）、`python -m py_compile tools/browser-tests/run.py` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.34.0 版本 / 成图真值 / 落点体检 / Rust 源码 / 近家资源 2～20 锚点 |
| `node tools/placement-ground-test.js` | **通过**：9 组真实 WASM 场景，修复前不合格落点 **32～41**（引擎随机种子）→ 修复后 **0**，Ground 图层逐格不变、Units 槽位一致 |
| `node tools/land-ratio-test.js` / `shape-sweep.js` / `preview-consistency-test.js` / `near-res-tests/run_all.js` | **通过**：225 组比例 + 270 组镜像（failures=0）/ 1080 组形态（bad=0）/ 14 组预览一致性 / TMX · 资源点 · 对称 · 确定性 · 配方码每点个数往返全部通过 |
| Android / PC 构建、Playwright 浏览器全量回归 | **本轮环境无 JDK / Android SDK / Rust 工具链 / 浏览器，未验证**；不能宣称构建通过 |

### 五、补充调整：近家资源每出生点个数 2～20

把 3.9.0 起固定的「2 / 3 / 4 个」三档下拉，改为 **2～20 连续可调**的数字输入框；「距离范围」与近家资源算法本身（`pickResourcePoints` / `planNearSpawnResources`）不变，仍按直线距离环带、3×3 间距、陆路可达与镜像分组逐点补足，并在体检里按设置值判定达标。

| 文件 | 修改 |
|---|---|
| `app/src/main/assets/index.html` | `nearResCount` 由 `<select>` 改为 `type="number"`（`min="2" max="20"`，默认 2） |
| `app/src/main/assets/app.js` | 新增 `NEAR_RES_PER_SPAWN_MIN/MAX`（2 / 20）统一上限；偏好恢复、UI `onchange`、配方码 `encodeRecipe` / `decodeRecipe`、`applyRecipe` 五处校验全部改用该常量，输入值四舍五入并回写规范化结果 |
| `tools/smoke-test.mjs` | 新增一致性锚点：HTML 上下限与代码常量、五处钳制 / 校验、旧下拉已移除、新回归脚本纳入 `run_all.js` |
| `tools/near-res-tests/test_algo.js` | 新增 T9：`perSpawn=20` 时补满 20 个点且距离 / 间距约束仍成立 |
| `tools/near-res-tests/test_recipe_per_spawn.js`、`run_all.js` | 新增配方码往返回归：2/3/4 旧值、5/10/20 新值、越界钳制、开关组合、码长与 CRC 不变 |
| `tools/i18n/part1.txt`、`app/src/main/assets/i18n.js` | 移除随旧下拉失效的「2 个 / 3 个 / 4 个」三条词典条目（由 `build.py` 重建，词典 503 → 500 条）；数字输入框无需翻译 |

**兼容性**：配方码字段布局、长度（44 字符）与 CRC 均不变——`perSpawn` 原本就占 1 字节的第 1～7 位，20 也在容量内；旧码（2/3/4）在新版照常读取，新版写出的 2～4 旧版也能读。**只有设置了 5～20 的配方码给 3.34.0 及更早的 App 会提示「配方码中的参数超出范围」**，属于预期的前向兼容边界，不是数据损坏。项目文件 / 偏好里超范围的值会被钳到 2～20。

**验证**：`test_recipe_per_spawn.js` 15 项、`test_algo.js` T9 4 项、静态冒烟新增锚点全部通过；配方码 2/3/4/5/10/20 与越界值往返一致，码长恒为 44 字符。Android / PC 构建与 Playwright 浏览器回归本轮环境仍不具备，未执行。

---

## 3.33.0 更新说明

本轮针对 3.31.0 引入的网格编辑器与 3.32.0 的起始建造者做缺陷修复、性能优化与可访问性完善，并验证 50 人以上边界；未改动地形生成算法与 TMX 数据结构。

### 一、发现并修复的问题

1. **方格间隙按下无响应**：3.31.0 的 `gridCellFromPoint` 只依赖 `document.elementFromPoint` 命中 `.cell`，点在 2px 间隙或容器边缘时返回 `null`，无法起笔。现在优先取命中格，未命中且落点在网格矩形内时按内容区（扣除内边距）几何反推最近格并夹取到 `[0, size-1]`。
2. **拖出网格外松开残留预览**：指针捕获期间 `pointerleave` 不更新悬停格，拖到网格外松开后最后一个格子的高亮预览会残留。现在 `gridPointerEnd` 在松开时按指针位置刷新悬停格（网格外 → `null`）。
3. **切换画笔 / 橡皮时预览配色不刷新**：差量更新只比较索引集合，工具切换后同一批格子的旧 class 不会移除。现在记录 `S.gridPreviewCls`，工具配色变化时先清掉旧 class 再重建预览。
4. **形态模式下新控件仍可操作**：`#gridSec.dimmed` 的 CSS 只覆盖 `.grid` / `.hint` / `.toolrow`，新增的尺寸 / 工具 / 撤销行与画笔大小滑块既不变灰也仍可点击。现在补齐选择器，并在 `syncShapeUI` 对网格卡片内容设置 `inert`（同时阻止键盘 Tab 进入；不支持 `inert` 的旧 WebView 仍有 `pointer-events:none` 兜底）。
5. **多语言缺口**：方格无障碍标签仍为中文，非中文界面读屏会混读。新增两条 i18n 句式（陆地 / 水域各 7 种语言），英文界面下网格尺寸、画笔 / 橡皮、提示语与 aria-label 全部翻译。
6. **`.screenshots/` 未忽略**：本地截图目录可能被误提交，已加入 `.gitignore`。

### 二、优化与完善

| 文件 | 修改 | 目的 |
|---|---|---|
| `app/src/main/assets/app.js` | `gridUpdatePreview` 改为差量更新（`S.gridPreview` / `S.gridPreviewCls`）；`gridCellFromPoint` 增加几何反推；`gridPointerEnd` 松开时刷新悬停；`syncShapeUI` 设置 `inert`；`mirror` 变更时刷新预览 | 修复上述 1–4，并降低大网格拖动时的 DOM 操作量 |
| `app/src/main/assets/style.css` | `#gridSec.dimmed` 增加 `.grid-editor-controls` / `.grid-brush-label` | 形态模式下新控件与旧控件一致变灰不可点 |
| `tools/i18n/engine.js`、`tools/i18n/part1.txt`、`app/src/main/assets/i18n.js` | 新增方格无障碍标签句式与网格控件词条并重建词典 | 9 种语言界面完整翻译 |
| `tools/browser-tests/run.py` | 新增第 19 节（9 项）：间隙落笔、拖出清残留、预览增量 / 换色、形态模式禁用与恢复、英文界面翻译、60 人边界、360px 手机侧栏不溢出 | 把本轮修复固化为回归 |
| `tools/smoke-test.mjs` | 版本锚点升级到 3.33.0 / versionCode 47 / PROJECT_FORMAT 3330，新增 3.33.0 修复锚点与 `.gitignore` 隐私检查 | 防止版本滚动遗漏 |
| `.gitignore` | 增加 `.screenshots/` | 避免本地截图进入版本库 |

### 三、兼容性与行为边界

- **旧数据**：项目文件、偏好、参数方案、配方码格式均不变（`PROJECT_FORMAT = 3330` 仅版本标记），3.30.0–3.32.0 的项目 / 配方码照常读取。
- **50+ 人**：60 人测试中 `extendCcTileset` 追加 `50pCommandCenter_ext1`（firstgid 401，容量 100），60 个指挥中心全部写入；`starting_builders` 瓦片集只有 team 0–49 的 50 个瓦片，50 号之后槽位不放置建造者（与上游一致）。
- **形态模式**：网格编辑区整体 `inert`，不再只是视觉变灰；切回「经典」后恢复。
- **性能**：预览差量更新只触及新旧足迹的差集；在 30×30 网格 + 10 格画笔（镜像后可达数百格）下每次指针移动的 DOM 操作从「全清 + 全加」降为仅变化格。

### 四、本轮验证与构建

| 检查 | 本轮执行结果 |
|---|---|
| `node --check app/src/main/assets/app.js`、`worker.js`、`desktop-bridge.js`、`i18n.js`、`tools/smoke-test.mjs`；`python -m py_compile tools/browser-tests/run.py` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.33.0 版本 / 网格修复 / 多语言 / `.gitignore` 检查 |
| `node tools/land-ratio-test.js` / `shape-sweep.js` / `preview-consistency-test.js` / `near-res-tests/run_all.js` | **通过**：比例 / 镜像 / 1080 组形态 / 14 组预览一致性 / TMX / 对称 / 确定性全部通过 |
| Playwright + Chrome 全量浏览器回归 | **通过：173 项检查，0 失败**（新增第 19 节 9 项全部通过） |
| Android 构建（JDK 17 / Gradle 8.10.2 / AGP 8.7.3） | **通过**：`./gradlew :app:assembleRelease :app:assembleDebug --no-daemon` → `BUILD SUCCESSFUL`；`app-release.apk`（4,414,952 字节，签名校验通过，versionCode 47 / versionName 3.33.0-offline）与 `app-debug.apk`（4,998,003 字节，同版本） |
| PC 构建（Rust 1.98.1 / Tauri 2.12.4） | **通过**：`cargo build --release` → `desktop/target/release/tmx-mapforge.exe`（4,771,328 字节，文件版本 3.33.0）；`cargo tauri build` 产出 `TMXMapForge_3.33.0_x64-setup.exe`（2,655,251 字节）与 `TMXMapForge_3.33.0_x64_en-US.msi`（3,276,800 字节） |
| 发布 | GitHub `Surorinr/TMX-MAP` 推送源码（main + 标签 v3.31.0 / v3.32.0 / v3.33.0），并在 Release `v3.33.0` 上传 APK / PC exe / NSIS / MSI；签名文件与本地配置均未进入版本库 |

---

## 3.32.0 更新说明

本轮继续对照上游最新提交，移植「起始建造者」能力，并针对离线版的 JS 布点流程做了配套完善。

### 一、上游对照与移植内容

| 上游提交 | 内容 | 本轮处理 |
|---|---|---|
| `cf837daa` / `7cb6f532` | 5 份蓝图加入 `starting_builders` 瓦片集（firstgid 351，50 格，`unit=builder` + `team=0..49`，内嵌贴图）；`tmx.rs` 导出时为每个指挥中心放置同队起始建造者（GID 351+team） | 蓝图直接采用上游版本（除该瓦片集外与离线版原有蓝图逐字节一致）；`add_starting_builders` / `command_center_team` / `find_builder_position` 移植到 [tmx.rs](original-rust-map-gen/src/algorithms/tmx.rs) 并重新编译 `wasm-pkg` |
| 离线版配套 | 离线版的智能布点（`smartPlaceAll`）、大地图分步、地形形态模板由 JS 放置出生点，引擎写 TMX 时 Units 图层为空，建造者会缺失；增删出生点后也需要同步 | 在 `patchTmxUnits` 中新增 `buildBuilderMap` / `findBuilderCell`：按与 Rust 完全相同的落点规则为每个有效槽位重建同队建造者；结果未变化时不标记修改，保持幂等 |

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `original-rust-map-gen/src/algorithms/tmx.rs` | `write_tmx` 在编码 Units 图层前调用 `add_starting_builders`；`command_center_team` 按 50p 瓦片布局反推 team；`find_builder_position` 在距中心 3–12 格内按「朝地图内侧 5 格」优先搜索陆地空格 | 引擎生成的 TMX 中每个指挥中心旁都有同队起始建造者 |
| `app/src/main/assets/blueprints/generator_blueprint1..5.tmx` | 加入上游 `starting_builders` 瓦片集（内嵌 PNG + 50 个瓦片属性） | 游戏 / 编辑器能识别 GID 351–400 对应的 builder 与 team |
| `app/src/main/assets/app.js` | 新增 `buildBuilderMap` / `findBuilderCell`，在 `patchTmxUnits` 中重建建造者；`PROJECT_FORMAT = 3320` | JS 布点 / 形态模板 / 出生点编辑后的 TMX 同样带正确建造者 |
| `app/src/main/assets/wasm-pkg/*` | 重新编译 WASM（含起始建造者） | 引擎行为与源码一致 |
| `tools/smoke-test.mjs`、`tools/browser-tests/run.py` | 版本锚点升级到 3.32.0 / versionCode 46 / PROJECT_FORMAT 3320；新增第 18 节起始建造者回归（6 项）与蓝图 / 源码锚点检查 | 防止后续版本滚动遗漏关键入口 |

### 三、兼容性与行为边界

- **旧地图 / 第三方 TMX**：没有 `starting_builders` 瓦片集时，JS 写回与导入解析自动跳过建造者逻辑，行为与 3.31.0 一致；有该瓦片集的旧地图会在下一次写回出生点时补齐建造者。
- **出生点编辑**：删除 / 新增 / 移动出生点后，JS 写回会按新槽位重建建造者（team 与槽位一一对应，team 0–49；超过 50 人的槽位没有对应建造者瓦片，跳过）。经典 `quick_generate` 流程中，引擎先写入初始位置的建造者，JS 最终布点后由 `patchTmxUnits` 对齐到最终出生点位置。
- **导入识别**：`parseTmx` 只把 `unit=commandCenter` 的瓦片当作出生点，建造者不会被误判；`readSpawnSlots` 的缺号 / 重号检查不受影响。
- **导出瓦片集顺序**：`starting_builders` 位于 `cliff` 之后（firstgid 351）；出生点超过 50 个时 `extendCcTileset` 追加的 `_ext` 指挥中心瓦片集从 401 开始，不与建造者冲突。

### 四、本轮验证

| 检查 | 本轮执行结果 |
|---|---|
| `node --check app/src/main/assets/app.js`、`worker.js`、`desktop-bridge.js`、`tools/smoke-test.mjs`；`python -m py_compile tools/browser-tests/run.py` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.32.0 蓝图 / Rust / JS 建造者锚点检查 |
| `node tools/land-ratio-test.js` / `shape-sweep.js` / `preview-consistency-test.js` / `near-res-tests/run_all.js` | **通过**（全部回归见下方构建前验证记录） |
| WASM 引擎实测（Node 直接加载 `wasm-pkg`） | **通过**：5 组人数 / 对称 / 贴图主题组合下，每个指挥中心恰好一个同队建造者，位置在陆地、Items 为空、距指挥中心 ≤12 格，TMX 含 `starting_builders` 瓦片集 |
| Playwright + Chrome 全量浏览器回归 | **通过：164 项检查，0 失败**（含第 17 节网格编辑器 19 项、第 18 节起始建造者 6 项及既有全部回归） |
| Android 构建（JDK 17 / Gradle 8.10.2 / AGP 8.7.3） | **通过**：`./gradlew :app:assembleRelease :app:assembleDebug --no-daemon` → `BUILD SUCCESSFUL`；`app/build/outputs/apk/release/app-release.apk`（4,413,888 字节，签名校验通过，versionCode 46 / versionName 3.32.0-offline）与 `app/build/outputs/apk/debug/app-debug.apk`（versionCode 46 / 3.32.0-offline） |
| PC 构建（Rust 1.98.1 / Tauri 2） | **通过**：`cd desktop && cargo build --release` → `desktop/target/release/tmx-mapforge.exe`（4,769,792 字节，文件版本 3.32.0）；`cargo test --release` 通过 |

---

## 3.31.0 更新说明

本轮对照上游仓库 `STORM-33/tmx-mapforge` 的最新提交（2026-11-24），把离线改版尚缺的两项通用能力移植过来，并同步重建 Rust/WASM 引擎。离线版已有的画布滚轮缩放 / 平移、按拖动分组的画笔历史等能力比上游更完整，因此不重复移植。

### 一、上游对照与移植内容

| 上游提交 | 内容 | 本轮处理 |
|---|---|---|
| `d8417a71` / `39b4104c` | 可调海岸线网格工具：尺寸 5–30、画笔 / 橡皮、悬停预览、撤销 / 重做 / 清空、格心采样缩放、镜像联动 | 完整移植到离线版单页前端（[app.js](app/src/main/assets/app.js) / [index.html](app/src/main/assets/index.html) / [style.css](app/src/main/assets/style.css)） |
| `f66a61ef`（后半） | 海岸线细分次数按种子网格边长计算，不再使用固定 `UPSCALES` 表 | 移植到 [pipeline.rs](original-rust-map-gen/src/pipeline.rs)，并重新编译 `wasm-pkg` |
| `f66a61ef`（前半） | 画笔历史按拖动分组、不设上限 | 离线版 `commitStroke` 本就按一次拖动提交一条 `draw_brush_walls`，Rust 侧 `brush_strokes` 无上限，无需改动 |
| `cf837daa` / `7cb6f532` | 为每个指挥中心生成同队起始建造者（`starting_builders` 瓦片集，GID 351+team） | 已在 3.32.0 移植，见下方「3.32.0 更新说明」 |
| `0a927f10` / `4a62769d` / `80a9d21b` | 地图预览滚轮缩放、缩放按钮、右键拖动平移 | 离线版已有更完整的缩放 / 平移 / 触屏双指 / 缩放按钮 / 1:1 / 适应画布，跳过 |
| `88d6abfe` / `c9b4c038` | Next.js 升级、移除 Vercel 根配置 | 离线版不使用 Next.js / Vercel，跳过 |

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `app/src/main/assets/app.js` | 新增 `gridFootprint` / `gridPointerDown` / `gridPointerMove` / `gridPointerEnd` / `gridResize` / `gridUndo` / `gridRedo` / `gridClear` / `syncGridUI` / `gridUpdatePreview` 等；`S.grid` 成为网格数据源 | 拖动绘制与悬停预览共用同一份足迹（含镜像与画笔半径）；一次拖动只占一步撤销；格心采样缩放避免形状漂移 |
| `app/src/main/assets/app.js` | 配方码升级到格式版本 5：非 5×5 网格写入「1 字节尺寸 + ceil(尺寸² / 8) 字节位图」，5×5 仍写旧版 29 字节格式 | 大网格配方码可完整还原；旧版 App 对 5×5 配方码照常可读 |
| `app/src/main/assets/app.js` | `PROJECT_FORMAT = 3310`；偏好、参数方案、项目恢复统一用 `isValidGrid` 接受 5–30 任意尺寸网格 | 旧项目 / 旧偏好（5×5）照常读取，新网格可随项目 / 方案保存 |
| `app/src/main/assets/index.html` | 海岸线模板卡片新增网格尺寸、画笔 / 橡皮、画笔大小、撤销 / 重做 / 清空控件 | 与上游 GridEditor 的操作一致，文案为中文并带无障碍标签 |
| `app/src/main/assets/style.css` | `.grid` 改为 `--grid-size` 驱动的正方形网格；新增 `.grid.compact` / `.grid.tiny`、`.cell.preview` / `.cell.preview-erase` 与编辑器控件样式 | 5×5 保持原有大格与 ✓/✕ 字形；大网格自动切换紧凑样式，避免 900 个动画同时播放 |
| `original-rust-map-gen/src/pipeline.rs` | 用 `upscale_passes(seed_dimension, min_dimension)` 取代 `UPSCALES` 固定表 | 5×5 种子细分次数与旧版一致；大网格细分次数收敛，生成更快 |
| `app/src/main/assets/wasm-pkg/*` | 用 Rust 1.98.1 + wasm-bindgen 0.2.114 从源码重新编译 | 引擎行为与源码一致；5×5 旧地图的细分次数不变 |
| `tools/smoke-test.mjs` | 版本锚点升级到 3.31.0 / versionCode 45 / PROJECT_FORMAT 3310，新增网格编辑器与 `upscale_passes` 检查 | 防止后续版本滚动遗漏关键入口 |

### 三、兼容性与行为边界

- **旧数据**：项目文件、偏好、参数方案里的 5×5 `grid` 照常读取；旧配方码（版本 1–4，29 字节）照常解码。5×5 网格生成的新配方码仍写版本 3 / 4，旧版 App 可读；只有网格尺寸不是 5×5 时才写版本 5。
- **默认行为**：默认网格仍为 5×5 经典棋盘，与 3.30.0 生成结果一致（`upscale_passes` 对 5×5 种子给出与旧表相同的细分次数）。
- **绘制方式**：与上游一致，画笔把经过的格子设为陆地、橡皮设为水域；点击已为目标状态的格子不会切换（旧版的「点击切换」已由画笔 / 橡皮 + 键盘 Enter / 空格切换替代）。
- **性能**：网格上限 30×30（900 格）；超过 8×8 隐藏 ✓/✕ 字形并关闭逐格入场动画，超过 16×16 进一步缩小圆角。30×30 种子在 160×160 地图上仅 3 次细分（240×240 后缩放），不会拖慢生成。

### 四、本轮验证

| 检查 | 本轮执行结果 |
|---|---|
| `node --check app/src/main/assets/app.js`、`worker.js`、`desktop-bridge.js`、`tools/smoke-test.mjs` | **通过** |
| `node tools/smoke-test.mjs` | **通过**：含 3.31.0 版本 / 网格编辑器 / `upscale_passes` 新检查项 |
| `node tools/land-ratio-test.js` | **通过**：225 组比例 + 270 组镜像，failures=0 |
| `node tools/shape-sweep.js` | **通过**：1080 个组合，bad=0 |
| `node tools/preview-consistency-test.js` | **通过**：14/14 组精确预览与生成一致 |
| `node tools/near-res-tests/run_all.js` | **通过**：TMX / 资源点 / 对称 / 确定性全部通过 |
| WASM 引擎实测（Node 直接加载 `wasm-pkg`） | **通过**：5×5 帧序列 `5→10→20→40→80→160→320→160` 与旧版一致；10×10、30×30 在 160×160 / 400×400 上正常生成；30×30 @160² 仅 3 次细分（14ms） |
| Playwright + Chrome 交互回归（网格编辑器专项） | **通过**：默认 5×5、悬停预览、对称涂色、撤销 / 重做、5→10 格心扩展、10→9→10 不漂移、拖动一笔一步撤销、橡皮擦除、随机模板对称、5×5 配方码 44 字符（含 `TMX1-`）/ 12×12 版本 5 无损往返、10×10 网格真实生成地图，全程无页面错误 |

---

## 3.30.0 更新说明

本轮重点是让保存失败可被用户感知、保留崩溃恢复入口，并让无法被业务逻辑捕获的脚本异常更易诊断。未修改地形生成算法、出生点 / 队伍映射、TMX 数据结构或配方码编码方式。

### 一、发现并修复的问题

1. **保存状态和恢复入口共用一个 DOM 节点**：`saveProject()` 成功时会把 `#projectInfo` 改为「已自动保存」，启动时用于恢复上次草稿的「立即恢复」链接因此可能被后续自动保存覆盖。现在增加独立的 `#saveStatus` 状态行；`#projectInfo` 专注显示草稿提示 / 恢复入口，两者不再相互覆盖。
2. **自动保存失败只写控制台**：IndexedDB 不可用、存储配额不足或事务失败时，静默自动保存以前只有 `console.warn`，用户界面仍可能留着上一次的成功信息。现在成功与失败会分别显示状态；失败文案包含原因，并提示立即导出项目文件。自动保存的错误弹窗以 45 秒为间隔节流，连续重复失败不会刷屏。
3. **未处理运行时错误对用户不可见**：新增 `error` 与 `unhandledrejection` 监听器，记录错误摘要、来源文件 / 行号和时间；控制台仍保留完整错误，界面提示最多每 7 秒一次，避免一连串同类错误把操作界面淹没。没有调用 `preventDefault()`，不会把错误吞掉。
4. **Unix 下 Gradle Wrapper 权限**：将 `gradlew` 标记为可执行；在有 Gradle 分发包和 Android SDK 的环境可直接执行 `./gradlew :app:assembleDebug`，而不必先手动 `bash gradlew`。

### 二、实现细节

| 文件 | 修改 | 目的 |
|---|---|---|
| `app/src/main/assets/index.html` | 为保存状态增加独立 `#saveStatus`，包含 `role="status"` 与 `aria-live="polite"` | 读屏器能获知保存状态；恢复草稿入口不被保存结果覆盖 |
| `app/src/main/assets/style.css` | 添加主题变量驱动的成功 / 失败状态外观，使用 `--ok`、`--danger` 与 `color-mix()` | 不为每套主题硬编码颜色，亮 / 暗主题保持可读 |
| `app/src/main/assets/app.js` | 新增 `setSaveStatus()`；`saveProject()` 返回成功布尔值、呈现失败原因、提供导出备份快捷操作；新增运行时错误记录与节流提示 | 保存状态准确、失败可操作、诊断不会反复刷屏 |
| `tools/smoke-test.mjs` | 检查新状态行、保存失败备份动作、错误监听与 Android / Web / PC 版本一致性 | 避免下次版本滚动遗漏关键入口 |
| `app/build.gradle.kts` | Android `versionCode 44` / `3.30.0-offline` | 保证 Android 升级版本单调递增 |
| `desktop/Cargo.toml`、`Cargo.lock`、`tauri.conf.json`、`worker.js`、`desktop-bridge.js` | 同步到 `3.30.0` | 避免帮助页、打包元数据与实际前端版本不一致 |

### 三、兼容性与行为边界

- 项目载荷仅更新 `APP_VERSION` / `PROJECT_FORMAT` 元数据为 `3.30.0` / `3300`；保存结构没有变化，旧项目照常读取。
- `saveStatus` 仅承载最近一次保存结果，不会替代 `projectInfo` 中的草稿恢复操作。
- 运行时监听只捕获未处理异常。已由原有业务代码处理并提示的生成 / 导入 / 导出错误，仍走原来的错误路径。
- 自动保存失败后不会假装保存成功；建议先用「导出备份」创建外部项目文件。导出仍依赖宿主存储权限 / 目标文件夹可用性。

### 四、本轮验证

| 检查 | 本轮执行结果 |
|---|---|
| `node --check app/src/main/assets/app.js`、`worker.js`、`desktop-bridge.js`、`tools/smoke-test.mjs` | **通过** |
| `node tools/smoke-test.mjs` | **通过：54 项检查**，含版本同步 / 保存状态 / 错误诊断新检查项 |
| `node tools/land-ratio-test.js` | **通过**：225 组比例 + 270 组镜像，最大比例误差 0.50%，failures=0 |
| `node tools/shape-sweep.js` | **通过**：1080 个形态 / 对称 / 尺寸 / 种子组合，bad=0 |
| `node tools/near-res-tests/run_all.js` | **通过**：TMX CSV / gzip 往返、资源点算法、镜像与确定性检查全部通过 |
| Playwright / Chromium 交互回归 | **环境阻塞，未验证**：Chromium 导航本机测试页时返回 `ERR_BLOCKED_BY_ADMINISTRATOR` |
| Android `./gradlew :app:assembleDebug` | **环境阻塞，未验证**：Wrapper 尝试下载 Gradle 8.10.2 时 DNS 返回 `UnknownHostException: services.gradle.org`；本轮没有 Android SDK / 依赖完整性证据，不能宣称编译通过 |

---

## 3.29.0 更新说明

本轮为第二十三轮全量代码审查，聚焦「确认代码健康度 + 版本滚动」。未改变任何运行时行为与生成结果，3.28.0 及更早版本的项目文件、TMX 导出与配方码完全兼容。

### 一、审查范围与方法

对五个层做静态审查，采用「先定位关键函数，再逐段精读 + 跨文件交叉核对」，并辅以三套既有自动化回归：

1. **前端应用逻辑**（app.js，约 556KB）：序列化 / 反序列化、配方码 encode/decode、TMX 导入导出、主题切换、种子画廊、出生点 / 资源点管理、legacy 版本标记。
2. **地形生成引擎**（terrain-shapes.js，约 80KB）：15 套形态、倒角距离场、水陆骨架保护、连通域、陆地比例调整、对称镜像、后处理。
3. **Web Worker**（worker.js / shape-worker.js）：消息协议、transferable 归还、并发安全。
4. **Android 原生层**（MainActivity.kt）：WebView 配置、JS Bridge、文件保存、导出目录权限、生命周期。
5. **PC 原生层**（main.rs / desktop-bridge.js）：Tauri 命令、路径穿越防护、导出写入、中文路径。

### 二、审查结论

**未发现必须修复的功能性缺陷。** 三套自动化回归全部通过：

| 测试 | 规模 | 结果 |
|---|---|---|
| 静态冒烟 | 版本 / UI / 资源 / 路径穿越 / 各版本锚点 | **PASSED**（含本轮新增 2 个 3.29.0 锚点） |
| land-ratio-test | 225 组比例 + 270 组镜像 | 最大比例误差 **0.50%**，failures=0 |
| shape-sweep | 1080 例（形态 × 对称 × 尺寸 × 种子） | **bad=0**（无异常 / 严格对称 / 无封闭口袋） |

历史上 3.26.0 排查出的三类缺陷（导入后沿用导入文件名、配方码旧版标记误报、出生点上限文案）经复查已确认为修复状态：`releaseImportedName()`、`RECIPE_SHAPES_*` 版本判别、`MAX_SPAWN_POINTS = 100` 与 CSS `::before` 文案「最多支持 100 个」均在位且一致。

### 三、本轮完善内容

1. **desktop-bridge.js 顶部注释**：由历史遗留的「PC 版桥接（3.5.0）」改为「随主版本同步维护，当前 3.29.0」，消除与 worker.js 版本标注不一致的误导。
2. **Worker / 桥接层版本标注**：worker.js 同步为「3.29.0 版本同步」。
3. **README 头部版本行**：由漏更新的 `3.27.0` 修正为 `3.29.0`（上一轮更新摘要时漏改的版本行，本轮修复）。
4. **版本滚动**：Android `3.29.0-offline` / versionCode `43`；PC `3.29.0`；前端 `APP_VERSION = '3.29.0'` / `PROJECT_FORMAT = 3290`；Cargo.toml / Cargo.lock / tauri.conf.json 同步。

### 四、版本号位置

| 位置 | 值 |
|---|---|
| `app/build.gradle.kts` | versionCode `43` / versionName `3.29.0-offline` |
| `desktop/Cargo.toml` / `Cargo.lock` / `tauri.conf.json` | `3.29.0` |
| `app/src/main/assets/app.js` | `APP_VERSION = '3.29.0'` / `PROJECT_FORMAT = 3290` |
| `app/src/main/assets/worker.js` | `3.29.0 版本同步` |
| `app/src/main/assets/desktop-bridge.js` | 随主版本同步维护，当前 3.29.0 |
| `tools/smoke-test.mjs` | 版本断言 v3.29.0 / 3290 + 2 个 3.29.0 锚点 |

---

## 3.28.0 更新说明

本轮聚焦主题切换时的闪帧、快速连续选择时的竞态，以及主题更新导致的重复画布刷新。未改变地图生成算法、地图文件结构、TMX 导出结构或配方码编码规则。

### 一、问题定位

1. **全页 View Transition 与 Canvas 生命周期不一致**：旧逻辑捕获整个根页面的旧 / 新画面，再通过 `clip-path` 做圆形扩散。画布持续由 JS 重绘、动态主题的背景层又依赖 CSS 动画，快照的捕获时点可能与主题 CSS 和画布刷新时点错开，在 Android WebView 上出现闪旧主题、短暂空白或亮暗跳变。
2. **连续点选的清理竞态**：每次切换都会创建新的 View Transition；旧过渡因被取消而执行 `finished` 的拒绝分支时，也会移除共享的 `vt-theme` 类，可能把新过渡的样式提前清掉。
3. **重复渲染**：`applyTheme()` 已安排 `scheduleRender()`，旧过渡回调随后又立即调用 `renderMap()`。在大地图、地图叠加层较多或低性能手机上，会在紧邻的两次绘制中重新计算地形图层与小地图，造成可见顿挫并增加 CPU 开销。
4. **外观没变化仍执行刷新**：例如从「跟随系统」改为与当前外观一致的具体主题，旧逻辑仍会重复设置 CSS 数据属性、通知原生系统栏并排队绘制地图。

### 二、修复方案与实现

| 模块 | 处理方式 | 目的 |
|---|---|---|
| 主题过渡 | 移除整页 `document.startViewTransition()`、圆形快照揭示和全屏涟漪遮罩；改为短时 `theme-switching` 状态 | 避免 WebView 快照 / Canvas / 动态背景之间不同步 |
| 过渡 CSS | 仅对背景色、文字色、边框色和阴影等属性做 180ms 插值；不设置全局 `will-change`，不额外创建全屏合成层 | 平滑但不把大地图整个页面推入高成本合成 |
| 连点保护 | 单一计时器 + 递增 token；切换仍在进行时不移除 / 重加过渡类，让 CSS 动画从当前插值状态继续；只允许最新 token 清理类 | 前一次切换不能提前结束后一次的过渡 |
| 画布同步 | `renderMapImmediately()` 在同步重绘前取消已排队的 RAF；首次主题切换立即绘制一次，连续切换则合并至一帧 | 降低旧画面残留、避免一连串快速选择时每次都完整重绘 |
| 无变化快路径 | 只有实际主题 ID 变化时才改写配色属性、更新 Canvas 背景 / 清屏模式和通知 Android 系统栏 | 自动主题切成外观相同的具体主题时不做多余工作 |
| 动效可访问性 | 系统开启「减少动态效果」时移除切换类并直接应用主题；动态主题的装饰图层只在很短的切换窗口暂停 | 遵从系统偏好，并防止动效重置瞬间产生亮暗跳帧 |

关键实现位于：

- `app/src/main/assets/app.js`：`applyTheme()` 只在视觉主题变化时更新 DOM / 系统栏；`renderMapImmediately()` 管理排队帧；`applyThemeAnimated()` 实现单计时器、token 和连点合并。
- `app/src/main/assets/style.css`：删除 `.theme-wash` 与 `::view-transition-*` 快照动画；新增 `html.theme-switching` 的轻量颜色过渡与动态背景短暂暂停规则。
- `tools/browser-tests/run.py`：新增快速连续切换回归项，验证不再调用全页快照 API、最终主题与本机存储一致、切换结束后不残留遮罩 / 过渡类。
- `tools/smoke-test.mjs`：新增主题过渡实现锚点和前端版本检查。

### 三、兼容性与回归范围

- 保留现有 20 套具体主题，以及「跟随系统」「昼夜流转」两种自动模式。
- 保留旧主题下标到主题 ID 的迁移逻辑；主题持久化键、动态背景暂停开关和主题色同步到 Android 系统栏的桥接协议不变。
- 项目文件结构 / 配方码结构保持不变；`PROJECT_FORMAT = 3280` 仅记录新保存文件的版本元数据，读取端不按该数字拒绝旧文件。
- 地图生成、形态模板、TMX / PNG 导出、出生点 / 队伍分配、撤销历史、配方码逻辑没有为主题修复而改写。

### 四、验证记录

发布前执行以下检查：

| 检查 | 验证重点 |
|---|---|
| `node --check app/src/main/assets/app.js` | 前端脚本语法 |
| `node --check tools/smoke-test.mjs` | 静态冒烟脚本语法 |
| `python3 -m py_compile tools/browser-tests/run.py` | 浏览器回归脚本语法 |
| `node tools/smoke-test.mjs` | 页面资源、本地服务、版本 / 主题锚点、WASM 与路径保护 |
| `ONLY=16 python3 tools/browser-tests/run.py` | 新主题、动态背景、自动主题和快速连切回归 |
| `python3 tools/browser-tests/run.py` | 完整浏览器回归；如环境不具备 Playwright / Chromium，将在交付说明中标出 |
| `./gradlew :app:assembleDebug` | Android 工程编译（取决于环境内 Android SDK / Gradle 依赖是否齐备） |

测试结果以本次实际运行输出为准，不以历史版本的结果代替。

### 本次运行结果（2026-10-27）

| 结果 | 检查项 | 实际结果 |
|---|---|---|
| 通过 | JavaScript / Python 语法检查 | `app.js`、`smoke-test.mjs`、浏览器回归脚本均通过语法检查 |
| 通过 | 静态冒烟 | `node tools/smoke-test.mjs`：50 项检查通过，0 项失败 |
| 通过 | 陆地比例与镜像 | `node tools/land-ratio-test.js`：225 项陆地比例检查 + 270 项镜像检查通过，最大比例误差 0.50%，0 项失败 |
| 通过 | 地形形态遍历 | `node tools/shape-sweep.js`：1080 个用例，0 个异常用例 |
| 通过 | 近距离出生点与相关回归 | `node tools/near-res-tests/run_all.js`：TMX 资源池 / CSV / gzip 往返、算法、对称性与确定性输出检查全部通过 |
| 通过 | 版本一致性 | Android `3.28.0-offline` / `42`、Web `3.28.0` / `3280`、桌面端 `3.28.0` 一致；Cargo.lock 中无关的 `tempfile` 版本保持原值 |
| 环境阻塞，未验证 | 浏览器交互回归 | 尝试启动 `ONLY=16 python3 tools/browser-tests/run.py`，但运行环境的 Chromium 在访问本地测试页面时返回 `ERR_BLOCKED_BY_ADMINISTRATOR`；这不是应用测试通过的证据，因此快速连点的真实浏览器验证仍需在可访问本地页面的环境执行 |
| 环境阻塞，未验证 | Android Debug 构建 | 尝试 `bash gradlew :app:assembleDebug --no-daemon`；环境没有配置 `ANDROID_HOME` / `ANDROID_SDK_ROOT`，且 Gradle 分发包下载因 DNS 无法解析 `services.gradle.org` 失败，故未能完成 APK 编译验证 |

**说明：** 目前已确认的是源码静态检查及地图相关回归；因为当前执行环境的浏览器网络策略与 Android 构建依赖限制，不能把浏览器交互测试或 APK 构建标记为通过。建议在装有 Android SDK、且 Gradle 依赖可用的 Android Studio 环境中执行 `:app:assembleDebug`，并在 Android WebView 实机上快速连续切换多套主题，特别是动态主题与「跟随系统」之间切换。

---

## 3.27.0 更新说明

本轮按以下顺序进行，每项都记录思路、方法和验证：

1. 由现有模板衍生 4 套新地形形态；
2. 全局审查与缺陷修复；
3. 新功能（实用 + 创新）；
4. UI 与动效；
5. 新增 3 套静态主题和 3 套动态主题；
6. 版本号与测试。

### 一、4 套衍生地形形态

#### 1. 设计思路

新模板不另起一套算法，而是完全复用 3.24.0 / 3.25.0 的「模板场」框架。每个模板只定义四样东西：

- `P`：陆地优先级；
- `fw`：结构水域（任何比例都保持为水）；
- `M`：山地强度；
- `G`：沿岸骨架定位场（可选）。

陆地比例只决定在同一族嵌套等值线中取哪一条，后处理（对称镜像、碎块清理、浅滩、坡道、凿通道）全部沿用。因此新模板自动具备以下能力：

- 6 种对称方式；
- 比例精确命中；
- 预览即成图；
- 大地图只算对称源半区；
- 分步编辑、体检、择优、配方码、导出等全部功能。

每套模板都标注了「由哪两套模板衍生」（`SHAPES[].from`）和比例参照物（`ref`）：

| 模板 | 衍生自 | 比例参照物 | 推荐 | 形态与玩法 |
| --- | --- | --- | --- | --- |
| **环礁** `atoll` | 岛屿 + 山湖 | 潟湖与外海 | 140×140 · 丛林 · XY 双轴 · 不搭浅滩 | 圆形礁环抱中央潟湖，四条 45° 斜向水道把礁环切成 4 座岛，潟湖经水道通外海；海陆协同、抢潟湖制海权 |
| **三角洲** `delta` | 双河 + 群岛 | 河汊与外海 | 160×160 · 森林 · Y 轴 · 浅滩 | 一条大河从上游流入，先分出内汊、再分出外汊，入海口成扇形水网；沙洲之间由浅滩渡口相连，河岸争夺渡口 |
| **高原要塞** `highland` | 岛屿 + 火山 | 外海 | 150×150 · 雪山 · XY 双轴 · 浅滩 | 海岛中央一座四瓣大台地，四个斜角各一座前哨台地，台地边缘有坡道；山大王式的中心高地争夺 |
| **沼泽** `wetland` | 沙漠绿洲 + 大陆内陆湖 | 水塘 | 150×150 · 丛林 · Y 轴 · 浅滩 | 抖动网格上的椭圆水塘，塘边一圈芦苇草甸，陆路在塘间蜿蜒；陆地越少水塘越大，越容易连成水网 |

**为什么是 4 套**：形态网格是 4 列，「经典」加 11 套共 12 格，再加 4 套正好排满 4 行，版面整齐。

**和谐性**：
- 推荐主题、对称方式、层级与已有模板错开：两套 XY 双轴、两套 Y 轴，主题分别为丛林 / 森林 / 雪山 / 丛林。
- 预览配色沿用同一调色板：沼泽岸边是泥滩，高原是高寒草甸 + 碎石 + 残雪。
- 缩略图与已有 11 张同尺寸、同画法。

#### 2. 每套模板的关键做法

**环礁**
- **礁环**：优先级 = 到礁环中线（半径 r0）的距离。潟湖一侧乘 1.3，所以潟湖不会先被填平；陆地多时礁环变宽、潟湖与外海同时收窄。
- **宽窄起伏**：礁环宽度沿环向起伏（只依赖角度），陆地少时自然断成一串小岛。
- **水道**：取 45° 斜向，对任意对称方式都自成镜像。不在对称轴上时（单轴 / 双轴 / 不对称）沿半径方向轻微弯曲；在对角对称下保持笔直，避免被镜像折叠。
- **潟湖中心与外缘海带**：设为结构水域，任何比例都保留，礁环不贴边。

**三角洲**
- **坐标**：取 q = 沿河向坐标、s = 横向坐标。所有河汊只依赖 |s|，在任意单轴对称下河网都严格自成镜像。
- **双轴对称**：取 q = 2|a|−1，主河横贯图心，两端各成一片三角洲。
- **河岸优先级按「绝对距离」并封顶**（RIV = 0.12）：离河足够远的陆地同等优先，比例变化时所有河汊同步加宽或收窄。陆地再少时，海岸线向上游退。
- **海岸**：中间外凸（三角洲伸入海中）。入海口外有一条结构海带，任何比例下河流都有出海口。

**高原要塞**
- **岛形**：与岛屿模板一致（陆地比例 ↔ 外海），有外缘海带。
- **台地**：中央是四瓣台地（cos 4θ），四个斜角各一座前哨台地，周围留出一圈平地。
- **M = 1.95**：略低于骨架值 2，所以台地仍需离岸至少 2 格才成为高地。陆地很少时台地自动缩回岛内，不会贴着海岸形成悬崖。
- **坡道**：由已有后处理按对称自动开出。

**沼泽**
- **水塘**：抖动网格上的旋转椭圆。约 15% 的格子空着（干燥草甸），约 18% 是大塘。跳过时仍消耗随机数，其余水塘位置不随之改变。
- **陆地优先级**：到最近水塘的相对距离，加上「塘间堤埂」项。
  - 到最近两个水塘距离相近处（Voronoi 边）优先保留为陆地。
  - 陆地很少时，剩下的是一张连通的堤埂网，而不是一片湖里的碎岛。
- **芦苇草环**：复用沙漠绿洲的 `G − τ` 草环机制，跟随塘岸。

#### 3. 调参中发现并解决的问题

| 现象 | 根因 | 解决 |
| --- | --- | --- |
| 三角洲在 50% 时看不到沙洲 | 两岸大片陆地的优先级始终高于沙洲；海岸后退时最先淹掉沙洲 | 河岸改为「绝对距离封顶」排序；分汊点与海岸基线上移，默认比例下外海约占四成 |
| 三角洲河汊像直线 | 蜿蜒幅度太小 | 蜿蜒只依赖 q（左右严格对称），幅度 0.03 → 0.05 |
| 环礁 70% 时水道被堵、潟湖变成孤立小湖 | 水道优先级压得不够低；水道在潟湖附近被衰减 | 水道一直延伸到潟湖中心的结构水域，优先级降低量 0.6 → 2.2 |
| 环礁 90% 时只有 83%～87% | 一度把水道中线设为结构水域，占格过多 | 改用优先级压低：80% 以下保持贯通，90% 时才被填平以达到目标比例 |
| 三角洲双轴 80×80、10% 时实际 13.3% | 陆块相距很远，浅滩连成一大圈 | 后处理新增 `fordCap`：浅滩总量超过陆地 10% 就不再继续连（只给新模板设置，旧模板逐格不变） |
| 沼泽 30% 时陆地碎裂（最大陆块只占 68%～83%） | 水塘连成大湖 | 加入塘间堤埂优先级（权重 0.65）；`bridgeIter` 允许多连几轮浅滩 |

#### 4. 兼容性

- **旧模板输出逐格不变**：`fordCap` / `bridgeIter` 只有新模板设置，后处理对旧模板走原路径。缩略图工具新增 `ONLY=` 参数，只重新生成新形态，旧 PNG 逐字节不变。
- **配方码**：新形态追加在 `RECIPE_SHAPES` 末尾，旧码永远可解。
  - 只有用到新形态的码写格式版本 **4**，其余仍写版本 3。
  - 这样旧版 App 读到新形态码时提示「请升级」，而不是笼统的「参数超出范围」；不用新形态的码在旧版里照常可用。
- **随机起名**：新增环礁 / 潟湖、三角洲 / 河口、高原 / 要塞、沼泽 / 泽国等名词。原先岛屿的「环礁」改为「海屿」，避免与新模板混淆。

### 二、全局审查与缺陷修复

#### 1. 审查方法

| 手段 | 范围 | 结果 |
| --- | --- | --- |
| 基线回归 | 冒烟、近家资源 / 确定性、陆地比例、形态扫描、真实浏览器测试 | 全部通过 |
| 静态检查 | `tsc --checkJs`（5 个 JS 文件），只看未定义变量、参数个数错误、重复声明、先用后声明等严重类别 | 只有误报（Worker 全局 `importScripts`、wasm-bindgen 的 `global`、桥接函数的参数推断），无真问题 |
| 动态探索（Playwright + Chromium） | 16 种形态（含经典）逐一完整生成；命令面板 64 条命令逐条执行；监听 `pageerror` / `console.error` | 零页面错误 |
| 代码阅读 | 种子画廊、主题过渡、配方码编解码与套用、引擎 Worker、形态 Worker、多语言引擎、弹窗键盘处理 | 发现缺陷 1、2 |
| 新功能联调 | 键盘操作新弹窗 | 发现缺陷 3 |

#### 2. 缺陷修复

1. **种子画廊无法纯键盘挑选种子**（3.26.0 遗留）
   - 现象：在画廊里用方向键移到另一张预览，按 Enter，生成的却是之前用鼠标点过的那个种子。
   - 根因：方向键只移动焦点、不改变选中项。而全局的「弹窗内 Enter = 点击主按钮」直接触发「用它生成」，按钮自身的 Enter → click 被它 `preventDefault` 掉了。
   - 修复：方向键移动焦点的同时选中该种子（与点击一致）。
   - 验证：测试 16e2。
2. **弹窗打开后焦点被主按钮抢走**
   - 现象：`uiChoice` 打开 60 ms 后把焦点交给主按钮，弹窗内容自己设置的初始焦点会被覆盖。对以浏览网格为主的弹窗（新的形态总览），键盘用户打开后要先按 Tab 才能回到网格。
   - 修复：形态总览在 90 ms 后把焦点放回当前形态。通用的 `uiChoice` 行为不变，其他弹窗仍默认聚焦主按钮。
   - 验证：测试 16e。
3. **网格弹窗里的 Enter 被全局处理器抢先执行**
   - 现象：在形态总览的网格里按 Enter 想「选用」，结果执行的是「选用并生成」，而且用的是之前选中的形态。
   - 修复：全局处理器跳过 `#ovGrid`，由网格自己处理（Enter = 选用，并阻止冒泡）。
   - 验证：测试 16e。

> 说明：原生层（`MainActivity.kt`、`desktop/src/main.rs`）上一轮已逐行审查，本轮没有接口变化，未改动。

### 三、新功能（实用 + 创新）

**1. 形态总览**（Shift+G、形态卡片里的「形态总览」按钮、命令面板「形态总览」）
- 解决的问题：15 套形态各有特点，以前只能逐个点选、看卡片里那一张预览，比较时要来回切。
- 交互：以当前尺寸 / 陆地比例 / 山地 / 种子，一次排出全部 15 套形态的预览。每张标出陆地 / 陆块 / 高地占比，新形态带「新」标签，当前形态标「当前」。
  - 点选后「选用此形态」，或「选用并生成」；双击直接生成。
  - 方向键 / Home / End 移动并选中，Enter = 选用。
- **所见即所得**：开启「选择形态时自动套用推荐」时，每张按该形态的推荐对称方式预览，与选用后实际生成的一致；关闭时统一用当前对称方式。
- 实现：复用形态 Worker 的 `preview` 接口（与卡片预览同一套），逐张串行计算、算好一张淡入一张。关闭后尚未返回的结果按批次号丢弃，不会画到下一次弹窗里。

**2. 种子收藏**（种子画廊底部的 ☆）
- 解决的问题：在画廊里挑到满意的轮廓后，以前只能「固定此种子」，换一个种子试别的就丢了。
- 交互：
  - ☆ 收藏 / 取消收藏所选种子，收藏时星标弹跳。
  - 画廊底部列出该形态的收藏夹，点选即把该种子放回第一格、并与其余收藏重新排一批对照；✕ 移除。
- 存储：按形态分别保存在本机（`tmx_seed_fav_v1`），每个形态最多 12 个。只存种子数字，不影响项目文件与配方码，损坏的存储内容自动忽略。

### 四、UI 与动效

- **形态卡片**：新形态右上角有「新」角标（轻微呼吸）；悬停时缩略图掠过一道高光，选中时播放一次。
- **形态工具行**：由两列改为三列（推荐尺寸 / 种子画廊 / 形态总览）。
- **总览与收藏夹**：沿用画廊的入场动画（错峰上浮），收藏夹标签错峰入场。
- **减少动态效果**：以上新动画在系统「减少动态效果」下全部关闭。

### 五、新增 6 套主题（3 套静态 + 3 套动态）

| 主题 | 类型 | 色调 | 设计说明 |
| --- | --- | --- | --- |
| 水墨 | 静态 · 亮色 | 宣纸底 + 朱砂红 `#c0392b` / 墨色 | 留白多、层次干净；画布四角暗角为墨色 |
| 钢铁 | 静态 · 深色 | 冷灰钢板 + 深绯红 `#d93a49` / 钢蓝 | 硬朗醒目；红色加深到白字对比度 ≥ 4.5 |
| 薄荷 | 静态 · 亮色 | 薄荷绿 + 翡翠 `#0f8a68` / 雾紫 | 低饱和、不刺眼，与亮白 / 砂岩 / 晴空色温错开 |
| 雪夜 | 动态 · 深色 | 冷夜蓝 + 灯火金 `#f3c969` / 冰蓝 | 冷月光晕、低空薄雾，远近两层雪花摇曳飘落 |
| 霓虹 | 动态 · 深色 | 暗紫 + 霓虹玫红 `#ff3d7f` / 电青 | 地平线辉光、向前奔流的透视网格、漂移星点、偶发扫描线 |
| 麦浪 | 动态 · 亮色 | 麦秆褐金 `#9a5b00` / 麦叶绿 | 午后暖阳，两层反向起伏的麦田，上飘的蒲公英 |

**和谐**
- 强调色与已有 14 套错开：朱砂红 / 深绯红 / 翡翠绿 / 灯火金 / 霓虹玫红 / 麦秆褐金。
- 每套都完整定义全部设计变量，侧栏、弹窗、菜单、图例、小地图全部跟随。
- 亮色主题自动继承 `data-tone="light"` 的亮色专用覆盖与系统栏深色图标。

**对比度**：雪夜金、霓虹玫红上白字对比度不足，主按钮与激活态文字改为深色 `--accent-ink`（测试 16g 关闭过渡后断言）。

**流畅**：沿用 3.16.0 / 3.26.0 的约束，只动 `transform` / `opacity`，不用 `filter: blur`，在 Android WebView 上由合成器完成。
- 所有平铺贴图都按「位移 = 贴图尺寸的整数倍」循环：雪 220 / 140 px 纵向；网格 60 px；蒲公英 (240, −240) px；麦田宽 200%、平移 50%。循环点无跳帧。
- 雪花的左右摇摆放在容器 `.fx-c` 上、下落放在伪元素上：同一元素上两个 `transform` 动画会互相覆盖，而水平位移不是贴图宽度的整数倍时，循环点会跳一下。
- 霓虹网格：父层 `perspective + rotateX` 倾成地面，子层只做 `translateY`（被拍平到父层平面后再整体透视），仍是纯合成器动画。

**安全**：霓虹扫描线峰值不透明度 0.8、7 秒一次，没有闪烁。「减少动态效果」时扫描线不显示；关闭「动态背景」时强制不可见（测试 16h）。

**主题面板**：分组变为「经典 9 · 动态 11 · 自动 2」，共 22 个选项。方向键跨组移动按网格几何计算，与每组数量无关，无需改动。昼夜流转时间表保持不变。

### 六、多语言

- 新形态、新主题、新按钮与提示新增 34 条整句词典（9 种语言）、6 条带占位句式，例如「已收藏「X」种子 N」「形态总览 · N 套」。
- 词典由 462 条增至 496 条；`python3 tools/i18n/build.py` 逐行校验 8 列。
- 形态总览说明里带变量的长句仍为中文（与 3.26.0「已知限制」一致）。

### 七、测试

- **新增第 16 节**，共 12 项：
  - 形态网格与角标；4 套新形态完整生成；配方码版本 4 / 3。
  - 形态总览（出图、预选、选用、焦点、Enter）；种子画廊键盘修复；种子收藏。
  - 6 套新主题；主题面板分组与霓虹扫描线暂停；英文翻译；无页面错误。
- **更新过时用例**：10b 主题数 16 → 22。
- **`land-ratio-test.js`**：新模板的形态特征断言，并加入参照物单调检查。
  - 环礁：潟湖经水道通外海、礁环被切成 ≥ 4 块、不贴边。
  - 三角洲：源头、入海口、分汊 ≥ 3 条、浅滩。
  - 高原要塞：中央台地、不贴边、单一陆块。
  - 沼泽：≥ 6 个水塘、陆地到图边、陆地连通 ≥ 90%。
- **`shape-sweep.js`**：自动覆盖 15 套模板。
- **冒烟测试**：新增 3 个 3.27.0 锚点；配方码版本锚点兼容 3 / 4。

### 八、涉及文件

- **形态**：`assets/terrain-shapes.js`（4 个模板、`fordCap` / `bridgeIter`）、新增 `assets/shapes/{atoll,delta,highland,wetland}.png`、`tools/make-shape-thumbs.js`（`ONLY=`）。
- **前端**：
  - `assets/app.js`：配方码、起名、形态总览、种子收藏、6 套主题注册、3 处修复、版本。
  - `assets/style.css`：6 套主题、总览 / 收藏 / 角标样式。
  - `assets/index.html`：「形态总览」按钮。
  - `assets/i18n.js`：重新构建。
- **工具**：`tools/i18n/part3.txt`、`tools/i18n/engine.js`、`tools/land-ratio-test.js`、`tools/browser-tests/run.py`、`tools/smoke-test.mjs`。
- **版本**：
  - `app/build.gradle.kts`：versionCode **41** / `3.27.0-offline`。
  - `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`：`3.27.0`。
  - `APP_VERSION = '3.27.0'`；`PROJECT_FORMAT = 3270`，项目文件结构未变，新旧项目互相可读。
- **原生代码**：`MainActivity.kt`、`desktop/src/main.rs` 本轮未改动。

### 九、本轮验证结果

| 测试 | 命令 | 结果 |
| --- | --- | --- |
| 静态冒烟测试 | `node tools/smoke-test.mjs` | **49 / 49 通过**（含 3 个 3.27.0 新锚点） |
| 真实浏览器回归（Chromium） | `python3 tools/browser-tests/run.py` | **137 / 137 通过**（第 1～16 节，第 16 节为本轮新增 12 项），无页面错误 |
| 陆地比例 + 参照物 + 镜像压力 | `node tools/land-ratio-test.js` | **225 + 270 项全部通过**，最大比例误差 **0.50%** |
| 形态结构扫描 | `node tools/shape-sweep.js` | **1080 例 0 失败**（15 套 × 6 种对称 × 4 种尺寸 × 3 种比例；严格对称 / 取值合法 / 无被围死空地） |
| 近家资源 / 确定性 | `node tools/near-res-tests/run_all.js` | 全部通过，同种子两次结果一致 |
| 旧模板逐格不变 | 与 3.26.0 的 `terrain-shapes.js` 逐格比对 | 11 套 × 4 种对称 × 3 种比例 × 2 个种子 = **264 张图，0 处差异** |
| 动态探索 | Playwright：16 种形态逐一生成 + 64 条命令逐条执行 | **0 个页面错误** |
| 性能 | 1000×1000，陆地 50% | 新模板 1.9～2.9 s，与旧模板（1.6～2.0 s）同量级 |
| 视觉检查 | 6 套新主题 + 霓虹主题下的形态总览截图 | 色彩协调；雪夜 / 霓虹主按钮为深色文字 |

> 原生代码说明：构建环境没有 Android SDK 与 Rust 工具链，本轮没有执行 Gradle / Cargo 构建；只改了版本号字段，前端资源由两端原样加载。

---

> **3.26.0 更新摘要（历史）：第二十轮全局审查 + 新旧对比 / 形态种子画廊 + 6 套新主题 + 9 种界面语言**
>
> 本轮第一次在**真实 Chromium** 中完整运行了浏览器测试（3.21～3.25 的 README 均注明「环境无 Chromium，未运行」）。基线结果：应用逻辑全部通过，但发现 2 处测试断言过时 / 不稳定；随后通过动态探索测试（11 种形态 × 全部 55 条命令、TMX 导出→再导入往返、60 人 / FFA）与逐文件审查又找到 3 处应用缺陷。下面每一项都按「现象 → 根因 → 修复 → 验证」记录。

---

## 3.26.0 更新说明

### 一、审查方法

| 手段 | 范围 | 结果 |
| --- | --- | --- |
| 基线回归 | 冒烟测试、近家资源 / 确定性测试、陆地比例测试（165 组比例 + 198 组镜像）、形态扫描（792 例）、**真实浏览器测试** | 前四项全部通过；浏览器测试第 11 节 11j 失败、全量运行在 11m 中断（见缺陷 4、5） |
| 静态检查 | `tsc --checkJs`（app.js / terrain-shapes.js / desktop-bridge.js） | 仅剩类型推断噪声（`TS2339` 等），无未定义变量、参数个数错误 |
| 动态探索（Playwright + Chromium） | 11 种形态逐一生成；命令面板 55 条命令逐条执行并监听 `pageerror` / `console.error`；TMX 导出→导入往返（4 人 XY 双轴、60 人、7 人 FFA）；桌面 1440×900 与手机 390×844 截图 | 无页面错误；往返后出生点顺序 / 坐标完全一致；发现缺陷 1、2 |
| 原生层逐行审查 | `MainActivity.kt`（文件选择回调、分块保存会话、导出文件夹授权、分享、方向持久化、渲染进程崩溃恢复）；`desktop/src/main.rs`（导出改名配对、`.part` 原子写入、`open_path` 纵深防御、窗口几何、关闭前保存） | **未发现需要修改的问题**。PC 端同步命令在主线程串行执行，不存在并发写同名文件的竞态；本轮两端原生代码均未改动 |

### 二、缺陷修复

1. **导入 TMX 后，新生成的地图仍沿用导入文件的名字**
   - 现象：导入 `rt.tmx` → 点「生成地图」得到一张完全不同的地图 → 导出仍叫 `rt.tmx` / `rt_map.png`。在群里互传时与原图同名，导出目录里也容易被当成同一张图覆盖或混淆。
   - 根因：导入时把文件名填进「地图名称」输入框（为了原样导出），之后的生成流程从不区分「用户起的名字」和「导入时代填的名字」。
   - 修复：导入时记下代填的名字（`S.importedName`）。生成 / 择优采用成功后，若名称仍是这个原值（用户没改过），改回自动命名并提示一次（`releaseImportedName()`）；用户自己改过的名称视为用户选择，保持不动。载入项目（名字是用户起的）、恢复默认时清除该标记。
   - 验证：浏览器测试 14b（导入后重新生成 → 名称为空、自动命名）、14c（改过的名称保持）。
2. **出生点列表空状态写着「最多支持 50 个」**：出生点上限在 3.19.0 已改为 100，这句写在 `style.css` 的 `::before` 里，当时没有改到。→ 改为 100；测试 14a 用 `getComputedStyle(…, '::before').content` 断言。
3. **配方码解码结果对所有码都带 `legacyFrom: '3.25.0'`**：3.24.1 引入旧码识别时，`legacyFrom` 无条件赋值，当前格式的码也带着一个误导性的版本字段。→ 只有确实是旧码（`legacyShape = true`）才写入；测试 11j 增加断言「当前码不带旧版标记」。
4. **（测试）11j 配方码往返断言过时**：解码结果自 3.24.1 起多了 `legacyShape / legacyFrom` 元字段，测试仍做整体相等比较。→ 比较前剔除这两个元字段，并单独断言它们的取值。
5. **（测试）11m 起的用例在负载高时被体检弹窗挡住**：体检弹窗是异步打开的，测试固定等 500ms 后按 Esc；机器繁忙时 Esc 早于弹窗出现，弹窗随后打开并挡住后续所有点击（单独运行第 11 节时通过，全量运行时中断）。→ 改为等待弹窗真正显示、关闭后再继续。

### 三、新功能（实用 + 创新）

**1. 新旧对比**（按 `X`、项目卡片里的「对比」按钮、生成完成提示里的「对比上一张」）

- 解决的问题：重新生成之后，「这张是不是比刚才那张好」以前只能靠记忆，或者先「找回上一张」看一眼、再换回来，要做两次整图载入。
- 交互：弹窗里两张图上下叠放，拖动分界线（或下方滑块，支持键盘）左右对照；下方表格列出尺寸、形态、出生点、资源点、陆地占比、健康度、公平度的变化，绿色 ▲▼ 表示变好、红色表示变差，并给出一句结论（例如「当前地图健康度高 12 分」）。不满意可以直接「换回上一张」，换回后对比方向自动对调，可以来回比较。
- 实现要点：
  - 每次地图将被替换前（生成、择优采用、导入、找回上一张、恢复历史版本，后三者都经过 `loadTmxBytes`），用与导出小地图同一套绘制（`drawExportPng`，≤ 360 像素）画出即将被替换的地图，并记下关键指标（`mapDigest()`）。
  - 摘要先放进 `pending`，**只有替换成功才提交**（`commitCompare()`）。取消或失败回滚时 pending 被丢弃，不会出现「拿当前地图和它自己对比」（测试 14e 用一个无效 TMX 验证）。
  - 健康度复用 `analyzeMap` 的缓存（与体检、实时徽章是同一个数），打开对比不会重新寻路。
  - 开场时分界线从右扫到中间，先完整显示上一张，再揭开当前；用户在动画开始前就拖动时，动画不再把分界线拉回中间（测试 14d 发现并修复的时序问题）。

**2. 形态种子画廊**（按 `G`，或形态卡片里的「种子画廊」按钮）

- 解决的问题：地形形态的轮廓由种子决定，以前想挑一个满意的轮廓只能反复点骰子，每次只看到一张预览，记不住上一个更好的种子。
- 交互：一次排出 6 个预览，第一个是当前种子，方便对照；每张标出陆地占比、陆块数、高地占比。可以「换一批」（保留已选的那张，再换 5 个新种子）；点选后「固定此种子」只改种子（参数与比例不变），「用它生成」直接生成整张地图，双击预览也能直接生成；方向键可在网格中移动焦点。
- 实现要点：预览走形态 Worker 的同一个 `preview` 接口，与卡片里的预览完全一致（所见即所得，测试 14g 断言挑中的种子 = 最终地图实际使用的种子）。逐张串行计算，算好一张显示一张（淡入）；换一批或关闭后，尚未返回的结果按批次号丢弃，不会画到新一批的格子里。经典模式下按 G 只给出提示，不打开画廊。

**3. 主题切换圆形揭示过渡**：在支持 View Transitions 的 WebView / 浏览器（Chromium 111+）里，新主题从点击的色板处以圆形扩散揭开，整页（包括画布）一次性平滑过渡；切换前同步重绘画布，避免旧配色在过渡中闪现。不支持时保留 3.16.0 的「色晕」效果；系统开启「减少动态效果」时直接切换。另加 1.2 秒兜底清理，防止后台标签页里过渡迟迟不结算、过渡标记残留（测试 14j）。

### 四、新增 6 套主题（3 套静态 + 3 套动态）

| 主题 | 类型 | 色调 | 设计说明 |
| --- | --- | --- | --- |
| 砂岩 | 静态 · 亮色 | 暖纸色 + 陶土橙 `#b5572a` / 橄榄绿 | 与冷白的「亮白」互补，白天长时间使用不刺眼；画布四角暗角改为暖褐色 |
| 石墨 | 静态 · 深色 | 中性炭灰 + 琥珀 `#f0a43a` / 天蓝 | 背景完全不偏色，看地图配色最准确 |
| 战地 | 静态 · 深色 | 军绿 + 草绿 `#9ccc65` / 卡其 | 贴合铁锈战争的战场氛围 |
| 雷暴 | 动态 · 深色 | 暗靛 + 电光靛 `#8c9eff` / 闪电黄 | 翻滚的云团、两层斜雨，每 9 秒一次柔和双闪 |
| 萤林 | 动态 · 深色 | 林夜绿 + 萤光黄绿 `#c5e86c` | 林间薄雾、月光呼吸，两群萤火虫沿不同路径游走并明灭 |
| 晴空 | 动态 · 亮色 | 天蓝 `#0e83c4` + 日光橙 | 暖阳光晕，远近两层白云以不同速度、相反方向缓缓飘过 |

- **和谐**：6 套主题的强调色彼此区分，也和已有 8 套错开（陶土橙 / 琥珀 / 草绿 / 电光靛 / 萤光黄绿 / 天蓝）。每套主题都完整定义了 30 个设计变量（底色、卡片、线条、文字四级、按钮、玻璃、阴影、画布底色、顶栏、顶栏流光），所以侧栏、弹窗、菜单、图例、小地图全部跟随，不会出现「换了主题某块还是旧颜色」。
- **对比度**：强调色偏亮的石墨、战地、雷暴、萤林，把主按钮与激活态的文字改为深色 `--accent-ink`（白字在琥珀、萤光绿上对比度不足 2.5）。测试 14h 关闭过渡后逐一断言主按钮文字色。
- **流畅**：动态图层沿用 3.16.0 的约束，只动 `transform` / `opacity`，不用 `filter: blur`，在 Android WebView 上由合成器线程完成、不触发画布重绘；雨、云、萤火都用平铺贴图做无缝循环（云层宽 200%、平移 50%），不会出现跳帧接缝。
- **安全**：闪电峰值不透明度 0.55、每 9 秒一次，远低于光敏警告阈值（每秒不超过 3 次）。开启「减少动态效果」或在面板关闭「动态背景」时，闪电层**强制不可见**，绝不会停在亮屏那一帧（测试 14i）。
- **昼夜流转**加入新主题：清晨樱雾 → 上午晴空 → 午后亮白 → 傍晚熔岩 → 入夜萤林 → 夜晚极光 → 深夜星云。
- 主题面板分组改为「经典（静态配色）6 · 动态 8 · 自动 2」；方向键跨组移动按网格几何计算，与每组数量无关（测试 11f 同步改为几何断言）。

### 五、界面多语言（9 种）

支持 **简体中文 / 繁體中文 / English / Français / Deutsch / 日本語 / 한국어 / Русский / Español**。入口是顶栏的地球按钮（角标显示当前语言），也可以在命令面板搜「语言 / language」。选择保存在本机；首次启动时按系统语言自动选择：中文系统保持简体（港澳台地区为繁体），其他系统语言在支持范围内则自动切换，否则仍为简体中文。

**架构（`assets/i18n.js`，源文件在 `tools/i18n/`）**

- **为什么在 DOM 层翻译**：源码里的界面文字全部是简体中文，分布在 HTML 和 app.js 动态生成的提示、弹窗、命令面板中（约 7900 行）。如果逐处改成 `t('key')` 调用，改动面太大、容易遗漏，也会让 app.js 难以阅读。所以多语言放在 DOM 层，app.js 不需要感知语言。
- **翻译流程**：启动时遍历文本节点与 `title` / `placeholder` / `aria-label` 属性，之后用 `MutationObserver` 翻译新插入或被改写的内容。每个节点在 `WeakMap` 里记住原文，切换语言时总是从原文重新翻译；切回简体中文时还原原文，测试 15e 验证还原后与原文一致。
- **避免循环**：观察到的值等于上次写入的译文时直接跳过，所以翻译器自己的写入不会引起循环；app.js 改写了节点内容（与上次译文不同）时，视为新原文重新翻译。
- **繁體中文**：先做台湾常用词替换，例如默认→預設、项目→專案、导出→匯出、撤销→復原、文件夹→資料夾。词组按长度优先匹配，所以「文件夹」先于「文件」处理。之后再做 434 个字的逐字简→繁映射。因此任何中文文本，包括词典里没有的动态提示，都能完整显示为繁体。
- **其他 7 种语言**，按以下顺序匹配：
  1. 整句词典：462 条，覆盖全部静态界面、全部 58 条命令面板命令、14 套主题与 11 种形态的名称和说明、新功能文本、常用状态与提示。
  2. 带占位的句式：约 30 条，例如「「X」地图生成完成」「出生点 N」「最小间距 N」「已为每个出生点补齐近家资源点（共 +N）」；捕获组里的中文会递归翻译。
  3. 按「 · 」拆段，逐段翻译。
  4. 仍未命中的文字保持中文原文，不会出现半句乱码。通用的「A（B）」句式只有括号内外都翻译成功才改写，避免「中文配半角括号」。
- **逻辑不依赖界面文字**：唯一一处读取界面文字做判断的代码（`/^操作失败/.test($('status').textContent)`）改为读取原文变量 `statusRaw`。冒烟测试会防止以后再写出读取 `#status` 文字的判断。
- **排版适配**：
  - 西文和俄文更长：按钮允许在词间换行。这里用 `overflow-wrap: break-word`，不能用 `anywhere`，否则网格列会被压到一个字母宽、按钮变成竖排（截图检查时发现并修正）。
  - 底部操作区的列宽从「随文字伸缩」改为按比例分配；形态名称缩小字号、允许两行。
  - 图例里「<b>拖动</b>平移」这类中文紧排写法，在西文和韩文下补上词间距。
  - `<html lang>` 随语言切换，日文、韩文由系统选用正确的字形。
- **菜单与动画**：语言菜单沿用主题 / 方向菜单的弹出样式，选项依次滑入，当前项打勾；切换时角标弹跳，侧栏和顶栏轻微淡入，减少文字长度变化带来的跳动感。支持方向键、Home / End 和 Esc，开启「减少动态效果」时不播放动画。

**覆盖范围与已知限制（如实说明）**

- 实测在英文、德文、俄文下，生成地图后整个可见界面只剩个别带变量的提示还是中文（截图核对时约 1～2 条）。
- 以下内容在非中文语言下仍为中文：帮助弹窗的长段说明、地图体检报告里的长句诊断、部分较少出现的提示。这部分可以随时在 `tools/i18n/part*.txt` 里增补，运行 `python3 tools/i18n/build.py` 即可重新生成 `i18n.js`。
- 画在画布上的文字不经过 DOM，保持中文，包括小地图、海报、截图里的标注。导出的 TMX 内容与文件名规则不受语言影响。
- 词典译文由 AI 撰写，术语经过统一，但没有逐条请母语者校对。欢迎按上面的方式修订。

### 六、测试

- **新增第 14 节**，共 11 项：覆盖本轮的 3 个修复、新旧对比（打开、7 项指标、拖动分界线、换回、失败不提交）、种子画廊（经典模式提示、首张为当前种子、固定、换一批、用它生成后种子一致）、6 套新主题（色调、动态图层、主按钮文字色、雷暴暂停）、主题圆形过渡，以及「无页面错误」。
- **新增第 15 节**，共 8 项：多语言的默认语言、菜单、切换后生成 / 状态 / 命令面板、繁体、6 种语言逐一切换与还原、持久化与 Esc、自动识别系统语言（ja-JP），以及「无页面错误」。
- 浏览器测试固定 `locale='zh-CN'`：多语言会按系统语言自动选择，而无头 Chromium 默认是 en-US。
- 更新过时用例：
  - 11f：主题面板方向键改为按网格几何断言。
  - 11j：配方码剔除元字段后比较。
  - 11l / 11m：等待弹窗真正打开和关闭。
  - 10b：主题数 10 → 16。
  - 10d：昼夜流转时间表。
- 冒烟测试新增 5 个 3.26.0 锚点：多语言脚本加载顺序与 9 种语言、逻辑不读界面文字、6 套主题的变量 / 色板 / 暂停处理、新功能与修复锚点、版本号。
- **本轮结果**：见文末「本轮验证结果」。

### 七、涉及文件

- **前端**：
  - `assets/app.js`：修复、新旧对比、种子画廊、主题注册与过渡、`statusRaw`、语言命令 / 快捷键 / 帮助。
  - `assets/style.css`：6 套主题、对比 / 画廊 / 语言菜单样式、多语言排版适配、出生点上限文案。
  - `assets/index.html`：「对比」「种子画廊」按钮，以及引入 `i18n.js`。
  - 新增 `assets/i18n.js`。
- **工具**：
  - 新增 `tools/i18n/`：词典 `part1～3.txt`、繁体映射 `s2t.txt` / `phr.txt`、引擎模板 `engine.js`、构建脚本 `build.py`。
  - `tools/browser-tests/run.py`：新增第 14、15 节，更新过时用例。
  - `tools/smoke-test.mjs`：新增 3.26.0 锚点。
- **版本**：
  - `app/build.gradle.kts`：versionCode 40 / `3.26.0-offline`。
  - `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`：`3.26.0`。
  - `APP_VERSION` 改为 `3.26.0`；`PROJECT_FORMAT` 改为 `3260`，仅记录写入版本，项目文件结构未变，新旧项目互相可读。
- **原生代码**：`MainActivity.kt`、`desktop/src/main.rs` 本轮**未改动**（审查结论见第一节）；`i18n.js` 作为普通静态资源，由两端的本地资源加载器原样提供。

### 八、本轮验证结果

| 测试 | 结果 |
| --- | --- |
| `tools/browser-tests/run.py`（真实 Chromium，全量第 1～15 节） | **126 项全部通过，0 失败**（含新增第 14 节 11 项、第 15 节 8 项） |
| `tools/smoke-test.mjs` | 全部通过（含 5 个新增 3.26.0 锚点） |
| `tools/near-res-tests/run_all.js` | 全部通过（含确定性测试） |
| `tools/land-ratio-test.js` | 165 组比例 + 198 组镜像，最大比例误差 0.50%，failures=0 |
| `tools/shape-sweep.js` | 792 例，bad=0 |
| `tools/i18n/build.py` | 462 条词典逐行校验 8 列通过，重新构建的 `i18n.js` 与包内文件逐字节一致 |

> 原生代码说明：本轮未改动 `MainActivity.kt` 与 `desktop/src/main.rs`。构建环境没有 Android SDK 与 Rust 工具链，因此本轮没有执行 Gradle / Cargo 构建；前端资源（含新增的 `i18n.js`）由两端原样加载。

---

## 3.25.0 更新说明（历史）

（3.25.0：Android `3.25.0-offline` / versionCode 39　｜　PC `3.25.0`　｜　上一版本 3.24.1）


> **3.25.0 本轮更新摘要：地形形态的「陆地比例」按参照物调节**
>
> 反馈：部分模板调低陆地比例时，让出来的是外围的海，而不是模板自己的水体 —— 例如山湖陆地少时湖没有变大、四周反而变成大海；火山与两岸狭路也是同样的问题。
>
> **新规则**：每个模板的陆地比例都有明确的「参照物」，比例只在「陆地 ↔ 参照物」之间此消彼长（陆地少则参照物大，陆地多则参照物小）。参照物写在模板定义 `SHAPES[].ref` 中，界面在推荐行与比例滑块旁显示。
>
> | 模板 | 参照物 | 本版变化 |
> | --- | --- | --- |
> | 山湖 | 中央湖 | **重做**：陆地少湖大、陆地多湖小，四周始终是一圈完整陆地（不再化为外海）；环形山改为沿湖岸放置，随湖面一起缩放，四个对角山口保留 |
> | 火山 | 火山（岩浆） | **重做**：非陆地部分全部是火山本身 —— 岩浆火口 + 三 / 四条抛物线形熔岩流，不再临海（与游戏内火山主题「水 = 岩浆」一致）；陆地少火口与熔岩流大，陆地多火山小；熔岩流尖端永远到不了图边，外围陆地连成一圈；火山锥沿火口岸线放置，熔岩流之间留山口，火山灰带跟随火口 |
> | 两岸狭路 | 中央水道 | **重做**：陆地少水道宽、陆地多水道窄，两岸一直延伸到图边；中间渡口任何比例都保留（两岸始终相通），两侧渡口在陆地约 40% 以下时被淹没（否则三条长堤会吃掉大部分陆地配额）；两岸岸线增加起伏 |
> | 群岛 | 海峡与外海 | 优先级改为 min(到海峡中线距离, 到图边距离)：陆地少时岛缩回岛心、贴边的岛不再被图边切掉半个；陆地多时海峡与外缘海同步变窄，90% 时岛间仍有贯通海峡，不再糊成大陆；海峡附近噪声减弱，水道连贯；最小岛面积 4 → 9 格，去掉零星单格小岛 |
> | 沙漠 | 外海与绿洲湖 | 绿洲湖随比例缩放（湖心始终保留），草环跟随湖岸 |
> | 大陆 | 外海与内陆湖 | 内陆湖随比例缩放（湖心始终保留） |
> | 岛屿 / 半岛 / 双河 / 雪原 / 迷宫 | 外海 / 外海 / 两条河 / 外海与峡湾 / 外围水域 | 原本就符合参照物语义，**逐格输出与 3.24.1 完全相同** |
>
> **实现要点（`terrain-shapes.js`）**
>
> - 新增 `radBlend()`：图心附近为圆、靠近图边过渡为方的混合半径（沿射线单调）。山湖 / 火山用它作陆地优先级，陆地最少时剩下的是贴着四边、宽度均匀的一圈陆地，而不是被水体从边中点切成四个角块。
> - 新增「沿岸骨架」`RING`：模板场多了 `G`（到岸线的定位场）与 `A`（到山口的弧长）两个场，`categoriesFromFields` 按 G − τ 放置环形山 / 火山锥；山环宽度与岸边留白按「岸线到图边」的带宽同比变化，并有以格计的下限，带宽不够时不放山环。模板场本身仍与比例无关，拖动比例滑块依旧只重新选格。
> - 熔岩流尖端 R(rc) = rc + min(1.7·rc, 0.72·(1 − rc))，用其反函数 `flowInv` 写进优先级场，保证熔岩流随火口单调伸缩、不触图边。
> - `build()` 的统计里新增 `stats.level`（选格分界），供回归测试检查水体面积随比例单调变化。
> - p=8 范数展开成乘法与开方，1500×1500 无对称：山湖 5.2 → 2.7 秒、两岸 3.6 → 2.3 秒、群岛 3.8 → 3.2 秒、沙漠 3.9 → 3.0 秒，火山 3.1 → 3.7 秒（多了熔岩流与花瓣计算）。
> - `TerrainShapes.VERSION` 1.2 → 1.3；对外接口签名不变。
>
> **配方码**：格式版本 2 → 3（字段布局不变）。版本 2 的山湖 / 火山 / 两岸 / 群岛 / 沙漠 / 大陆形态码解码时提示「该地形形态的算法已在 3.25.0 更新」；其余五个模板的旧码不提示（输出未变）。
>
> **缩略图**：11 张按新形态重新生成；山湖 / 火山 / 两岸分别取 70% / 75% / 60% 陆地（50% 时缩略图几乎被湖面 / 岩浆占满，看不出形态）。
>
> **本轮验证**：
>
> - `tools/land-ratio-test.js`（按新语义更新）：165 组比例 + 198 组镜像，**最大比例误差 0.50%，failures=0**。新增断言：山湖的水全部是中央湖、图边一圈为陆地、环形山贴着湖岸；火山无海水、岩浆面积 = 1 − 陆地比例、岩浆为一整块中央火山、有火山锥；两岸延伸到左右图边、水全部属于中央水道、两岸由渡口相通；山湖 / 火山 / 两岸 / 双河 / 沙漠的水体面积随陆地比例严格递减。删除了与新设计相反的旧断言（山湖环形山固定在半径 0.43、两岸外侧必须是海）。
> - `tools/shape-sweep.js` **792 例 bad=0**；1584 组边界模糊测试（1×1、3×50、极端长宽比、NaN 参数 × 6 种对称）无异常。
> - 未改动的 5 个模板与 3.24.1 逐格比对，差异 0。
> - 配方码编解码（新码、版本 1 / 2 旧码、各模板的提示判定）按 `app.js` 原文切片验证。
> - `tools/smoke-test.mjs`（新增 3.25.0 锚点）与 `tools/near-res-tests` 全部通过。真实浏览器测试（`tools/browser-tests`）需要 Chromium，本轮环境无法安装，未运行；本轮没有改动 Rust 代码，只改了版本号。
>
> **涉及文件**：`terrain-shapes.js`、`app.js`、`index.html`、`style.css`、`worker.js`（版本注释）、`assets/shapes/*.png`、`tools/land-ratio-test.js`、`tools/smoke-test.mjs`、`tools/make-shape-thumbs.js`、Android / PC 构建版本配置及本 README。

---

## 3.24.1 更新说明（历史）

> **3.24.1 本轮更新摘要：在 3.24.0 基础上的全量代码审查**
>
> **缺陷修复**
>
> 1. **大数形态种子的配方码还原出另一张图**：种子输入框接受任意整数，生成时按 2³¹−1 取模（`normSeed`），配方码却按 u32 截断写入，例如 5000000000 → 地图用 705032706、配方码还原为 705032704。→ `shapeSeed()` 改为按生成器同一规则折叠（对 2³¹−1 以下的种子是恒等变换，旧种子不受影响），「当前地图种子」也显示实际使用的值。
> 2. **旧配方码静默生成不同地形**：模板在 3.24.0 重写后，旧形态配方码仍能解析但轮廓已变。→ 配方码首字节写入格式版本 `2`（字段布局不变，旧码照常可解）；识别到版本 1 的形态码时在预览与套用时提示。
> 3. **对角对称下河道 / 水道过宽**：镜像坐标系中 (l±u)/2 每格步长只有 cellMin/2，旧代码按 cellMin 计算最小宽度。→ 引入 `cellQ` 修正；40×40 双河 90% 档比例误差 14.9% → 2.6%（最小河宽同时由 1.7 格收窄到 1.25 格）。
> 4. **小地图岛屿达不到高陆地比例**：外缘海带在 40×40 上过宽（90% 档误差 9%）。→ 海带宽度改为短边约 1.5%、至少 1 格，误差 0.5%。
> 5. **参数 NaN 时陆地比例变成 100%**：`clamp01(NaN)` 返回 NaN。→ `build()` / `generateCategories()` 对陆地比例与山地参数做缺省 / 非法值回退。
> 6. **「山地 多 / 标准 / 少」对迷宫、山湖无效**：→ 迷宫控制墙体外层加厚（高地 24% / 22% / 20%），山湖控制外围丘陵（18% / 12% / 7.5%）；环形山与迷宫墙芯仍是固定骨架。
> 7. **PC 版 `open_path` 纵深防御**：以前网页可让系统打开任意已存在路径（macOS 上 `open` 一个 `.app` 目录会运行它）。→ 只允许导出目录内的路径（规范化后比较，`..` 与符号链接无法绕过），macOS 对带扩展名的目录一律 `-R` 选中显示；新增单元测试 `open_path_stays_inside_export_dir`。⚠️ 本轮的构建环境没有 Rust 工具链，**此处改动未经编译**，请在本地先执行 `cargo test`。
>
> **优化**
>
> - 模板场与陆地比例**完全无关**（去掉两岸水道宽度、绿洲 / 内陆湖半径对比例的残余依赖），预览尺寸（≤ 16 万格）缓存最近一组模板场，拖动比例滑块只重新选格。
> - 连通块标记 `label()` 先把谓词求值成掩码再泛洪（输出逐格一致，已验证确定性）。
> - 「陆地比例」滑块增加说明：只改变陆地的多少，骨架、山脉与纹理不变。
> - 11 张模板缩略图按本版形态重新生成。
>
> **审查结论（无需修改）**：`innerHTML` 插值全部为内部常量或已转义；`app.js` 引用的 209 个 DOM id 均存在（1 个有兜底）；`tsc --checkJs` 静态检查仅有类型推断噪声；`worker.js` / `shape-worker.js` / `desktop-bridge.js` 与 Android 宿主（保存会话线程安全、缓存清理、导航限定本地资源域）未发现问题。
>
> **本轮验证**：`tools/land-ratio-test.js` 165 组比例 + 198 组镜像，最大比例误差 0.60%，failures=0；`tools/shape-sweep.js` 792 例 bad=0；额外 1309 组边界模糊测试（1×1 地图、极端长宽比、NaN / 越界参数、未知模板）无异常；`tools/smoke-test.mjs`（新增 3.24.1 锚点）与 `tools/near-res-tests` 全部通过。真实浏览器测试（`tools/browser-tests`）需要 Chromium，本轮环境无法安装，未运行。
>
> **涉及文件**：`terrain-shapes.js`、`app.js`、`index.html`、`worker.js`、`assets/shapes/*.png`、`desktop/src/main.rs`、`tools/smoke-test.mjs`、Android / PC 构建版本配置及本 README。

---

## 3.24.0 更新说明（历史）

> **3.24.0 本轮更新摘要：重写地形形态模板 —— 陆地占比只调节陆地占比，模板形态与名字对应**
>
> 反馈：调节陆地占比会连带改变模板的样式和形态；部分模板的形态与名字对不上。
>
> **根因**：3.23.x 先按 50% 生成一张「基准图」，再按到海岸的距离向外膨胀 / 向内腐蚀凑比例。基准图本身的噪声形态就不贴合模板名字（火山是一个 X 形熔岩、迷宫只是噪声斑块、两岸狭路看不到中央水道），等距偏移又会放大噪点：岛屿在低比例下变成八边形，双河的陆地只从一侧收缩（10% 时只剩顶部一条），山湖的环形山退化成细线，沙漠 / 雪原低比例几乎全是水。
>
> **新做法（`terrain-shapes.js` 第一部分整体重写）**：
>
> 1. **比例无关的模板场**：每个模板在整图归一化坐标上定义「陆地优先级场」P，外加结构性水域（河道 / 中央水道 / 湖心 / 绿洲 / 外缘海带）、岩浆、山地强度与纹理噪声。陆地 = 可选格中 P 最高的 N 格（N = 目标比例 × 总格数，按镜像轨道加权精确计数）。所有比例共用同一个 P，调比例只是在同一族嵌套等值线中换一条：**陆地随比例单调扩张 / 收缩，骨架、山脉位置与纹理都不变**。
> 2. **形态按名字重新设计**：
>    - 岛屿：一座完整大岛，任何比例四边都留海，山地始终在岛心；
>    - 半岛：大陆条带与半岛按各自的相对宽度同比缩放，低比例时半岛也不会先消失，尖端外侧始终是海；
>    - 群岛：以 Voronoi 站点为岛心，高比例时岛间是贯通的窄海峡而不是糊成大陆；
>    - 双河：两条贯通河流，三块陆地按相对宽度同比缩放（陆地少时河面变宽），任何比例都分成三块；
>    - 山湖：湖泊居中，环形山脉环抱，四个对角山口；低比例时外围化为海，高比例时湖面缩到湖心；
>    - 大陆：曲折多湾的单块大陆，带内陆湖与山脉链；
>    - 沙漠：沙丘与岩石台地，散布带草环的绿洲湖；
>    - 雪原：雪地 / 冰面，峡湾切入海岸、狭长冰湖与雪山；
>    - 火山：岩浆火口 + 火山锥 + 对称熔岩流 + 火山灰地带，外围临海；
>    - 迷宫：生成真正的迷宫（深度优先 + 约 14% 打通成环），以高地墙表示；陆地少时外围走廊先被水淹，迷宫核心完整；
>    - 两岸狭路：居中的中央水道 + 3 处渡口，两岸外侧临海，陆地少时两岸收窄但渡口始终很短。
> 3. **方向随对称方式定向**：半岛、双河、两岸水道、火山熔岩流在「镜像坐标系」中定义，换用任意对称方式都沿对称轴正确展开，不会被镜像折叠成畸形（例如双轴对称时两条河严格互为镜像、两岸水道严格居中）。
> 4. **尺寸无关**：噪声频率与整图尺寸绑定，80×80 与 2000×2000 形态一致，预览（步长采样）与成品逐格吻合度约 98%。
> 5. **更快、更准**：模板场只计算一次，后处理（碎岛清理 / 填小湖 / 浅滩）造成的比例偏差在同一组场上反馈校正（最多 3 次），不再重算噪声。`tools/shape-sweep.js` 用时由约 47 秒降到约 21 秒；1000×1000 约 1.6～2.3 秒，2000×2000 无对称约 6 秒。
> 6. 11 张模板缩略图（`assets/shapes/*.png`）已按新形态重新生成。
>
> **兼容性说明**：模板算法变化后，**同一形态种子 / 配方码在 3.24.0 生成的地图与旧版不同**（这是重新设计模板的必然结果）；项目文件读取不受影响。`generateCategories / build / preview / paint` 等对外接口签名不变，`TerrainShapes.VERSION` 为 `1.2`。
>
> **本轮验证**：
>
> - `tools/land-ratio-test.js`（重写）：11 模板 × 10/30/50/70/90% × 3 个种子 = **165 组，比例最大误差 0.60%**（容差由 ±4% 收紧到 ±2%）；保形检查（30% 的陆地 ≥ 90% 包含于 70% 的陆地）；各模板特征断言（岛屿不贴边且单块、半岛伸出且尖端临海、群岛 ≥ 4 岛、双河三块、山湖中央湖 + 环形山、火山火口为岩浆、迷宫墙占比、两岸中央水道与渡口）；198 组镜像压力 —— **failures=0**。
> - `tools/shape-sweep.js` **792 例，bad=0**（含无被山围死的空地）；`tools/smoke-test.mjs` 全部通过（3.24.0 锚点替换旧的 3.23.x 形态学锚点）。
>
> **涉及文件**：`app/src/main/assets/terrain-shapes.js`（第一部分重写，删除旧的高度场 / 形态学缩放与未再使用的 FastNoiseLite 子集）、`assets/shapes/*.png`、`app.js`（版本 3.24.0 / 项目格式标记 3240）、`worker.js`、`tools/land-ratio-test.js`、`tools/smoke-test.mjs`、Android / PC 构建版本配置及本 README。

---

## 3.23.2 更新说明（历史）

> **3.23.2 本轮更新摘要：结构性水域不再被比例缩放填平**
>
> 反馈：双河模板在任意陆地占比下，三块陆地竟然可以徒步互相连通。审查全部 11 套模板后确认这是比例缩放阶段的通用缺陷，本轮一并修掉：
>
> 1. **双河河道被填平（用户反馈的 bug）**：河道水位以前还掺了高度阈值 `c < 0.4`，比例变化时海平面平移会让河道忽宽忽断；保护水域在空间不足时还会被整片清空（`protectedWater.fill(0)`）；后处理的自动浅滩又跨河搭桥。三处叠加，三块陆地就并成了一整块。→ 河道改为**与高度场同一条中心线、只按几何判定**，保护带宽度随水量变化但至少留 3 格；**删除「空间不足就清空保护水域」的放弃路径**，改为把陆地格数钳制到剩余可分配格数（宁可少给 0.x 个百分点陆地，也不破结构）；双河 / 两岸模板**关闭自动浅滩**。
> 2. **群岛 / 迷宫高陆地档水道退化**：以前高比例只从外侧往内吞，水面最后缩成一条边框，岛屿糊成大陆、迷宫走廊变成一串孤立水洼。→ 新增**水域中轴骨架保护**（按「到陆地距离」取 3×3 局部极大值得到细水道中心线，并加粗），多出来的陆地只能长在原有陆块上，海面变成贯穿陆地的海峡 / 走廊；骨架单元格数受**水域预算**约束，最多只占目标水域，因此陆地比例仍能命中目标。
> 3. **迷宫整片变成沙地**：高陆地档水道极密，2 格宽的沙滩带把整块陆地都涂成了沙。→ 迷宫海岸改为**岩岸**（`T.STONE`）并把沙滩带收窄到 1.1 格，群岛收窄到 1.6 格。
> 4. **两岸狭路被浅滩打通**：中央水道以前会被自动浅滩跨过。→ 关闭 `two_sides` 的自动浅滩，中央水道贯通，只保留 3 处原生渡口。
>
> **本轮验证**（`seed=42`、无镜像，11 套模板 × 10/30/50/70/90%）：
>
> - **双河：上下穿越「挡住」在全部 5 个档位成立**（修复前 50/70/90% 均可穿越），三块陆地始终保持分隔；陆地比例实测 9.9 / 29.7 / 49.7 / 70.1 / 90.0%。
> - 全部模板的陆地比例偏差 ≤ 1 个百分点（迷宫 90% 档为 92.6%，属水域骨架保形的有意让步）。
> - 群岛 90% 档内部水由 4.2% 提升到 8.3%，水面成为贯穿陆地的海峡；迷宫 90% 档沙地由 28.8% 降到 5.7%，走廊保留。
> - 回归校验：`tools/land-ratio-test.js` **55 组比例 + 198 组镜像，failures=0**；`tools/shape-sweep.js` **792 例，bad=0**；`tools/smoke-test.mjs` 全部通过（新增 3.23.2 锚点断言）。
>
> **涉及文件**：`app/src/main/assets/terrain-shapes.js`、`app/src/main/assets/app.js`、`worker.js`、`tools/smoke-test.mjs`、Android / PC 构建版本配置及本 README。

---

## 3.23.1 更新说明（历史）

> **3.23.1 摘要：修复比例缩放后的海岸线断裂、双海岸与整片同色平原**
>
> 3.23.0 的边界距离场算法解决了「改变比例就换一套模板轮廓」，但在不同陆地占比下仍会产出不协调的地图。逐项复现后确认有四个根因，本轮全部修掉：
>
> 1. **人工环形水道（「双海岸」）**：3.23.0 为岛屿 / 群岛额外保护了「主岛外侧一格基准水线」。高陆地档位向外扩张时，这圈水线被保留下来，于是主岛外围出现一条环形水道，陆地被切成内岛 + 外环两块，海岸线看着断裂、沙地成片。→ **删除该保护**，扩张完全由原海岸均匀外推，模板轮廓仍由 50% 基准形态决定。
> 2. **新海岸被打成噪点 / 锯齿**：目标格数与距离阈值通常不能整除，边界上「同距离」的那一圈要靠额外规则取舍；3.23.0 用逐格哈希取整，导致同一圈海岸随机入选，海岸线毛刺化。→ 改为**低频相干噪声排序 + 整块入选**，并把完全孤立的单格陆地 / 单格水坑抹平，新海岸线连续平滑；镜像格一律跟随规范半区，对称模式下左右仍逐格一致。
> 3. **海滩缺失与大块同色平原**：扩张陆地是「最近邻继承」原材质，低比例档位的新海岸直接顶出内陆草地，没有沙滩；同时调色板阈值取值偏离噪声实际分布（均值≈0.5、标准差≈0.11），大片区域落在同一档，整块同色。→ 在**最终陆水掩膜**上重算倒角距离，离水 2 格内铺一圈连续沙滩（雪原为冰面、火山为岩岸），岸线用低频噪声抖动避免尺规直线；离岸低地按分位校准的调色板重铺（草 / 长草 / 土 / 石各约 30% / 40% / 20% / 10%）。
> 4. **火山锥被凿出满图水坑**：火山的高度场在锥面起伏剧烈，用「高度 < 海平面」判定海岸会在锥体内部挖出水洼（内部水 9%～11%）；岩浆又被当成水域参与距离场，火口外会多出一圈护城河。→ 火山海岸改为**按半径判定**（`p > coastR`），水域只出现在锥体外缘，形成连续环形海岸；岩浆按地形参与、不参与选格，内部水量归零。另外对「基准图整幅都是陆地、距离场全为 INF」的情况补了到地图边界的距离兜底，避免退化成随机选格。
> 5. **骨架材质被统一刷成高地**：3.23.0 把受保护的山脊 / 火山锥 / 山湖环一律改成高地材质，出现人工环带并丢失原生材质。→ 骨架格**保留原生类别**，只保证不参与选格。
>
> **本轮验证**（`seed=42`、无镜像，11 套模板 × 10/30/50/70/90%，格式为 陆地% / 海岸沙滩占比% / 内部水%）：
>
> ```
> island        10/100/0.0  30/100/0.0  50/100/0.0  70/100/0.0  90/100/0.0
> peninsula     10/100/0.0  30/100/0.0  50/100/0.0  70/100/0.0  90/100/0.0
> archipelago   10/100/0.8  30/100/4.5  50/100/9.3  70/100/6.2  90/100/1.1
> river         10/100/0.0  30/100/0.1  50/96/0.0   70/95/3.5   90/99/0.7
> mountain_lake 10/60/0.0   29/77/0.0   50/83/0.0   69/89/0.9   88/76/9.8
> continent     10/100/0.0  30/100/1.6  50/100/1.7  70/100/0.0  90/100/0.0
> desert        10/95/0.0   30/97/2.2   50/99/12.6  70/99/10.3  90/100/5.9
> snowland      10/96/0.0   30/96/2.1   50/100/5.1  70/100/6.5  90/100/1.9
> volcano       10/99/0.0   30/99/0.0   50/100/0.0  70/100/0.0  90/100/0.0
> labyrinth     9/100/0.0   30/95/4.5   50/99/5.0   70/100/8.5  90/100/3.0
> two_sides     10/100/0.0  30/100/1.5  50/100/0.7  70/100/0.5  90/100/3.8
> ```
>
> - 海岸沙滩占比由修复前的 0%（岛屿 30%、群岛 70/90%、火山全档）提升到 **93%～100%**；火山内部水由 **9%～11.7% 降为 0%**，锥体保持完整并带连续环形海岸。
> - 连续性：全部模板 × 全部档位的**孤立陆地格 / 孤立水格均为 0**；大陆在 10% 档仍为单一陆块；岛屿在 10/30/70/90% 均为单一主岛（50% 档保留模板自带的几座小岛）。
> - 对称校验（vertical，逐格比对）：岛屿 / 双河 / 两岸 / 大陆 / 火山 **不对称格 0**。
> - `mountain_lake` 与 `desert` 的内部水是模板特征（中央湖 / 沙漠湖），非缺陷；`mountain_lake` 海岸沙滩占比偏低是因为湖岸被环形山脊（岩石）占据。
> - 静态冒烟测试 `node tools/smoke-test.mjs` 全部通过，新增 3.23.1 修复锚点断言。
>
> **涉及文件**：`app/src/main/assets/terrain-shapes.js`（海岸取舍 / 沙滩与低地材质重建 / 火山径向海岸 / 骨架材质保留）、`app/src/main/assets/app.js`（版本 3.23.1 / 项目格式标记 3231）、`worker.js`、`tools/smoke-test.mjs`、Android / PC 构建版本配置及本 README。

---

## 3.23.0 更新说明（历史）

> **3.23.0 摘要：陆地比例只改变面积，不再重切模板形态**
>
> 之前把目标比例换算成新的高度阈值，即使高度值整体平移是单调的，也会选中另一条等高线；比例极端时，岛屿的水域轮廓、群岛之间的海峡、河流 / 湖泊 / 火山标志结构容易改变。3.23.0 改为：**模板始终先按固定 50% 基准形态生成，之后只在陆 / 水边界做距离场扩张或收缩**。这样模板的纹理与基本轮廓不随滑杆重新生成，新增陆地从最近的原生陆地继承地形材料。
>
> - **有符号距离场**：`chamferDistance()` 以线性时间计算陆地 / 水域到边界的距离；按目标陆地格数选取距离阈值，同距离单元使用种子哈希稳定打散，避免随机跳变。陆地比例从 10% 到 90% 都沿原始边界向内收缩或向外扩张。
> - **模板特征保护**：双河固定保留两条河道骨架；两岸狭路保护中央水道并避开渡口；山湖保留湖心水域与环形山脊；火山保留火口 / 熔岩流与环形山脊；大陆低比例采用从主陆块向外连通生长的选取方式，避免腐蚀成互不相连的碎片。（岛屿 / 群岛的一格海岸水线保护已在 3.23.1 移除，它会制造环形水道。）
> - **地表材质连续**：扩张出来的陆地通过多源 BFS 继承最近的基准陆地类别；河流、湖泊、火山的标志区域不由用户比例重新生成。（沙滩环与低地材质调色板在 3.23.1 补入。）
> - **比例 / 对称校准**：保留地图镜像来源规则，镜像格使用同一确定性选择；生成后端继续检查实际陆地占比并吸收碎岛清理、浅滩和高地后处理带来的偏差。旧项目格式兼容逻辑不变。
>
> **本轮验证**：`node --check` 检查 `terrain-shapes.js`、`app.js`、`worker.js` 与测试脚本；`node tools/land-ratio-test.js` 的 **55 组模板 × 比例测试与 198 组镜像压力测试全部通过**：覆盖 11 套模板 × 陆地 10/30/50/70/90%，并检查默认镜像对称、六种镜像模式下 10/50/90% 的逐格严格对称、比例误差、山湖湖心、双河河道、火山熔岩等结构。`seed=42`、120×120、无镜像下，10/50/90% 的实测陆地比率为：岛屿 10.0/49.8/90.0%、半岛 10.0/50.0/90.0%、群岛 9.9/50.1/90.0%、双河 10.3/50.5/90.2%、山湖 9.4/50.6/90.5%、大陆 10.0/50.0/90.0%、沙漠 9.9/49.8/90.0%、雪原 9.9/50.0/90.1%、火山 9.0/50.1/90.1%、迷宫 9.7/49.9/90.1%、两岸狭路 10.0/50.0/90.0%。实际比率统计包含模板特征保护和生成后处理，因此小数点存在正常偏差。
>
> **涉及文件**：`app/src/main/assets/terrain-shapes.js`（距离变换、模板水 / 陆骨架、比例校正）、`app/src/main/assets/app.js`（版本 3.23.0 / 项目格式标记 3230）、`worker.js`（版本注释）、`tools/land-ratio-test.js`、`tools/smoke-test.mjs`、Android / PC 的构建版本配置及本 README。

---

## 3.22.1 历史更新说明（已由 3.23.0 的形态学比例调整取代）

> 以下记录 3.22.1 的实现过程，仅用于版本追溯。该版本基于高度场调整海平面；3.23.0 已改用固定 50% 模板 + 边界距离形态学算法，避免极端比例下切换模板等高线。



### 一、问题与根因

| 现象 | 根因 |
| --- | --- |
| 3.22.0 调整陆地比例后模板形态难以辨认 | `classify` 里用统一分位数海平面 `sea` 覆盖了各模板写死的水位阈值（`continent 0.3`、`desert 0.29`、`snowland 0.27`、`river 0.4`、`mountain_lake 0.42`、默认 `0.3`），等于把所有模板压到同一条海平面，模板之间的海岸线特征被抹平 |
| 山湖陆地比例怎么调都不动 | `mountain_lake` 的水域只有「椭圆湖面 `n < 0.24` 且 `c < 0.42`」，没有通用海面；平移高度场只影响 `c < 0.42` 的湖泊内部，湖泊半径固定，水量几乎不变 |
| 火山陆地比例不走高度场 | 火山的非陆地是 `t < 0.18` 的岩浆，与高度场无关 |

### 二、修复方式

1. **恢复各模板原生阈值**：`classify` 去掉 `sea` 参数与统一 `if (c < sea)`，恢复 `continent / desert / snowland` 的 `c < 0.3 / 0.29 / 0.27` 与默认分支的 `c < 0.3`，河流保留 `max(t,n) > 0.3 && c < 0.4`，山湖保留湖面规则。
2. **高度场保形**：`heightMap` 生成时固定 `land = 0.5`（即偏移 `f = (land - 0.5) × 0.42 = 0`），得到模板标准形态 `H0`；之后不再改动模板公式。
3. **单调平移对齐海平面**：新增 `NATIVE_SEA` 表，`shift = nativeSea(shape) − seaThreshold(H0, 1 − targetLand)`，分类时使用 `clamp01(H0 + shift)`。平移不改变任何等值线的拓扑，海岸线就是模板高度场在另一条等值线上的切面。
4. **山湖**：`lakeRadius = sqrt(4 × 水面比例 / π)` 作为初始椭圆半径，`classify` 用 `n < lakeR && c < 0.42`（浅滩 `n < lakeR × 1.29`）；由于环形山脉会截断湖面，再用最多 5 轮二分把实际陆地占比收敛到 ±1.5%。
5. **火山**：新增 `lavaThreshold`，对岩浆场 `t` 建立直方图求分位数，`t < lavaT` 判定岩浆，火口 / 熔岩流形态不变。
6. **偏差校正**：分类后再统计 `landFraction`，与目标偏差 >2.5% 时按 `water = 1 − target + (实际 − 目标)` 反推水位重算一次；`build()` 入口的 `dev × 0.85` 阻尼反馈保留，用于吸收碎岛清理 / 浅滩 / 铺路等后处理带来的偏差。

### 三、测试记录

- `node --check app/src/main/assets/terrain-shapes.js`：通过。
- `node tools/smoke-test.mjs`：**全部通过**（含新增「3.22.1 陆地占比保形锚点存在」「已移除统一海平面覆盖」两项）。
- 离线算法校验（`Node` 直接 require `terrain-shapes.js`）：

```
island         10%→9.8  30%→30.0  50%→49.8  70%→69.9  90%→89.8
peninsula      10%→10.4 30%→30.0  50%→49.9  70%→70.0  90%→90.4
archipelago    10%→9.3  30%→29.8  50%→49.9  70%→70.5  90%→90.2
river          10%→9.4  30%→29.6  50%→49.7  70%→69.3  90%→89.9
mountain_lake  10%→11.8 30%→28.9  50%→50.3  70%→70.8  90%→89.8
continent      10%→9.7  30%→29.6  50%→50.1  70%→70.0  90%→90.0
desert         10%→9.6  30%→31.4  50%→50.9  70%→70.5  90%→90.7
snowland       10%→8.7  30%→30.5  50%→49.6  70%→70.5  90%→90.6
volcano        10%→9.7  30%→30.5  50%→49.9  70%→69.2  90%→89.4
labyrinth      10%→7.7  30%→29.0  50%→50.0  70%→70.0  90%→90.7
two_sides      10%→10.5 30%→29.9  50%→52.1  70%→71.8  90%→91.0
```

- 形态包含性（陆地 40% 的地块有多少仍属于陆地 60% 的地块）：岛屿 / 半岛 / 群岛 / 山湖 / 大陆 / 火山 / 两岸狭路 **100%**，沙漠 / 雪原 99.9%，迷宫 99.6%，双河 99.1%。
- 已知限制：`labyrinth` 在 10% 陆地时因「碎岛清理」删除碎片，实测 7.7%（其余档位在 ±2% 内）；`mountain_lake` 在水面 >85% 后湖面会漫过环形山脉、地图四角仍在椭圆之外，10% 档实测 11.8%～14.2%，这是「同心湖面缩放」的必然结果。
- 512² / 1024² 尺寸下（含对称镜像）15 组抽样：平均陆地占比偏差 **0.85%**，除山湖 10% 档外最大偏差 **2.8%**。

---

## 3.20.0 更新说明

> **3.20.0 本轮更新摘要：第十八轮全局审查 + 3 项新功能**
> 1. **修复 5 个缺陷**，其中 1 个会造成数据丢失：**分步模式下，在一张完整地图之后重跑「海岸线」或「高度与海洋」步骤，导出 / 保存项目 / 自动保存 / 安卓切后台都会把未完成地图的出生点（通常 0 个）写进上一张地图的 TMX，上一张地图的出生点被全部抹掉**，导出对话框还错误地描述为「地形被编辑过」，唯一选项是「导出旧版 TMX」（真实浏览器中复现：6 个出生点 → 0 个）。另有：项目 / 草稿 / 历史快照 / 「找回上一张」把上一张地图的 TMX 与未完成地图的出生点混存；**60 人以上的地图第 51 号之后误显示「超出瓦片集槽位，不会写入」**（3.19.0 引入）；自由混战新生成时玩家 1 不在正上方（与 3.19.0 的设计说明不符）；自由混战仍画 A/B「对位玩家」连线。
> 2. **新功能**：**公平度一键微调**（O 键 / 公平度卡片按钮：在当前布局附近搜索更好的位置，对称地图仍严格对称、近家资源不受影响、可撤销；挤压过的测试布局从约 70 分提到 81～97 分）、**落点热力图层**（K 键：哪里放下一个出生点最宽敞，准星标出最佳落点并可一键放置）、**对称修复**（补齐缺失的镜像出生点）。
> 3. **UI 与动效**：微调时出生点以补间动画移到新位置、公平度仪表弹跳；落点准星呼吸（走已有的 50ms 节流重绘循环，不占满帧率）；新按钮接入涟漪反馈；全部遵循「减少动态效果」。
> 4. **测试**：浏览器回归测试新增第 13 节 **15 项**（共 **107 项**，全部通过），静态冒烟测试新增 2 项；另对命令面板全部 52 条命令在「两队 / 自由混战 / 导入地图」三种状态下逐条执行，零报错。
>
> 涉及文件：`assets/app.js`、`assets/index.html`、`assets/style.css`（文件末尾「3.20.0」一节）、`assets/worker.js`（版本注释）、`tools/smoke-test.mjs`、`tools/browser-tests/run.py`、`tools/browser-tests/README.md`，以及版本号（`app/build.gradle.kts`、`APP_VERSION = '3.20.0'` 与 `PROJECT_FORMAT = 3200`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`）。本轮**没有改动原生代码**（`MainActivity.kt`、`main.rs`）。

---

## 3.20.0 更新说明

### 一、审查方法

1. **基线**：3.19.0 的 92 项浏览器测试、静态冒烟测试与四个算法套件全部通过后再开始。
2. **审查上一轮没覆盖的区域**：指针 / 手势状态机、撤销重做、历史快照存储（IndexedDB 队列与淘汰）、导出管线（`mutateTmx` / `syncTmxUnits` / `prepareTmxForExport`）、项目保存与恢复。逐段通读后，手势、撤销、历史存储都已在前几轮被加固，没有发现问题。
3. **「往返一致性」探测**：自由混战项目的保存 → 恢复、TMX 导出 → 重新导入、撤销 → 重做、地图缩小后的测距状态、换图时巡视卡片的收起——全部一致。
4. **命令面板全量扫荡**：把命令面板注册的 52 条命令在「两队对抗 / 自由混战 / 导入地图」三种状态下逐条执行（弹出的对话框自动关闭），捕获页面错误：**零报错**。说明各功能入口在常规状态下是健壮的，剩下的缺陷会是「状态组合」层面的语义问题，于是转向下一条。
5. **按「状态组合」找问题**：上一轮修了「多步生成取消后半成品地图与旧 TMX 错配」。本轮追问：**正常流程里**还有没有「画布上的地图 ≠ S.lastTmx 所属的地图」的时刻？找到了分步模式重跑步骤这一条（缺陷 1），并顺着同一份数据检查了它的所有消费者（缺陷 2）。
6. **复查自己上一轮的代码**：3.19.0 新写的 100 人槽位扩展与自由混战逻辑逐项对照设计说明，找到缺陷 3、4、5。
7. **每个缺陷都先在真实浏览器中复现**，修复后写成第 13 节的断言。

### 二、缺陷修复详解（现象 → 根因 → 修复）

| # | 现象 | 根因 | 修复方法 |
| --- | --- | --- | --- |
| 1 | **分步模式抹掉上一张地图的出生点**：生成 6 人完整地图 → 分步模式只重跑「海岸线」→ 导出。对话框说「地形被编辑过」，唯一选项「导出旧版 TMX」，导出文件里出生点为 0 | 重跑海岸线 / 高度步骤后，画布上是一张**未完成**的新地图（实测引擎 `meta.completed_step`：海岸线 → 0、高度 → 2；画笔 / 资源等编辑不会降低它，完整地图为 5），而 `S.lastTmx` 仍是上一张完整地图。出生点写回（`syncTmxUnitsNow`）不区分这两者，把未完成地图的 0 个出生点写进了上一张地图的 TMX。**导出、保存项目、自动保存、安卓切后台都会触发写回**，所以即使不导出，上一张地图的 TMX 也会被悄悄改坏 | ① 新增 `mapUnfinished()`（引擎地图且 `completed_step < 5`）；未完成时 `syncTmxUnitsNow` 直接返回、保留 dirty 标记（完成地图时引擎会生成新 TMX）。② 导出时给出准确的「地图尚未完成」对话框，两条出路：**「补完剩余步骤并导出」**（新增 `finishRemainingSteps`：按当前参数依次补高度与海洋 → 资源点 → 完成地图，没有出生点时自动智能布置）、**「载入上一张完整地图」**（把现有 TMX 作为导入地图载入，画布与 TMX 重新一致后再导出）。不再提供「导出旧版」：那会让 TMX 与小地图 PNG 画的是两张不同的地图 |
| 2 | **项目 / 草稿 / 历史快照 / 「找回上一张」混存两张地图的数据** | 同一时刻，`projectPayload()` 把上一张地图的 TMX 与未完成地图的出生点、队伍、近家资源键、配方码存在一起；恢复时会把未完成地图的出生点（通常 0 个）套到上一张地图上 | 未完成时载荷只保存 TMX（删去 `spawnPositions` / `teamOverrides` / `nearResKeys`，配方码置空，加 `unfinished: true` 标记），恢复出来就是上一张完整地图、出生点取自 TMX 本身。`restoreProject` 本来就把这些字段当作可选，无需改动。所有走 `projectPayload()` 的入口（保存项目、自动保存草稿、历史快照、「找回上一张」备份）一处修复全部覆盖 |
| 3 | **60 人以上地图第 51 号之后误显示「超出瓦片集槽位，不会写入」**（3.19.0 引入）：同时槽位徽章却显示「60/100 · 读回校验通过」 | 列表在生成后立刻渲染，那时 TMX 还只有 50 个槽位；随后自动写回出生点时 `extendCcTileset` 把槽位扩到 100，但列表没有重绘 | ① 新增 `ccExtendableCap()`：主瓦片集内嵌且带 team 属性（或尚无 TMX、将用内置蓝图）时可扩到上限，这些行显示「team N · 导出时自动补槽位」；② 写回时若扩展了瓦片集（`r.extended`），立即重绘列表。真正无法扩展的第三方 TMX（外部 .tsx / 缺少 team 属性）仍如实提示「不会写入」 |
| 4 | **自由混战新生成时玩家 1 不在正上方**，与 3.19.0「绕地图中心顺时针、从正上方编号」的说明不符 | `orderClockwise` 一律保留原玩家 1 作为起点——这对「增删出生点」是对的（编号不乱跳），但新生成时原玩家 1 是引擎的第一个选点，位置随机 | `orderBySlot` 增加 `fresh` 选项：**全新布局**（生成、智能重新布置、切换模式、「按队伍排槽位」）从正上方开始；**编辑**（增删出生点）仍保留原玩家 1 |
| 5 | 自由混战下选中出生点，仍会画出 A/B 交替模式的「对位玩家」虚线（玩家 1↔2、3↔4…） | 连线只判断了槽位顺序是否为「A/B 交替」 | 自由混战下不画 |

### 三、新功能：设计思路与实现方法

**① 公平度一键微调**（O 键 · 公平度卡片「一键微调」按钮 · 命令面板）

- *为什么*：「智能重新布置」是推倒重来，会丢掉手工摆好的布局；而手工布局往往只差一点（两个点挨得近、一个点贴边）。微调在**当前布局附近**搜索更好的位置。
- *对称不能被破坏*：新增 `mirrorGroups()`，按地图自身的对称模式把出生点分成镜像组（**容差 2.5 格配对**）。每组只移动第一个点，其余成员按各自的翻转公式（`RESOURCE_FLIPS`）**精确**计算位置，所以微调后的布局是严格对称的（哪怕微调前因手工拖动有 1 格偏差）。没有复用近家资源的 `groupSpawnOrbits`，因为它要求坐标严格相等——测试中发现，取整造成的 1 格偏差就会让镜像组散开，微调后有 6 个出生点失去镜像。
- *目标函数*：公平度的**未取整值**（`spawnFairness` 新增返回 `raw`，两队 / 自由混战各用自己的口径），加一个「每个人到最近邻居的间距」平滑项。只看公平度时，分数由最近的那一对决定，移动其他点分数不变，爬山会卡在平台上；平滑项让「把所有人都拉开一点」也算进步。最终是否采用仍以公平度本身是否提高为准。
- *硬约束*：新位置必须通过 `spawnCellValid`（陆地、墙线 / 悬崖 / 物品距离），与其他出生点保持最小间距（短边 3%，至少 4 格），并且**近家资源范围内的资源点数量不少于移动前**，不破坏 3.9.0 的近家资源保证。
- *搜索策略（实测调参）*：爬山法，每轮对每组尝试若干随机偏移。在 6 张挤压过的 220×220 XY 对称 FFA 地图上对比（各取 4 次中最好）：
  - 起始半径 15%、每轮收缩：81 / 84 / 68 / 74 / 88 / 76（第 3 张一步都走不动：中心 15% 半径内全是水域）；
  - **起始半径 25%、有成功移动的轮次保持半径（还在「赶路」），否则收缩 ×0.72**：81 / 95 / 97 / 95 / 94 / 76——采用此方案。
- *多起点*：爬山结果对随机种子很敏感（同一布局单次 75～93 不等），按人数自适应跑多次取最好：≤30 人 4 次（每次约 10～40 ms），≤60 人 2 次，100 人 1 次。
- *性能预算*：评估次数上限 2400——≤30 人时不受影响；100 人时自动降低每组尝试次数，耗时由约 3.4 秒降到约 1.6 秒。
- *交互*：出生点编号不变（只改坐标），整个操作一步可撤销；出生点以 520 ms 补间动画移到新位置，公平度仪表弹跳；找不到更好位置时如实提示「已接近最优」。需要大幅调整时仍建议用「智能重新布置」。

**② 落点热力图层**（图层「落点」/ K 键 / 命令面板）
- *为什么*：手动加出生点时，最难判断的是「哪里离所有人都远、又是合法地形」。
- 在 ≤160×160 的采样网格上，对每个合法格计算「它连同对称模式下的镜像点，到最近已有出生点的距离」，按目标间距归一后上色（冷色 = 拥挤，暖色 = 宽敞；非法地形不着色），并对离边缘太近的位置降权。
- 最佳落点画一个呼吸的准星；提示条上「在此放置」按当前对称设置一键放下（含镜像点）。
- 选最佳落点时用**未截断**的分值：着色时把「超过 1.4 倍目标间距」都截断为同一颜色，如果用截断值选点，大片格子会并列，扫描顺序决定结果（测试中第一版因此总选到左上角附近）。
- 准星的呼吸动画走已有的 50 ms 节流重绘循环，不会让画布以满帧率持续重绘（省电）。结果按 `analysisSig` + 对称设置缓存。

**③ 对称修复：补齐镜像出生点**（对称检查提示条上的「补齐镜像」按钮 · 命令面板 · 体检建议）
- 对称检查（3.19.0）标出「没有镜像对应点」的出生点后，一键在镜像位置补上缺失的出生点：位置必须合法、与已有出生点保持间距、不超过 100 个上限，再按当前规则整理槽位，可撤销。无法放置的位置如实报告数量。地形差异需要重新生成，这里不改地形。

### 四、UI 与动效
- 一键微调：出生点沿补间动画移到新位置（三次缓出），公平度仪表弹跳一下；按钮上的滑杆图标悬停旋转、按下时转半圈。
- 落点热力：暖冷色带图例按需出现，准星外圈呼吸。
- 新按钮接入涟漪反馈；以上全部在「减少动态效果」下关闭（补间直接跳到终点）。

### 五、测试与构建
- **浏览器回归测试**（`python3 tools/browser-tests/run.py`）：新增第 13 节 **15 项**，共 **107 项，全部通过**。覆盖：重跑海岸线后写回出生点不污染上一张地图 TMX；项目载荷不混存；导出对话框的两条出路及其结果；60 人地图不再误报；FFA 新生成玩家 1 在正上方且编号顺时针单调；一键微调从不变差、严格保持对称、至少一张图提升 ≥ 5 分、可撤销、保持近家资源保证；落点热力给出合法落点并可一键放置（含镜像）；对称修复补回被删的镜像出生点。新增 `ONLY=13` 只跑第 13 节。
- 关于微调测试的写法：局部搜索的提升幅度取决于地形（同样挤压后的布局，有的图能从 70 提到 95，有的中心附近被水域包围只能提 1～2 分），所以断言的是「从不变差、始终对称、3 张图里至少一张提升 ≥ 5 分」，而不是要求每张图都大幅提升；改用新搜索策略后连续 4 次全部通过。
- **静态冒烟测试**：版本断言升级为 3.20.0（含 `PROJECT_FORMAT = 3200`），新增 2 项（修复锚点、新功能控件与样式），全部通过。**算法回归测试**与 `node --check` 全部通过。
- **未验证**：本轮没有改动原生代码；桌面 Chromium 不等价于 Android WebView / Tauri WebView 真机，发布前请执行 `gradlew assembleRelease` 与 `cargo build`。

### 六、改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 缺陷 1～5（`mapUnfinished` / `finishRemainingSteps` / `projectPayload` 拆分 / `ccExtendableCap` / `orderBySlot` 的 `fresh` 选项）；`spawnFairness` 返回 `raw`；公平度微调（`mirrorGroups` / `optimizeSpawnLayout` / `tuneFairness` / 出生点补间）、落点热力（`analyzeSpots` / `drawSpots` / `setSpotLayer`）、对称修复（`repairSpawnSymmetry`）；命令面板 3 条新命令、帮助新增 2 行、快捷键 O / K |
| `app/src/main/assets/index.html` | 「一键微调」按钮、「落点」图层开关、落点图例 |
| `app/src/main/assets/style.css` | 文件末尾「3.20.0」一节 |
| `tools/browser-tests/run.py`、`README.md` | 第 13 节 15 项；`ONLY=13` |
| `tools/smoke-test.mjs` | 版本与 2 项新检查 |
| 版本号 | `app/build.gradle.kts`（versionCode 30 / `3.20.0-offline`）、`APP_VERSION`、`PROJECT_FORMAT = 3200`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`、`worker.js` 与 `app.js` 头注释 |

---

> 上一版（3.19.0）的摘要原样保留在下方。

> **3.19.0 本轮更新摘要：第十七轮全局审查 + 出生点上限 100 + 新预设与自由混战（FFA）+ 4 项新功能**
> 1. **修复 7 个缺陷**，其中 1 个会把旧地图的出生点全部抹掉：**大地图（4 步）/ 地形形态（5 步）生成中途取消后，画布停在「半成品」新地图上，而 TMX 仍是旧地图、出生点为 0、导出按钮仍可用**——此时导出会把旧地图连同「0 个出生点」写出去（真实浏览器中复现）。另有：配方码混用「地图参数」与「界面参数」、择优候选全部失败时引擎状态标记未更新、**Android 文件选择器回调被完成两次（3.18.0 回归）**、**Android 导出文件夹遇到一次瞬时写入错误就被永久遗忘（3.18.0 矫枉过正）**、PC 版 JSON 兜底分支静默截断字节、视图截图水印在窄屏溢出。
> 2. **出生点上限 50 → 100**：引擎与内置蓝图只有 50 个指挥中心槽位，51～100 号由 JS 智能布点补齐，导出时自动在 TMX 末尾追加一份指挥中心瓦片集（team 50～99），槽位映射、读回校验、导入全部自动识别。
> 3. **模式预设**：去掉 25V25，新增 **30V30 / 40V40 / 50V50**（60 / 80 / 100 人）与 **自由混战（FFA）**。FFA 下槽位绕地图中心顺时针编号、每人一色，公平度 / 体检 / 领地 / 路线全部改为「人人互为对手」的口径；接敌距离用一次多源 Dijkstra + Voronoi 边界求出，100 人也只需一次寻路。
> 4. **新功能**：**对称检查图层（Y）**、**出生点巡视 + 玩家卡片（, / .）**、**体检「玩家对比」表**、**配方码随地图保存**（写入项目文件 / ZIP 说明 / 体检报告）。
> 5. **UI 与动效**：跃迁式相机飞行、玩家卡片滑入与切换动效、对称轴生长动画、玩家对比数据条生长、按钮按压涟漪、图层开关弹跳；手机端卡片 / 画布按钮布局专门适配；全部遵循「减少动态效果」。
> 6. **测试**：浏览器回归测试新增第 12 节 **29 项**（共 **92 项**，全部通过），静态冒烟测试新增 5 项，近家资源 / TMX / 对称 / 确定性四个套件全部通过。
>
> 涉及文件：`assets/app.js`、`assets/index.html`、`assets/style.css`（文件末尾「3.19.0」一节）、`assets/worker.js`（版本注释）、`MainActivity.kt`、`desktop/src/main.rs`、`tools/smoke-test.mjs`、`tools/browser-tests/run.py`、`tools/browser-tests/README.md`，以及版本号（`app/build.gradle.kts`、`app.js` 的 `APP_VERSION = '3.19.0'` 与 `PROJECT_FORMAT = 3190`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`）。

---

## 3.19.0 更新说明

### 一、审查方法

1. **基线先行**：不改任何代码，先在真实 Chromium 中跑通 3.18.0 自带的 63 项浏览器回归测试、静态冒烟测试和四个算法套件，确认起点干净。
2. **按「多步操作的原子性」通读**：前几轮已经把「单步操作失败后还原编辑状态」修得比较完整，本轮专门检查**由多个引擎调用组成的流程**（大地图 4 步、形态 5 步、择优 N 张候选）——每一步之后画布 / TMX / 出生点 / 引擎状态是否仍互相对应，中途取消或出错时停在什么状态。缺陷 1、3 由此找到。
3. **按「同一数据的两个来源」通读**：凡是一个结果由「地图实际值」和「界面当前值」拼起来的地方（配方码、导出文件名、ZIP 说明），检查生成后改界面会不会拼出错误组合。缺陷 2 由此找到。
4. **复查上一轮的修复**：3.18.0 改动的两处原生代码逐行对照 Android WebView / SAF 的官方约定重新审查，发现一处回归（缺陷 4）和一处矫枉过正（缺陷 5）。
5. **先复现，再修复，再写测试**：缺陷 1 先写探测脚本在浏览器里复现（120×120 地图 → 改 800×800 生成 → 第 2/4 步取消 → 画布宽 800、TMX 仍是 120 的、出生点 0、导出可用），修复后对应的断言写进第 12 节。
6. **新代码也要被测试挑错**：第 12 节首次运行就抓到了本轮新写的 `extendCcTileset` 的两个问题（见「四、2」），修好后才继续。

### 二、缺陷修复详解（现象 → 根因 → 修复）

| # | 现象 | 根因 | 修复方法 |
| --- | --- | --- | --- |
| 1 | **大地图 / 地形形态生成中途取消后，导出会抹掉旧地图的出生点**：画布显示只有海岸线的半张新地图，`S.lastTmx` 仍是旧地图，出生点 0 个，导出按钮可用 | 大地图走「海岸线 → 高度 → 资源 → 完成」4 次引擎调用，形态走 5 步。前几步每一步都会用新快照替换画布；3.17.0 的 `restoreEditorState` 发现「快照已被替换」就什么也不做（本意是「新地图已生成，不能还原旧编辑」），但这里新地图并没有生成完——TMX 还是旧的 | 新增 `restoreAfterAbort()`，按三种情况处理：① 快照没换 → 只还原编辑状态（同 3.17.0）；② **快照换了、TMX 没换 → 说明只走完前几步，整张回滚到生成前的地图**（快照、来源、TMX 脏标记、步骤、视图、队伍、撤销栈全部还原；生成前是空白画布则回到空白）；③ 快照和 TMX 都换了 → 新地图已完整生成，保留。另外，本次操作中引擎收到过新指令（`Engine.seq` 变化）时，引擎内部已不是被还原的那张地图，把 `snapshotEpoch` 置为 -1，后续地形分步编辑会明确提示而不是在错误状态上继续。`generateNow`、`action('run_coastline')`（含形态分支）、`importImage` 三个入口统一改用它 |
| 2 | **配方码与地图对不上**：生成 160×160 形态地图后把宽度改成 200（尚未重新生成）再复制配方码，对方套用得到一张完全不同的图 | `recipeData()` 有地图时只把「形态 / 种子 / 陆地比例」取自地图，宽高、对称、粗糙度、人数、资源等仍取自界面，拼出「旧种子 + 新尺寸」——形态轮廓随尺寸变化，既不是当前地图也不是界面参数 | 每次**成功生成 / 择优采用**时把整套生成参数记入 `S.mapRecipe`（形态信息补记山地粗糙度）；有地图时配方码一律以它为准。界面参数改过时，复制成功的提示会说明「按当前地图的生成参数，界面改动未计入」。`S.mapRecipe` 同时写入项目文件（恢复后仍可复制同一配方码），并纳入取消 / 失败的回滚快照。分步编辑 / 导入的地图没有完整生成参数，仍按旧规则 |
| 3 | **择优生成的候选全部失败后，当前地图仍可「分步编辑」，但操作作用在错误的引擎状态上** | 只有「至少有一张候选成功」时才把当前地图标记为引擎状态失效；形态候选在导入引擎之后的步骤出错（且不触发引擎重启）时，引擎里已是半张候选地图 | 记录择优开始前的 `Engine.seq`，只要发出过引擎指令就标记失效，不再依赖候选是否成功 |
| 4 | **Android：文件选择器启动失败时，WebView 回调被完成两次**（3.18.0 回归） | 3.18.0 在异常分支里补了 `onReceiveValue(null)`，却仍 `return false`。WebView 的约定是「返回 false = WebView 自己结束这次请求」，Chromium 会再回传一次空结果；部分版本抛出 `IllegalStateException: showFileChooser result was already called` | 改为 `return true`——这正是官方文档要求的取消方式：「`onReceiveValue(null)` 并返回 true」 |
| 5 | **Android：导出文件夹遇到一次瞬时错误（如存储空间不足）就被永久遗忘，持久授权被释放** | 3.18.0 修授权泄漏时，在 `copyToTree` 的**任何**异常里都释放授权并删除设置；一次偶发 IO 错误就要用户重新去系统选择器里一级级找回文件夹 | 新增 `treeStillUsable()`：持久写授权仍在、且文件夹本身仍能查询到时，只把**本次**回退到下载目录，返回新的落点标记 `downloads:retry`，网页提示「本次已临时回退，文件夹设置保留」；只有授权真正失效才释放并遗忘（仍返回 `downloads:fallback`） |
| 6 | PC 版：极旧 WebView 走 JSON 数组兜底时，大于 255 的值被 `n as u8` 静默截断，写出损坏的文件 | 类型转换不检查范围 | 越界即返回「导出数据格式错误」 |
| 7 | 手机竖屏上「视图截图」的水印比画布还宽，左半边被裁掉 | 水印按固定 12px 字号绘制 | 按可用宽度缩小字号（不小于 8px），仍放不下再截断加省略号 |

另有两处小改：`selectSpawn` 对越界序号做保护（体检列表在出生点被删除后再点击不会再抛错）；体检报告复制改用已有的 `copyText()`（旧版重复实现了一遍剪贴板回退逻辑）；`app.js` 头部注释补齐 3.18.0 / 3.19.0 的说明。

### 三、出生点上限 100 与新预设：思路与实现

**① 为什么不能只改常量**
引擎（Rust/WASM）和内置蓝图都只有 50 个指挥中心槽位：`50pCommandCenter` 瓦片集 50 个瓦片，`team` 属性 0～49（且不是线性排列，见 3.3.0）；引擎内部 `requested.min(50)`。本环境没有 Rust 工具链，不能重编译 WASM，所以 51～100 号全部在 JS 侧完成，分三层：

- **布点**：`Engine.raw()` 这一个收口点把发往引擎的 `numPlayers` 钳到 50（不依赖引擎自己的钳制）；引擎布完 50 个后，`applySpawnPolicy` 发现目标是 100，用已有的 JS 最远点对称布点（`placeSpawns`）补齐剩余；「自动优化」开启时还会把「引擎 50 + JS 50」与「JS 全量 100」按公平度比较，取更好的一套。大地图分步路径本来就全部由 JS 布点。
- **写 TMX**：新增 `extendCcTileset(xml, need)`。出生点数超过当前 TMX 的槽位容量时，在**所有瓦片集之后**追加主指挥中心瓦片集的副本：`firstgid` 取当前最大 GID 之后的空位，名称加 `_ext1` 后缀，贴图原样复用，**每个瓦片的 team 属性整体加 50**。只追加、不改任何已有瓦片的 GID，旧地图数据完全不受影响；已足够时不重复追加。
- **识别**：`buildCcMap` 本来就合并所有瓦片集里带 `unit=commandCenter` + `team` 的瓦片，所以扩展后的槽位映射表、导出前读回校验、重新导入都自动识别为 100 槽，无需改动。

**② 新预设**
`PRESET_COUNTS` 去掉 `25v25`，新增 `30v30: 60`、`40v40: 80`、`50v50: 100`。选择 30V30 以上且当前尺寸偏拥挤时，弹出带「套用推荐尺寸」按钮的提示（按已有的密度规则：约 6000 格² / 人，100 人推荐约 780×780）。兼容处理：

- 配方码的预设表只在末尾追加（`25v25` 保留在原位置用于解码旧码），旧码里的 25V25 套用后落到「自由配置」+ 50 人；
- 新增 `setPresetValue()`：读取本机偏好、项目文件、参数方案里已移除的预设值时落到「自由配置」，下拉框不会变成空白；
- 「惊喜生成」只抽 20 人以内的预设（它的地图最大 400×400），另有 20% 概率抽到 4～8 人的自由混战。

### 四、自由混战（FFA）：思路与实现

**设计原则**：铁锈战争地图里的「队伍」只是指挥中心瓦片的 `team` 属性（= 玩家槽位），结盟在游戏大厅里设置；本工具此前所有逻辑都假设 A / B 两队。FFA 不新增一套平行逻辑，而是让「队伍」这个概念本身变成每人一个：`teamOf()` 在 FFA 下返回 `P0…P99`，下游各处按需分支。

| 模块 | 两队对抗 | 自由混战（FFA） |
| --- | --- | --- |
| 槽位编号 | A/B 交替，B 队按 A 的镜像点配对 | `orderClockwise()`：**绕地图中心顺时针编号**，邻座就是相邻编号；保留原玩家 1 作为起点，增删出生点后「设为玩家 1」的结果不会被改回去 |
| 设为玩家 1 | 整对交换 / 交换队伍 | 把顺时针序列旋转到以该玩家为起点，邻座关系不变 |
| 颜色 | 蓝 / 红 | `teamColor()`：黄金角色环（相邻编号色相差约 137°，亮度交替），100 人也容易区分；画布、列表、领地、路线、小地图 PNG、海报统一使用 |
| 公平度 | 间距 + 两队人数 / 资源平衡 | `ffaFairness()`：最小间距相对「均匀铺满时每人方格边长」的比例 + **每人到最近对手距离的均匀度** + 边缘安全 + 资源距离均衡 |
| 接敌距离 | 每队一次多源 Dijkstra | `rushAnalysisFFA()`：见下 |
| 体检评分 | 领地 / 资源 A:B 平衡 | 领地均衡 = 最小 / 平均；接敌均衡 = 最小 / 平均；资源 = 到最近资源点距离的均衡度；「两队被水域隔开」不适用 |
| 界面 | 队伍下拉框 | 隐藏队伍下拉框、「槽位顺序」变灰；领地图例改为「各玩家领地（每人一色）」 |

**FFA 接敌距离的算法**：要的是「每个人到最近对手」的最短路。逐人各跑一次 Dijkstra 在 100 人时是 100 次。改为：一次多源 Dijkstra（8 邻接，直行 10 / 斜行 14，不斜穿墙角，与两队模式同一套代价）并记录每格归属——这就是按行走距离划分的 Voronoi 图；然后扫描所有「相邻但归属不同」的格对 (x, y)，`dist[x] + 步长 + dist[y]` 对每个归属取最小，就是该玩家到最近对手的最短路长度（最短路必然穿过两人领地的分界，且分界两侧各自是到本方源点的最短路）。路径 = x 回溯到本方 + y 回溯到对手。实测 800×800 / 100 人整张体检约 0.27 秒。

**切换**：在两队预设与 FFA 之间切换时（`onTeamModeChange`），已有地图的槽位按新规则重排（可撤销），并刷新颜色与体检缓存；读取偏好 / 项目 / 配方码 / 参数方案时只同步状态、不重排不提示。

### 五、新功能：设计思路与实现方法

**① 对称检查图层**（图层「对称」/ 快捷键 Y / 命令面板）
- *为什么*：对称地图上最常见的不公平来自手工改动只改了一边（补一段墙、拖一个出生点、加几个资源点），肉眼很难发现。
- *先测量，再设计*：实测引擎生成的「对称」地图，高度层级约 1/3 的格子与镜像不同（高度是噪声生成的），海岸线经平滑后约 1～2% 的格子在边缘差一格。逐格比较会把每张地图都标满，毫无用处。因此：**不比较高度层级**，只比较「陆地 / 水域」（红）和「墙体 / 悬崖」（橙）；再对差异做**形态学开运算**（3×3 先腐蚀再膨胀）——1～2 格宽的细带被消掉，成片的单边差异保留并恢复原形状。验证：四种对称模式的引擎地图均为 0 处差异；人为改动一块 12×12 区域后标出 288 格（这块与它的镜像各 144 格），定位准确。
- 同时画出对称轴（虚线随开启生长），并用品红虚线圈出**找不到镜像对应点**的出生点 / 资源点（容差 2 格）。开启时提示条给出汇总与「定位」按钮（跃迁式飞到第一处差异）。体检里出现成片差异或出生点无镜像时追加一条提醒。
- 镜像模式取地图自身的 `meta.mirroring`（导入的地图来自自动识别）；结果按 `analysisSig()` 缓存，2000×2000 降采样到 ≤1024 像素绘制。

**② 出生点巡视 + 玩家卡片**（`.` 下一个 / `,` 上一个 / 画布右侧准星按钮 / 命令面板）
- *为什么*：检查 10～100 人的地图要一个个点、缩放、再去体检里对照数据。
- 相机用新的 `flyViewTo()` **跃迁式飞行**：以「屏幕中心对应的地图坐标」插值，远距离时中途最多拉远 45% 再推近（类似地图应用的飞行定位），统一缩放到约 56 格见方（不小于适应画布）。
- 画布底部弹出玩家卡片：队伍、坐标、领地占比、领地内资源、最近资源距离、接敌距离（与体检同一份数据），明显偏离的项标黄。出生点变化时卡片防抖刷新，删除 / 换图时自动收起；Esc / 安卓返回键关闭。卡片放在底部而不是顶部，因为顶部是提示条的位置；手机上贴左、给悬浮按钮留位、四项数据排成一行，并暂时淡出小地图。

**③ 体检「玩家对比」表**
- 每位玩家一行：领地、领地资源、最近资源、接敌四项数据条（按全体最大值归一），偏差项标为橙红并加粗；点击一行直接打开该玩家的巡视卡片。偏差判定与体检结论同一口径（领地低于平均值 75%、离资源超过中位数 2 倍、接敌不到中位数 55%）。
- 复制体检报告时一并附上逐人数据。

**④ 配方码随地图保存**：项目文件（`recipe` 字段）、ZIP 的「说明.txt」、体检报告都带上当前地图的配方码，拿到 ZIP 的人可以按同一套参数重新生成。

### 六、UI 与动效

- 跃迁式相机飞行（巡视 / 定位）；玩家卡片从下方弹性滑入，切换玩家时内容横移淡入，队伍色圆点呼吸。
- 对称图层：差异区淡入、对称轴从一端生长出来；图例按需出现。
- 玩家对比：行错峰浮现、数据条从 0 生长。
- **按钮涟漪**：主按钮 / 悬浮按钮 / 图层开关 / 画布工具按下时从手指位置扩散一圈。涟漪画在按钮内独立的裁剪层里，不改变按钮自身的 `overflow`（不会裁掉角标与光晕）。
- **图层开关弹跳**：切换时缩放回弹。
- 画布右侧按钮增加到 9 个：矮屏（横屏手机）时允许竖向滚动，不再超出画布。
- 以上全部在「减少动态效果」下关闭；跃迁飞行在该设置下直接跳到目标。

### 七、测试与构建

- **浏览器回归测试**（`python3 tools/browser-tests/run.py`）：新增第 12 节 **29 项**，共 **92 项，全部通过**。覆盖：大地图第 2 步取消后整张回滚且导出 TMX 仍有原出生点；无旧地图时取消形态生成回到空白；配方码以地图生成参数为准、写入项目；预设选项与 25V25 旧码兼容；**100 人地图放满 100 个、TMX 扩展到 100 槽且读回顺序一致**；扩展瓦片集 GID 不冲突、不重复追加；FFA 顺时针槽位 / 每人都有最近对手 / 公平度口径 / 队伍下拉框隐藏 / 体检玩家对比 8 行 / 点击行打开卡片 / 切回两队可撤销；对称检查无误报、能识别单边移动的出生点、Y 键与 aria 同步；巡视前后切换与回绕、Esc 关闭；涟漪。新增 `ONLY=12` 只跑第 12 节。原有一条断言（出生点输入框越界约束到 50）按新上限改为 100。
- **静态冒烟测试**（`node tools/smoke-test.mjs`）：版本断言升级为 3.19.0，新增 5 项（修复锚点、上限与预设、FFA 锚点、新功能控件与样式、配方码预设表只追加），全部通过。
- **算法回归测试**（`node tools/near-res-tests/run_all.js`）与 `node --check` 语法检查全部通过。
- **性能实测**（桌面 Chromium）：800×800 / 100 人 FFA 地图生成约 15 秒，整张体检约 0.27 秒，对称检查约 0.15 秒。
- **视觉检查**：桌面 1366×860 与手机 390×844 截图检查了 FFA 领地、体检玩家对比、巡视卡片；据此把卡片从顶部移到底部（原位置被提示条遮挡）、重做了手机布局（原来四项数据竖排、压住悬浮按钮）。
- **本轮测试发现并修复的新代码问题**：`extendCcTileset` 首版用「name 在前、value 在后」的正则改 team 属性，而引擎写出的 TMX 属性顺序不固定（如 `<property value="0" name="team" />`），约一半瓦片没有加偏移，槽位容量仍是 50；且遇到自闭合的外部瓦片集 `<tileset … />` 时匹配会越界。改为逐标签按属性名解析。
- **未验证**：本环境没有 Android SDK / Kotlin 编译器与 Rust 工具链，`MainActivity.kt` 与 `main.rs` 的改动只做了逐行审查（改动很小：一个返回值、一个新的私有方法与落点标记、一个 `Option::filter`），请在发布前执行 `gradlew assembleRelease` 与 `cargo build`。**51～100 号玩家能否在游戏里正常使用取决于铁锈战争版本对 team ≥ 50 的支持**，导出文件本身结构正确（Tiled 格式合法、读回校验通过），建议用 60 人 / 100 人地图在游戏里实际开局确认一次。桌面 Chromium 不等价于 Android WebView / Tauri WebView 真机。

### 八、改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 缺陷 1/2/3/7 与小改；`MAX_SPAWN_POINTS = 100`、`ENGINE_MAX_CC`、`extendCcTileset`；新预设与 `setPresetValue`；FFA（`isFFA` / `teamColor` / `orderClockwise` / `ffaFairness` / `rushAnalysisFFA` / `onTeamModeChange` 及体检分支）；对称检查、出生点巡视、玩家对比、涟漪；命令面板 3 条新命令、帮助新增 2 行 |
| `app/src/main/assets/index.html` | 出生点输入框上限 100；预设选项；「对称」图层开关、巡视按钮、玩家卡片容器、对称 / FFA 图例 |
| `app/src/main/assets/style.css` | 文件末尾「3.19.0」一节 |
| `MainActivity.kt` | 缺陷 4、5 |
| `desktop/src/main.rs` | 缺陷 6 |
| `tools/browser-tests/run.py`、`README.md` | 第 12 节 29 项；`ONLY=12` |
| `tools/smoke-test.mjs` | 版本与 5 项新检查 |
| 版本号 | `app/build.gradle.kts`（versionCode 29 / `3.19.0-offline`）、`APP_VERSION`、`PROJECT_FORMAT = 3190`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`、`worker.js` 注释 |

### 九、发布前建议验证

1. `gradlew assembleRelease` 与 `cargo build --release` 编译通过。
2. 在游戏中打开一张 60 人与一张 100 人地图，确认 51 号之后的玩家能正常出生。
3. Android 真机：导出到自定义文件夹时把存储写满一次，确认提示「临时回退、文件夹设置保留」，腾出空间后再导出仍写入该文件夹。
4. Android 真机：禁用「文件」应用后点「导入 TMX」，确认只出现一次失败提示、之后恢复「文件」应用仍能正常选择文件。

---

> 上一版（3.18.0）的摘要原样保留在下方。

> **3.18.0 本轮更新摘要：第十六轮全局审查（修复 5 个缺陷 + 2 项优化完善）**
> 1. **修复 5 个缺陷**，其中 3 个会丢失用户数据或让 App 卡死：
>    - **生成海岸线 / 从图片导入失败或取消后，编辑状态被悄悄清空**：手动指定的队伍、撤销 / 重做历史、近家资源点标记、多边形与形态信息全部丢失，而画布与导出文件仍是旧地图。根因与 3.17.0 修好的「生成」入口同型（先清空、失败后不还原），但漏掉了这两个入口以及「形态生成取消」分支。
>    - **畸形 TMX 可让主线程卡死甚至内存耗尽**：指挥中心瓦片带超界的 `team` 属性时，旧实现按该值线性枚举缺号，`team="1000000000"` 即十亿次循环。
>    - **Android 文件选择器启动失败后，该 `<input type=file>` 可能再也选不了文件**：`onShowFileChooser` 的异常分支丢弃了 WebView 回调，没有回传 `null`。
>    - 另有：写入导出文件夹失败时未释放持久授权（授权泄漏，且用户选择的文件夹被永久遗忘）、后台常驻空转的实时体检徽章计时器。
> 2. **2 项优化完善**：图层开关与标签页补齐读屏所需的 `aria-checked` / `aria-selected`（与项目其他开关的既有约定保持一致）；实时体检徽章在页面切到后台时停止自我续期。
> 3. **审查方法**：延续第十五轮的「按状态一致性通读」，本轮新增两路并行的只读缺陷扫描（前端状态机 / 原生壳 + Worker）交叉验证，逐条回到源码核对后才动手，剔除了若干误报。
> 4. **测试与构建**：静态冒烟测试版本断言升级到 3.18.0 并新增 3 项检查；近家资源 / TMX / 对称 / 确定性四个测试套件全部通过。**本轮首次在装有 Android SDK 的机器上完成 Gradle release 构建与签名**，产物为可直接安装的 APK（详见「四、测试与构建」）。
>
> 涉及文件：`assets/app.js`、`assets/index.html`、`MainActivity.kt`、`tools/smoke-test.mjs`，以及 6 处版本号（`app/build.gradle.kts`、`app.js` 的 `APP_VERSION` 与 `PROJECT_FORMAT`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`）。

---

## 3.18.0 更新说明

### 一、审查方法

1. **基线先行**：先在真实 Chromium 中跑通 3.17.0 自带的 63 项浏览器回归测试与静态冒烟测试，确认后续结论来自本轮改动而非环境差异。
2. **两路并行的只读扫描**：本轮同时派出两个只读研究扫描——一路专攻 `app.js` 的状态机、撤销 / 重做、导出 / 保存 / 导入链路；另一路覆盖 `index.html` / `style.css` / 两个 Worker / `terrain-shapes.js` / `MainActivity.kt` / `desktop/src/main.rs`。两路交叉比对后，**逐条回到源码核对**再决定是否动手，主动剔除了若干「看起来可疑、实际已有兜底」的误报（如 `nearResMin>nearResMax`、CSS 变量 `--h` 未定义等）。
3. **按「状态一致性」通读**：延续第十五轮的思路——对每份全局状态（编辑历史、队伍覆盖、近家资源键、测距、自动保存 / 体检计时器、模态框、图层开关）列出所有写入点，逐一检查「中途取消 / 失败 / 被另一个操作打断」时是否仍与画布一致。本轮的三处数据丢失缺陷全部由这条线索找出。
4. **边界与失败路径**：专门构造畸形输入（超界队伍号的 TMX）与失败路径（文件选择器启动抛异常、写盘失败）来确认修复确实生效。

### 二、缺陷修复详解（原因 → 方法）

| # | 现象 | 根因 | 修复方法 |
| --- | --- | --- | --- |
| 1 | **生成海岸线失败 / 形态生成取消后，编辑状态被清空**：画布仍是旧地图，但手动改的队伍被改回、撤销栈清空、近家资源点不再能单独删除 | `action('run_coastline')` 与 `generateNow()` 是同类入口，但只有后者有 `captureEditorState()/restoreEditorState()` 保护；本入口先 `resetEditorState()`，之后引擎不可用时 `run()` 会在真正调用引擎前抛错、被 `locked()` 静默吞掉；形态模式下 `ShapeWorker.reset()` 抛 `EngineError{cancelled}` 同样不还原 | 进入分支先 `const kept = captureEditorState()`，`catch` 内 `restoreEditorState(kept)`（仅在快照未被替换时生效），形态失败 / 取消分支同款处理 |
| 2 | **「从图片导入」失败或取消后，队伍 / 撤销栈被清空且宽高被改写** | `importImage()` 在导入前 `resetEditorState()` 并直接改写 `#width` / `#height`；早期解码失败或引擎导入失败时无还原 | 在 `try` 之外声明捕获点（保证早期失败也能还原），导入前拍下编辑状态与宽高，`catch` 内还原并 `updateMirrorHint()` / `queuePrefs()` |
| 3 | **导入指挥中心瓦片带超界 `team` 的 TMX 时主线程卡死 / 内存耗尽** | `readSpawnSlots()` 的 `for (t = 0; t <= maxT; t++)`，`maxT` 取自瓦片属性 `Number(p.team)`；`buildCcMap` 只校验「非负整数」没有上限，`team="1000000000"` 就是十亿次循环 + 同量级数组 | 枚举上界钳制为 `Math.min(MAX_SPAWN_POINTS - 1, …)`（合法地图的 `maxT` 远小于此，行为完全不变） |
| 4 | **Android：文件选择器启动失败后，网页侧 `<input type=file>` 悬挂、该 input 之后可能不再触发选择** | `onShowFileChooser` 的 `catch` 只 `fileCallback = null`，没有 `filePathCallback.onReceiveValue(null)`，WebView 的 file-chooser 挂起状态未清理 | `catch` 内先 `onReceiveValue(null)` 再清引用，与同文件其余三处（重入前 / 渲染进程崩溃恢复 / `onDestroy`）保持一致 |
| 5 | **Android：写入导出文件夹失败时，持久授权泄漏、用户选择的文件夹被永久遗忘** | `finishSave()` 的 `copyToTree` 异常分支只 `prefs.edit().remove(KEY_TREE)`，没有 `releasePersistableUriPermission`；持久授权跨重启存活，唯一释放点是 `clearExportFolder()`，两处行为不一致 | 按 `clearExportFolder()` 同款，先 `releasePersistableUriPermission` 再移除偏好 |

### 三、优化与完善

1. **图层开关与标签页的可访问性**（`assets/index.html`、`assets/app.js`）
   - 8 个图层 chip（地形 / 出生点 / 资源 / 墙体 / 网格 / 领地 / 路线 / 近家圈）此前只有 `class="chip active"`，切换后不更新任何 aria 状态，读屏用户无法得知图层开 / 关。现改为 `role="switch"`，新增 `syncLayerAria()` 在「快速开关」与领地 / 路线两处专用切换函数里同步 `aria-checked`；图层容器补 `role="group" aria-label="图层"`。
   - 「快速生成 / 分步编辑」两个 `role="tab"` 此前没有 `aria-selected`，现补齐并在 `setMode()` 中同步。这与项目其他开关（`#measureBtn` / `#focusBtn` / 海岸线格子 / 主题项）既有的 aria 约定保持一致。
2. **实时体检徽章的后台空转**（`assets/app.js`）
   - `runHealthBadge()` 在 `document.hidden` 或引擎锁定时会每 1.2 秒自我续期，页面切到后台仍常驻一个计时器。现于 `visibilitychange` 中：切到后台 `clearTimeout(health.timer)`，回到前台补算一次（与既有的 `scheduleRender()` 同处）。

### 四、测试与构建

- **静态冒烟测试**（`node tools/smoke-test.mjs`）：版本断言升级为 3.18.0，新增 3 项（图层 aria 同步函数 / 队伍号枚举上限钳制 / 无障碍状态存在），全部通过。
- **算法回归测试**（`node tools/near-res-tests/run_all.js`）：近家资源点算法、TMX 读写、对称性、确定性四个套件全部通过。
- **语法检查**：`node --check` 对全部前端脚本通过。
- **构建与签名**：在装有 Android SDK / JDK 21 的机器上执行 `gradlew assembleRelease`（Gradle 8.10.2 + AGP 8.7.3），完成 Kotlin 编译、资源打包与 release 签名，产物为可直接安装的 `app-release.apk`。这也顺带对 `MainActivity.kt` 的两处改动做了真实的编译验证。
- **未验证**：`onShowFileChooser` 异常分支与导出文件夹授权释放需要「DocumentsUI 被禁用 / 存储受限」的真实设备或分身环境才能复现，本轮只做了静态与编译验证；畸形 TMX 卡死的修复以复杂度论证（去掉无界循环）为准，未在低配设备上实测阈值。

---

> 上一版（3.17.0）的摘要原样保留在下方。

> **3.17.0 本轮更新摘要：第十五轮全局审查 + 5 项实用 / 创新功能**
> 1. **修复 9 个缺陷**（另有 1 个自查发现的新功能缺陷已在发布前修好），其中 2 个会丢失用户数据：「取消或失败的生成会清空当前地图的队伍分配、撤销记录、近家资源点标记、多边形与形态信息（画布却仍显示旧地图）」「连续两次删除同一序号的玩家时，带『撤销』的提示被去重合并，最新一步无法从提示条撤销」。另有：测距模式右键误删出生点、清空地图后测距模式残留、历史面板二次确认取消后整个面板消失、主题面板上下键跨组落错列、方向菜单里按字母键误触画布、关闭自动保存后排队中的保存仍写入、近家资源距离输入框上限与代码不一致。
> 2. **新功能**：**配方码**（整套参数 + 形态种子编成 44 个字符的短码，CRC 防篡改，夹在聊天文字里也能识别；画布区直接 Ctrl+V 即可套用）、**实时体检徽章**（编辑后空闲时自动评分，数字滚动 + ▲/▼ 涨跌，点击打开体检）、**触屏放大镜**（拖动出生点 / 测距 / 画墙时在手指上方放大 2 倍显示落点）、**专注模式**（Z，收起侧栏与顶栏，画布铺满）、**当前视图截图**（含已开启的领地 / 路线 / 测距等图层，带水印，Android 可直接分享）。
> 3. **UI 与动效**：徽章弹入 + 数字滚动 + 涨跌跳动、放大镜从指尖弹出、专注模式滑入滑出 + 「退出专注」胶囊、配方码复制成功的滑入确认条、截图快门闪光、侧栏 7 张卡片完整错峰入场；全部遵循「减少动态效果」。
> 4. **测试**：浏览器回归测试新增第 11 节 **21 项**（共 **63 项**），静态冒烟测试新增 4 项；详见下方「3.17.0 更新说明 · 测试」。
>
> 涉及文件：`assets/app.js`、`assets/index.html`、`assets/style.css`（文件末尾「3.17.0」一节）、`assets/worker.js`（仅版本注释）、`tools/browser-tests/run.py`、`tools/browser-tests/README.md`、`tools/smoke-test.mjs`、`app/build.gradle.kts`、`MainActivity.kt`（仅版本注释）、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`。

---

## 3.17.0 更新说明

### 一、审查方法

1. **基线**：先在真实 Chromium 中跑通 3.16.0 自带的 42 项浏览器回归测试与静态冒烟测试，确认后续失败都来自本轮改动而不是环境。
2. **按「状态一致性」通读**：前 14 轮已经修掉了大部分崩溃与数据格式问题，剩下的缺陷集中在「两个子系统之间的状态没有同步」。所以本轮按状态而不是按文件阅读：对每一份全局状态（编辑历史、队伍覆盖、近家资源键、测距、自动保存计时器、模态框、菜单焦点）列出所有写入点，逐一检查「中途取消 / 失败 / 被另一个操作打断」时它是否还和画布一致。
3. **先复现，再修复**：能在浏览器里复现的缺陷（1–3）先写探测脚本复现、记下复现步骤；只能从代码推断的（4–9）在修复后补测试证明。每个修复都对应第 11 节里的一条断言，修复前这些断言失败、修复后通过。
4. **命令面板全量冒烟**：把命令面板的所有命令在「有地图 / 无地图」两种状态下各执行一遍，监听页面错误。

### 二、缺陷修复详解（原因 → 方法）

| # | 现象 | 根因 | 修复方法 |
| --- | --- | --- | --- |
| 1 | **取消或失败的生成会破坏当前地图**：画布仍是旧地图，但手动改的队伍被悄悄改回、撤销栈从 1 步变成 0 步、近家资源点无法再单独删除 | `generateNow()` 在真正生成之前就调用 `resetEditorState()` 清空编辑状态；生成取消后地图没换，编辑状态却已经没了 | 新增 `captureEditorState()` / `restoreEditorState()`。开始生成前拍下多边形、队伍覆盖（复制 Map）、出生点权威列表、各级撤销 / 重做栈、随机资源键（复制 Set）、近家资源键、形态信息和健康分；`catch` 中只要 **快照对象与 TMX 字节仍是原来的引用**（说明地图没有被替换）就原样还原。用对象身份而不是内容比较，是因为大地图分步生成时第 1 步成功、第 2 步取消，画布已经是新地图，此时绝不能还原旧编辑状态。还原后 `spawnRev++`，让旧提示条上的「撤销」失效，避免与还原后的历史错位 |
| 2 | **Toast 去重吞掉新的「撤销」**：连续两次删除「玩家 1」只出现一条提示，点「撤销」提示「之后又有新的出生点操作」 | 3.2.0 引入的文本去重：相同文字的提示只放大旧的那条；而 3.15.0 让每条「撤销」绑定自己那一步的修订号，两者叠加后第二步的按钮从未出现 | 带操作按钮的提示（新的或已有的）一律不参与去重；纯文字提示仍去重，避免刷屏 |
| 3 | 测距模式下**右键点到出生点直接删除** | `beginGesture()` 先判断右键 → `context` 手势 → `contextDelete()`，测距判断在其后 | `contextDelete()` 开头：测距开启时只清除测量（与 Esc 第一次的语义一致），长按同理 |
| 4 | 测距中点「恢复默认 / 新建项目」后，**测距按钮仍高亮、光标仍是十字、旧测量点还在** | `resetAll()` 清了地图却没通知测距子系统 | `resetAll()` 开头调用 `setMeasure(false, { quiet: true })` |
| 5 | 历史面板里「删除 / 改名」的**二次确认点取消，整个面板消失** | 全局只有一个模态框，二次确认会替换掉历史面板；取消后代码直接 `return` | 取消（含 Esc）后重新打开历史面板；「清空未收藏」的确认也同样处理 |
| 6 | 主题面板 **↑↓ 跨组落到错误的列**（例如「深潮」下面跳到「昼夜流转」） | 三组主题数量为 3 / 5 / 2，代码固定按 ±3 跳 | 新增 `themeGridMove()`：按每组的真实网格（列数取自 `grid-template-columns` 的计算值，以后改列数也不用改代码）计算——组内移一行；越过组边界进入相邻组的**同一列**，该列不存在时取最后一个 |
| 7 | 焦点在**屏幕方向菜单**里时按 D / T / L 等仍作用到画布 | 3.16.0 只为主题面板加了键盘守卫 | 守卫选择器扩展为 `#themeMenu,#orientMenu` |
| 8 | **关闭自动保存后，排队中的那次保存仍在 1.5 秒后写入** | 关闭开关只改了布尔值，没有取消计时器 | 关闭时 `clearTimeout`；计时器触发时再检查一次开关（双保险，防止其他路径排队） |
| 9 | 近家资源距离输入框的 HTML 上限（80 / 120）与代码限制（120 / 160）不一致，读取偏好后输入框显示为非法状态 | 3.9.0 放宽代码限制时漏改 HTML | HTML `max` 改为 120 / 160，冒烟测试新增一致性检查 |
| 10 | （自查）首版专注模式在**手机上整屏空白** | 首版把网格列改成 `0 1fr`；手机布局只有一列，侧栏是 `position:fixed` 的抽屉、不占网格，画布被挤进宽度为 0 的第一列 | 列宽变化只放在 `@media(min-width:901px)` 内；手机只收起顶栏、关闭抽屉。测试 11p 专门断言手机专注模式下画布铺满整屏且正常绘制 |

### 三、新功能：思路与实现

**① 配方码**（「地图基本参数」卡片底部 / 命令面板 / 画布区 Ctrl+V）
- *为什么*：群里交流地图时常说「256、群岛、XY 对称、6 人……」，对方要逐项照着填，形态种子还经常抄错。
- *编码*：按固定字段写入 27 字节——版本 1 字节、宽高各 2 字节、主题 4 位 + 对称 4 位、高度 / 海洋 / 人数各 1 字节、资源数 2 字节、5×5 海岸线模板 25 位（4 字节）、形态 1 字节、陆地比例 1 字节、山地 1 字节、形态种子 4 字节、模式预设 1 字节、对称强度 4 位 + 槽位顺序 4 位、近家资源（开关 + 每点个数 / 最小 / 最大距离）3 字节，再加 2 字节 CRC32 低位，Base64URL 编码后共 44 个字符：`TMX1-` + 39 位。枚举值都通过只允许在末尾追加的列表（`RECIPE_*`）映射，保证旧码永远可解；编码函数末尾校验实际写入长度，防止以后增减字段时忘记同步。
- *解码*：用正则从任意文本里找 `TMX1-` 后的 39 个字符，所以可以连同聊天文字一起粘贴；校验 CRC、版本号与每个字段的取值范围，复制不完整 / 改动过 / 更新版本生成的码分别给出不同提示。对话框里边输入边预览解析结果（✓ 160×160 · 森林主题 · …）。
- *还原*：写回所有输入框（变化的字段闪一下），形态模式下把种子填进「形态种子」，所以对方「套用并生成」得到的地形轮廓与原图完全一致（测试 11k 逐格比较高度矩阵）；经典模式只保证参数一致。选择形态时使用 `selectShape(id, false)`，不会再用形态的推荐主题覆盖配方里的主题。
- *当前地图优先*：如果当前地图是形态地图，配方码取地图**实际使用**的形态、陆地比例与种子（`S.mapShape`），而不是界面上可能已经改过的值。

**② 实时体检徽章**（状态栏，手机也显示）
- *为什么*：体检原本要手动打开，拖完出生点并不知道变好还是变坏。
- *实现*：挂在 `updateSpawnUI()`——出生点、队伍、资源、地形的变化最终都会经过这里。防抖 0.9 秒，用 `requestIdleCallback` 在空闲时调用 `analyzeMap()`；以 `analysisSig()`（快照 + 悬崖 + 出生点坐标 / 队伍 + 资源点）判断是否需要重算，签名不变不重复计算；处理中、拖动中或页面在后台时延后。结果写进体检面板共用的 `docCache`，随后点开体检是瞬时的。
- *展示*：85 分以上绿、65 以上黄、以下红（红色时图标轻微脉冲）；数字从旧值滚动到新值，变化时显示 ▲/▼ 和差值并弹跳一下；新地图从头计分，不和旧地图比较。实测 1000×1000 地图单次约 0.47 秒，所以必须防抖、只在空闲时跑。

**③ 触屏放大镜**
- *为什么*：手指拖动出生点、拖线测距或画墙时，指尖正好挡住落点。
- *实现*：每帧在所有图层画完之后，用 `drawImage` 从主画布直接截取指尖周围 62×62 CSS 像素，放大 2 倍画进一个圆形小画布（关闭图像平滑，像素边界清晰），叠加带描边的十字准星；不重新绘制地图，代价只是一次位图拷贝。镜子在手指上方 44px，靠近顶部时自动翻到下方，左右不超出画布。只在 `pointerType === 'touch'` 且手势已移动时出现，双指缩放或抬起即消失，鼠标操作不受影响。

**④ 专注模式**（Z / 命令面板 / 画布右侧按钮；Z、Esc、Android 返回键或顶部胶囊退出）
- 桌面：网格第一列从侧栏宽度过渡到 0、顶栏上移淡出；手机：只收起顶栏并关闭抽屉。
- 画面中心对应的地图位置保持不变：已有的 `ResizeObserver → onResize` 会在布局变化的每一帧跟随调整，无需额外代码。
- 布局过渡只在切换的 0.42 秒内通过 `body.focus-anim` 开启，平时窗口缩放 / 屏幕旋转不会被过渡拖慢。状态不持久化，下次启动总是正常布局，避免用户找不到侧栏。

**⑤ 当前视图截图**（画布右侧相机按钮 / 命令面板）
- 「小地图 PNG」和「海报」都是整张地图的固定样式；讨论局部问题时需要的是「我现在看到的画面」。
- 同步重绘一帧（去掉鼠标悬停格）后复制主画布像素；动态主题下画布空白处是透明的，先铺上主题底色；右下角加半透明水印（地图名 · 尺寸 · 出生点数 · 版本）；保存走与海报相同的 `saveFile` 链路，Android 导出后提示里带「分享」。

### 四、测试

- **静态冒烟测试**（`node tools/smoke-test.mjs`）：版本检查改为 3.17.0，新增 4 项（新函数锚点、新控件、输入框上限一致性、专注模式列宽只在桌面生效），全部通过。
- **浏览器回归测试**（`python3 tools/browser-tests/run.py`）：新增第 11 节 21 项，共 63 项，最终版本**连续 2 轮全部通过**（上一轮会话中偶发失败的「静态主题下画布仍铺满不透明底色」本轮两次均通过）。覆盖 9 项修复各自的复现场景、配方码往返 / 防篡改 / 聊天文字识别、配方码「套用并生成」后高度矩阵逐格一致、徽章分数与体检一致且编辑后显示正确的涨跌、视图截图 PNG、桌面专注模式铺满与退出、命令面板拼音搜索，以及手机 360px 下用合成 touch 指针事件验证放大镜出现位置与消失、手机专注模式画布铺满且正常绘制。
- 新增 `ONLY=11` 环境变量只跑第 11 节；测试改为等待「布局连续 3 帧不变」再断言专注模式，而不是固定等待时间。
- **未验证**：Gradle / Kotlin / Rust 构建在本环境仍无法执行（本轮未改动原生代码，只改了版本号与注释）；桌面 Chromium 不等价于 Android WebView / Tauri WebView 真机，真机上的触屏放大镜手感、剪贴板读取权限（`navigator.clipboard.readText` 在部分 WebView 不可用时会退回手动粘贴）仍需在设备上确认。

---

> 上一版（3.16.0）的摘要原样保留在下方。

> **3.16.0 本轮更新摘要：动态主题**
> 1. **新增 5 套动态主题**：**极光**（星空下摆动的极光带 + 星点闪烁）、**熔岩**（底部呼吸的熔岩光晕 + 上升的火星）、**星云**（缓慢旋转的紫粉星云 + 偶发流星）、**深潮**（交错漂移的水下光纹 + 摇曳光束 + 上浮气泡）、**樱雾**（亮色：粉紫薄雾 + 斜向飘落的花瓣）。每套都有完整的配色变量（面板 / 卡片 / 按钮 / 输入框 / 强调色 / 系统栏颜色），顶栏带一条缓慢流动的流光。
> 2. **新增 2 个自动主题**：**跟随系统**（即旧版「未手动选择时跟随系统深浅色」，现在可以随时选回来）；**昼夜流转**（按本机时间：05–07 樱雾 · 07–17 亮白 · 17–19 熔岩 · 19–23 极光 · 23–05 星云，每分钟校正一次，切回前台立即校正）。
> 3. **主题按钮改为选择面板**：经典 / 动态 / 自动三组，每个选项是一个会动的小色板；选完面板不关闭，方便连续对比；支持方向键在网格里移动、Esc / 安卓返回键关闭；底部有「动态背景」开关（关闭后停在静止画面，更省电，设置保存在本机）。命令面板新增「选择主题…」「下一个主题」「主题：极光」等 12 条命令。
> 4. **性能与可访问性**：动态背景只放在画布区（`.theme-fx` 图层，动态主题下画布透明清屏、地图本身仍铺不透明底色）和顶栏；侧栏 / 卡片 / 弹窗保持不透明，不影响文字对比度。动画只用 `transform` / `opacity`，不用 `filter: blur`，由合成器线程完成、不触发画布重绘；系统开启「减少动态效果」时全部停用。
> 5. **兼容**：主题存储从「下标」改为「主题 id」，3.15.0 及更早保存的 0 / 1 / 2 自动迁移为深空 / 青岚 / 亮白；亮色专用样式改为按 `body[data-tone="light"]` 匹配，樱雾自动继承。静态主题下画布绘制与旧版完全一致。
> 6. **测试**：真实浏览器回归测试新增第 10 节共 **12 项**（旧版迁移、面板交互、画布透明度、亮色色调、昼夜时间表、跟随系统、开关持久化、命令面板、手机 360px 面板不越界），全部 42 项连续 3 次通过；静态冒烟测试新增 3 项；近家资源点 / TMX / 对称 / 确定性测试全部通过。Gradle / Kotlin / Rust 构建在本环境仍无法执行（本轮未改动原生代码）。
>
> 涉及文件：`assets/style.css`（文件末尾「3.16.0 · 动态主题」一节）、`assets/app.js`（「主题 / 系统栏」一节）、`assets/index.html`（主题面板容器 + 画布背景图层）、`tools/browser-tests/run.py`、`tools/smoke-test.mjs`，以及各处版本号。
>
> **想再加一套主题**：在 `app.js` 的 `THEMES` 里加一项（`fx: true` 表示带动态背景），在 `style.css` 里加 `body[data-theme="新id"]` 配色变量；动态主题再写 `body[data-fx="新id"] .fx-a / .fx-b / .fx-c` 三个图层的样式，以及面板色板 `.tm-sw[data-sw="新id"]`。

> 上一版（3.15.0）的说明原样保留在下方。

> **3.15.0 本轮审查与优化摘要**
> 1. **新图标**：用你提供的「海陆战区地图」插画抠图制作，生成 Android（方形 / 圆形 / 自适应）、PC（PNG / ICO / ICNS）、网页（favicon / 启动屏 / 顶栏 / 空状态）全套图标，生成脚本可重复运行（`tools/icon/make-icons.py`）。
> 2. **第十四轮全局审查，修复 8 个问题**，其中 3 个会造成数据错误：「Toast 上的『撤销』总是撤销最新一步而不是对应的那一步（已在浏览器复现：删玩家 4 → 删玩家 1 → 撤销第一条，恢复的却是玩家 1）」「删除近家资源点的 TMX 补丁在换图后被重做到新地图上」「近家资源点撤销连带复活其他已删除的点，画布与导出文件不一致」。另有：处理中仍能改出生点、引擎连续崩溃后只能重启 App、安卓返回键一次就丢掉测量结果、命令面板与对话框的焦点争抢、源码头注释版本说明写错。
> 3. **新增 4 项实用 / 创新功能**：**命令面板**（Ctrl+K / 「/」，33 个命令，支持拼音首字母搜索与最近使用）；**测距地形剖面**（沿线海拔曲线 + 水域 / 墙体 / 爬升统计，剖面与画布联动）；**随机地图起名**（按主题 + 形态 + 人数，如「赤焰峡湾·5v5」）；**复制小地图图片**到剪贴板。
> 4. **UI 与动效**：启动屏图标弹入 + 呼吸光晕、顶栏搜索按钮（宽屏显示 Ctrl K 提示）、命令面板弹入 + 列表错峰浮现 + 命中字高亮、剖面图从底部弹出 + 面积图生长动画、起名骰子翻滚、引擎异常状态胶囊脉冲可点击；触屏设备隐藏键盘提示；全部遵循「减少动态效果」，三套主题均截图检查。
> 5. **测试**：真实浏览器回归测试由 20 项扩充到 **30 项**，最终版本连续 4 次全部通过；静态冒烟测试新增 3 项；近家资源点 / TMX / 对称 / 确定性测试全部通过。Gradle / Kotlin / Rust 构建在本环境无法执行，见「3.15.0 · 七」。

> 上一版（3.14.0）的说明原样保留在 3.15.0 一节之后。

> **3.14.0 本轮审查与优化摘要**
> 1. **第十三轮全局审查，首次使用真实浏览器（Chromium）做动态测试**：此前几轮只能做语法检查和静态测试，这一轮真正点击按钮、运行 WASM 引擎、导出再导入，用参数矩阵 / 形态模板 / 大地图 / 取消 / 连点等场景压测。**修复 7 个问题**，其中最重要的是「近家资源点键（`nearResKeys`）跨地图累积（连续生成 8 次涨到 78 个）导致后续删除资源点被误路由」「近家资源点与自动保存之间的 TMX 写回竞态」「历史快照每次整数组读改写」。
> 2. **新增 5 项实用 / 创新功能**：**测距工具**（直线距离 + 步行寻路距离 + 绕路比例，出生点自动吸附）；**历史版本收藏与重命名**（好图不再被 10 张上限挤掉）；**择优面板「导出全部候选 ZIP」**；**地图密度提示**（人均面积判断 + 一键套用推荐尺寸）；**Android 导出后一键分享**（发到 QQ / 微信群）。
> 3. **UI 与动效**：长弹窗操作栏固定在底部、手机抽屉顶部关闭条、空状态隐藏小地图、侧栏卡片入场动效、收藏星标 / 测距按钮 / 密度提示动效，全部遵循「减少动态效果」，深空 / 青岚 / 亮白三套主题通用。
> 4. **测试**：新增可重复运行的真实浏览器回归测试 `tools/browser-tests/run.py`（20 项断言，最终版本连续 9 次通过）；原有语法 / TMX / 算法 / 对称 / 确定性 / 静态冒烟 / 屏幕方向测试全部通过。**Kotlin 分享代码、Gradle 构建、Rust / Tauri 构建在本环境无法执行，未做编译验证**，详见[「3.14.0 更新说明 · 七、限制与未验证项」](#七限制与未验证项)。
> 5. **版本一致性**：Android `3.14.0-offline` / versionCode `24`、PC Cargo / Tauri `3.14.0`、前端 `APP_VERSION = '3.14.0'`、`PROJECT_FORMAT = 3140`。

> 上一版（3.13.0）的说明原样保留在 3.14.0 一节之后。


> **3.13.0 本轮审查与优化摘要**
> 1. **版本一致性**：Android `3.13.0-offline` / versionCode `23`、PC Cargo/Tauri `3.13.0`、共享前端 `APP_VERSION = '3.13.0'` 同步升级；项目写入标记更新为 `3130`，旧项目读取兼容策略不变。
> 2. **动效可访问性**：样式层新增 `prefers-reduced-motion: reduce` 支持，系统开启减少动态效果时会弱化动画和过渡；触屏设备不再保留粘滞 hover 外观，按压反馈更克制。
> 3. **回归审查**：重新运行 JavaScript 语法检查和近家资源点 / TMX / 对称 / 确定性测试套件，均通过。headless Chromium 冒烟测试在本执行环境仍然挂起，不能据此宣称浏览器验证通过；Android 构建因 Gradle 分发包无法联网下载而未能完成。
> 4. **文档透明度**：新增本轮修改清单、验证结果与构建限制；保留此前版本的历史更新说明，避免覆盖旧版修复记录。

> **3.12.0 做了三件事**
> 1. **地图体检报告可复制**：体检结果弹窗新增「复制体检报告」，将地图尺寸、出生点 / 资源点数量、健康度、地形比例、每项问题和改进建议整理为纯文本，便于存档、分享或提交问题；复制优先使用 Clipboard API，在旧 WebView 中回退到隐藏文本框复制。
> 2. **修复冒烟测试的跨平台路径判断与无限等待**：测试服务器原先只用 Windows 反斜杠判断路径边界，在 Linux/macOS 上保护逻辑不正确；现改为 `path.relative()` + 平台分隔符判断。同时加入浏览器候选路径和 30 秒超时保护，避免 headless 浏览器异常时测试永久挂起。
> 3. **版本与审查**：前端 `APP_VERSION = 3.12.0`、项目格式写入标记 `3120`、Android `3.12.0-offline`（versionCode 22）、PC `3.12.0`。执行前端语法检查、TMX / 资源布局 / 对称性 / 确定性回归测试，并说明无法执行的构建与浏览器测试限制。

> **3.11.0 做了四件事**
> 1. **第十轮全局审查（修复缺陷）**：近家资源点删除后的「撤销」此前只还原坐标与 TMX，没有还原画布占用矩阵（`items_matrix`）与资源统计——撤销后资源点虽然重新显示，却会被后续出生点 / 资源点判定当成“空位”，可能重叠放置。现已完整还原占用矩阵与统计，并移除一处失效调用。详见[《3.11.0 更新说明》](#3110-更新说明)。
> 2. **新功能「惊喜生成」**：主操作区新增「惊喜」按钮，一键随机出一套合理且好玩的参数（尺寸 / 地形模板 / 人数 / 对称 / 地形形态 / 资源数量 / 高低层级）并立即生成，解决“不知道选什么”的纠结；结果自动进入历史快照，可随时找回。
> 3. **新功能「版本历史快照」**：自动保存最近 10 张生成 / 导入 / 择优采用的地图（含缩略图与完整参数），支持手动「保存快照」、在历史面板预览并一键恢复任意一张、单独删除或整体清空；恢复前自动把当前地图备份到「上一张地图」。
> 4. **UI / 动效打磨 + 版本号**：惊喜按钮骰子旋转动效、历史列表逐行滑入、缩略图像素风展示，全部遵循「减少动态效果」；新增 `tools/smoke-test.mjs` 无头浏览器冒烟测试。Android `3.11.0-offline`（versionCode 21）、PC `3.11.0`、前端 `APP_VERSION = '3.11.0'`。

> 上一版（3.10.0）的说明原样保留在 3.11.0 一节之后。

---

## 3.15.0 更新说明

### 一、审查方法

这一轮沿用 3.14.0 建立的「读代码 + 真实浏览器动态测试」两条腿，但把重点放在 3.14.0 **没有覆盖**的地方：

1. **基线**：不改任何代码，先跑 `node --check`、`tools/near-res-tests/run_all.js`、`tools/smoke-test.mjs`、`tools/browser-tests/run.py`（20 项），全部通过，确认起点干净。
2. **精读「异步 + 共享状态」的交界处**：凡是 `await` 之后还要写回全局状态（`S.lastTmx`、`S.snapshot`、出生点列表）的函数逐个检查三件事——等待期间是否加锁、写回前是否确认「还是同一张地图」、撤销逻辑是否只还原自己改过的部分。B2、B3、B4 都是这样找到的。
3. **精读「延迟执行的回调」**：Toast 上的「撤销」按钮、对话框关闭后的焦点还原定时器，都是「创建时的状态」和「执行时的状态」可能不同的地方。B1、B7 来自这里。
4. **先复现再修**：B1 在 Chromium 里用真实点击复现（10 → 9 → 8 → 9，恢复的是错的玩家）；B7 是新写的命令面板测试在整套用例里失败、单独跑却通过，顺着「前一个用例留下了正在关闭的对话框」查到的。
5. **修完写回归测试**：每个修复都在 `run.py` 第 9 节有对应断言，修复前会失败、修复后通过。
6. **截图评估 UI**：深空 / 亮白主题、桌面 1366×860 与手机 412×860（触屏）各截一遍，检查新增界面的对比度、遮挡与布局。

### 二、缺陷：现象 → 根因 → 修复 → 验证

| # | 问题 | 严重度 | 来源 |
| --- | --- | --- | --- |
| B1 | Toast「撤销」撤销的是最新一步，不是提示对应的那一步 | 数据错误 | 浏览器复现 |
| B2 | 删除近家资源点的 TMX 补丁在换图后被重做到新地图上 | 数据错误 | 代码审查 + 单元测试 |
| B3 | 近家资源点撤销连带复活其他已删除的点（画布有、TMX 没有） | 数据错误 | 代码审查 + 浏览器测试 |
| B4 | 生成 / 引擎处理中仍可删除、拖动、改队伍出生点 | 状态竞争 | 代码审查 |
| B5 | 引擎连续崩溃后永久停用，只能重启 App | 可用性 | 代码审查 |
| B6 | 安卓返回键在测距模式下一次就退出，测量结果丢失 | 体验 | 代码审查（与 Esc 行为不一致） |
| B7 | 对话框关闭时的焦点还原会抢走命令面板搜索框的焦点 | 体验（本轮新功能引入，已在发布前修复） | 浏览器测试 |
| B8 | `app.js` 头注释里 3.13.0 的说明误抄成了 3.11.0 的内容 | 文档 | 代码审查 |

**B1 · Toast「撤销」撤错步骤**

- **现象**：删除玩家 4（提示条带「撤销」）→ 又删除玩家 1 → 点第一条提示的「撤销」：恢复的是玩家 1，玩家 4 仍然丢失。出生点数量 10 → 9 → 8 → 9，看起来「撤销成功了」，实际撤错了对象。在生成新地图之后、或生成过程中点旧提示的「撤销」也会作用到错误的状态上。涉及 6 处：删除出生点、改队伍、设为玩家 1、清空出生点、智能重新布置、按队伍重排。
- **根因**：按钮回调直接调用 `undoSpawn()`，而 `undoSpawn()` 的语义是「弹出撤销栈顶」——提示条创建之后栈顶可能已经换了。
- **修复**：新增「出生点修订号」`S.spawnRev`，压栈 / 撤销 / 重做 / 换图时 +1。新函数 `spawnUndoAction()` 在提示创建时记下修订号与快照对象，点击时三项检查：正在处理中 → 提示稍候；快照已换 → 「地图已经变化，这条提示的撤销已失效」；修订号已变 → 「之后又有新的出生点操作，请用撤销按钮或 Ctrl+Z 逐步撤销」。只有都没变才执行撤销。用修订号而不是栈长度，是因为栈有 60 条上限，满了以后再压栈长度不变，用长度判断会漏掉。
- **验证**：回归测试复现原场景，断言旧提示的撤销不再生效（仍为 8）、最新提示的撤销正常生效（回到 9）。

**B2 · TMX 补丁跨地图重做**

- **现象（推演，窄窗口）**：长按删除一个近家资源点，在 TMX 重新压缩的几百毫秒内点「生成地图」。新地图生成后，Items 图层在被删点的坐标处被清掉一个 3×3 块——可能正好挖掉新地图的一个资源池或一段悬崖。
- **根因**：3.14.0 的 `mutateTmx()` 用「比较后交换」防止覆盖并发写入：写回前发现 `S.lastTmx` 变了，就在新的 TMX 上**重做补丁**。这对「同一张地图被自动保存写回了出生点」是对的，但对「已经换成另一张地图」是错的——补丁的坐标属于旧地图。另外删除路径本身没有加锁，所以用户确实能在这期间发起生成。
- **修复**：① `mutateTmx()` 把补丁绑定到开始时的快照对象：计算前、计算后都检查 `S.snapshot` 是否仍是同一个，换了就放弃（返回 `null`），只在同一张地图内重做；② `removeResourceAt()` 改为在 `locked()` 中调用 `removeNearSpawnResourceAt()`。
- **验证**：回归测试让补丁函数在执行中替换快照，断言 `mutateTmx` 返回 `null` 且 `S.lastTmx` 未被改写。原有「同图并发重做」测试仍通过。

**B3 · 近家资源点撤销复活其他点**

- **现象**：连续删除近家资源点 A、B，然后点 A 的「撤销」。A 回来了，B 也回来了；但 TMX 只补回了 A，B 只出现在画布上，导出文件里没有。
- **根因**：删除时把「删除前的整份资源点数组、整份近家键集合、整份占用矩阵」存为快照，撤销时整份写回。删除 B 发生在这份快照之后，被一起回滚掉了。
- **修复**：撤销只还原这一个点：资源点列表追加 A、近家键集合加入 A、占用矩阵只还原删除 A 时**实际清掉的格子**（删除时记录下标与原值）、TMX 用幂等补丁 `patchTmxItems([A])` 写回 A 的 3×3 块（加锁执行）。另外加了「A 已存在就不重复添加」的保护，并补上掉落动画。
- **验证**：回归测试删 A、删 B、撤销 A 后，同时检查画布资源点、近家键集合、读回 TMX 解析出的资源点三处：A 都在、B 都不在。

**B4 · 处理中仍可改出生点**

- **根因**：`Delete` 键、出生点列表的 ✕、拖动出生点、队伍下拉框、「设为玩家 1」、「按队伍重排」、出生点撤销 / 重做按钮都不检查 `S.locked`。生成 / 分步引擎操作进行中时，`applySpawnPolicy()` 会读取 `S.spawnAuthority`，与这些修改交错执行，结果取决于时序。
- **修复**：这些**用户入口**统一先 `guard()`（正在处理时提示「请稍候」并返回）。有意没有把检查放进底层的 `setSpawns()`：生成流程本身就在锁内调用它。分步模式的「撤销出生点」按钮也在锁内执行，为它加了 `inLock` 参数，避免被自己的锁挡住。
- **验证**：回归测试在 `S.locked = true` 时调用删除，断言出生点数量不变。

**B5 · 引擎停用后无法恢复**

- **根因**：10 秒内崩溃超过 4 次，`Engine.restart()` 把 `ready` 设为永久拒绝的 Promise，提示「请重启应用」。重启 App 意味着丢掉未导出的编辑（自动保存只保存草稿）。
- **修复**：新增 `Engine.manualRestart()`：清空崩溃计数、终止旧 Worker、拒绝所有挂起请求、`engineEpoch + 1`（让当前地图的引擎分步编辑正确地标记为失效，但出生点编辑与导出仍可用），然后启动新 Worker。入口有三个：崩溃提示条上的「重新启动引擎」按钮、顶栏状态胶囊（异常时变红、脉冲、显示「点此重启」，可点击 / 键盘回车）、命令面板「重新启动本地引擎」。启动时初始化失败也走同一入口（「点此重试」）。
- **验证**：回归测试模拟 5 次连续崩溃，断言状态胶囊为 `err`，点击后引擎恢复，且能继续正常生成地图。

**B6 · 返回键丢测量**：`Esc` 的行为是「有测量结果时先清除，再按一次才退出测距」，安卓返回键却一次就退出。改为与 `Esc` 一致，并在状态栏提示「再按一次返回退出测距」。命令面板打开时，返回键先关闭面板。

**B7 · 焦点争抢**：在对话框刚关闭的 200ms 内打开命令面板（例如从「重新生成地图？」确认框后马上按 Ctrl+K），对话框的焦点还原定时器会把焦点抢回原来的按钮，搜索框输入落空——更糟的是用户敲的字母会被当成快捷键。修复：命令面板打开时跳过对话框的焦点还原。这是本轮新功能引入的问题，由整套回归测试发现（单独跑能过，接在前一个用例后面就失败），已在发布前修复。

**B8 · 文档**：更正 `app.js` 头注释里 3.13.0 的说明。

### 三、新功能：设计思路与实现方法

**1. 命令面板**（`Ctrl+K`、`/`，或顶栏搜索按钮）

- **为什么**：功能已经很多（生成 / 择优 / 惊喜 / 测距 / 体检 / 领地 / 接敌路线 / 近家资源 / 槽位表 / 海报 / 历史版本……），分散在侧栏七八张卡片里；手机上还要先开抽屉再滚动找。快捷键只有桌面能用，而且要记。
- **怎么用**：打开后直接输入关键词，`↑` `↓`（或 `Tab`）选择，`Enter` 执行，`Esc` 关闭。支持中文、英文、**拼音首字母**（`dc` → 导出、`tj` → 体检、`cj` → 测距、`ls` → 历史）。不输入时按分组列出全部 33 个命令，「最近使用」排在最前；需要地图的命令在没有地图时置灰并注明原因；每行显示对应快捷键，顺便帮用户记住。
- **实现**：命令表 `CMDS` 是一个数组（分组、标题、快捷键、关键词、是否需要地图、执行函数），新功能加一行即可接入。评分函数 `cmdkScore()`：标题子串命中（越靠前分越高，并高亮命中部分）> 关键词前缀 > 关键词子串 > 标题字符按序出现（子序列）；同分按最近使用排序。最近使用存在 `localStorage`（6 条）。执行时先关闭面板，延迟 120ms 再运行命令，避免与命令自己弹出的对话框抢动画和焦点。面板打开期间全局快捷键不响应；焦点始终留在输入框（`aria-activedescendant` 指示当前项，读屏软件可用）。
- **没有做**：完整的拼音转换（需要几百 KB 字典，离线包不值得），用人工维护的关键词代替。

**2. 测距升级：沿线地形剖面**

- **为什么**：测距只回答「多远」，回答不了「好不好走」。两个出生点直线 180 格，中间是一马平川、要翻几道悬崖，还是要过两片海，对平衡性的影响完全不同。
- **怎么用**：测距量完两点后，画布底部（手机在顶部）弹出剖面卡片：海拔曲线（陆地金→绿渐变、水域蓝色块、墙体 / 悬崖红色刻度），下方汇总「海拔 L1–L5 · 跨越水域 N 段 · 墙体 / 悬崖 N 处 · 累计爬升 N 级」。**鼠标或手指在剖面上移动时，画布上的测量线同步标出对应位置**（橙色圆点），可以直接看到「这个陡坡在地图上的哪里」。点 ✕、`Esc`、或开始下一次测量时收起；拖线过程中不计算，松手才计算。
- **实现**：`measureProfile()` 沿 A→B 直线按约每格一个点（上限 240）在高度矩阵上采样；水域 = 高度 ≤ 0；墙体判定与体检一致（画笔模式读 `wall_matrix`，已完成 / 导入的地图读 TMX 悬崖瓦片 `cliff_mask`，多边形模式不判墙）；连续的水域 / 墙体只计一段；累计爬升只统计陆地之间的上升。图表是内联 SVG（`preserveAspectRatio="none"` + `vector-effect:non-scaling-stroke`，任意宽度都不变形），颜色全部走主题变量。画布联动用一个共享的 `profileHover.t`（0～1），`drawProfileCursor()` 在 `drawMeasure()` 之后绘制。
- **说明**：剖面沿**直线**采样（回答「中间隔着什么」），步行距离仍是沿最短路计算的，两者互补。

**3. 随机地图起名**（地图名称旁的骰子按钮，或命令面板）

- **为什么**：默认文件名「[p10]铁锈地图_20261019_1313」在群里发了十几张以后谁也分不清。
- **实现**：主题前缀（丛林：翠影 / 藤蔓…，雪山：霜峰 / 冰川…，火山：熔岩 / 赤焰…，沙漠：黄沙 / 烈日…，森林：松涛 / 暮林…）+ 形态名词（岛屿 → 孤岛 / 环礁，双河 → 双河 / 河口，迷宫 → 迷城 / 回廊…，经典形态从 12 个地形词里选）+ 人数（偶数写成 `5v5`，奇数写成 `7人`），例如「赤焰峡湾·5v5」「霜峰雪原·2v2」。避免前缀末字与名词首字重复（「雪原雪原」）。写入后触发 `input` 事件，参数偏好照常保存。

**4. 复制小地图图片**

- 小地图预览弹窗新增「复制图片」，用 `navigator.clipboard.write` + `ClipboardItem` 写入 PNG，可直接粘贴到聊天窗口 / 论坛。只在环境支持图片剪贴板时显示按钮（PC 版和桌面浏览器通常支持；部分 Android WebView 不支持，此时不显示），失败时给出明确原因。

### 四、图标

- **素材处理**：原图 4096² 灰底。按「低饱和度 + 中高亮度」做种子，从图像四边洪水填充得到背景（地图有黑色描边，填充不会渗进去），保留最大连通块并填洞，腐蚀 3px 去掉灰色毛边后 2.2px 羽化，得到干净的透明主体，裁成正方形存为 `tools/icon/icon-source.png`（1024²）。
- **构图**：背景用石板蓝 `#3E506C` → 深海军蓝 `#111A2C` 的竖向渐变加中心柔光，既衬托地图的黑色描边，又和 App 深色主题一致；主体加柔和投影；方形图标圆角 22.5%，加一圈很淡的内描边，在深色桌面上也有边界。
- **各平台规格**：Android 旧版方形图标与圆形图标（48dp × 5 种密度）；**自适应图标**前景按 108dp 画布、主体缩到 60%，保证落在 66dp 安全圆内，任何启动器的遮罩形状都不会裁到地图，背景 `ic_launcher_background.xml` 同步改为同一渐变；PC 32 / 64 / 128 / 256 / 512 PNG 与多尺寸 ICO、ICNS；网页 192 / 512 PNG 用于 favicon、启动屏、顶栏 logo、空状态插图。
- **可重复**：`python3 tools/icon/make-icons.py` 一条命令重新生成全部图标；换素材只需替换 `icon-source.png`。

### 五、UI 与动效

- **启动屏**：新图标弹入（缩放 + 轻微旋转回正）后进入上下浮动，背后一圈主题色呼吸光晕。
- **顶栏**：新图标 logo；新增搜索按钮，宽屏（≥1100px）显示 `Ctrl K` 提示。
- **空状态**：用新图标代替原来的线框山形插图，并提示 `Ctrl+K`（触屏设备自动隐藏这类键盘提示）。
- **命令面板**：背景模糊遮罩淡入、卡片弹簧弹入、列表项错峰浮现、当前项左侧色条、命中文字金色高亮；手机上贴近顶部、行高加大便于点按。
- **地形剖面**：卡片从下方滑入、面积图从底部「长」出来；剖面光标与画布标记联动。
- **起名骰子**：点击时翻滚一圈。
- **引擎状态胶囊**：异常时变红、向外脉冲、悬停高亮，提示可点击。
- 所有新增动画在 `prefers-reduced-motion: reduce` 下关闭；颜色全部来自主题变量，深空 / 亮白主题与手机视口均截图检查。

### 六、版本号

| 位置 | 3.14.0 | 3.15.0 |
| --- | --- | --- |
| `app/build.gradle.kts` | versionCode 24 / `3.14.0-offline` | versionCode **25** / `3.15.0-offline` |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`（`tmx-mapforge-desktop` 条目）、`desktop/tauri.conf.json` | `3.14.0` | `3.15.0` |
| `app.js` | `APP_VERSION='3.14.0'`、`PROJECT_FORMAT=3140` | `APP_VERSION='3.15.0'`、`PROJECT_FORMAT=3150` |
| `worker.js` / `smoke-test.mjs` / `MainActivity.kt` 注释 | 3.14.0 | 3.15.0 |

项目文件与历史快照格式没有变化，3.15.0 可读取所有旧版项目；`PROJECT_FORMAT` 仍只在保存时写入。

### 七、测试结果与限制

| 测试 | 结果 |
| --- | --- |
| `node --check`（全部前端 JS） | 通过 |
| `node tools/near-res-tests/run_all.js` | 全部通过 |
| `node tools/smoke-test.mjs`（新增 3 项 3.15.0 锚点检查） | 通过 |
| **`python3 tools/browser-tests/run.py`（真实 Chromium，20 → 30 项断言）** | 最终版本连续 4 次全部通过 |
| 截图检查：深空 / 亮白主题、桌面 1366×860、手机 412×860 触屏 | 无遮挡、无页面错误 |

新增的 10 项断言：Toast 撤销不撤错步骤、处理中拒绝修改出生点、`mutateTmx` 换图放弃、近家资源点撤销只还原自己（画布 / 键 / TMX 三处）、引擎崩溃后手动重启并继续生成、命令面板（打开 / 拼音首字母 / 回车执行）、剖面显示、`Esc` 后剖面隐藏、随机起名格式、全程无页面错误。

**限制与未验证项**

- **Android / PC 原生层没有改代码**，只换了图标资源；但本环境没有 Android SDK 与 Rust 工具链（Gradle Wrapper 也无法联网下载），**没有做编译验证**。图标是标准 PNG / ICO / ICNS，`ic_launcher_background.xml` 只改了颜色和角度。
- **浏览器测试是桌面 Chromium**，不等价于 Android WebView / Tauri WebView。剖面的触摸拖动、命令面板在手机软键盘弹出时的布局、复制图片在各 WebView 上的支持情况需要真机确认。
- **剖面采样沿直线**，墙体判定在多边形分层模式（未完成地图）下不可用，与体检一致；海拔显示的是引擎高度层级，不是游戏内的具体高度。
- **拼音搜索靠人工关键词**，不是完整拼音转换；没有收录的说法可能搜不到，可以在 `CMDS` 里补。
- 3.14.0 已记录的限制（引擎无法按种子复现整张图、择优 400×400 上限、分享仅 Android 10+）仍然存在。

### 八、改动文件清单

| 文件 | 修改内容 |
| --- | --- |
| `app/src/main/assets/app.js` | B1–B8 修复；命令面板、地形剖面、随机起名、复制图片、引擎手动重启；`?debug` 钩子新增 `openCmdk` / `cmdkScore` / `measureProfile` / `rollMapName` 等；版本 3.15.0 |
| `app/src/main/assets/index.html` | 新图标（favicon / 启动屏 / 顶栏 / 空状态）、命令面板、搜索按钮、剖面容器、起名骰子、状态胶囊可聚焦 |
| `app/src/main/assets/style.css` | 文件末尾「3.15.0 新增样式」一节 |
| `app/src/main/assets/icons/`（新增） | 网页图标 192 / 512 |
| `app/src/main/res/mipmap-*/`、`drawable/ic_launcher_background.xml`、`values/colors.xml` | Android 新图标与自适应背景 |
| `desktop/icons/` | PC 新图标 |
| `tools/icon/`（新增） | `icon-source.png` 抠图素材 + `make-icons.py` 生成脚本 |
| `app/build.gradle.kts`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json`、`worker.js`、`MainActivity.kt`（注释） | 版本号 |
| `tools/smoke-test.mjs` | 版本与 3.15.0 锚点检查 |
| `tools/browser-tests/run.py` | 第 9 节（10 项新断言）；`gen()` 自动确认「重新生成地图？」对话框 |
| `README.md` | 本节与头部摘要 |

### 九、发布前建议验证

1. `./gradlew assembleDebug` 编译，在 Android 真机上看新图标在不同启动器（圆形 / 方形 / 水滴遮罩）下的效果；试一次命令面板（软键盘弹出时）、剖面的手指拖动、返回键在测距模式下的两段行为。
2. `cargo check --manifest-path desktop/Cargo.toml` 与正式打包，确认 Windows 任务栏 / macOS Dock 图标正确；PC 上试「复制图片」粘贴到聊天软件。
3. 本次交付是完整源码项目包，不含未经验证的 APK / EXE 安装产物。

---

## 3.14.0 更新说明

### 一、审查方法：这一轮和以前有什么不同

前几轮审查（见下方各版本说明）受环境限制，只能做「读代码 + 语法检查 + 静态 HTTP 测试」，README 里反复写着「真实浏览器测试未完成」。这一轮的执行环境带有 Playwright + Chromium，所以第一次做了**真实的动态测试**。步骤如下：

1. **建立基线**：先不改任何代码，跑 `node --check`、`tools/near-res-tests/run_all.js`、`tools/smoke-test.mjs`，全部通过；再用 Playwright 加载页面，确认启动无报错。
2. **参数矩阵压测**：尺寸（40² ～ 1000²、非方形）× 出生点数（0 / 1 / 3 / 7 / 10 / 50）× 6 种对称模式 × 11 种地形形态，逐个点击「生成地图」，记录页面错误、提示条、出生点数量、TMX 体积。结果：**引擎与生成流程很稳健，没有崩溃**（所以本轮没有改 Worker / WASM 调用链）。
3. **场景压测**：连点生成、生成中取消再生成、1000×1000 大地图（约 19 秒 / JS 堆约 51MB）、导出 TMX → 重新导入（出生点 / 资源点逐点比对一致）、项目保存 → 刷新 → 恢复、分步编辑全流程（画笔 / 撤销 / 重做 / 多边形 / 高度 / 出生点 / 资源 / 完成 / 全局撤销）、ZIP 导出。全部正常。
   - 其中「全局撤销后点 ZIP 没有下载」一度让我怀疑是缺陷，现场取证后发现是应用弹出了「地图已修改」确认框（撤销回退了画笔，TMX 与画布不一致，应用正确地请求确认），**是正确的保护逻辑，不是缺陷**。
4. **观察状态而不仅是报错**：动态测试不只看有没有抛异常，还读取内部状态（`window.__tmx.S`，`?debug` 才暴露）。**`nearResKeys` 泄漏就是这样发现的**：连续生成时该集合的大小依次为 5、19、25、39、44、55、63、78——远超当前地图上真实存在的近家资源点数量。
5. **截图评估 UI**：桌面 1366×860 与手机 412×860（触屏）下截图，发现空状态白框、长弹窗按钮被挤出视口、手机抽屉盖住汉堡按钮。
6. **代码精读高风险区**：数据持久化（项目 / 历史存储）、导出链路、TMX 读写、近家资源点模块、画布手势状态机，找到 TMX 写回竞态、历史存储设计隐患。Kotlin 原生层完整通读，**没有发现崩溃级缺陷**。

### 二、缺陷：现象 → 根因 → 修复 → 验证

| # | 问题 | 来源 |
| --- | --- | --- |
| B1 | `nearResKeys` 跨地图累积，误导后续删除 | 动态测试（已复现） |
| B2 | 近家资源点新增 / 删除与自动保存的 TMX 写回竞态 | 代码审查 + 单元测试 |
| B3 | 历史快照整数组读改写（并发丢记录 / 写入量大 / 超配额静默失败） | 代码审查 |
| B4 | 空状态下右下角小地图白色方框 | 动态测试 + 截图（已复现） |
| B5 | 长弹窗（体检 / 历史 / 槽位表）操作按钮被挤到视口外 | 截图（已复现） |
| B6 | 数字输入框只在失焦时约束，回车 / 快捷键触发后仍显示非法值 | 动态测试（已复现：`-5`、`99999`、`999` 保持原样） |
| B7 | 手机抽屉打开后盖住顶栏汉堡按钮，没有显式关闭入口 | 动态测试（点击被拦截） |

**B1 · `nearResKeys` 状态泄漏**

- **现象**：连续生成时 `S.nearResKeys` 只增不减（5 → 19 → … → 78）。
- **根因**：该集合记录「由 JS 侧补齐、引擎并不知道的近家资源点」。引擎每返回一份新快照，旧快照被整体替换，JS 补的点就从画布上消失（代码里 `RESOURCE_ENGINE_OPS` 一段的注释自己也这么说），但键仍留在集合里；生成新地图、导入 TMX、新建项目这些入口也都没有清空它。
- **后果**：之后在这些过期坐标上删除一个**引擎**放置的资源点，`removeResourceAt` 会把它当成 JS 点走 `removeNearSpawnResourceAt`——只改画布快照与 TMX Items 层，引擎状态不变，三者不一致，下一次引擎资源操作还会把它「复活」。导入的地图（`S.source === 'import'`）带着过期键时，平移工具下的长按删除判定也被放宽了。
- **修复**：① `resetEditorState()`（生成 / 导入 / 恢复 / 新建 / 重置共用）里清空；② `applyEngineResult()` 在收到引擎新快照时清空，并先记下 `hadNearRes`，保证原有「手动资源操作后静默重新补齐近家资源点」的逻辑仍能正确触发；③ 项目 / 历史载荷里新增 `nearResKeys`，恢复后只保留仍存在于资源点列表中的键，这样**恢复项目后仍能逐点删除近家资源点**（过去恢复后这些点变成普通资源，无法删除）。
- **验证**：回归测试连续生成 5 次后 `nearResKeys ≤ 12`（6 个出生点 × 每点 2 个），且集合里每个键都对应当前地图上真实存在的资源点。

**B2 · TMX「读 → 异步压缩 → 写回」竞态**

- **根因**：`autoApplyNearSpawnResources` 与 `removeNearSpawnResourceAt` 都是读 `S.lastTmx`、`await` gzip 压缩、再**无条件**写回。`syncTmxUnits`（自动保存 / 保存项目 / 切后台触发）有串行链和「基底变了就丢弃」的保护，但这两处没有。若自动保存的 `syncTmxUnits` 恰好在这期间先写回了带新出生点的 TMX（并清除 `unitsDirty`），随后这里用旧基底覆盖，出生点修改就**静默丢失**。窗口很窄（大地图压缩要几百毫秒），但会无声地丢数据。
- **修复**：新增 `mutateTmx(patchFn)`——**比较后交换（CAS）**：读取基底 → 计算补丁 → 写回前检查 `S.lastTmx` 是否仍是同一份；不是就在新基底上重做，最多 4 次，仍失败则抛错并提示。写入 GID / 清零格子这类补丁天然幂等，所以重做是安全的。两处调用都改用它。
- **顺带修复**：「删除近家资源点」的**撤销**过去直接把 `S.lastTmx` 整份回滚到删除前，会冲掉删除之后的出生点修改；现在改为只用 `patchTmxItems` 把这个资源点的 3×3 块写回。并且在已经换成别的地图后撤销，会拒绝执行（过去会把旧地图的点写进新地图）。
- **验证**：回归测试用确定性方式模拟——补丁函数第一次执行时把 `S.lastTmx` 换成别的字节，断言 `mutateTmx` 调用了 2 次且最终结果基于新基底。

**B3 · 历史快照存储重构**

- **根因**：`HistoryStore` 把「最多 10 个快照、每个都带完整 TMX」放在**同一个 IndexedDB 键**里，每次新增 / 删除都是「读出整个数组 → 修改 → 整体写回」。①大地图每生成一次就要重写几十 MB；②`generateNow` 里的 `pushHistorySnapshot` 是不等待的异步调用，与用户手动「保存快照」、择优采用并发时会互相覆盖、丢记录；③写入超出浏览器配额时只有 `console.warn`，用户无感知；④打开历史面板要把所有载荷读进内存。
- **修复（新存储格式）**：
  - 索引键 `tmx_history_idx_v2`：只存元数据（id / 时间 / 名称 / 尺寸 / 人数 / 缩略图 / 收藏标记 / 体积），很小。
  - 载荷键 `tmx_history_p_<id>`：每个快照的完整项目载荷（含 TMX）单独存一个键，新增只写一份载荷 + 一份索引。
  - 所有写操作进**同一条串行队列**（`_enqueue`），并发调用顺序执行。
  - 写入失败（超配额）时自动淘汰最旧的**未收藏**快照后重试，最多 6 次，仍失败再明确提示「存储空间不足」（手动保存时）。
  - **旧格式自动迁移**：首次读取时若没有新索引但存在 3.11.0 的单键数组 `tmx_history_v1`，逐个拆分写入新格式并删除旧键。
- **验证**：回归测试构造 3.11.0 旧格式数据并模拟「升级场景」（索引键不存在），断言迁移后列表与载荷都正确；超过 10 张后断言收藏的保留、未收藏的被淘汰。

**B4 · 空状态小地图白框**：没有地图时 `#minimapWrap` 仍是 `display:block` 的白色玻璃卡片（实测 150×167）。现在 `#mapPanel` 带 `no-map` 类（初始、`resetAll` 时加；`setSnapshot` 时移除），CSS 对 `.no-map .minimap-wrap` 做淡出 + 下移 + `visibility:hidden` + `pointer-events:none`。没用 `:has()`，避免旧 WebView 不支持。

**B5 · 长弹窗按钮被挤出视口**：`.modal-card` 自身滚动（`overflow:auto`），体检 / 历史 / 槽位映射表这类长弹窗在 860px 高度下底部按钮贴着窗口边缘，手机上要滚到最底才能点「关闭」。现在 `.modal-actions` 改为 `position:sticky; bottom:-20px`，配实色背景与顶部 16px 淡出过渡。第一版用的是「透明起步的渐变」，截图发现正文会透过按钮栏重叠显示，改成实色 + 淡出后正常。

**B6 · 输入约束**：原来只绑了 `blur`。现在统一定义 `PARAM_LIMITS`，`blur` 与 `change`（回车 / 确认）都立即约束并回显；`generateNow` 与 `generateBestOf` 开头再调用 `normalizeParamInputs()`（快捷键触发时不经过失焦）。**有意没有**在 `input`（输入途中）约束，否则输入「160」时敲到「1」就会被改成 40。

**B7 · 手机抽屉关闭入口**：抽屉是固定定位、盖在顶栏之上，汉堡按钮被盖住，只能点遮罩或按返回键关闭。现在抽屉顶部加了「编辑面板 ×」条（仅 ≤900px 显示）。

### 三、新功能：设计思路与实现方法

**1. 测距工具**（画布右侧工具栏按钮，快捷键 `U`，Android 返回键 / `Esc` 退出）

- **为什么**：做图时经常要回答「这两点到底多远」——近家资源是否在 10～20 格内、两个基地要走多远、绕路多不多。以前只能数格子。
- **怎么用**：开启后依次点两个点，或按住拖出一条线。**点出生点（16px 内）自动吸附并显示「玩家 N」，资源点同理**。再点空白处开始新的一次测量。状态栏、画布标签同时显示结果。
- **算法**：
  - 直线距离 = 欧氏距离（单位：格）。
  - 步行距离复用体检的通行网格 `buildGrid(snapshot, 420)`（陆地、墙体、TMX 悬崖都不可通行）和 `costField`（8 邻接、直行 10 / 斜行 14、斜走时两侧必须可通行的 Dial 桶 Dijkstra），再用 `tracePath` 回溯并 `simplifyPath` 折线化，在画布上画出**实际走法**（金色实线，直线为白色虚线）。
  - 绕路比例 = 步行 / 直线 − 1，超过 5% 才显示；陆路不通显示「陆路不通」。
  - 网格最大 420，因此 >420 的地图按 `scale` 降采样，步行距离精度约 ±`scale` 格（体检里的接敌距离是同一套精度）。
- **交互细节**：测距模式下优先级最高，所以**拖动不会误移动出生点**；触屏不启动「长按删除」；选了别的工具会自动退出测距；换成别的地图（快照对象变化）时自动清除测量；只有起点时显示脉冲环和「再点一个点」提示。
- **测试中发现的自引入缺陷（已修复）**：这个功能刚写完时，浏览器回归测试里「测距」那一项**时好时坏**（约三分之一失败），失败时内部状态显示起点 A 是「玩家 2」、终点为空——第一次点击丢了。起初我以为是刚生成完地图的提示条盖住画布吞掉了点击（这确实会发生，所以**开启测距时不再弹 Toast，改用状态栏 + 底部提示**）；但换掉之后仍然偶发，继续追查才找到真正原因：`drawMeasure` 用 `measure.snap`（上次见到的快照 id）判断「地图是否已更换」，而它初始是 0，只有渲染过一帧才会被写入——如果首次点击发生在开启测距之后、第一帧渲染之前，起点就被当成「换了地图」而清除。真人 16ms 内几乎点不到，但逻辑本身是脆弱的。修复：开启测距、记录点时就写入当前快照 id。修复后连续 9 次回归测试全部通过。这件事说明：**一次通过不代表稳定**，偶发失败要追根因，不能只靠重试。
- **验证**：回归测试断言点两个出生点后状态栏含「玩家 1 → 玩家 2」「直线」「步行」，拖动不改变出生点，`Esc` 两次退出。截图确认路径会正确绕过湖泊（实测 77 格直线 / 102 格步行 / +33%）。

**2. 历史版本：收藏与重命名**

- **为什么**：历史最多保留 10 张，而每次生成（包括「惊喜」「择优」）都会占一个位置——生成十次不满意之后，之前那张最满意的就被挤掉了。
- **怎么用**：历史面板每行有 ☆ 收藏按钮，**收藏的版本不会被自动清理**（上限 30 个）；「改名」按钮可给版本起名；「清空未收藏」只清未收藏的；条目标签会带上形态名（如「自动生成 · 岛屿」），列表里还显示体积。
- **实现**：见 B3 的新存储格式；`HistoryStore.update(id, patch)` 修改元数据；新增通用文本输入对话框 `uiPrompt()`（WebView 里没有 `prompt()`）。

**3. 择优面板「导出全部候选 ZIP」**

- **为什么**：择优生成一次出 N 张图，过去只能采用其中一张，其余随弹窗关闭而丢弃。想做地图包、或拿回去慢慢比较时很可惜。
- **怎么用**：择优面板里点「导出全部 N 张 ZIP」，得到 `方案1.tmx / 方案1_map.png / … / 候选说明.txt`（含排名、综合分、体检分、公平度、形态种子、是否不连通）。
- **实现**：每张候选在**不改动候选本身**的前提下，单独走 `patchTmxItems`（补写自己的近家资源点）→ `patchTmxUnits`（写入自己的出生点）；小地图在 `sandbox(snapshot, fn)` 里按各自快照绘制（超过 512KB 时与正式导出一样按 8% 逐级缩小），不影响当前画布。导出过程中按钮显示「打包中 i/N」。之后仍可正常「采用所选」。
- **验证**：回归测试断言 ZIP 完整有效（TMX 与小地图成对 + 说明）、当前画布出生点不变；手工导入「方案 2」，资源点数（18）与说明文件一致，说明近家资源点确实写进了各自的 TMX。
- **限制**：择优生成本身仍只适用于 400×400 以内的地图。

**4. 地图密度提示**

- **为什么**：新手最常见的失误是「小图塞太多人」（出生点挤在一起、开局就接敌）或「大图只有两个人」（行军半天碰不到对手）。
- **规则**：人均面积 = 宽 × 高 ÷ 出生点数；`< 1800` 过于拥挤（红）、`< 3200` 偏拥挤（橙）、`3200～11000` 适中（绿）、`11000～16000` 偏空旷（蓝）、`> 16000` 很空旷（蓝）。推荐尺寸按每人约 6000 格² 推算并保持当前宽高比，取整到 10。出生点 < 2 时隐藏。
- **怎么用**：「地图基本参数」里出现一行提示，超出适中区间时带「套用 N×N」按钮，一键改宽高并闪烁提示。
- **说明**：6000 是经验值（1V1 ≈ 110²、5V5 ≈ 250²），不是游戏规则；对形态模板（如迷宫、两岸狭路）可用面积不同，仅供参考。

**5. Android 导出后一键分享**

- **为什么**：铁锈战争的地图主要在 QQ / 微信群里互传，过去导出后还要自己去「下载」目录里翻文件。
- **怎么用**：导出 TMX + 小地图 / ZIP / 项目文件 / 海报 / 候选 ZIP 完成后，提示条上出现「**分享**」按钮，点击拉起系统分享面板（TMX + 小地图两个文件一起发）。
- **实现**：`MainActivity.kt` 新增桥接 `resetShareList()`（开始新批次）、`canShare()`、`shareSaved()`。`copyToMediaStore`（Android 10+ 下载目录）与 `copyToTree`（用户选择的导出文件夹，SAF）成功后把 `content://` URI 与 MIME 记入本批次列表；`shareSaved()` 用 `ACTION_SEND`（单文件）或 `ACTION_SEND_MULTIPLE`（多文件，MIME 取 `*/*`）+ `ClipData` + `FLAG_GRANT_READ_URI_PERMISSION` + `Intent.createChooser` 拉起分享面板。**不新增任何权限，也不需要 FileProvider**（分享的是 MediaStore / SAF 本来就存在的 URI）。网页侧 `beginShareBatch()` / `shareAction()`；旧版原生层（没有这些方法）或 Android 9 及以下（公共下载目录文件没有可授权 URI）时 `canShare()` 为 false，不显示按钮。
- **验证范围**：网页侧调用链已用**模拟桥接**在 Chromium 里验证（导出后出现「分享」按钮、点击后先 `reset` 再对 2 个文件调用 `shareSaved`）。**Kotlin 代码本身未经编译，也未在真机上运行**，见「七」。

### 四、UI 与动效

- 长弹窗操作栏固定 + 淡出过渡（B5）；手机抽屉顶部关闭条（B7）；空状态隐藏小地图（B4）。
- 侧栏卡片首次显示时依次浮现（`cardRise`，错峰 0.05～0.29s）。
- 密度提示条滑入 + 彩色状态点（绿 / 橙 / 红 / 蓝，带光晕）。
- 测距按钮开启时金色脉冲光环；测量标签、A / B 标记、起点脉冲环在画布上绘制。
- 收藏星标点亮时放大并轻微旋转；收藏行金色边框与渐变底。
- 全部颜色走主题变量，**深空 / 青岚 / 亮白三套主题均已截图检查**；新增动画在 `prefers-reduced-motion: reduce` 下关闭。

### 五、版本号

| 位置 | 3.13.0 | 3.14.0 |
| --- | --- | --- |
| `app/build.gradle.kts` | versionCode 23 / `3.13.0-offline` | versionCode **24** / `3.14.0-offline` |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`（`tmx-mapforge-desktop` 条目）、`desktop/tauri.conf.json` | `3.13.0` | `3.14.0` |
| `app.js` | `APP_VERSION='3.13.0'`、`PROJECT_FORMAT=3130` | `APP_VERSION='3.14.0'`、`PROJECT_FORMAT=3140` |
| `worker.js` / `smoke-test.mjs` / `MainActivity.kt` 注释 | 3.13.0 | 3.14.0 |

`PROJECT_FORMAT` 只在保存时写入、读取时不校验，所以 3.14.0 仍可读取所有旧版项目文件；项目载荷新增的 `nearResKeys` 字段，旧版读取时会忽略。

### 六、测试结果（本轮实际执行）

| 测试 | 结果 |
| --- | --- |
| `node --check`（`app.js`、`worker.js`、`shape-worker.js`、`terrain-shapes.js`、`desktop-bridge.js`） | 通过 |
| `node tools/near-res-tests/run_all.js`（TMX GID、CSV / gzip 往返、近家资源点距离与不重叠、对称分组、大地图性能、确定性） | 全部通过 |
| `node tools/smoke-test.mjs`（静态，共 13 项检查，其中新增 3 项 3.14.0 锚点） | 通过 |
| `python3 tools/orientation-tests/test_orientation.py` | 全部场景通过 |
| **`python3 tools/browser-tests/run.py`（新增，真实 Chromium，20 项断言）** | **最终版本连续 9 次全部通过**（见下方「测试中发现的自引入缺陷」） |
| 参数矩阵（8 组，含 40² / 50 人 / 非方形 + 对角对称）、11 种形态 × 2 组参数 | 无页面错误，出生点数量正确 |
| 导出 TMX → 重新导入；项目保存 → 刷新 → 恢复；分步编辑全流程 | 出生点 / 资源点逐点一致，无错误 |
| 大地图 1000×1000（改动前基线） | 约 19 秒，JS 堆约 51MB，体检约 4 秒（改动后未重复该项） |

复现：

```bash
pip install playwright && playwright install chromium
python3 tools/browser-tests/run.py        # 自动起静态服务器，无需手动启动
node tools/smoke-test.mjs
cd tools/near-res-tests && node run_all.js
```

### 七、限制与未验证项

- **Kotlin 分享代码未编译、未真机运行**：本环境没有 `kotlinc`，Gradle Wrapper 也无法联网下载。我逐项核对了所用 API（`ClipData.newRawUri`、`ClipData.addItem`、`Intent.putParcelableArrayListExtra`、`Intent.clipData`、`Intent.createChooser` 等均为标准 API），改动集中且不涉及已有逻辑，但**仍需在开发机上 `./gradlew assembleDebug` 编译并在 Android 10+ 真机上实际点一次「分享」**（含下载目录与 SAF 导出文件夹两种落点）。
- **Rust / Tauri 桌面端与 WASM 引擎没有改动**（除版本号外），也没有编译。PC 版没有「分享」按钮（它有「打开文件夹」）。
- **浏览器测试是桌面 Chromium**，不等价于 Android WebView / Tauri WebView；触屏手势（长按、双指缩放）、真机性能、系统返回键行为需真机复测。
- **引擎无法按种子复现同一张图**：引擎里高度 / 海洋 / 资源 / 出生点搜索大多使用无种子的 `thread_rng`，只有「地形形态」的形状可由种子复现。所以本轮**没有**做「配方码 / 复现码」这类会让用户误以为能复现整张图的功能。
- **测距**的步行距离在大地图上基于降采样网格（最大 420），精度约 ±`scale` 格；不可通行判定与体检一致（墙体、悬崖、水域），不考虑单位体积 / 载具类型。
- **密度提示**的 6000 格² / 人是经验值，不是游戏规则。
- **分享**：仅 Android 10+ 的下载目录与 SAF 导出文件夹支持；Android 9 及以下不显示按钮。
- **候选导出**沿用择优生成的 400×400 上限。
- **已观察但未处理**：默认参数生成的地图偶尔出现「有出生点与其他出生点陆路不通」的提示（引擎生成的随机地形，体检会如实标出）；这属于生成结果的随机性，不是程序错误，未做针对性修改。

### 八、改动文件清单

| 文件 | 修改内容 |
| --- | --- |
| `app/src/main/assets/app.js` | B1 / B2 / B3 / B6 修复；测距、历史收藏与重命名、候选导出、密度提示、分享按钮接入；`?debug` 钩子新增 `mutateTmx`、`measure`、`setMeasure`、`densityInfo`；版本 3.14.0 |
| `app/src/main/assets/index.html` | 抽屉关闭条、`no-map` 类、密度提示容器、测距按钮 |
| `app/src/main/assets/style.css` | 文件末尾新增「3.14.0 新增样式」一节（空状态、固定底栏、抽屉、密度提示、测距、历史收藏、候选导出、入场动效、减少动态效果） |
| `app/src/main/java/com/tmxmapforge/offline/MainActivity.kt` | 新增分享桥接 `resetShareList` / `canShare` / `shareSaved` 与 `addShareable`（共约 45 行）；导入 `ClipData`；头部注释 |
| `app/src/main/assets/worker.js` | 仅注释中的版本号 |
| `app/build.gradle.kts`、`desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json` | 版本号 |
| `tools/smoke-test.mjs` | 版本与新增锚点检查 |
| `tools/browser-tests/run.py`、`tools/browser-tests/README.md` | **新增**：真实浏览器回归测试 |
| `README.md` | 本节与头部摘要、构建 / 结构 / 版本号位置更新 |

### 九、发布前建议验证

1. 在装有 Android SDK 的机器上 `./gradlew assembleDebug`，确认 Kotlin 通过编译；安装到 Android 10+ 真机，验证导出后「分享」（下载目录 + SAF 文件夹）、导入、方向锁定、后台恢复、大地图内存。
2. 在装有 Rust stable + Tauri 依赖的机器上 `cargo check --manifest-path desktop/Cargo.toml` 与正式打包，验证 PC 版测距 / 历史收藏 / 候选导出（这些是前端功能，PC 版共用）。
3. 手机上实测测距的触屏手势：单击两点、按住拖线、点出生点吸附。
4. 本次交付是完整源码项目包，不包含未经验证的 APK / EXE 安装产物。

---

## 3.13.0 更新说明

### 一、全局版本号与项目兼容

- Android：`versionName = "3.13.0-offline"`，`versionCode = 23`，高于上一版 22，满足 Android 更新版本单调递增要求。
- PC：同步更新 `desktop/Cargo.toml`、`desktop/Cargo.lock` 的 `tmx-mapforge-desktop` 包条目和 `desktop/tauri.conf.json`。
- 前端：`APP_VERSION = '3.13.0'`；`PROJECT_FORMAT = 3130` 只作为新项目的元数据标记。没有改变旧项目的读取规则，也没有修改 TMX 格式、WASM 接口或地图载荷结构。

### 二、UI 动效与触屏体验

| 检查项 | 原先风险 / 体验问题 | 修复方式 |
| --- | --- | --- |
| 系统减少动态效果偏好 | 启动浮动、脉冲、按钮过渡等动画可能对易受动态效果影响的用户造成干扰 | 在样式末尾加入 `@media (prefers-reduced-motion: reduce)`，将动画和过渡时长降至近乎即时，并限制动画重复次数；不改变信息结构与状态提示 |
| 触屏 hover | 部分移动 WebView 会把 hover 样式保持到下一次触摸，按钮看起来像一直处于悬停状态 | 在 `(hover: none) and (pointer: coarse)` 下覆盖 hover 背景，保留轻量 active 按压反馈；桌面鼠标仍使用原 hover 效果 |
| 性能与维护 | 无需新增脚本或运行时依赖即可改善体验 | 采用 CSS 媒体查询实现，离线环境可用，不增加安装包体积中的第三方依赖 |

### 三、回归测试与构建结果

本轮实际执行：

1. `node --check app/src/main/assets/app.js`、`worker.js`、`shape-worker.js`、`tools/smoke-test.mjs`：语法检查通过。
2. `node tools/near-res-tests/run_all.js`：TMX 资源 GID、CSV / gzip 往返、近家资源点距离与不重叠、对称分组、大地图性能、确定性测试均通过。
3. `node tools/smoke-test.mjs`：**静态冒烟测试通过**，共验证首页与 JS/CSS/Worker/WASM 资源可通过本地 HTTP 加载、版本与关键控件存在、减少动态效果规则存在、路径穿越请求被拒绝。考虑到当前环境的 Chromium 无法正常退出，脚本已改为确定性的 Node 静态资源 / HTTP 测试，不再假装完成真实浏览器执行；浏览器交互仍需在桌面环境复测。
4. `./gradlew assembleDebug --no-daemon`：**未完成**。Gradle Wrapper 需要下载 Gradle 8.10.2，但执行环境无法解析 `services.gradle.org`（网络 DNS 不可用），所以并非编译器报告源码错误；仍需在具备网络或已缓存 Gradle / Android SDK 的开发机上构建验证。
5. Tauri / Rust 构建与 Android 真机交互测试未在本轮环境中完成。没有将未执行的检查描述为成功，也没有伪造 APK / 桌面安装包。

### 四、修改文件与理由

| 文件 | 修改内容 | 目的 |
| --- | --- | --- |
| `app/src/main/assets/app.js` | 更新前端版本 `3.13.0`、项目元数据标记 `3130` | 让界面 / 导出元数据反映当前版本，并维持版本号一致 |
| `app/src/main/assets/style.css` | 新增减少动态效果与触屏 hover 媒体查询 | 改善可访问性、移动端触控反馈和低干扰体验 |
| `app/build.gradle.kts` | Android versionCode `22 → 23`，versionName `3.12.0-offline → 3.13.0-offline` | 保证 Android 更新包可被识别为更高版本 |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json` | PC 版本统一更新到 `3.13.0` | 避免关于页、打包元数据和 Rust 包版本不一致 |
| `tools/smoke-test.mjs` | 改为不依赖浏览器的静态 HTTP 冒烟测试，覆盖关键 DOM 锚点、资源 MIME 与路径穿越保护 | 避免 headless 浏览器挂起导致测试无结果，同时清楚区分静态检查与真实浏览器测试 |
| `README.md` | 增加本轮思路、修改清单、测试结果与限制 | 方便后续维护者复核并复现测试 |

### 五、后续建议的发布前验证

- 在安装 Android SDK 的机器运行 `./gradlew assembleDebug` 与 `./gradlew test`，安装到 Android 11+ 真机，验证文件导入、SAF 导出、方向锁定、后台恢复及大地图内存压力。
- 在安装 Rust stable、系统 WebView 依赖与 Tauri CLI 的桌面环境执行 `cargo check --manifest-path desktop/Cargo.toml` 及正式打包。
- 在正常 Chrome / Edge 环境执行真实浏览器加载 / 交互测试，再手工验证快速生成、分步编辑、惊喜生成、历史恢复、地图体检、TMX / PNG / ZIP 导出。`node tools/smoke-test.mjs` 当前是静态 HTTP 冒烟测试，并不启动浏览器。
- 本次交付是完整源码项目包，不包含未经验证的 APK / EXE 安装产物。

---

## 3.12.0 更新说明

### 一、地图体检报告：从“看结果”到“可留档、可反馈”

**旧流程的问题**：地图体检结果只显示在临时弹窗里。关闭弹窗后，问题列表不方便复制到笔记、和队友分享，或在反馈缺陷时提供可复现的文字摘要。

**实现方式**：

1. 在体检弹窗增加「复制体检报告」操作，不改变原有的显示路线、显示领地图与关闭按钮。
2. 报告由当前 `analyzeMap()` 与 `doctorVerdicts()` 的同一份分析结果生成，包含版本、生成时间、地图尺寸、出生点数、资源点数、健康度、陆地 / 水域 / 墙体 / 孤岛比例，以及所有体检项的级别、标题与详细建议；避免二次分析造成报告与弹窗数据不一致。
3. 复制策略优先使用安全上下文中的 `navigator.clipboard.writeText()`；在旧 WebView 或不支持 Clipboard API 的环境中，回退到临时只读文本框和 `document.execCommand('copy')`。失败时给出可见提示，不会误报成功。
4. 报告末尾注明健康度属于辅助指标，不代表所有游戏版本、模组或实战策略下的绝对平衡，避免把启发式评分误读为保证。

### 二、第十一轮全局审查：修复测试工具的跨平台与挂起风险

| 检查项 | 发现的问题 | 修复方案 |
| --- | --- | --- |
| 静态测试服务器路径保护 | 原逻辑使用 `ROOT + '\\'` 判断目录边界，依赖 Windows 路径分隔符；Linux/macOS 上不适用 | 使用 `relative(ROOT, file)` 判断相对路径是否为 `..`、以 `.. + sep` 开头或为绝对路径，兼容各平台并阻止路径穿越 |
| 浏览器发现 | 只枚举 Windows Chrome / Edge 路径 | 增加常见 Linux Chromium / Chrome 和 macOS Chrome 路径，同时保留 `CHROME_PATH` 覆盖 |
| 浏览器进程退出 | headless 浏览器或 Worker 异常时，测试 Promise 可能永远等待 | 添加 30 秒超时、终止卡住的浏览器，并将其明确记录为测试失败 |
| 测试诊断 | 原输出无法区分测试未执行与浏览器挂起 | 超时会给出明确失败原因，并保留标准输出 / 标准错误摘要供排查 |

**边界说明**：路径检查是测试服务器的本地文件访问保护，不是对外开放的生产 HTTP 服务。冒烟测试依赖可正常运行的 Chrome / Chromium；若当前运行环境的浏览器本身无法启动或退出，测试应报告失败，而不能被解读为应用通过。

### 三、版本号与兼容性

- Android：`versionName = "3.12.0-offline"`，`versionCode = 22`（相对上一版 21 单调递增）。
- PC：同步更新 `desktop/Cargo.toml`、`desktop/Cargo.lock` 中应用包的版本与 `desktop/tauri.conf.json`。
- 前端：`APP_VERSION = '3.12.0'`，项目保存格式标记更新为 `3120`。该标记目前只用于写入元数据，读取路径不强制拒绝旧项目，旧项目兼容逻辑保持不变。
- 不修改 TMX 数据布局、WASM 导出接口或现有项目载荷结构；新增体检报告只读取当前分析结果。

### 四、验证记录与限制

本轮执行了以下检查：

1. `node --check` 检查 `app.js`、`desktop-bridge.js`、`shape-worker.js`、`terrain-shapes.js`、`worker.js` 与 `tools/smoke-test.mjs` 的 JavaScript 语法。
2. `node tools/near-res-tests/run_all.js`：TMX 资源 GID 与压缩往返、近家资源点布局、距离与间隔、对称分组、大地图性能、确定性测试全部通过。
3. 尝试执行 `node tools/smoke-test.mjs`。当前容器中的 Chromium 即使打开 `about:blank` 也无法在超时时间内退出，故浏览器冒烟测试**未通过 / 无法完成**；脚本已能将这种情况报告为失败而非无限挂起。这不是应用已通过浏览器运行验证的证据。
4. 当前环境没有可用的 Cargo 工具链；Android Gradle Wrapper 在此环境中不可直接执行（且未配置 Android SDK），因此未完成 `assembleDebug`、Tauri 构建或真机安装验证。请在安装 Android SDK / Rust 工具链的开发机上执行对应构建与设备测试。

### 五、本轮修改文件

| 文件 | 修改 |
| --- | --- |
| `app/src/main/assets/app.js` | 更新前端版本与项目格式标记；新增体检报告文本整理与复制、失败回退与提示；支持操作按钮的语义样式类 |
| `app/src/main/assets/style.css` | 为体检报告操作增加主题色层次、悬停反馈，并在减少动态效果设置下关闭过渡 |
| `app/src/main/assets/worker.js` | 更新版本注释 |
| `app/build.gradle.kts` | Android 版本升级至 `3.12.0-offline` / versionCode 22 |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json` | PC 应用版本升级至 3.12.0 |
| `tools/smoke-test.mjs` | 修复路径边界判断、补充跨平台浏览器路径、加入 30 秒超时与错误诊断 |
| `README.md` | 补充本轮修复原因、实现方式、测试结果、版本信息与已知限制 |

---

## 3.11.0 更新说明

> 本节是本轮（3.11.0）的完整改动记录，沿用前几轮做法：写在最前面，不改动下面已有章节的编号与锚点。

### 一、缺陷修复（第十轮全局审查）

| # | 问题 | 原因 | 修复 |
| --- | --- | --- | --- |
| 1 | 删除近家资源点后点「撤销」，资源点虽然重新显示，但后续出生点 / 资源点仍可能落在它上面 | `removeNearSpawnResourceAt()` 的撤销闭包只还原了 `resource_positions` / `nearResKeys` / `S.lastTmx`，没有还原 `items_matrix`（占用矩阵）与 `meta.num_resource_pulls`。撤销后该资源点被判定为“空位”，新点可与它重叠 | 删除前为 `items_matrix` 复制快照、记录 `num_resource_pulls`；删除时同步修正统计；撤销时整体还原矩阵与统计，保证与画布、TMX 一致 |
| 2 | `autoApplyNearSpawnResources()` 调用不存在的 `updateSummary()`（死代码） | 早期接口遗留，靠可选链才不报错，没有任何实际作用 | 移除，统一走 `scheduleRender()` |

### 二、新功能：惊喜生成

**动机**：参数很多（尺寸、模板、人数、对称、形态、资源……），新用户常不知道从哪下手；老用户有时也只想“随便来一张”找灵感。

**设计**：

- 主操作区「生成地图 / 择优 ×N」旁新增「惊喜」按钮，点击后：
  1. 从常用尺寸预设 `80 / 120 / 160 / 256 / 400` 里随机取一个（正方形）；
  2. 约 45% 概率使用「经典」海岸线算法，其余随机选一套地形形态；
  3. 选到形态时，自动套用该形态推荐的贴图主题 / 高度 / 海洋 / 对称（保证观感自洽），并随机陆地比例与山地强度；
  4. 经典形态则随机地形模板、高度层级（5～12）、海洋层级（0～4）、对称方式（6 选 1）；
  5. 人数从 `1v1` ～ `25v25` 随机，资源数量按人数的 0.8～2.4 倍随机；
  6. 参数回填并高亮提示后直接调用现有 `generate()`——因此「重新生成保护」「生成前自动备份」等既有安全机制全部继续生效；
  7. Toast 显示本次“惊喜配方”，生成结果自动进入版本历史。
- 不新增引擎接口、不改 WASM：随机逻辑全部在 JS 侧完成，生成仍走原有 `quick_generate` / 形态流水线。

### 三、新功能：版本历史快照

**动机**：此前只有“自动保存草稿（1 个槽）”和“上一张地图（1 个槽）”，连续试生成多张时，较早的满意结果会被覆盖、难以找回。

**设计**：

- 存储：IndexedDB 单键 `tmx_history_v1`，值为结构化克隆数组，最多 10 条；TMX 以 `Uint8Array` 原样保存（不经 Base64），缩略图为 160px 的 PNG dataURL。
- 每条快照记录：ID、时间、地图名、尺寸、出生点数、缩略图、来源标签、完整项目载荷（参数 + TMX + 出生点 + 队伍 + 多边形 + 形态）。
- 自动记录：`生成地图`、`择优采用`、`导入 TMX` 成功后各写入一条（失败仅记日志，不打断主流程）。
- 手动记录：项目卡片新增「保存快照」按钮。
- 查看与恢复：项目卡片新增「历史版本」按钮，打开面板后逐行展示缩略图 + 名称 + 尺寸 / 人数 / 时间；「恢复」走与“恢复项目”完全相同的 `restoreProject()` 路径，恢复前自动把当前地图备份到「上一张地图」；支持单条删除与「清空全部」。

### 四、UI / 动效打磨

- 惊喜按钮：主题色描边 + 骰子图标，点击时骰子旋转一圈，悬停轻微倾斜放大，带与「择优」一致的流动高光；窄屏自动隐藏文字只留图标。
- 历史面板：列表逐行滑入，缩略图最近邻采样（像素风），悬停整行微抬升。
- 全部新增动效都位于 `prefers-reduced-motion: reduce` 的关闭清单中；颜色全部走主题变量（深空 / 青岚 / 亮白通用），并为不支持 `color-mix()` 的旧 WebView 保留了现有回退机制。

### 五、测试方式（如实说明）

本环境有 Node 24 / Python 3.14 / 本机 Chrome，但**没有 Android SDK、真机或 Rust 工具链**，因此：

1. **语法与静态检查**：全部前端 JS（`app.js` / `worker.js` / `shape-worker.js` / `terrain-shapes.js` / `desktop-bridge.js`）通过 `node --check`。
2. **回归测试**：`node tools/near-res-tests/run_all.js` 全部通过（TMX 往返、资源池 GID、距离约束、6 种对称、大地图性能、确定性）。
3. **新增无头浏览器冒烟测试**：`node tools/smoke-test.mjs` 用本机 Chrome/Edge headless 启动本地静态服务，加载真实 `index.html + app.js + worker.js + WASM` 并推进虚拟时间，验证：版本徽标更新为 `v3.11.0`、「惊喜 / 历史」控件存在、启动屏完成隐藏、运行时进入就绪状态、无未捕获异常。**局限**：只覆盖“能启动到可用状态”，不代替真机 / Playwright 的交互式可视回归。
4. **未覆盖**：真机安装运行、屏幕方向冷启动、不同厂商 ROM、SAF 文件夹选择器、PC 版 Tauri 构建（本轮 PC 宿主代码未改动，仅版本号）。建议在具备条件的机器上执行 `./gradlew assembleDebug` 并在真机验证「惊喜生成 → 历史恢复」这条新链路。

### 六、改动文件一览

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 近家资源点撤销缺陷修复、移除失效调用；新增「惊喜生成」与「版本历史快照」模块、相关绑定与调试暴露；`APP_VERSION = '3.11.0'`、`PROJECT_FORMAT = 3110` |
| `app/src/main/assets/index.html` | 生成行新增「惊喜」按钮；项目卡片新增「保存快照 / 历史版本」 |
| `app/src/main/assets/style.css` | 3.11.0 增补分节：惊喜按钮、历史面板、响应式与减少动态效果 |
| `app/src/main/assets/worker.js` | 仅版本注释更新（逻辑不变） |
| `app/build.gradle.kts` | versionCode 20 → 21，versionName `3.11.0-offline` |
| `tools/smoke-test.mjs` | 新增：无头浏览器启动冒烟测试 |

---

> **3.10.0 做了四件事**
> 1. **修复屏幕方向锁定不能持久化（核心）**：锁定竖屏 / 横屏后退出重开，现在会保持上次锁定的方向，并且从启动第一帧起就是正确方向（旧版重开后锁住的是「启动时手机恰好的方向」）。顶栏方向按钮升级为「自动旋转 / 锁定竖屏 / 锁定横屏 / 锁定当前方向」菜单。详见[《3.10.0 更新说明》](#3100-更新说明)。
> 2. **第九轮全局审查**：除方向问题外，另修复 6 项缺陷（偏好设置切后台丢失、3 处 `hidden` 属性失效、旋转后视图中心漂移、横屏手机落入桌面布局、底部按钮文字被裁切、屏幕常亮桥接被高频调用）。
> 3. **UI / 动效升级**：方向菜单弹出动画、按钮弹性按压反馈、卡片展开强调、Toast 状态色条、旋转淡入过渡、横屏紧凑布局等；全部遵循「减少动态效果」系统设置。
> 4. **版本号**：Android `3.10.0-offline`（versionCode 20）、PC `3.10.0`（Cargo.toml / Cargo.lock / tauri.conf.json）、前端 `APP_VERSION = '3.10.0'`。

> 上一版（3.9.0）的说明原样保留在 3.10.0 一节之后。

---

## 3.10.0 更新说明

> 本节是本轮（3.10.0）的完整改动记录，与 3.9.0 的做法一致：写在最前面，不改动下面已有章节的编号与锚点。

### 一、问题：屏幕方向锁定为什么不能持久化

**现象**：在 App 里锁定横屏，退出后竖着拿手机重新打开，界面变成了竖屏并且被锁在竖屏；反之亦然。打开时还会先按手机姿态转一次屏，过一两秒才「锁定」。

**排查过程**（按数据流从存储到生效逐段核对）：

| 环节 | 3.9.0 的实现 | 问题 |
| --- | --- | --- |
| 网页按钮 | 开关式，`S.orientLocked = !S.orientLocked` | 只有「锁 / 不锁」两态，不知道锁的是哪个方向 |
| 网页存储 | `localStorage` 里 `orient: true`，且经过 400ms 防抖写入 | 存的是布尔值；防抖期间切后台会丢 |
| 原生接口 | `setOrientationLock(true)` → `SCREEN_ORIENTATION_LOCKED` | 该常量含义是「锁定为**此刻**的方向」，原生不记录是竖还是横 |
| 原生存储 | 无 | 原生层完全没有持久化 |
| Manifest | `android:screenOrientation="fullSensor"` | 冷启动永远先按重力感应显示 |
| 启动恢复 | 网页 `boot()` 读到 `orient: true` 后再调一次 `setOrientationLock(true)` | 这时锁住的是「启动瞬间手机的姿态」 |

**根因**：「锁定了哪个方向」这个信息从来没有被保存过。持久化的只是「锁了」这个布尔值，而恢复时用的 `SCREEN_ORIENTATION_LOCKED` 又是「锁定为当前方向」，于是重启后锁住的方向完全取决于用户打开 App 时怎么拿手机。另外恢复动作要等 WebView 加载、WASM 引擎初始化前的 `boot()` 执行，所以启动时会先转屏、再锁定。

### 二、修复思路与实现

**设计原则**：方向是**窗口级**状态，应该由能最早生效、最可靠持久化的一层负责——也就是原生 Activity，而不是网页。网页只负责显示与发起修改。

**原生层（`MainActivity.kt`）**

1. **以原生 SharedPreferences 为唯一可信来源**：新增独立的 `ui` 偏好文件，键 `orientation_mode`，值为 `auto` / `portrait` / `landscape`。与导出偏好（`export` 文件）分开，互不影响。写入用 `apply()`：异步落盘，而系统在 `onPause` / `onStop` 时会等待挂起的写入完成（`QueuedWork`），所以划掉后台也不会丢。
2. **在 `onCreate()` 创建任何视图之前恢复方向**：`super.onCreate()` 之后第一件事就是 `applyOrientationMode(loadOrientationMode())`，冷启动第一帧就是上次锁定的方向，不再等网页。
3. **不再使用 `SCREEN_ORIENTATION_LOCKED`**：「锁定当前方向」在原生层通过 `resources.configuration.orientation`（未定义时按窗口宽高判断）解析成具体的 `portrait` / `landscape` 再保存，保存下来的永远是一个明确的方向。
4. **方向常量的选择**：
   - 竖屏 → `SCREEN_ORIENTATION_PORTRAIT`：固定正向竖屏，避免手机倒拿时界面倒置；
   - 横屏 → `SCREEN_ORIENTATION_SENSOR_LANDSCAPE`：锁定在横屏，但左右两个横向仍随重力翻转——用户下次不管朝哪边横着拿，画面都是正的（如果用固定的 `LANDSCAPE`，反方向拿手机会看到倒置的界面）；
   - 自动 → `SCREEN_ORIENTATION_FULL_SENSOR`：与 Manifest 一致。
   `applyOrientationMode()` 只在目标值与当前值不同时才赋值，避免无意义的配置变更。
5. **桥接接口**：
   - `getOrientationMode()` → `{"mode":…,"stored":true|false,"current":"portrait|landscape"}`，`stored` 用于区分「用户从未设置过」与「设置为自动」，供网页做版本迁移；
   - `setOrientationMode(mode)`：`mode` 可为 `auto` / `portrait` / `landscape` / `current`，在 UI 线程上解析、保存、生效，然后经 `window.__onOrientationMode(mode)` 把**实际生效**的模式回传网页；
   - 保留旧接口 `setOrientationLock(Boolean)` 并改为转调新接口（`true` → `current`，`false` → `auto`），兼容旧前端。
6. **天然覆盖的重建场景**：Manifest 的 `configChanges` 已包含 `orientation|screenSize|uiMode|…`，旋转和深浅色切换不会重建 Activity；进程被回收后重建、WebView 渲染进程崩溃后重建（3.2.0 的 `recoverFromRendererCrash`）都会重新走 `onCreate` 或保持 Activity 不变，方向都不会丢。

**网页层（`app.js`）**

1. **启动时只读、不写**：`initOrientation()` 调 `getOrientationMode()`，原生已保存（`stored: true`）就直接以原生为准显示，**不调用任何锁定接口**。这是避免旧 bug 重现的关键——如果启动时还去「锁一次」，在 Activity 尚未完成旋转的瞬间读到的「当前方向」可能是错的，会把正确的保存值覆盖掉。
2. **三条兜底分支**（按优先级）：
   - 原生无记录、但网页备份里有明确方向（例如用户清除过原生数据）→ 用网页备份恢复；
   - 原生无记录、网页只有 3.9.0 的 `orient: true` → **一次性迁移**：按此刻方向锁定（`current`），之后由原生持久化。3.9.0 没存过方向，这是唯一能做的合理迁移；
   - 都没有 → 自动旋转。
3. **网页侧备份**：偏好里新增 `orientMode`（字符串），保留 `orient`（布尔）以便降级回旧版时不出错。原生回调后立即 `savePrefs()`，不走 400ms 防抖。
4. **交互**：顶栏按钮从开关改为菜单（自动旋转 / 锁定竖屏 / 锁定横屏 / 锁定当前方向），当前项带对勾；明确的方向先乐观更新界面，「锁定当前方向」等原生回调后再更新。成功后提示「已锁定横屏，下次打开会保持此方向」，让用户明确知道它会被记住。菜单支持点击外部关闭、`Esc` 关闭、Android 返回键关闭（接入 `__onAndroidBack`）、窗口尺寸变化时自动关闭。
5. **PC 版 / 浏览器**：检测不到 `AndroidBridge.setOrientationMode` 时隐藏整个方向控件（PC 版原本就用 `.is-desktop` 隐藏，现在改为隐藏外层容器，菜单一并隐藏）。

**会不会还有残留的启动转屏**：Android 的启动窗口（Starting Window）是在 Activity 代码运行之前由系统按 Manifest 的 `fullSensor` 绘制的，所以「锁定横屏 + 竖着拿手机冷启动」时，极短的启动窗口阶段仍可能按竖屏显示，进入 `onCreate` 后立即转为横屏。这是系统机制，无法在不放弃「自动旋转」选项的前提下从 Manifest 层面消除；与旧版「等网页加载完才锁」相比，转屏时机已经提前到了最早可能的时刻。

### 三、第九轮全局审查：其余修复

| # | 问题 | 原因 | 修复 |
| --- | --- | --- | --- |
| 1 | 修改设置后很快切到后台 / 关闭 PC 窗口，设置丢失 | 所有偏好经 400ms 防抖写入，`__onAppPause`（Android `onPause`、PC 关闭前）只保存项目、不处理挂起的偏好写入 | 新增 `flushPrefs()`：在 `__onAppPause`、`visibilitychange`（隐藏）、`pagehide` 时立即落盘挂起的写入 |
| 2 | 「经典」形态下仍显示一个空白预览框和「—」标题 | 浏览器默认的 `[hidden]{display:none}` 优先级极低，被 `.shape-detail{display:grid}` 覆盖 | 全局 `[hidden]{display:none!important}`。用 Playwright 扫描「有 hidden 属性但仍可见」的元素，共发现 3 处，一并修复（见下两行） |
| 3 | 还没有地图时就显示「槽位映射」徽标 | 同上，`#slotBadge` 的 `display:flex` 覆盖了 `hidden` | 同上 |
| 4 | PC 版 / 浏览器里显示 Android 专属的「导出位置」行，按钮点了没反应 | 同上，`#exportLocRow` 的 `display:grid` 覆盖了 `hidden` | 同上；修复后已验证 Android 环境下该行仍正常显示 |
| 5 | 旋转屏幕 / 改变窗口大小后，未「适应画布」时原来屏幕中央的内容跑偏甚至移出画面 | 视图偏移以画布左上角为锚点，尺寸变化时不做补偿 | 记录上次画布尺寸，非适应模式下按尺寸差的一半平移，保持画布中心对应的地图位置不变 |
| 6 | 横屏手机（宽 > 900px、高 ≤ 500px，如 412×915 的 20:9 手机）落入桌面布局：58px 顶栏 + 360px 侧栏，底部按钮折成 3 行，操作区占掉侧栏一半以上高度 | 响应式断点只按宽度（`max-width:900px`）区分手机，没考虑横屏手机的宽度 | 新增 `(orientation:landscape) and (max-height:500px)` 断点：46px 顶栏、320px 侧栏、紧凑卡片 / 操作区 / 画布浮层；横屏抽屉宽度不超过屏幕 60%。锁定横屏后这是主要使用场景，所以与方向修复一起处理 |
| 7 | 底部「导出 TMX+小地图」按钮文字被裁切：360 / 390px 宽的手机上需要约 120px、只分到 86～113px，文字被直接截掉（连省略号都没有）；PC 1366px 时「恢复默认」「导出…」各折成两行 | 3.8.0 的 `#exportZipQuick` / `#saveAsBtn` 用 ID 选择器设了较大内边距，优先级高于通用按钮规则，挤占了导出按钮的宽度 | 分 ≤650px / ≥651px / 横屏三档收紧字号与内边距（用同等优先级的 ID 选择器覆盖），单行显示；极窄屏（320px）兜底省略号 + `title` 完整提示。用「文字实际渲染宽度 vs 按钮内容区宽度」在 10 种尺寸 × 4 种 DPR 下逐一实测，无一截断 |
| 8 | 生成大地图时，屏幕常亮桥接被高频调用 | `busy()` 每次进度更新都会调用 `setKeepScreenOn`，每次都跨线程投递到 UI 线程 | 网页侧和原生侧都改为「状态变化时才调用」；渲染进程崩溃重建时重置原生侧状态 |

### 四、UI / 动效升级

原则：只做能改善可用性或反馈感的动效；不加无限循环的重绘型动画（曾考虑给主按钮加呼吸光晕，因为会让吸底操作区每帧重绘、手机上耗电，最终没有采用）；全部颜色走主题变量，深空 / 青岚 / 亮白三套主题通用。

- **方向按钮**：三种状态三种图标（旋转箭头 / 竖屏手机加锁 / 横屏手机加锁），切换时旋转缩放过渡；锁定时右上角出现绿色小圆点。
- **方向菜单**：从按钮位置以弹性曲线弹出（`transform-origin` 对准按钮），菜单项依次滑入，当前项带对勾动画；底部说明「设置保存在本机，下次打开自动保持」。
- **旋转过渡**：屏幕方向改变时，画布与顶栏有 0.4 秒的淡入缩放，掩盖 WebView 重排瞬间的闪动。
- **顶栏**：底部一条主题色渐变光带；顶栏层级提高到画布浮层之上，菜单不会被缩放按钮列 / 悬浮按钮盖住；Logo 悬停轻微旋转。
- **按钮**：弹性按压反馈（spring 曲线）、主按钮悬停光晕增强、禁用态去饱和。
- **卡片**：展开时左侧标识条拉长、标题变为主文字色；折叠 / 展开时内容带轻微位移。
- **输入框**：悬停描边提示、聚焦光晕加深。
- **Toast**：弹性入场，左侧加状态色条（成功 / 警告 / 错误）。
- **画布浮层**：缩放按钮列、工具栏悬停时边框提亮、阴影加深。
- **无障碍与兼容**：方向菜单使用 `role="menu"` / `menuitemradio` / `aria-checked` / `aria-expanded`，打开时焦点移到当前项；所有新动画在「减少动态效果」系统设置下关闭；不支持 `color-mix()` 的旧 WebView（Chrome < 111）有纯色回退。

### 五、测试方式（如实说明）

本轮容器内有 Chromium（Playwright），但**没有 Android SDK、真机或 Rust 工具链**，因此：

1. **原生代码：真实 Kotlin 编译类型检查**。下载与项目同版本的官方 Kotlin 编译器 2.0.21，以真实的 Android 35 `android.jar` 为平台 API，androidx 部分用按实际签名手写的最小存根，编译 `MainActivity.kt` 0 错误；并检查生成的字节码中桥接方法带有 `@JavascriptInterface` 注解。方法与存根见 `tools/android-typecheck/`。**局限**：存根只保证签名对得上，未经 Gradle 正式构建与真机运行。
2. **方向持久化：浏览器端模拟原生的自动化测试**。在 Chromium 中加载真实前端（含真实 WASM 引擎），注入一个模拟原生 SharedPreferences 行为的 `AndroidBridge`，覆盖 8 个场景，全部通过：首次安装、选择横屏、**重启后保持横屏且不重新锁定**（核心断言）、原生与网页备份冲突时以原生为准、从 3.9.0 迁移、锁定当前方向、恢复自动旋转、PC / 浏览器隐藏控件。脚本：`tools/orientation-tests/test_orientation.py`。**局限**：「原生侧真的按保存值转屏」这一步由 Kotlin 代码保证，但未在真机上观察。
3. **布局**：360 / 390 / 412 / 700 / 851×393 / 915×412 / 1024 / 1280 / 1366 / 1600 共 10 种尺寸 × DPR 1 / 1.5 / 2 / 3，逐一检查按钮文字是否截断、`hidden` 是否生效，并人工查看了竖屏抽屉、竖屏方向菜单、宽 / 窄横屏、PC 布局截图。
4. **回归**：3.9.0 的近家资源点测试（`tools/near-res-tests/`，距离约束、6 种对称、大地图性能、TMX 往返、确定性）在本轮改动后重跑全部通过；全部 JS 通过 `node --check`；`style.css` 经 css-tree 解析 0 错误；`tauri.conf.json` JSON 合法。
5. **未覆盖**：真机安装运行（尤其是冷启动转屏时机、不同厂商 ROM 的方向策略、折叠屏 / 平板分屏下系统忽略方向请求的情况）、PC 版 Tauri 构建（本轮 PC 端只改了版本号，宿主代码无改动）。建议在具备条件的机器上执行 `./gradlew assembleDebug` 并在真机验证「锁定横屏 → 竖着拿手机重新打开」这一核心场景。

### 六、改动文件一览

| 文件 | 改动 |
| --- | --- |
| `app/src/main/java/.../MainActivity.kt` | 方向持久化（SharedPreferences）、`onCreate` 提前恢复、新桥接接口、屏幕常亮去重 |
| `app/src/main/assets/app.js` | 方向模块重写、偏好立即落盘、旋转保持视图中心、旋转过渡、忙碌状态去重、版本号 |
| `app/src/main/assets/index.html` | 方向按钮三态图标 + 方向菜单；导出按钮 `title` |
| `app/src/main/assets/style.css` | 3.10.0 增补分节（方向菜单、动效升级、横屏布局、`hidden` 修复、按钮单行化） |
| `app/src/main/assets/worker.js` | 仅版本注释 |
| `app/build.gradle.kts` | versionCode 19 → 20，versionName `3.10.0-offline` |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json` | 版本 `3.10.0` |
| `tools/orientation-tests/`、`tools/android-typecheck/` | 新增：本轮使用的测试脚本与类型检查存根 |

---

## 3.9.0 更新说明

> **3.9.0 做了三件事**
> 1. **近家资源点**：无论地图多大、出生点多少、是否对称/怎么对称，生成或完成地图后自动在每个出生点周边 **10～20 格直线距离**内补足 **≥2 个**陆路可达、不压墙/悬崖的资源点；严格按出生点的真实对称关系镜像（不是假设某个全局对称模式），数量 / 距离范围可调，支持导入地图手动补齐、单点删除 + 撤销、画布「近家圈」图层。详见下方新增的[《3.9.0 更新说明》](#390-更新说明)。
> 2. **第八轮全局审查**：修复 3 项问题，其中 1 项是本轮新功能引入前就已存在、本次顺带发现并修复的缺陷（`itemTileInfo()` 解析内嵌瓦片集时被自闭合 `<tile>` 标签误导，资源池瓦片 GID 识别错位）。
> 3. **测试方式说明**：本轮在容器内没有浏览器环境，无法像展示的那样跑真实的 Android/PC 应用或 WASM 引擎；改为把新增的纯逻辑函数原样抽取出来，用 Node.js 对照项目自带的真实 TMX 模板文件做了一组自动化测试（距离约束、6 种对称关系下的镜像正确性、大地图性能、TMX 读写往返、确定性等），测试脚本随项目一并提供，细节见下方说明，不夸大为「已在真机 / 真实引擎上完整回归」。

> 本节是本轮（3.9.0）的完整改动记录，写在最前面、不占用下面原有的章节编号，避免打乱已有的目录锚点。下面「## 目录」开始的 1～12 节是 3.8.0 及更早版本的内容，原样保留。

### 一、近家资源点：需求、设计与取舍

**需求**：不管生成的地图多大、出生点多少、用哪种对称方式（或不对称），每个出生点周边 10～20 格直线距离内，都要有 ≥2 个「可用」的资源点——可用指：在陆地上、不压墙线/悬崖、单位能沿陆路走到（不是隔着海或没有坡道的孤立高地）。

**为什么不直接多次调用引擎的 `place_resource_manual`**：实测过，引擎每次调用都会把地形/墙体/高度/物品/单位/多边形深度 6 张整图矩阵完整传回主线程：

| 地图尺寸 | 放 1 个资源点耗时（实测） |
| --- | --- |
| 160×160 | 约 56 ms |
| 400×400 | 约 484 ms |

耗时随面积线性增长。按这个量级估算，2000×2000、50 个出生点各放 2 个资源点，调用上百次，累计会到几分钟级别，而且容器里没有 Rust 工具链，没法改引擎内部实现来避免每次整图回传。所以资源点的选址、对称镜像、合法性判定全部放在 JS 侧完成，只有两处会碰引擎/TMX：

1. 规划结果直接写回 `S.snapshot.resource_positions` 和 `items_matrix`（画布、小地图、公平度、体检、分享海报都读这两样，因此全部自动生效，不需要逐个适配）。
2. 导出前（或地图完成的同一时刻）把新增点按资源池瓦片的 3×3 GID 块写进当前 TMX 的 `Items` 图层（`patchTmxItems`），与「出生点完全由 JS 管理、导出前补丁 `Units` 图层」是完全同一套思路（`patchTmxUnits`），复用同一套图层读写辅助函数（见下面重构部分）。

**合法性判定**：复用了出生点合法性 `spawnCellValid` 已经验证过的几条规则（而不是另起一套新标准）——中心 3×3 必须是陆地（与引擎自身「资源点/指挥中心占 3×3，判定半径按 1」的约定一致，写在 `original-rust-map-gen/src/pipeline.rs` 的注释里），半径 2 内不能有墙线/悬崖，半径 2 内不能与已有的资源点/出生点重叠。

**可达性**：以出生点为起点，在「出生点周边 ±(距离上限+2) 格」的局部包围盒内做一次 BFS（不是整张地图 BFS），确认候选点陆路可达，避免出现「直线距离达标、但隔着水或者要翻悬崖才能到」的情况。局部 BFS 是这个功能能在 2000×2000 地图上做到毫秒级响应的关键——见下面测试记录里的实测数字。

**对称镜像**：没有依赖「当前对称模式」这个全局设置本身去分组出生点，而是直接在出生点的真实坐标上两两测试 5 种翻转（水平 / 垂直 / 主对角线 / 副对角线 / 双轴）是否正好互为镜像，命中的分到同一组，并记下具体是哪种翻转关系。这样做的好处：不管地图是用哪种对称模式生成的、还是导入后手动挪过出生点、还是奇数人数导致有一个点配不上对，分组都是按「出生点实际的几何关系」来的，而不是假设每个点都严格符合某个全局模式。配不上对的出生点独立成组，单独规划，不影响其它出生点。

对同一组内除「主」出生点以外的成员，直接把主出生点选中的资源点坐标套用检测到的翻转公式，得到镜像坐标；镜像坐标仍会过一遍合法性校验（地形理论上对称，但手改过的地图、浮点边界等情况仍可能不对称），校验不过的那一个点单独退回独立选址，不影响这一组里其它已经镜像成功的点，保证数量优先。

**分档与随机性**：选址时优先级是「先凑够数量」：

- A 档（严格）：陆路可达 + 离其它出生点 ≥6 格；
- 不够时放宽到 B 档：去掉可达性限制（仍要求地形/墙体合法）；
- 还不够则放宽到 C 档：再去掉「离其它出生点 ≥6 格」的限制。

候选格先按到出生点的直线距离从近到远排列，再用「出生点坐标」播种的确定性伪随机数（mulberry32）在相邻的小窗口内打乱顺序——这样同样的出生点/地形，重复执行结果完全一致（撤销后重做能复现），同时避免每次都死板地贴着同一个角落选点。体检面板新增了一条「近家资源点」检查项，统计每个出生点周边数量是否达标。

**接入位置**：所有经过 `applyEngineResult()` 这个统一收口函数、并带回 TMX 字节的生成流程都会自动触发——快速生成、大地图分步生成、地形形态、分步编辑的「完成地图」、导出前的「重新生成并导出」。择优生成的每一张候选在打分前也会先规划一次（否则候选阶段看到的资源分配分数和采用后的实际结果对不上），只有用户最终选中的那一张会把新增点写回 TMX，其余候选直接丢弃、不做多余的写入。已经完成过一次的地图如果又回到「资源点」步骤做了手动放置/随机/撤销/清空，会静默重新补齐一次（不弹提示），避免这些操作各自从引擎拿回一份不认识近家资源点的全新快照时把它们悄悄冲掉。导入的地图不会自动触发（避免覆盖导入者的地图意图），改为出生点控制台里的「补齐近家资源」按钮手动执行。

删除单个近家资源点不经过引擎（引擎根本不知道这些点存在，`remove_resource_manual` 对它们无效），直接改快照 + 回写 TMX，通过 Toast 自带的操作按钮提供「撤销」，没有接入全局撤销栈（避免为这一个小功能牵动已经很复杂、历史上出过好几次 bug 的全局历史记录逻辑）。

**已知的架构局限（如实说明，不回避）**：引擎（Rust/WASM）的内部状态完全不知道近家资源点的存在。如果用户在近家资源点生成之后，又用分步编辑里的「资源点」步骤手动点击放置、或点「随机」，引擎按它自己内部的物品矩阵做合法性判定时不会避开这些点——多数情况下因为地图已经按最新快照刷新过 `items_matrix`，正常引擎流程一般不会重叠，但这不是一个被严格证明过、对任意输入都成立的保证。真的出现这种情况，可以长按删除后重新放置，或者再点一次「补齐近家资源」重新收敛。

### 二、第八轮全局审查：3 个问题

| # | 问题 | 根因 | 影响 | 修复 |
| --- | --- | --- | --- | --- |
| 1 | 体检 / 领地 / 接敌路线三处缓存（`docCache` / `terrCache` / `routeCache`）在资源点变化后不刷新 | 三处缓存都用 `analysisSig()` 的返回值判断要不要重算；这个签名只覆盖「快照对象引用 + 悬崖 + 出生点坐标/队伍」，不含资源点。`snapId()` 是按**对象引用**分配 id 的 WeakMap，只要还是同一个快照对象，id 就不变。此前资源点的变化总是伴随引擎返回一个全新的快照对象（id 自然会变），这条缝从 3.6.0 体检上线起就一直在，只是没有代码路径会在**不换对象**的前提下改资源点，所以没暴露过。本版「近家资源点」恰好就是这种改法：原地往 `s.resource_positions` 里加点，不换快照对象引用 | 不修的话，生成地图后体检/领地/路线面板会一直显示近家资源点加入之前的旧结果 | `analysisSig()` 加入资源点数量 + 坐标签名，三处缓存共用同一个函数，一次修复 |
| 2 | Android 自定义导出文件夹授权失效、自动回退到下载目录后，提示的保存位置仍是失效的自定义文件夹名 | `saveFile()` 里 `where` 字段此前由请求时的 `target` 参数（只代表「想保存到哪里」）和 `ExportLoc.folder.set`（这个标志要等原生层经 `runOnUiThread` 异步回传的 `notifyFolder()` 通知才会更新）共同猜出来，和这次 `finishSave()` 的同步返回值谁先到达、谁后到达没有任何保证——常见顺序是 `finishSave()` 先返回「成功」，网页按「文件夹仍然有效」的假设提示了保存位置，「文件夹已失效」的通知才姗姗来迟 | 文件其实已经存到了下载目录，Toast 却告诉用户存到了（已经无法访问的）自定义文件夹，容易让人去错的地方找文件 | `MainActivity.kt` 的 `finishSave()` 现在把实际落点编码进同步返回值（`"ok:<name>\|tree"` / `"ok:<name>\|downloads"` / `"ok:<name>\|downloads:fallback"`），`app.js` 直接解析这个后缀，不再依赖那条有竞态的异步通知；没有后缀时（兼容理论上还没升级的旧原生层）退回旧逻辑 |
| 3 | `itemTileInfo()` 解析内嵌瓦片集时，资源池瓦片 GID 识别错位 | 这是写本轮新功能时顺带发现的**老问题**，3.8.0 就存在：该函数自己写了一条正则 `/<tile\b[^>]*\bid="(\d+)"[^>]*>([\s\S]*?)<\/tile>/g` 去扫 `<tile>` 元素，没有处理「自闭合的 `<tile id=".." ... />`」——本工具内置瓦片集里资源池前面恰好有几个这种自闭合标签（只带 `terrain` 属性）。这条正则遇到自闭合标签不会跳过，而是把 `[^>]*` 一路吃到标签末尾的 `/`，再找「最近的下一个 `</tile>`」，结果找到的其实是后面某个不相关 `<tile>` 的闭合标签，把它的内容和前一个自闭合标签的 `id` 错误拼在一起。实测：firstgid=1，真正带 `res_pool` 属性的是 `id=11`（GID 12），这个实现却返回了 GID 1（`id=0`，资源池左上角那一格）。GID 1 碰巧本身也落在每个资源池的 3×3 范围内，所以「识别资源点」这个具体场景里长期没有现出明显症状；但它检查的并不是设计要检查的那个瓦片，一旦将来某个不相关的物件也用到 GID 1，就会被误判成资源点 | 影响 TMX 导入 / 「找回上一张地图」时判断 Items 图层里哪些连通块算资源点；本版新增的 `resourcePoolGids()`（计算资源池 3×3 GID 块）一开始也手写了同样结构的正则，犯了一模一样的错，被下面的自动化测试直接测出来 | 两处都改为复用已经正确处理自闭合标签的 `parseTilesets()`（3.3.0 起一直在给指挥中心槽位映射用，经过验证），不再各自手写容易出错的瓦片级正则；顺带把 `findUnitsLayer`/`readUnitsLayer` 重构成通用的 `findLayerByName`/`readLayerByName`，近家资源点修补 `Items` 图层、出生点修补 `Units` 图层复用同一套读写逻辑 |

### 三、测试方式（如实说明）

容器内没有浏览器、没有下载 Playwright 浏览器二进制的网络权限，没法像运行真实 Android / PC 应用那样跑一遍 WASM 引擎做端到端测试——这一点和这次任务开始前的某次会话记录里判断的情况一致，这里又独立确认了一遍（`playwright` 的 Node 包本身在容器里能 `require`，但 `~/.cache/ms-playwright` 下没有实际的浏览器二进制，离线也装不了）。

实际采用的办法：用 Python 按「顶层语句边界」把 `app.js` 里新增/改动的纯逻辑函数**原样**抽取出来（不是照着重新敲一遍，是直接从文件里切片），连同它们依赖的少量工具函数一起拼成一个独立的 Node 模块，再写测试脚本跑。这样测的是实际会被打进 APK/exe 的那份代码，不是另一份看起来差不多但未必一致的复制品。测试脚本保留在项目里的 `tools/near-res-tests/`，可以直接 `node run_all.js` 重新跑一遍。覆盖了这些方面：

- **TMX 读写**（对照项目自带的 5 套 `blueprints/generator_blueprint*.tmx` 真实瓦片集）：`resourcePoolGids()` 在全部 5 套模板上都正确识别出 `[[1,2,3],[11,12,13],[21,22,23]]`；`patchTmxItems()` 对 CSV 编码和 gzip 压缩两种 Items 图层格式分别做了「写入 → 重新解码 → 核对每个格子的 GID」的往返测试，全部通过；`itemTileInfo()` 在 5 套模板上都正确返回 `resGids = {12}`（问题 3 的回归测试）。
- **选址算法**：单出生点在开阔地图上能拿到设置的数量、且每个点到出生点的直线距离都落在 [10,20] 范围内；水平 / 垂直 / 主对角线 / 副对角线 / 双轴（4 点一组）5 种对称关系下，镜像出的坐标与手算的翻转公式逐点核对一致；奇数出生点（5 个，2 对 + 1 落单）分组与独立选址正确；完全不对称的出生点不会被错误配对。
- **性能**（验证「局部 BFS、不是整图 BFS」确实有效）：2000×2000 地图、20 个出生点，规划总耗时 **个位数毫秒**；500×500 地图、50 个出生点，耗时在 **100ms 以内**。两组都远低于「几分钟级别」的引擎多次调用方案。
- **可达性**：构造一张中间有一条贯穿水域的合成地图，出生点在水域一侧，验证资源点不会被放到隔着水的另一侧（或者在放不满严格档位时，明确降级到 B/C 档而不是悄悄违反约束）。
- **确定性**：同样的出生点坐标、同样的地形，两次独立调用规划函数，输出结果逐字节一致（撤销重做可复现的前提）。
- **既有资源计数**：出生点周边如果已经有引擎放置的资源点落在 [10,20] 范围内，新增数量会相应减少，不会叠加放置。

**没有做、也不打算在 README 里假装做过的事**：真实 Android 设备 / 模拟器安装运行、真实 PC（Tauri）打包运行、真实 WASM 引擎参与的端到端生成流程、UI 交互的可视回归截图。这些需要图形环境、Android SDK/模拟器或至少一个可下载的浏览器二进制，本次环境都不具备。建议在有这些条件的机器上，按下面「改动文件清单」动手前先过一遍 `./gradlew assembleDebug`（Android）和 `cargo tauri build`（PC），再实机点一遍「生成地图 → 选中出生点看近家圈 → 体检 → 导出 ZIP → 重新导入核对资源数量」这条链路。

### 四、UI 与动效

- 「地图基本参数」卡片的资源点数量下面新增「近家资源点」开关 + 「每个出生点」数量（2/3/4）+ 距离范围（格）两个输入框，带折叠淡出效果（关闭时整块变暗禁用，不是直接隐藏，保留布局位置）。（该数量在 3.34.0 补充调整中已放宽为 2～20 连续可调，见「3.34.0 更新说明 · 五」。）
- 出生点控制台新增「补齐近家资源」按钮（供导入地图手动触发）。
- 图层行新增「近家圈」chip（快捷键 **N**），选中出生点时在画布上画出 10～20 格的双层圆环，环带内填充淡色、边线呼吸发光 + 流动虚线，与「接敌路线」图层的虚线流动是同一手法（复用 `now`/`performance.now()` 驱动的正弦呼吸 + 虚线偏移）。
- 近家资源点在画布上有一圈细描边，与引擎随机放置的资源点区分开（纯视觉提示，不影响判定/导出）；新放置时有一个从上方淡入落下的小动效（380ms ease-out），和出生点的弹性缩放弹出动效是同一套「按坐标记录时间戳、渲染时按经过时间算当前帧状态」的模式。
- 体检面板新增「近家资源点已达标 / N 个出生点近家资源不足」检查项。
- 删除近家资源点的 Toast 带「撤销」操作按钮，复用项目里已经在用的 `toast(msg, type, ms, { action: { label, fn } })` 模式，没有另起一套 UI。

### 五、本轮改动文件

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 新增近家资源点模块（算法 + TMX 修补 + UI 绑定 + 渲染）；修复 `analysisSig()`、`itemTileInfo()`；重构 `findUnitsLayer`/`readUnitsLayer` → 通用 `findLayerByName`/`readLayerByName`；`saveFile()` 解析新的保存位置后缀；版本号 → 3.9.0 |
| `app/src/main/assets/index.html` | 新增近家资源设置区、补齐按钮、图层 chip、图例项 |
| `app/src/main/assets/style.css` | 新增近家资源相关样式（折叠态、chip、图例点） |
| `app/src/main/assets/worker.js` | 版本号注释更新（逻辑未改） |
| `app/src/main/java/com/tmxmapforge/offline/MainActivity.kt` | `finishSave()` 返回值带上实际落点后缀；头部版本注释更新 |
| `app/build.gradle.kts` | `versionCode` 18→19，`versionName` 3.8.0→3.9.0 |
| `desktop/Cargo.toml` / `desktop/Cargo.lock` | `version` 3.8.0→3.9.0 |
| `desktop/tauri.conf.json` | `version` 3.8.0→3.9.0 |
| `README.md` | 本节 |
| `tools/near-res-tests/` | 新增：本轮使用的自动化测试脚本（见上面「测试方式」） |

---

## 目录

1. [项目结构](#1-项目结构)
2. [构建与运行](#2-构建与运行)
3. [版本号位置](#3-版本号位置)
4. [地形形态模板：分析、移植、可对战化与接入](#4-地形形态模板)
5. [另存为 / 导出位置与「存储导航被遮挡」](#5-另存为--导出位置)
6. [第七轮全局审查：缺陷与修复](#6-第七轮全局审查)
7. [新增功能（实用 + 创新）](#7-新增功能)
8. [UI 与动效](#8-ui-与动效)
9. [测试记录](#9-测试记录)
10. [已知限制与未验证项](#10-已知限制与未验证项)
11. [改动文件清单](#11-改动文件清单)
12. [版本历史](#12-版本历史)
附录：3.7.0 版 README 原文（含 3.1.0～3.7.0 全部修复记录）

---

## 1. 项目结构

```
├── app/                         # Android 宿主 + 共用前端
│   └── src/main/
│       ├── java/…/MainActivity.kt        # WebView 宿主、JS 桥接（分块保存 / 导出文件夹 SAF / 系统栏 / 方向锁定）
│       └── assets/                       # ← Android 与 PC 共用的前端
│           ├── index.html  style.css  app.js  worker.js
│           ├── terrain-shapes.js         # 3.8.0：地形形态算法（纯计算，可在主线程 / Worker / Node 中运行）
│           ├── shape-worker.js           # 3.8.0：形态计算专用 Worker
│           ├── tile-view.js              # 3.36.0：实景贴图渲染器（只负责画，不读应用状态）
│           ├── shapes/                   # 3.8.0：11 张形态缩略图（tools/make-shape-thumbs.* 生成）
│           ├── desktop-bridge.js         # 仅 PC（Tauri）中生效，Android 上为空操作
│           ├── wasm-pkg/                 # Rust 编译出的生成引擎（本版未重新编译）
│           └── blueprints/               # 5 套贴图主题（丛林 / 雪山 / 火山 / 沙漠 / 森林）
├── desktop/                     # PC 宿主（Rust + Tauri 2）
├── tools/                       # 形态缩略图生成脚本、形态回归测试、静态冒烟测试
│   └── browser-tests/run.py      # 3.14.0：真实浏览器（Playwright + Chromium）回归测试
├── original-rust-map-gen/       # 引擎 Rust 源码（参考）
├── original-web-src/            # 早期 Next.js 前端（参考）
└── README.md  LICENSE  build.gradle.kts  settings.gradle.kts  gradlew*
```

`app.js` 按功能分节（每节以 `/* ---- 名称 */` 开头）。3.8.0 新增「另存为 / 导出位置」「地形形态」两节，位于「分享海报」之后、「图片导入海岸线」之前。

> 名词说明：界面里原有的「地形模板」下拉框（丛林 / 雪山 / 火山 / 沙漠 / 森林）实际是**贴图主题**，只决定瓦片外观；本版新增的「**地形形态**」决定海陆、山地、河流的**形状**。两者独立，可任意组合（选形态时默认自动套用推荐主题，可关闭）。

## 2. 构建与运行

> Linux / macOS 若 `gradlew` 未保留可执行权限，可先运行 `chmod +x gradlew`，或直接使用 `bash gradlew assembleDebug`。构建前请安装 JDK 17、Android SDK 35，并确认 SDK 路径已配置。

| 项目 | 要求 |
| --- | --- |
| JDK / AGP / Kotlin / Gradle | 17 / 8.7.3 / 2.0.21 / 8.10.2 |
| compileSdk / targetSdk / minSdk | 35 / 35 / 23 |
| Rust（PC 版） | 1.77+，Tauri 2 的系统依赖见附录 B |
| Node（仅工具脚本） | 18+ |

```bash
# Android
./gradlew assembleDebug            # Windows: gradlew.bat assembleDebug
./gradlew assembleRelease          # 有 signing/keystore.properties 时自动签名，否则产出未签名包

# PC
cd desktop && cargo run              # 开发运行
cd desktop && cargo build --release  # 发布版；安装包：cargo install tauri-cli 后 cargo tauri build

# 只调试网页部分
cd app/src/main/assets && python3 -m http.server 8080
# 打开 http://localhost:8080/index.html?debug （window.__tmx 暴露内部函数；3.8.0 新增 shapeState、selectShape、
# ShapeWorker、shapeSeed、generateShapePipeline、queueShapePreview、showSaveAs、ExportLoc）

# 3.14.0：真实浏览器回归测试（20 项断言；pip install playwright && playwright install chromium）
python3 tools/browser-tests/run.py

# 3.8.0 工具
node tools/shape-sweep.js                                          # 形态回归测试（792 组）
node tools/make-shape-thumbs.js | python3 tools/make-shape-thumbs.py  # 重新生成形态缩略图（需要 Pillow）
```

## 3. 版本号位置

**3.36.0 已全部更新**：`app/build.gradle.kts`（versionCode **50** / `3.36.0-offline`）、`desktop/Cargo.toml`、`desktop/tauri.conf.json`、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目（`3.36.0`）、`app.js` 的 `APP_VERSION` / `PROJECT_FORMAT`（3360）、`worker.js` 与 `desktop-bridge.js` 头注释；`tools/smoke-test.mjs` 会检查这些位置是否一致。

**3.20.0 已全部更新**：`app/build.gradle.kts`（versionCode **30** / `3.20.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.20.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION = '3.20.0'` / `PROJECT_FORMAT = 3200`、`app.js` / `worker.js` 头注释、`tools/smoke-test.mjs` 的版本检查。

**3.19.0 已全部更新**：`app/build.gradle.kts`（versionCode **29** / `3.19.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.19.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION = '3.19.0'` / `PROJECT_FORMAT = 3190`、`app.js` / `worker.js` / `MainActivity.kt` 头注释、`tools/smoke-test.mjs` 的版本检查。

**3.17.0 已全部更新**：`app/build.gradle.kts`（versionCode **27** / `3.17.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.17.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION` / `PROJECT_FORMAT`（3170）、`app.js` / `style.css` / `worker.js` / `MainActivity.kt` 头注释、`tools/smoke-test.mjs` 的版本检查。

**3.14.0 已全部更新**：`app/build.gradle.kts`（versionCode **24** / `3.14.0-offline`）、`desktop/Cargo.toml`、`desktop/tauri.conf.json`、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目（`3.14.0`）、`app.js` 的 `APP_VERSION = '3.14.0'` 与 `PROJECT_FORMAT = 3140`；另外 `tools/smoke-test.mjs` 里有一条版本断言需要同步。以下为 3.11.0 时的记录：

**3.11.0 已全部更新**：`app/build.gradle.kts`（versionCode **21** / `3.11.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.11.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION = '3.11.0'`（`PROJECT_FORMAT = 3110`：该字段只在保存时写入、读取时不校验，按「主.次.修」编码以保持单调递增，仍可读取所有旧版项目）。以后发版需要同步修改的就是这 5 处。

（3.8.0 时的记录：）`app/build.gradle.kts`（versionCode **18** / `3.8.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.8.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION = '3.8.0'`（项目文件格式 `PROJECT_FORMAT = 380`，仍可读取所有旧版项目）。界面右上角徽标、帮助面板、ZIP 内 `说明.txt` 与分享海报页脚都从 `APP_VERSION` 读取。

---

## 4. 地形形态模板

### 4.1 APK 里有什么、项目里缺什么

`铁图工坊_0_12.apk` 是一个 Capacitor 应用，网页代码打包在 `assets/public/assets/index-*.js`（约 2.3 MB，已压缩混淆）。按中文关键字定位到「锈匠地图生成器」模块，里面有：

- 模板列表：11 套，每套带名称、说明、推荐尺寸（`island 120×120` … `two_sides 240×110`）；
- 生成器类：`genHeightMap`（按模板合成高度场）→ `heightMapToTerrain`（高度场 → 地形类别：水 / 浅水 / 沙 / 草 / 泥土 / 岩石 / 山地 / 雪 / 冰 / 岩浆）→ `cleanupTerrainArtifacts`（多数投票去噪）→ 浅水描边 → 两岸狭路渡口；
- 两种噪声：自带的经典 Perlin（`fbm` / `warpedFbm` / `ridgedFbm` / `random2D`），以及完整打包的 **FastNoiseLite**（OpenSimplex2S 分形 + Cellular）。

本项目原有的 5 个「地形模板」只是贴图主题，海陆形状全部由 5×5 海岸线方格 + 引擎噪声决定，**这 11 套形态一套都没有**。

### 4.2 移植方法：先做「标准答案」，再逐格对照

1. **提取可运行的参考实现**：从混淆代码中截取生成器、FastNoiseLite 与辅助函数，补上它依赖的几个外部函数（瓦片表等与形状无关的部分用最小桩代替），在 Node 中原样运行，作为对照基准。该参考代码来自第三方 APK，**仅在开发时使用，不随项目分发**。
2. **重写为可读代码**（`terrain-shapes.js` 第一部分）：变量全部按含义命名、每个模板一个 `case`、注释说明每一项的作用。FastNoiseLite 只保留用到的 2D OpenSimplex2S / Cellular / FBm / Ridged，梯度表（`GRAD2` 256 项、`RAND2` 512 项）从原库逐项提取。
3. **逐格对照**：同一种子、同一尺寸下比较两份输出的每一格类别。11 套模板 × 4 组（种子 42 / 7 / 123456 / 2024，尺寸含非正方形与奇数 97×83）= **44 组全部逐格一致（0 差异）**。

移植中刻意**保留**的原版细节（否则无法一致）：
- `smooth(e0, e1, x)` 在 `e1 < e0` 时分母取 `max(1e-4, e1-e0)`，等价于阶跃函数（山湖「湖盆」、火山「火山口」都依赖这一点）；
- `Math.round`、`Math.imul` 与浮点乘法的混用（Cellular 噪声里坐标乘素数用的是浮点乘法）；
- 清理步骤的「同为水 / 同为陆」邻居计数与 ≥6 阈值；
- 种子：正整数原样使用（42 仍是 42），0 / 负数 / 超范围的种子折叠到 `[1, 2³¹-2]`。上一轮的实现曾把 42 归一化成 43，导致与原版对不上，本次已避免。

性能优化（不改变结果）：两岸狭路的河道中心 / 半宽只与行有关，按行缓存；高度场使用 `Float64Array`（用 `Float32Array` 会让少数阈值比较翻转，破坏一致性）；Perlin 的插值函数内联，不在每次调用时创建闭包。原版生成 150×150 约 50～110 ms，重写后约 25～90 ms。

### 4.3 为什么还需要「可对战化」后处理

原版输出的是「锈匠」的逻辑地形，直接交给本项目引擎有四个问题：

| 问题 | 后果 | 处理 |
| --- | --- | --- |
| 不对称 | 竞技地图一般要求镜像对称；引擎的资源镜像、JS 的出生点镜像都假定地形对称 | **对称镜像**：按当前「出生点对称」模式把「对称源半区」镜像到其余部分（对角线模式要求宽高相等，否则按不对称处理，与出生点逻辑一致） |
| 碎岛、单格水坑、1～2 格宽的山体 | 引擎渲染出破碎的海岸与悬崖 | **清理**：去掉小于 max(16, 面积×0.12%) 的岛、填平不接触地图边缘且小于 max(12, 面积×0.08%) 的水坑；山体做 3×3 开运算（先腐蚀后膨胀）去掉窄于 3 格的部分，再去掉过小的高地 |
| 山地在本引擎中是**带悬崖的高地**，原版没有坡道 | 高地上的出生点 / 资源点被困死 | **坡道**：每块内部面积 ≥6 的高地按大小开 1～3 处 5 格宽的坡道（缺口，不画悬崖），位置优先朝向地图中心并保持间距 |
| 双河等模板的河流把陆地完全隔开；山脉可能把一片空地围死 | 地面部队无法交战 | **浅滩**：被水隔开的大块陆地用 BFS 找最短水路，铺 3 格宽浅滩连通（双河每条河 2 处，镜像后共 3～4 处）；**凿通道**：同一块陆地内被悬崖围死的区域，用 BFS 找到通往其他可行走区域的最短路径，沿路开坡道 |

几个关键设计：

- **严格对称的写法**：所有修改不直接写目标格，而是写入它的「对称源格」，每步之后整体再镜像一次。这样即使 BFS 路径跨过对称轴，结果也一定对称；只有包含源半区格子的连通块参与处理，避免同一处被处理两次。
- **只计算一半**：对称时形态只需计算「源半区 + 3 格边距」（分类、清理、浅水描边都只依赖 3 格内的邻居，源半区结果与整图计算逐格相同），Y 轴 / X 轴对称省一半时间，XY 双轴省 3/4。
- **通道用「坡道格」而不是削平山体**：第一版凿通道时把路径上的山削平，削出的缺口会产生新的墙线、把高地切成新的封闭区，1000×1000 地图迭代 12 轮后仍有 15～30 个封闭区。改成把路径标记为坡道格（可通行、不画悬崖、不改变高地形状）后，可行走区域单调增大，2～3 轮收敛，**封闭区为 0**。
- **与引擎完全一致的悬崖判定**：「深度 > 0、不是缺口、8 邻域中有更低深度（地图边缘不算）」——与 Rust `depth_cell_is_wall` 相同，所以后处理里算出的连通性就是游戏里的连通性。
- **群岛 / 岛屿不连浅滩**：保留海战特色。

每次生成都会返回统计（陆地 / 高地比例、陆块数、浅滩 / 坡道 / 通道数量、去掉的碎岛数等），显示在状态栏和预览卡片上。

### 4.4 接入引擎（不重新编译 WASM）

这里没有 Rust 工具链，WASM 引擎无法重编。引擎已有的 `set_coastline_from_image` 接受一个矩阵：`0` 水、`1` 平地、`≥2` 高地（深度 = 值-1）、负数为缺口（不画悬崖）——正好表达「水 / 平地 / 高地 / 坡道」。因此形态模块输出这样的矩阵，后面沿用引擎现成的流水线：

```
形态（shape-worker）→ set_coastline_from_image → run_height_ocean（种子与形态种子关联）
  → place_resource_random → JS 智能出生点 → run_finalize（生成 TMX）
```

这与原有大地图的分步路径一致，因此**分步编辑、撤销、体检、领地、接敌路线、择优、导出、海报**等全部功能都能直接用于形态地图。

地表的层级（沙 / 草 / 泥 / 雪……）仍由引擎按噪声生成，无法逐格指定为原版的类别（引擎没有这样的入口）。为了让外观接近原版，每套形态带一组推荐参数：贴图主题（火山 → 火山主题，其「海」即岩浆；沙漠 → 沙漠主题；雪原 → 雪山主题）、对称方式（半岛用 X 轴对称才能保持半岛形状，两岸狭路用 Y 轴对称）、高度 / 海洋层级与墙体吸附强度（让高地边缘的地表层级更高）。

### 4.5 界面

「地形形态」卡片位于「生成方式」之下：12 个带缩略图的选项（「经典」= 原有 5×5 海岸线算法，行为不变）；选中形态后显示预览、说明、陆地 / 高地 / 陆块统计和推荐参数；可调**陆地比例**（30%～70%，对应原版 `landRatio`）、**山地**（少 / 标准 / 多，对应原版 `mountainRoughness`）和**形态种子**。选择形态时 5×5 海岸线卡片变灰并提示暂不生效。

分步编辑模式下，「① 海岸线」按钮变为「生成『火山』形态」等，导入形态后界面自动切到多边形模式（见第 6 节 #4）。

---

## 5. 另存为 / 导出位置

### 5.1 关于「另存为界面选择共享存储后上方的存储导航会被遮挡」

审查了 Android、PC、网页三端和用户提供的 APK，3.7.0 **没有**任何「另存为」界面：导出是直接写入下载目录（MediaStore）；唯一会弹出系统界面的是「导入 TMX / 图片」，它把系统文档选择器又包了一层 `Intent.createChooser`。这层包装在部分系统上会先弹「选择应用」面板，用户选中的第三方文件管理器以对话框形式盖在本 App 的边到边窗口上，顶部的存储路径导航正好落在状态栏下面；同时每次都多一步操作。

因此本版的处理是：

1. **去掉 `createChooser`**，直接启动系统文档选择器（`ACTION_OPEN_DOCUMENT`）。
2. **新增真正的「另存为」**：应用内面板（见 5.2）+ 系统文件夹选择器（`ACTION_OPEN_DOCUMENT_TREE`，直接启动，不经过 chooser）。选择器以**「下载」目录或上次选择的文件夹为初始位置**（`EXTRA_INITIAL_URI`），打开后无需再从「共享存储」根目录一级级导航，顶部路径导航基本用不到。
3. 应用内面板与所有对话框的外边距加入 `env(safe-area-inset-*)`，高度按 `100dvh` 减去安全区计算；原生层的内边距在系统栏 / 刘海之外再计入 `tappableElement`（手势导航条）。面板顶部在 Android 15 强制边到边、横屏刘海等情况下都不会被遮挡。

> 说明：系统文件选择器本身由系统「文件」应用绘制，App 无法修改它的布局。若某些系统版本的「文件」应用在自己的界面里仍有遮挡，本版通过「直接打开到目标文件夹」把需要用到顶部导航的场景降到最少。这一点未能在真机上验证（见第 10 节）。

### 5.2 「另存为…」面板

底部操作区新增「另存为…」按钮（快捷键 `Ctrl+Shift+S`）：

- **文件名**：默认取「地图名称」或自动命名；
- **导出内容**：TMX + 小地图（成对）/ ZIP 包（含说明.txt）/ 项目文件；
- **保存位置**：Android 可选「下载目录」或「自选文件夹」（未选择时点「选择…」打开系统文件夹选择器）；PC 显示并可直接更改导出目录；浏览器调试时为浏览器下载；
- **设为默认导出位置**（Android）：勾选后「导出 TMX+小地图」「ZIP」「海报」「导出项目」等按钮都保存到该文件夹；
- 底部实时预览将要保存的文件名。

「项目 / 恢复」卡片里新增「导出位置」一行（Android），可更改或恢复为下载目录。

### 5.3 原生实现（`MainActivity.kt`）

- `chooseExportFolder()`：`registerForActivityResult(OpenDocumentTree)`，Intent 带读写 + 持久 + 前缀授权标志；结果 `takePersistableUriPermission` 后保存到 SharedPreferences，旧文件夹的授权会释放；结果经 `window.__onExportFolder(json)` 回传网页。
- `beginSaveTo(name, mime, target)`：在原有分块保存会话上记录目标；`finishSave` 中 `target = tree` 时用 `DocumentsContract.createDocument` 写入。`.tmx` / `.json` 用八位字节流 MIME 创建，防止文档提供方按 MIME 追加扩展名。
- **成对命名**：文档提供方重名时自动改名为「地图 (1).tmx」；沿用 3.7.0 的成对规则（记录最近一次 TMX 改名，60 秒内的 `原名_map.png` 用相同主干），网页侧也按 TMX 实际文件名命名小地图。
- **授权失效**（文件夹被删 / 权限被撤销）：写入失败时自动回退到下载目录，并通知网页把默认位置改回下载目录。
- 旧接口 `beginSave` 保持不变（= 写入下载目录），旧版网页 / PC 桥接不受影响。
- PC：`desktop-bridge.js` 新增 `getDir()` / `chooseDir()` 供面板使用，更改后同步刷新项目卡片里的目录行。

---

## 6. 第七轮全局审查

方法同前几轮：先写脚本复现，再修复，修复后用同一脚本复测（Headless Chromium 141 + 真实 WASM 引擎；Android 保存行为用模拟 `AndroidBridge` 复现，含 MediaStore / 文档提供方的重名改名规则）。Kotlin 部分用 Kotlin 2.0.21 编译器 + Android API 34 的 `android.jar` 做了编译检查（androidx 依赖以接口桩代替）。

| # | 问题 | 严重度 | 位置 | 复现 |
| --- | --- | --- | --- | --- |
| 1 | 导入 TMX（含「找回上一张地图」「恢复项目」）时，**把悬崖 / 墙体也算成资源点**：迷宫地图 12 个资源导入后变成 26 个，公平度与体检的资源平衡随之失真 | 🔴 | `parseTmx` | ✅ 12 → 26 |
| 2 | 出生点放置时墙线检查半径为 1，完成地图后墙体写入 Items 图层、按「半径 2 内 Items 为空」复查，**紧贴墙体的出生点被判冲突并被自动挪走**（含手动摆好的） | 🔴 | `spawnCellValid` | ✅ 提示「2 个出生点与新地形/资源冲突」 |
| 3 | 网页文件选择器多套一层 `Intent.createChooser`：多一步操作，部分系统上第三方选择器顶部导航被状态栏遮挡 | 🟠 | `MainActivity.onShowFileChooser` | 代码审查（见第 5 节） |
| 4 | 图片导入（及本版的形态导入）后高地存于引擎的多边形深度矩阵，但界面仍停留在「画笔」模式：之后画的画笔墙体完成时被引擎忽略；切到画笔或新画多边形又会**静默清空导入的高地** | 🟡 | 导入后的模式同步 | ✅ 流程测试 |
| 5 | 导出提示总是显示原文件名，重名被系统改名后提示与实际文件不符 | 🟢 | `exportPair` | ✅ 模拟 MediaStore |
| 6 | 「导出项目」大地图时 Base64 编码需要一两秒，期间没有任何反馈 | 🟢 | `exportProject` | 界面检查 |
| 7 | 取消生成后状态栏仍显示上一张地图的「生成完成」，看起来像没取消 | 🟢 | `generateNow` | ✅ 取消测试 |

### 6.1 #1 导入时悬崖被当成资源点 🔴

**根因**：`parseTmx` 把 Items 图层所有非空瓦片置 1，再取 8 连通块的中心作为资源点。Items 图层里除了资源池，还有引擎写入的墙体 / 悬崖瓦片（`cliff` 瓦片集）。3.7.0 之前快速生成的地图很少有悬崖，问题不明显；高地、迷宫类地图和本版的形态地图悬崖很多，问题就暴露了。

**修复**：新增 `itemTileInfo(xml)`，从内嵌瓦片集读取带 `res_pool` 属性的瓦片 GID（引擎模板中为 `export_items` 第 11 号瓦片，即 3×3 资源池的中心）以及名称含 `cliff` 的瓦片集 GID 区间。悬崖瓦片不再参与连通块；只有中心 5×5 内含资源池瓦片的连通块才算资源点。TMX 没有声明 `res_pool`（外部瓦片集）时退回旧规则，但仍排除悬崖。**验证**：经典 12 → 12，迷宫 12 → 12（修复前 26）。

### 6.2 #2 出生点完成后被挪走 🔴

**根因**：出生点合法性规则是「中心 3×3 为陆地、半径 1 内无墙线、半径 2 内 Items 为空」。完成地图前墙体还不在 Items 里，只按半径 1 检查；完成后墙体 / 悬崖写入 Items，同一位置按半径 2 复查就不合法了，`applySpawnPolicy` 随即自动重新安置并弹出警告。分步编辑里手动摆好的出生点也会这样被移动。

**修复**：完成前的墙线检查半径改为 2。多边形 / 形态模式下按引擎的悬崖规则（非缺口的深度边界格）判定，画笔模式按墙体格判定，前后一致。**验证**：沙漠、雪原形态各生成多次，不再出现冲突提示。

### 6.3 #4 导入高地与界面模式不同步 🟡

**修复**：`set_coastline_from_image` 返回多边形模式时，界面自动切到「多边形分层」（`syncImportedDepthUI`）；切到画笔、或开始画第一个多边形前弹出确认，说明导入的高地将被替换且无法撤销（引擎会按多边形 / 画笔重算全部深度，这是引擎行为，WASM 无法修改）。

### 6.4 其他

- #5：提示改为使用原生层返回的实际文件名，并注明保存位置（下载目录 / 文件夹名）。
- #6：导出项目时显示忙碌遮罩。
- #7：取消后状态栏显示「已取消生成」；形态计算阶段取消只结束形态 Worker，**不再重启引擎**（旧逻辑无条件重启，会让当前地图的分步编辑失效）。
- ZIP 内 `说明.txt` 增加「地图形态（种子、陆地比例）」，便于复现。

---

## 7. 新增功能

| 功能 | 实用性 | 实现 |
| --- | --- | --- |
| **11 套地形形态** | 一键得到风格完全不同的地图骨架，不再只有方格海岸线 | 第 4 节 |
| **所见即所得预览** | 选形态、调参数时立即看到形状；**预览用的种子就是生成用的种子**，看中了直接生成（点击预览图也可生成） | `shape-worker` 计算；大地图按步长在原坐标上采样（噪声频率与地图坐标绑定，直接缩小尺寸生成会得到完全不同的形状），标注「预览 1:N」 |
| **可复现的形态种子** | 种子框留空时每次生成后自动换新种子；固定种子可反复得到同一形态；状态栏、择优候选卡片、ZIP 说明都会显示种子，点「当前地图 xxx」一键固定 | `shapeSeed` / `afterShapeGenerated` |
| **择优生成支持形态** | 一次生成多张不同种子的同形态地图，自动体检排序 | `shapeCandidateRaw`，第一张使用预览种子 |
| **按贴图主题着色** | 画布、小地图、导出的 `_map.png`、择优缩略图都按所选主题配色：火山的「海」是岩浆、沙漠是干涸岩坑、雪山是冰雪……预览与游戏内一致 | `THEME_PALETTES` + 快照中的 `pattern` |
| **高地悬崖线叠加** | 多边形 / 形态地图完成后在墙体图层叠加 TMX 中的真实悬崖，坡道位置一目了然 | `wallLayerFor` 合成并缓存 |
| **另存为 / 导出文件夹** | 可直接存进游戏地图目录 | 第 5 节 |
| **推荐参数联动** | 选形态自动套用主题 / 对称 / 层级（可关闭），「使用推荐尺寸」一键设为原版推荐尺寸 | `selectShape` |
| **方案记住形态** | 「我的方案」与项目文件保存形态、陆地比例、山地、固定种子 | `presetSnapshot` / `projectPayload` |

## 8. UI 与动效

- 形态卡片：12 个缩略图选项逐个弹入；选中项发光描边并放大缩略图；悬停微旋转。「新」标签呼吸光效。
- 预览：计算中模糊 + 角标转圈，完成后弹入；统计数值卡片依次出现；骰子按钮旋转换种子。
- 海岸线卡片在使用形态时变灰并给出说明，避免误以为方格还在起作用。
- 另存为面板：分段选择器、位置卡片（选中描边、未选择时虚线框）、文件名预览随输入脉动。
- 手机：底部操作区四个按钮压缩为一行；所有对话框适配安全区。
- 全部新动效都遵循 `prefers-reduced-motion`。

---

## 9. 测试记录

| 测试 | 结果 |
| --- | --- |
| 形态与原版逐格对照：11 套 × 4 组种子 / 尺寸 | **44/44 完全一致** |
| 形态回归（`tools/shape-sweep.js`）：11 套 × 6 种对称 × 4 种尺寸 × 3 个种子，不同陆地比例 / 山地 | 792 组：无异常、严格对称、取值合法、**封闭区 0** |
| 性能（Node，形态部分） | 1000×1000：1.7～4 s；2000×2000（XY 双轴）≈7 s；预览 2000×2000 ≈0.3 s |
| 真实引擎端到端：快速生成 6 套形态（火山 / 沙漠 / 雪原 / 双河 / 两岸狭路 / 群岛） | 全部生成 TMX，出生点 10/10，体检 100 分，无控制台错误 |
| 分步编辑：形态 → 高度 → 出生点 → 资源 → 完成 | 通过；导入后自动切到多边形模式，切画笔弹出确认 |
| 择优生成（形态） | 4 张候选，各带种子，采用后种子提示正确 |
| 600×600 形态地图；1600×1600 形态计算中途取消 | 通过；取消后引擎未重启（epoch 不变） |
| 导出 → 重新导入 TMX（经典 / 迷宫） | 资源数 12 → 12（修复前迷宫为 26） |
| 另存为（模拟 Android 桥接）：重名改名成对、写入文件夹、ZIP 到下载目录、设为默认后普通导出进文件夹 | 全部符合预期 |
| 体检 / 领地 / 路线 / 小地图预览 / 海报 / 主题切换 / 撤销重做 / 找回上一张 | 无错误 |
| Kotlin 编译检查（kotlinc 2.0.21 + android.jar API 34 + androidx 接口桩） | 通过 |
| 视觉：1366×860 桌面、390×800 手机，深色 / 亮色 | 已截图检查 |

## 10. 已知限制与未验证项

- **未在真机上验证**：本环境没有 Android SDK / 设备，无法打包 APK；Kotlin 只做了编译检查。SAF 导出、`createChooser` 移除后的选择器表现、遮挡问题是否完全消失，请在真机上确认。系统「文件」应用自身的布局 App 无法控制（见 5.1）。
- **地表类别**：引擎没有逐格指定地表层级的入口，形态只决定海陆、高地、坡道；沙 / 草 / 雪等层级仍由引擎噪声生成，与原版 APK 的类别分布不完全相同（形状逐格一致）。
- **WASM 未重新编译**：引擎行为不变；新画多边形 / 切画笔会替换导入高地是引擎行为，本版只做了确认提示。
- 形态地图在 2000×2000 时形态计算约 7～15 s（取决于模板和对称方式），之后的引擎步骤与同尺寸的经典地图相同。
- 原版 APK 的「河流 / 海岸 / 矿脉」等**滤镜**与 AI 相关功能不属于「地形模板」，本版未移植。

## 11. 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/terrain-shapes.js` | **新增**：形态算法（APK 同款分类 + 可对战化后处理 + 预览配色） |
| `app/src/main/assets/shape-worker.js` | **新增**：形态计算 Worker |
| `app/src/main/assets/shapes/*.png` | **新增**：11 张缩略图 |
| `app/src/main/assets/app.js` | 版本号；新增「地形形态」「另存为 / 导出位置」两节；生成 / 分步 / 择优接入形态；主题配色；悬崖线叠加；审查修复 #1 #2 #4～#7；帮助；项目 / 方案保存形态 |
| `app/src/main/assets/index.html` | 形态卡片、另存为按钮、导出位置行、加载 `terrain-shapes.js` |
| `app/src/main/assets/style.css` | 3.8.0 分节：形态卡片、预览、另存为面板、安全区、手机操作区 |
| `app/src/main/assets/desktop-bridge.js` | `getDir` / `chooseDir` |
| `app/src/main/assets/worker.js` | 仅版本注释 |
| `app/src/main/java/…/MainActivity.kt` | SAF 导出文件夹、`beginSaveTo`、去掉 `createChooser`、`tappableElement` 内边距 |
| `app/build.gradle.kts`、`desktop/Cargo.toml`、`desktop/tauri.conf.json`、`desktop/Cargo.lock` | 版本号 |
| `tools/*` | **新增**：缩略图生成、形态回归测试 |
| `README.md` | 本文 |

## 12. 版本历史

| 版本 | 内容 |
| --- | --- |
| **3.36.0**（Android 50） | 实景贴图、镜像联动、方向键微调、多边形逐点撤销；修复旧墙残留、资源点读回丢失、编号与队伍错乱等 20 余处缺陷（3.18.0～3.35.0 见文首各版更新说明） |
| **3.17.0**（Android 27） | 第十五轮审查（取消生成丢编辑状态、Toast 去重吞掉「撤销」、测距右键误删等 9 项）；配方码、实时体检徽章、触屏放大镜、专注模式、视图截图 |
| 3.16.0（26） | 5 套动态主题 + 跟随系统 / 昼夜流转 + 主题选择面板 |
| 3.15.0（25） | 新图标；第十四轮审查；命令面板、测距地形剖面、随机起名、复制小地图 |
| 3.12.0 ～ 3.14.0（22–24） | 第十一～十三轮审查；离线启动修复；测距、历史收藏、候选 ZIP、Android 一键分享 |
| **3.11.0**（Android 21） | 第十轮审查（近家资源点删除后「撤销」未还原占用矩阵的缺陷、一处失效调用）；新功能「惊喜生成」与「版本历史快照」；UI / 动效打磨；无头浏览器冒烟测试 |
| **3.10.0**（Android 20） | 屏幕方向锁定持久化（核心）；第九轮审查（偏好防抖丢失、`hidden` 失效、旋转视图漂移、横屏布局、按钮裁切、常亮去重）；UI / 动效升级 |
| **3.9.0**（Android 19） | 近家资源点（任意尺寸/人数/对称方式，出生点周边 10～20 格自动补足可用资源点）；第八轮审查（体检/领地/路线缓存漏算资源点、Android 导出位置提示竞态、`itemTileInfo` 瓦片 GID 识别错位 3 项，详见本文最前面的「3.9.0 更新说明」） |
| 3.8.0（Android 18） | 11 套地形形态 + 可对战化后处理 + 所见即所得预览；另存为 / 导出文件夹；按主题着色；第七轮审查（导入资源误判、出生点完成后被挪走等 7 项） |
| 3.7.0（17） | 第六轮审查（TMX 写回竞态、小地图成对命名等）；择优生成、接敌距离、体检精确化、分享海报 |
| 3.6.0（16） | 合并 Android / PC 分支；第五轮审查；地图体检、领地图层、生成保护、我的方案 |
| 3.5.0（15） | PC 版（Rust + Tauri 2） |
| 3.4.0（14） | 小地图 PNG 重写；第四轮审查 |
| 3.3.0（13） | 出生点槽位 ↔ 玩家映射修复；第三轮审查 |
| 3.2.0（12） / 3.1.0 | 第二轮 / 第一轮审查与离线化 |

---

# 附录：3.7.0 版 README 原文

以下为 3.7.0 README 的正文（其中的「第 N 节」「附录 A～F」编号指附录内部），保留了 3.1.0～3.7.0 全部修复与功能记录。

## 1. 项目结构

```
├── app/                         # Android 宿主 + 共用前端
│   └── src/main/
│       ├── java/…/MainActivity.kt        # WebView 宿主、JS 桥接（分块保存 / 系统栏 / 方向锁定）
│       └── assets/                       # ← Android 与 PC 共用的前端
│           ├── index.html  style.css  app.js  worker.js
│           ├── desktop-bridge.js         # 仅 PC（Tauri）中生效，Android 上为空操作
│           ├── wasm-pkg/                 # Rust 编译出的生成引擎（本版未重新编译）
│           └── blueprints/               # 5 套地形模板
├── desktop/                     # PC 宿主（Rust + Tauri 2）：src/main.rs、tauri.conf.json …
├── original-rust-map-gen/       # 引擎 Rust 源码（参考）
├── original-web-src/            # 早期 Next.js 前端（参考）
└── README.md  LICENSE  build.gradle.kts  settings.gradle.kts  gradlew*
```

`app.js` 按功能分节（每节以 `/* ---- 名称 */` 开头）。3.7.0 新增的分节：「体检精确化」「接敌路线图层」「择优生成」「分享海报」，都位于「图片导入海岸线」之前。

---

## 2. 构建与运行

| 项目 | 要求 |
| --- | --- |
| JDK / AGP / Kotlin / Gradle | 17 / 8.7.3 / 2.0.21 / 8.10.2 |
| compileSdk / targetSdk / minSdk | 35 / 35 / 23 |
| Rust（PC 版） | 1.77+，Tauri 2 的系统依赖见附录 B |

```bash
# Android
./gradlew assembleDebug            # Windows: gradlew.bat assembleDebug
./gradlew assembleRelease          # 有 signing/keystore.properties 时自动签名，否则产出未签名包

# PC
cd desktop && cargo run              # 开发运行
cd desktop && cargo build --release  # 发布版；安装包：cargo install tauri-cli 后 cargo tauri build

# 只调试网页部分
cd app/src/main/assets && python3 -m http.server 8080
# 打开 http://localhost:8080/index.html?debug  （window.__tmx 暴露内部函数；3.7.0 新增 syncTmxUnits、rushAnalysis、
# costField、tmxTerrainMasks、setRoutesLayer、generateBestOf、buildPoster、routeCache 等）
```

**版本号位置（3.7.0 已全部更新）**：`app/build.gradle.kts`（versionCode **17** / `3.7.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.7.0`）、`desktop/Cargo.lock` 中 `tmx-mapforge-desktop` 条目、`app.js` 的 `APP_VERSION = '3.7.0'`（项目文件格式 `PROJECT_FORMAT = 370`，仍可读取所有旧版项目）。界面右上角徽标、帮助面板、ZIP 内 `说明.txt` 与分享海报页脚都从 `APP_VERSION` 读取。

---

## 3. 审查方法

1. **通读并带着问题读**：`app.js`（约 4300 行）、`index.html`、`style.css`、`worker.js`、`desktop-bridge.js`、`MainActivity.kt`、`desktop/src/main.rs`。重点看前五轮没覆盖到的维度：**异步交错**（两个 `await` 之间状态会不会被别的入口改掉）、**多个栈 / 缓存之间的一致性**、**原生层的文件系统行为**（重名、权限、改名）、**手机布局的层叠关系**。
2. **先复现再修复**：每个疑点先写成 Playwright 脚本，在 Headless Chromium 141 中加载真实页面与 WASM 引擎复现；复现成功才动手；修复后用同一脚本复测。Android 文件保存通过注入模拟的 `AndroidBridge`（行为与 MediaStore 一致：同名时改名为 `xxx (1).ext`）测试。
3. **探索式全流程**：快速生成 → 70 次出生点编辑 → 60 次全局撤销 → 保存 / 导出 → 读回校验；分步编辑全部 6 步 → 多边形 → 撤销；生成保护 → 找回上一张；带悬崖地图导出后重新导入；1000×1000 大地图；全程监听 `pageerror` 与 `console.error`。
4. **数据审查**：解码引擎生成的 TMX 各图层，统计瓦片来源，发现悬崖在 `Items` 图层、属于名为 `cliff` 的瓦片集（其中 4、11 号瓦片**没有** `cliff` 属性）——这决定了「体检精确化」的识别规则（第 6.3 节）。
5. **视觉检查**：1366×860 桌面与 390×800 手机视口、深色主题，逐张截图查看。

---

## 4. 修复总览

| # | 问题 | 严重度 | 位置 | 复现 |
| --- | --- | --- | --- | --- |
| 1 | 保存项目 / 自动保存与生成并发时，**新地图的 TMX 被上一张地图覆盖**；保存期间拖动的出生点永远不会写入导出文件 | 🔴 | `syncTmxUnits` | ✅ `keptFresh: false` |
| 2 | Android 10+ 下载目录重名时，TMX 被改名为 `xxx (1).tmx`，小地图却成了 `xxx_map (1).png`，**两者不再成对**（游戏按「地图名_map.png」找小地图） | 🟠 | `exportPair`；Android ≤9 在 `MainActivity.kt` | ✅ 模拟 MediaStore |
| 3 | 局部撤销栈（出生点 60 / 多边形 40）与全局栈（200）上限不同步，连续操作 60 次以上后「全局撤销」有 N 次按了没反应 | 🟡 | `pushSpawnHistory` / `pushPolyUndo` | ✅ 70 次操作后 10 次无效撤销 |
| 4 | 生成大地图途中按 Android 返回键直接退出 App | 🟡 | `__onAndroidBack` | ✅ 代码路径 + 模拟调用 |
| 5 | 手机竖屏时提示条（宽 92%、居中）盖住右侧缩放按钮列，点缩放会点到提示条 | 🟡 | `style.css` | ✅ 截图 + 坐标比对 |
| 6 | 快速生成模式下无法导出 ZIP（按钮只在分步编辑第 ⑥ 步） | 🟢 设计缺陷 | `index.html` | 界面检查 |
| 7 | 领地图层在网格比例不能整除地图尺寸时（如 1000 列 / 1:3）画出地图边界 1～2 格 | 🟢 | `drawTerritory` | 代码审查 |
| 8 | 「智能随机」布置出生点后状态栏仍显示上一步（如「生成高度与海洋完成」） | 🟢 | `smartPlaceAll` | ✅ 流程测试 |
| 9 | 主题「首次启动跟随系统深浅色」只生效一次：启动时就把主题写入存储，之后系统切换深浅色不再跟随 | 🟢 | `applyTheme` / `boot` | 代码审查 |
| — | 体检对快速生成、导入地图一律标注「按陆地估算」，而这类地图的悬崖其实可以从 TMX 精确读出 | 改进 | 体检 | 数据审查（见 6.3） |

---

## 5. 缺陷详解

### #1 TMX 写回竞态 🔴

**现象**：生成地图后很快按 `Ctrl+S`（或点「保存项目」、自动保存恰好触发、安卓切到后台），导出的 TMX 有时是**上一张地图**；或者在自动保存的瞬间拖动了出生点，导出文件里出生点还在旧位置，而界面一切正常。

**根因**：出生点修改不会立即写入 TMX，而是标记 `unitsDirty`，在保存 / 导出时由 `syncTmxUnits` 统一写回。旧实现：

```js
const r = await patchTmxUnits(S.lastTmx, spawns);   // 解码 + 修改 Units 图层 + gzip，大地图要几百毫秒
S.lastTmx = r.tmx; S.unitsDirty = false;             // 无条件写回
```

`await` 期间主线程是空闲的，别的入口可以改状态：① 引擎返回新地图，`applyEngineResult` 把 `S.lastTmx` 换成新 TMX —— 随后被旧地图的修补结果覆盖；② 用户拖动出生点，`unitsDirty` 被重新置位 —— 随后被错误清除，新位置永远不会写入。保存入口有 4 个且都没有加锁（自动保存只检查 `S.locked`，但检查发生在 `await` 之前）。

**修复**：
1. **串行化**：所有写回排进一条 Promise 链（`unitsSyncChain`），不会有两个写回同时进行。
2. **比较后提交（compare-and-commit）**：开始时记下 `src = S.lastTmx` 与出生点签名；结束时若 `S.lastTmx !== src`（地图已被替换）直接丢弃结果，新地图保持 dirty，由下一次写回处理；若出生点签名变了，提交 TMX 但保留 `unitsDirty = true`。
3. 读回校验（`verifySpawnMapping`）完成后同样检查，结果不再代表当前状态时不更新「校验通过」徽标。

**验证**：脚本在写回进行中替换 `S.lastTmx` → 修复前 `keptFresh: false`（新 TMX 被覆盖），修复后 `keptFresh: true, stillDirty: true`；正常写回仍会清除 dirty。

### #2 TMX 与 `_map.png` 不再成对 🟠

**现象**：Android 10+ 第二次导出同名地图后，下载目录里是 `地图 (1).tmx` 和 `地图_map (1).png`，游戏中这张图没有小地图预览。

**根因**：Android 10+ 通过 MediaStore 保存，同名文件存在时系统自动在**扩展名前**追加 ` (1)`。小地图按网页里的原名 `地图_map.png` 保存，同样被追加 ` (1)`，得到 `地图_map (1).png`。原生层 `finishSave` 其实返回了实际文件名（`ok:地图 (1).tmx`），但网页没有使用。3.6.0 README 曾把它列为「有意未改」。Android 9 及以下走旧版下载目录，改名规则是 `_1`，等待存储权限的排队路径同样会错开。PC 版在 Rust 侧（`target_for`）已有成对逻辑。

**修复**：
- 网页（Android 10+ / Android ≤9 已授权 / PC）：`pairedBase(r1, base)` —— 用 TMX 的**实际文件名**（去掉 `.tmx`）作为小地图主干，保存 `地图 (1)_map.png`；发生改名时额外提示一次。
- `MainActivity.kt`（Android ≤9 等待权限后批量写入，网页拿不到实际文件名）：记录最近一次 TMX 改名（原主干 → 实际主干），60 秒内的 `原主干_map.png` 使用相同的新主干；写法与 PC 版 `target_for` 一致，并加锁（JS 桥线程与后台写入线程都会调用）。
- 与 PC 版兼容：网页发来 `m_1_map.png` 时，Rust 的成对逻辑不会再次改名（只匹配 `m_map`）。

**验证**：模拟 MediaStore（目录中预置 `pairtest.tmx` 与 `pairtest_map.png`），导出得到 `pairtest (1).tmx` + `pairtest (1)_map.png`。

### #3 撤销栈上限不同步 🟡

**根因**：每次出生点操作同时压入局部栈（上限 60，超出 `shift()`）和全局栈（上限 200）。局部栈丢掉最早一条时，全局栈里对应的 `'spawn'` 记录还在。第 61 次以后的全局撤销分派给出生点子系统，子系统没有记录，提示「没有可撤销的出生点操作」并丢弃该记录——用户按了 10 次没反应。多边形（上限 40）同理。

**修复**：新增 `dropOldestGlobal(type)`：局部栈裁剪时同步删除全局栈中**最早**的同类记录。**验证**：70 次操作后局部 60 / 全局 60，60 次全局撤销全部生效，无错误提示（修复前：局部 60 / 全局 70）。

### #4 返回键在生成中退出 App 🟡

`__onAndroidBack` 只处理对话框、动画、抽屉、多边形、选中，忙碌时返回 `false`，原生层随即 `finish()`。现在：忙碌且可取消时等同点「取消」；不可取消（导出、写入）时提示稍候并拦截。**验证**：生成中调用返回 `true`，状态变为「操作已取消」，引擎可继续使用。

### #5 手机提示条挡住缩放按钮 🟡

`.toast-box` 宽 `min(92%, 460px)` 水平居中，`z-index` 高于右侧缩放按钮列；提示条可点击关闭，于是 3 秒内点「放大」实际点到提示条。手机竖屏下改为 `left:8px; right:56px`，为按钮列让出位置。**验证**：390×800 视口，提示条右边界 334px < 按钮列左边界 338px。

### #6 – #9 其他

- **#6**：底部操作区「导出 TMX+小地图」旁新增 `ZIP` 按钮（`exportZipQuick`），两种模式都能导出含槽位表与体检摘要的 ZIP；`setExportEnabled` 改为统一维护所有导出类按钮（含新的「海报」）。
- **#7**：`drawTerritory` 绘制前 `clip()` 到地图矩形。
- **#8**：`smartPlaceAll` 结束时更新状态栏。
- **#9**：`applyTheme(i, announce, persist = announce)`——只有用户点主题按钮才持久化；未手动选择时监听 `prefers-color-scheme` 变化实时跟随。

---

## 6. 新增功能：思路、算法与实现方法

### 6.1 择优生成（底部「择优 ×N」按钮，`Ctrl+Shift+Enter`）

**为什么做**：做图最常见的循环是「生成 → 不满意 → 再生成」，一张张看既慢又容易错过更好的那张，而且每次重新生成都会覆盖上一张。

**怎么用**：点「择优 ×4」→ 后台连续生成 4 张候选（数量可选 2 / 3 / 4 / 6 / 8，记在本机），生成过程中缩略图逐张弹出 → 结果弹窗按**综合分**排序并排展示 → 点选（或双击）一张采用；不满意点「保留当前地图」，什么都不会改变。

**实现方法**：
1. **复用而不是另写一套**：每张候选都调用与「生成地图」相同的 `quick_generate`，并走同一个 `applySpawnPolicy`（引擎布点 → JS 最远点采样比较 → 槽位排序），所以候选的出生点与正常生成完全一致；引擎布点 panic 时同样以 `numPlayers=0` 重试。
2. **沙箱（`sandbox(s, fn)`）**：出生点布局、体检、缩略图这些函数都读全局 `S.snapshot / S.teamOverrides`。沙箱临时把它们换成候选快照与空的队伍覆盖表，执行完**完整恢复**（包括选中项、出生点弹出动画表），因此生成期间当前地图、选中状态、撤销栈都不受影响。
3. **评分**：`综合分 = 体检健康度 × 55% + 出生点公平度 × 45%`。体检负责「能不能打、公不公平」（连通、领地、接敌、资源、孤岛），公平度负责「出生点摆得好不好」（间距、边缘、资源距离、人数）。卡片上额外标出「不连通」「接敌平衡 < 90%」等警示。
4. **采用**：先 `backupCurrent()` 备份当前地图（可「找回上一张」），再把候选的快照、TMX、出生点装入；TMX 标记 `unitsDirty`，导出前按 team 属性写入并读回校验。
5. **引擎状态一致性**：引擎只保留最后一次生成的内部状态。采用最后一张时分步编辑照常可用；采用其他候选时 `snapshotEpoch = -1`，地形 / 墙体 / 资源的分步编辑会给出明确提示（出生点编辑与导出不受影响）。生成候选会覆盖引擎状态，所以即使选择「保留当前地图」，当前地图的地形分步编辑也会失效——提示文案已据此修改。
6. **规模限制**：400×400 以内可用（>256² 时最多 4 张）。160² 地图 4 张约 6 秒，可随时「取消」，已生成的候选仍会展示。

### 6.2 接敌（Rush）距离分析 + 路线图层（`L`，图层行的「路线」）

**为什么做**：RTS 地图平衡里最关键的指标之一是**开局到敌人有多远**——太近会被速攻，双方不等就不公平。3.6.0 的体检看了连通、领地和资源，但没看这一点。

**算法**：
- 在体检的通行网格（≤420，可通行 = 陆地且非墙体 / 悬崖）上，**每支队伍做一次多源最短路**：以 B 队所有出生点为源，得到全图「到最近 B 队出生点」的代价场，A 队每个出生点查表即得接敌距离；反之亦然。总共只算两次，与玩家数无关。
- 最短路用 **8 邻接 Dijkstra**：直行代价 10、斜行 14（≈√2），**斜走时两侧格子都必须可通行**（不允许贴着悬崖角穿过去）。代价是小整数，用 15 个循环桶的 **Dial 算法**代替二叉堆：每个节点 O(1) 入桶出桶。
- **路径回溯**：从出生点沿「邻格代价 + 边代价 = 本格代价」下降到 0，就是到最近敌人的一条最短路，终点所在的出生点即「最近的敌人」。
- **指标**：A 队平均接敌距离 / B 队平均接敌距离 → 平衡度 `min/max`；全图最近的一对敌对出生点；每队 ≥3 人时，接敌距离不到本队中位数 55% 的出生点标为「前线」。
- **健康度权重调整**：`连通 30% + 领地 25% + 接敌 15% + 资源 15% + 孤岛 15%`（3.6.0：35 / 30 / — / 20 / 15）。

**呈现**：
- 体检弹窗新增「接敌距离」柱状图（每位玩家一根，队伍配色，前线玩家描边警示，点击柱子定位到该玩家），结论列表新增「接敌距离 A 平均 X ／ B 平均 Y 格」与「N 个出生点处在前线」。
- **路线图层**：把每条最短路径画在地图上，队伍配色的流动虚线表示行进方向；镜像地图中 A→B 与 B→A 往往是同一条路，只画一次；选中出生点时只高亮它自己的路线并在路径中点标出距离，选中标签也会显示「接敌 N 格」。路径先做**共线点压缩**（只保留拐点）再绘制。出生点变化时 90ms 防抖重算，期间继续显示旧路线，拖动不卡；动画用 66ms 定时重绘而不是逐帧，页面不可见时暂停。

**验证**：对称（Y 轴）新地图两队平均接敌距离完全相同（114.88 / 114.88，平衡度 1.0）；人为打乱队伍后平衡度降到 0.51 并识别出 2 个前线出生点；导入带悬崖的地图，路线绕过悬崖从缺口通过（见测试截图）。1000×1000（20 人）全部体检含接敌分析耗时 70ms。

### 6.3 体检精确化：读取 TMX 悬崖 / 水域瓦片

**为什么做**：3.6.0 的体检只在分步编辑的画笔模式下拿得到墙体数据，导入地图、快速生成、多边形分层一律「按陆地估算」。而导入别人的地图检查平衡，恰恰是很常见的用法。

**发现**：解码引擎生成的 TMX 后确认，墙体最终变成 `Items` 图层里名为 `cliff` 的瓦片集中的瓦片；该瓦片集 15 个瓦片里 4 号、11 号**没有** `cliff` 属性（实测墙体中 4 号瓦片出现 64 次）。因此只按属性识别会漏掉大量悬崖。

**识别规则**（`tilePropIndex`）：一个 GID 属于悬崖，当且仅当它带有 `cliff / large-cliff / solid / impassable` 任一属性，**或**属于名称含 `cliff` 的瓦片集；带 `water` 属性的瓦片记为水域。逐层扫描（`Units` 图层除外），结果按 GID 记忆化，4M 格的大地图也只需一次查表。

**接入点**：
- 导入地图：`loadTmxBytes` 解析后挂到快照 `matrices.cliff_mask`；非标准瓦片的地图（原来只能近似显示）用 `water` 属性修正水域并重新检测对称方式。
- 生成 / 完成地图：拿到 TMX 后异步读取并挂到**对应的那个快照**（快照之后被替换也不会串到新地图）。
- 使用方：体检通行网格、领地、接敌路线、出生点合法性（不能压在悬崖上）、墙体图层（导入地图现在能看到悬崖）、导出小地图 PNG、分享海报。
- 体检说明随之改为三档：「按陆地 + TMX 悬崖瓦片精确计算」「按陆地 + 画笔墙体计算」「多边形分层编辑中：按陆地估算，完成地图后可精确体检」。快速生成的地图没有悬崖，现在会被正确判定为精确结果而不再标「估算」。
- 体检缓存签名加入「是否已有悬崖掩码」，异步读取完成后体检 / 领地 / 路线自动刷新。

**验证**：分步编辑画一道墙（296 格）→ 完成 → TMX 中读出 286 格悬崖（墙体两端与水域重叠的部分不生成悬崖）→ 导出后重新导入，悬崖 286 格、墙体图层显示、状态栏提示「悬崖 286 格」、体检来源为 `tmx`。

### 6.4 分享海报（底部「海报」按钮）

导出一张 1080px 宽的竖版 PNG，适合发到群聊 / 论坛：顶部为地图名称与规格（尺寸、人数、资源、对称方式）；中部为地图（地形 + 悬崖 + 资源 + 带编号与队伍色环的出生点，开启「领地」图层时叠加领地）；底部为体检健康度圆环与 6 格数据（公平度、领地 A:B、接敌距离 A/B、资源 A/B、陆路连通、陆地占比）和领地比例条，页脚含版本与日期。

实现：全部用 Canvas 2D 在本机绘制，复用小地图 PNG 的出生点 / 资源绘制函数；出生点半径按地图显示尺寸计算，再按最小间距收缩避免重叠；长标题按宽度截断加省略号；高度随地图宽高比变化。先预览、再保存，文件名为 `地图名_poster.png`，走与 TMX 相同的保存通道（Android 下载目录 / PC 导出目录）。

---

## 7. UI 与动效

全部写在 `style.css` 末尾「3.7.0 增补」分节，颜色走主题变量（深空 / 青岚 / 亮白通用），并在 `prefers-reduced-motion` 下关闭。

- **生成按钮组**：「生成地图」旁新增金色描边的「择优 ×N」按钮，图标为四宫格 + 星标，每隔几秒一道流光掠过；悬停时星标轻微旋转放大。
- **生成中缩略图**：择优生成时，忙碌遮罩里每生成一张候选就弹出一枚带分数的缩略图（弹性缩放 + 轻微旋转入场），进度一目了然。
- **候选卡片**：错峰浮入；推荐卡片带金色「★ 推荐」徽章；选中卡片抬起并出现主题色光环与 ✓ 标记；悬停上浮；手机上两列排布。
- **体检接敌柱状图**：柱子从底部依次生长（弹性缓动），队伍渐变色，前线玩家以警示色描边，悬停提亮。
- **路线图层**：带黑色描边的队伍色虚线，虚线向敌方流动；图例新增「接敌路线」；「路线」芯片激活时为金蓝渐变。
- **海报预览**：图片上浮淡入并带投影。
- **布局修正**：底部操作行改为「恢复默认 / 导出 TMX+小地图 / ZIP」三列，小地图行增加「海报」；手机端提示条让出右侧按钮列。

---

## 8. 测试记录

环境：Headless Chromium 141（Playwright 1.56），加载真实页面与 WASM 引擎；测试脚本内置 HTTP 服务。

| 用例 | 结果 |
| --- | --- |
| 写回进行中替换 TMX | ✅ 新 TMX 保留且仍为 dirty（修复前被覆盖） |
| 模拟 MediaStore 重名导出 | ✅ `pairtest (1).tmx` + `pairtest (1)_map.png`（修复前 `_map (1).png`） |
| 70 次出生点操作 + 60 次全局撤销 | ✅ 局部 / 全局各 60，无无效撤销（修复前 10 次无效） |
| 生成中调用 Android 返回键 | ✅ 取消生成，App 不退出，引擎可继续使用 |
| 390×800 提示条与缩放按钮 | ✅ 不再重叠 |
| 择优生成 4 张（160²） | ✅ 约 6.3s，按综合分排序，采用后导出读回校验通过，「上一张地图」可用 |
| 择优生成：取消 / 保留当前地图 | ✅ 当前地图不变 |
| 对称地图接敌距离 | ✅ A / B 114.88 格，平衡度 1.0；健康度 98 |
| 分步编辑画墙 → 完成 → 导出 → 重新导入 | ✅ 悬崖 286 格，墙体图层显示，体检来源 `tmx`，路线绕行缺口 |
| 1000×1000、20 人快速生成 | ✅ 19.4s；体检（含接敌）70ms；海报绘制 27ms |
| 回归：槽位映射表 / 小地图预览 / 体检弹窗 / 保存项目 / 生成保护 → 找回上一张 / 分步 6 步 / 多边形与撤销 | ✅ |
| 全程 `pageerror` / `console.error` | ✅ 0 |

---

## 9. 已知限制与未验证项

**没有在本环境验证的内容（请构建后确认）**

- **Android 未编译**（无 Android SDK）。`MainActivity.kt` 只改了 `copyToLegacyDownloads`（拆出 `uniqueFile`，增加带锁的改名记录 `Triple<String, String, Long>`）和注释，使用的 `SystemClock`、`File` 均为原有导入。Android ≤9 的「等待权限后成对写入」需要真机确认。
- **Rust 未编译**（无 Rust 工具链）。PC 版本轮只改了版本号（`Cargo.toml`、`tauri.conf.json`、`Cargo.lock`），`main.rs` 无逻辑改动。
- `wasm-pkg/` 未重新编译；引擎行为与 3.6.0 完全相同。

**设计上的限制**

- 接敌距离与领地按网格「行走距离」估算（8 邻接，不考虑单位体积、速度与地形加速），是对「谁先到」的近似，不是游戏内真实寻路；单位类型（空军、海军、两栖）不在考虑范围内。
- 悬崖识别依赖瓦片属性或瓦片集名称；第三方地图若用了既没有这些属性、名称也不含 `cliff` 的阻挡瓦片，仍会被当作可通行。
- 择优生成采用非最后一张候选时，地形分步编辑不可用（引擎只保留最后一次生成的内部状态）；限 400×400 以内。
- 已发现但**有意未改**：Android 10+ 若下载目录中恰好已有「`xxx (1)_map.png`」，MediaStore 仍会改名（概率极低，且由系统决定）；Android 7.x 及以下 `onRenderProcessGone` 不会被回调（系统 API 限制）。

---

## 10. 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 版本 3.7.0 / 格式 370；修复 #1–#4、#7–#9；新增分节「体检精确化」「接敌路线图层」「择优生成」「分享海报」；`analyzeMap` 新增接敌分析与新权重；`buildGrid` / `spawnCellValid` / 墙体图层 / 小地图 PNG 接入悬崖掩码；快捷键 `L`、`Ctrl+Shift+Enter`；帮助面板；调试出口 |
| `app/src/main/assets/index.html` | 生成按钮组（择优）、ZIP 与海报按钮、「路线」芯片与图例、忙碌遮罩缩略图容器 |
| `app/src/main/assets/style.css` | 末尾新增「3.7.0 增补」分节；头注释版本 |
| `app/src/main/assets/worker.js` | 版本注释 |
| `app/src/main/java/…/MainActivity.kt` | #2 Android ≤9 成对命名；版本注释 |
| `app/build.gradle.kts` | versionCode 17 / `3.7.0-offline` |
| `desktop/Cargo.toml`、`desktop/Cargo.lock`、`desktop/tauri.conf.json` | 版本 3.7.0 |
| `README.md` | 本文档（3.6.0 内容移入附录 A，其余附录顺延） |

---

## 11. 版本历史

- **3.7.0-offline（17）/ PC 3.7.0**：第六轮审查处理 9 项问题（TMX 写回竞态、小地图成对命名、撤销栈同步、返回键、手机提示条等）；新增择优生成、接敌距离分析与路线图层、体检精确化（TMX 悬崖 / 水域）、分享海报。
- 3.6.0-offline（16）：合并 Android / PC 两条分支；第五轮审查 10 项；地图体检、领地图层、重新生成保护与找回、我的参数方案。
- 3.5.0：新增 PC 版（Rust + Tauri 2），与 Android 共用前端。
- 3.4.0-offline（14）：小地图 PNG 显示出生点与资源点；修复槽位奇偶错乱等 10 项。
- 3.3.0-offline（13）：修复出生点序号 ↔ 玩家（team）映射错误（核心）。
- 3.2.0-offline（12）：第二轮审查，20 项。
- 3.1.0-offline（11）：第一轮审查，25 项。

---

## 附录 A：3.6.0 修复记录（第五轮审查，原 README 正文，保留）

> 以下为 3.6.0 的完整文档。其中「健康度 = 35% 连通 + 30% 领地 + 20% 资源 + 15% 孤岛」已在 3.7.0 调整为加入接敌距离的新权重（见 6.2）；「按陆地估算」的适用范围已在 3.7.0 大幅缩小（见 6.3）。

### 1. 合并后的项目结构

```
├── app/                         # Android 宿主 + 共用前端
│   └── src/main/
│       ├── java/…/MainActivity.kt        # WebView 宿主、JS 桥接（保存 / 系统栏 / 方向锁定）
│       └── assets/                       # ← Android 与 PC 共用的前端
│           ├── index.html  style.css  app.js  worker.js
│           ├── desktop-bridge.js         # 仅 PC（Tauri）中生效，Android 上为空操作
│           ├── wasm-pkg/                 # Rust 编译出的生成引擎（未重新编译）
│           └── blueprints/               # 5 套地形模板
├── desktop/                     # PC 宿主（Rust + Tauri 2）：src/main.rs、tauri.conf.json …
├── original-rust-map-gen/       # 引擎 Rust 源码（参考）
├── original-web-src/            # 早期 Next.js 前端（参考）
├── signing/                     # 本机签名目录，已被 .gitignore 排除，仓库中不存在
└── README.md  LICENSE  build.gradle.kts  settings.gradle.kts  gradlew*
```

**为什么要合并**：对比两份代码发现，PC 版 3.5.0 是在一份缺少下列内容的旧副本上做出来的：

| 内容 | 根目录 3.4.0 | 原 3.5.0 PC 文件夹 | 3.6.0 |
| --- | --- | --- | --- |
| 屏幕方向锁定（`orientToggle` / `setOrientationLock`） | ✅ | ❌ 丢失 | ✅ 合并回来；PC 版自动隐藏该按钮 |
| release 签名配置（读取 `signing/keystore.properties`） | ✅ | ❌ 丢失 | ✅ 合并回来 |
| `.gitignore` 对 `signing/`、`*.jks`、`*.keystore`、`*.apk` 的排除 | ✅ | ❌ 只有 115 字节，没有密钥保护 | ✅ 合并回来，并补上 `desktop/target/` |
| `LICENSE` | ✅ | ❌ 缺失 | ✅ |
| PC 桥接（`desktop-bridge.js`、`desktop/`） | ❌ | ✅ | ✅ |

**合并方法**：以 PC 文件夹为基线（它包含 Android + PC 两端），逐项把根目录独有的内容移植进去，每处替换都带断言（匹配次数必须恰好为 1），避免静默漏改；再用同一批测试在合并后的树上回归。

---

### 2. 构建与运行

| 项目 | 要求 |
| --- | --- |
| JDK / AGP / Kotlin / Gradle | 17 / 8.7.3 / 2.0.21 / 8.10.2 |
| compileSdk / targetSdk / minSdk | 35 / 35 / 23 |
| Rust（PC 版） | 1.77+，Tauri 2 的系统依赖见附录 A.1 |

```bash
# Android
./gradlew assembleDebug            # Windows: gradlew.bat assembleDebug
./gradlew assembleRelease          # 有 signing/keystore.properties 时自动签名，否则产出未签名包

# PC
cd desktop && cargo run            # 开发运行
cd desktop && cargo build --release  # 发布版；安装包：cargo install tauri-cli 后 cargo tauri build

# 只调试网页部分
cd app/src/main/assets && python3 -m http.server 8080
# 打开 http://localhost:8080/index.html?debug  （window.__tmx 暴露内部函数，3.6.0 新增 analyzeMap 等）
```

版本号位置：`app/build.gradle.kts`（versionCode 16 / `3.6.0-offline`）、`desktop/Cargo.toml` 与 `desktop/tauri.conf.json`（`3.6.0`）、`desktop/Cargo.lock` 中本包条目、`app.js` 的 `APP_VERSION = '3.6.0'`（项目文件格式 `PROJECT_FORMAT = 360`，可读取旧版项目）。

---

### 3. 审查方法

1. **通读全部源码**：`app.js`（约 3300 行）、`index.html`、`style.css`、`worker.js`、`MainActivity.kt`、`desktop/src/main.rs`、`desktop-bridge.js`、构建配置，并**逐文件对比**两条分支的差异（发现第 1 节的分叉问题）。
2. **提出疑点 → 用真实环境复现 → 再修复**。不凭推测改代码：疑点先写成 Playwright 脚本，在 Headless Chromium 141 中加载真实页面与 WASM 引擎复现，复现后才动手；修复后用同一脚本复测。
3. **探索式流程测试**：生成 → 删除出生点 → 撤销 → 导出 → 重新导入 → 改槽位 → 再导出并读回校验 → 项目保存 / 恢复 → 垃圾文件导入 → 多边形，全程监听 `pageerror` 与 `console.error`。
4. **大地图稳定性**：1000×1000、2000×2000（50 出生点、XY 双轴）可正常生成；耗时分析表明 99% 以上在 WASM 引擎内（1000² 约 38 秒，其中引擎 38 秒），前端无热点。
5. **桌面桥接**：在页面里注入模拟的 `window.__TAURI__`，验证保存调用、方向锁定按钮隐藏、`Ctrl+O`。
6. **视觉检查**：深色 / 亮白主题、1366×860 桌面与 390×800 手机视口截图逐张查看（发现并修复了手机弹窗被滚到底部的问题）。

---

### 4. 修复总览

| # | 问题 | 严重度 | 位置 | 复现 |
| --- | --- | --- | --- | --- |
| 1 | 3.5.0 丢失方向锁定 / 签名配置 / `.gitignore` 密钥保护 | 🔴 | 构建配置、`.gitignore` | 文件对比 |
| 2 | 连续「取消」会让引擎被永久停用 | 🟠 | `Engine.restart` | ✅ 6 次取消后引擎不可用 |
| 3 | 空格键劫持，键盘无法用空格点按钮 | 🟠 | `bindKeyboard` | ✅ Tab 到按钮按空格无反应 |
| 4 | 输入框内 `Ctrl+S` / `Ctrl+E` 无效 | 🟡 | `bindKeyboard` | ✅ |
| 5 | 小地图拖动被打断后监听器残留；`setPointerCapture` 抛错中断处理 | 🟡 | 小地图 `pointerdown` | ✅ 合成事件即抛错 |
| 6 | 长弹窗在手机上打开即滚到底部，标题被挤出视野 | 🟡 | `uiChoice` | ✅ 截图确认 |
| 7 | 公平度得分为 0 时显示「无数据」；压缩流报错只提 Android | 🟢 | `renderFairness`、`streamTransform` | 代码审查 |
| 8 | 重新生成会静默覆盖手动编辑的地图，自动保存草稿随后也被覆盖，无法找回 | 🟠 设计缺陷 | `generate` | 代码审查 + 流程测试 |
| 9 | PC：最小化时关闭窗口会记录无效窗口几何；`explorer /select,` 参数拆分 | 🟢 | `main.rs` | 代码审查（⚠️ 未编译，见第 9 节） |
| 10 | Android release 包把网页每条 console 写进 logcat | 🟢 | `MainActivity.kt` | 代码审查（⚠️ 未编译） |

---

### 5. 缺陷详解

#### #1 分支分叉（见第 1 节）
**根因**：3.5.0 移植 PC 版时基于旧副本。**危害最大的是 `.gitignore`**：丢掉对 `*.jks` / `*.keystore` / `signing/` 的排除后，密钥和密码有被误提交到公开仓库的风险。**修复**：以 PC 文件夹为基线，把 `app.js` / `index.html` / `style.css` / `MainActivity.kt` / `build.gradle.kts` / `.gitignore` 中缺失的部分逐项移植回来；PC 版用 `.is-desktop #orientToggle{display:none}` 隐藏对桌面无意义的方向锁定按钮。

#### #2 取消被当成崩溃 🟠
**现象**：连续点「取消」约 5 次，状态栏变为「引擎连续崩溃，已停止自动重启」，之后任何生成都失败，只能重启 App。
**根因**：取消的实现是终止 Worker 并重建（`Engine.restart('cancel')`），而 `restart` 里的「10 秒内重启超过 4 次即判定崩溃循环」把取消也计入了。
**修复**：`if (reason !== 'cancel') this.restarts.push(now)`——取消不是崩溃，不参与计数。
**验证**：模拟 6 次取消后 `Engine.ready` 正常、`restarts` 为 0、可继续生成。

#### #3 空格键劫持 🟠
**现象**：用 Tab 聚焦到任意按钮后按空格，什么都不发生（既不点击，也不平移）。
**根因**：为实现「按住空格拖动平移」，空格的 `keydown` 被无条件 `preventDefault()`，浏览器因此取消按钮的原生空格激活。
**修复**：键盘聚焦（`:focus-visible`）的按钮 / 链接 / 开关 / 标签页保留原生空格行为；鼠标点击后残留焦点的按钮仍走平移（否则点过任何按钮后空格平移就废了）。
**验证**：Tab 聚焦 `helpBtn`（`:focus-visible` 为真）按空格，点击次数 1；焦点在 body 时按住空格，`space-pan` 类仍会出现。

#### #4 输入框内快捷键失效 🟡
`Ctrl+S` / `Ctrl+E` 的处理在「焦点在输入框则返回」之后，焦点在「地图名称」等输入框时保存无反应（浏览器调试模式下还会弹出网页另存为）。**修复**：把这两个快捷键提到该判断之前；`Ctrl+Z/Y` 仍保留给输入框自身的撤销。**验证**：输入框内按 `Ctrl+S` 后项目信息变为「项目已保存」。

#### #5 小地图拖动监听残留 🟡
**根因**：只在 `pointerup` 时移除 `pointermove` 监听；触屏手势被系统打断（`pointercancel`）或指针捕获丢失后监听器永久残留，此后鼠标仅悬停小地图，主视图也会乱跳。另外 `setPointerCapture` 在指针已结束时抛异常，会让整个处理函数中断（画布主手势处已有 try/catch，这里漏了）。
**修复**：`pointerup / pointercancel / lostpointercapture` 统一清理；按 `pointerId` 过滤；`setPointerCapture` 包 try/catch。**验证**：真实鼠标拖动导航正常；`pointercancel` 之后悬停，视图坐标不变。

#### #6 长弹窗被滚到底部 🟡
**现象**（手机视口截图确认）：地图体检、槽位映射表等较长的弹窗打开后，标题与顶部内容在屏幕外。**根因**：打开 60ms 后聚焦主按钮，浏览器为了让按钮可见自动把弹窗内容卷到底部。**修复**：`focus({ preventScroll: true })` 并把 `scrollTop` 复位。**验证**：390×800 视口截图，标题、健康度圆环完整可见。

#### #7 小问题
`renderFairness` 用 `if (f.score)` 判断是否有数据，0 分被当成「无数据」，改为判断 `f.min !== undefined`；`streamTransform` 的报错文案只提 Android WebView，改为同时提示 WebView2 / WebKitGTK。

#### #8 重新生成静默覆盖手动编辑 🟠
**现象**：精心摆好出生点、画好墙体后，手滑点「生成地图」（或 `Ctrl+Enter`、手机悬浮按钮）立刻被新地图覆盖；1.5 秒后的自动保存又把草稿覆盖，实际无法找回。
**修复**：见 6.3「重新生成保护与找回上一张地图」。

#### #9 PC 宿主（Rust）
- `remember_geometry`：Windows 上最小化窗口的位置是 (-32000,-32000)、尺寸 0；若此时关闭窗口，会把这组无效值写进配置。现在最小化时直接跳过，保留上一次有效几何。
- `reveal`（在文件夹中显示）：`explorer /select,` 与路径被拆成两个参数，路径含空格或逗号时资源管理器会拆开解析导致选中失败。现在拼成单个参数 `/select,<path>`（微软文档的写法）。

#### #10 Android release 日志
`onConsoleMessage` 在 release 包里也 `Log.d` 每条网页消息，大地图生成时日志量大且浪费性能。现仅在可调试构建（`FLAG_DEBUGGABLE`）输出。

---

### 6. 新增功能与实现思路

#### 6.1 地图体检（快捷键 `D`，出生点控制台里的「地图体检」按钮）

**为什么做**：地图作者最常见的问题是「出生点是不是被水或墙隔开了」「双方到底公不公平」，现有「公平度」只看出生点之间的距离，不看地形。

**检查内容**

| 项目 | 算法 |
| --- | --- |
| 出生点连通性 | 把地图降采样为通行网格（≤1000，1000² 以内逐格精确）：高度 > 0 的陆地，且不是画笔墙体（`wall_matrix === 1`；缺口 `=== 2` 可通行）。**4 邻接**连通域标记（保守，不允许斜穿墙角），再看每个出生点落在哪个连通域。 |
| 领地平衡 | 在 ≤420 的网格上做**多源 BFS**：每个可通行格归属「行走距离最近」的出生点。距离相同时取直线距离更近者（避免序号靠前的一方占便宜）。按队伍汇总得到 A / B 占比。 |
| 资源分配 | 每个资源点归属其所在领地的出生点，统计双方资源数、无人可达的资源；并用「到最近资源点的直线距离」识别明显偏远的出生点（中位数 2 倍以上，且 > 地图短边 22%）。 |
| 地形构成 | 陆地 / 水域 / 墙体占比；与所有出生点都不相连的「孤岛」占比（忽略小于 0.1% 的碎点）。 |
| 健康度 | `35% 连通性 + 30% 领地平衡 + 20% 资源 + 15% 孤岛`，0–100，圆环颜色随分数变化。 |

结论按 通过 / 提醒 / 问题 / 提示 分级；涉及某个出生点的条目**可点击定位**。多边形分层模式、导入的 TMX 和快速生成的地图没有悬崖数据，报告会标注「按陆地估算」，不夸大精度。导出 ZIP 时，体检摘要会写入 `说明.txt`；导出 TMX 前若发现出生点互不连通，会弹出一条不打断流程的提示。

#### 6.2 领地图层（快捷键 `T`，图层行的「领地」）
把 6.1 的 BFS 结果画在地图上：蓝 = A 队、红 = B 队、分界线加亮、**橙色 = 无人可达的孤岛**，图例随图层出现。实现要点：①新地图同步生成一次，之后仅出生点变化时**防抖 90ms 重算**，期间继续显示旧图，拖动出生点不卡；②按快照标识（`WeakMap`）缓存，换地图自动失效；③开启时 420ms 淡入。

#### 6.3 重新生成保护与「找回上一张地图」
- 仅当地图含手动编辑（有撤销记录 / 多边形 / TMX 已被修改）才询问，连续「试生成」不会被打扰。
- 生成前把当前 TMX 地图备份到 IndexedDB 的 `previous` 槽；生成完成的提示带「**找回上一张**」按钮；「项目 / 恢复」里的「**上一张地图 ⇄**」可来回切换（找回时把当前地图换进备份槽）。
- 如果这张地图还没生成 TMX（分步编辑中途），弹窗会明确提示「无法备份」，主按钮变为红色的「覆盖并重新生成」。
- 局限：备份的是 TMX，找回后按「导入地图」处理（可编辑出生点、可导出，地形不能再用引擎编辑）。

#### 6.4 我的参数方案
参数卡片里的「我的方案」：保存 / 套用 / 删除命名方案（最多 20 个，存本机 `localStorage`）。内容包括尺寸、地形模板、高度与海洋层级、出生点与资源数量、对称方式、对称强度、槽位规则、海岸线 5×5 模板。套用时发生变化的输入框会闪一下。

#### 6.5 其他
`Ctrl+O` 导入（PC）；快捷键 `D` / `T`；帮助面板与 PC 提示同步更新；调试出口 `window.__tmx` 增加 `analyzeMap` / `doctorVerdicts` 等。

---

### 7. UI 与动效

全部写在 `style.css` 末尾「3.6.0 增补」分节，颜色走主题变量，深色 / 青岚 / 亮白三套主题通用，并遵循 `prefers-reduced-motion`。

- **体检弹窗**：健康度圆环描边动画 + 数字滚动；A / B 领地条从 50% 弹性滑到实际占比；结论列表逐条错峰滑入；问题项图标抖动；点击可定位的条目悬停右移并高亮；底部陆地 / 水域 / 墙体 / 孤岛四格统计。手机上改为单列。
- **图层与图例**：「领地」芯片激活时为蓝红渐变；图例出现 A / B / 孤岛三项；领地图层淡入。
- **方案行 / 上一张地图**：与既有控件同风格；「上一张地图」可用时有一道金色流光提示。
- **全局打磨**：按钮悬停上浮 1px（仅支持悬停的设备，排除开关、卡片标题、步骤条等）；统一的键盘聚焦光环；卡片顶部细高光线；空出生点列表的骨架流光；弹窗弹性入场；主题切换时背景色过渡；≥1800px 宽屏侧栏加宽到 440px。

---

### 8. 测试记录

环境：Headless Chromium 141（Playwright 1.56），加载真实页面与 WASM 引擎。

| 用例 | 结果 |
| --- | --- |
| 默认 160² / 40² + 50 人 + XY 双轴 / 非方形 + 对角线对称 生成 | ✅ 无页面错误；40² 只能放 43 个（地形不足，有提示） |
| 1000²（20 人）、2000²（50 人）大地图 | ✅ 38.7s / 140.6s，0 错误 |
| 取消 ×6 后引擎仍可用并能继续生成 | ✅（修复前：引擎永久停用） |
| 小地图真实鼠标拖动；`pointercancel` 后悬停不再导航 | ✅ |
| Tab 聚焦按钮按空格激活；空格 + 拖动平移 | ✅ |
| 输入框内 `Ctrl+S` | ✅ |
| 删除出生点 → 撤销 → 导出 → 重新导入 → 设为玩家 1 → 再导出 → 读回校验 | ✅ 槽位 / 坐标完全一致 |
| 项目保存 → 恢复默认 → 恢复项目；垃圾文件导入提示；多边形闭合 | ✅ |
| 体检：镜像地图领地 50.1% / 49.9%、资源 6 / 6、全部连通 | ✅ |
| 体检：人为在中线放墙，识别出两队被隔开（5 + 5），健康度降到 77 | ✅ |
| 生成保护：未编辑不打扰；编辑后弹窗；取消保留地图；确认后备份 | ✅ |
| 找回上一张 / 再点换回；方案保存 / 套用 / 删除 | ✅ |
| 模拟 Tauri：徽标 `v3.6.0 · PC`、方向锁定按钮隐藏、`save_file` 收到 TMX 与 `_map.png` 字节与编码后的文件名、`Ctrl+O` 打开选择器 | ✅ |
| 深色桌面 / 亮白与青岚手机视口截图 | ✅ |
| 全程 `pageerror` / `console.error` | ✅ 0 |

---

### 9. 已知限制与未验证项

**没有在本环境验证的内容（请构建后确认）**

- **Rust 代码未编译**（没有 Rust 工具链）。本轮 `main.rs` 只改了两处小逻辑（`is_minimized()` 判断、`explorer` 参数拼接），均使用 Tauri 2 / 标准库已有 API；若 `cargo build` 报错请反馈。Windows 资源管理器的实际选中效果也需要在 Windows 上确认。
- **Android 未编译**（没有 Android SDK）。`MainActivity.kt` 只改了注释和一处 `if (applicationInfo.flags and FLAG_DEBUGGABLE != 0)`（与 `onCreate` 中已有写法相同）。`ActivityInfo` 的 import 与 `setOrientationLock` 来自根目录原有代码。
- `wasm-pkg/` 未重新编译；引擎行为与 3.5.0 完全相同。

**设计上的限制**

- 地图体检按陆地与画笔墙体估算：多边形分层模式、导入的 TMX、快速生成的地图拿不到悬崖数据，只按陆地估算（报告会标注）。单位类型（空军、海军、两栖）不在考虑范围内。
- 领地使用 4 邻接 BFS 的行走距离，是对「谁先到达」的近似，不是真实寻路。
- 「找回上一张地图」备份的是 TMX，不含引擎内部的分步编辑状态。
- 已发现但**有意未改**：Android 10+ 通过 MediaStore 保存时，若下载目录已有同名文件，系统会自动改名（`xxx (1).tmx`），TMX 与 `_map.png` 一般同时改名所以仍成对，但若只删除了其中一个，两者会失配（PC 版已有成对改名逻辑）；Android 7.x 及以下 `onRenderProcessGone` 不会被回调（系统 API 限制）。

---

### 10. 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/src/main/assets/app.js` | 版本 3.6.0 / 格式 360；合并方向锁定；修复 #2–#8；新增地图体检、领地图层、生成保护与找回、我的方案、快捷键 D / T；ZIP 说明附体检摘要 |
| `assets/index.html` | 体检按钮、领地芯片与图例、方案行、上一张地图按钮；合并方向锁定按钮 |
| `assets/style.css` | 末尾新增「3.6.0 增补」分节；合并方向锁定样式 |
| `assets/desktop-bridge.js` | `Ctrl+O` 导入 |
| `assets/worker.js` | 版本注释 |
| `app/build.gradle.kts` | 合并签名配置；versionCode 16 / `3.6.0-offline` |
| `MainActivity.kt` | 合并 `setOrientationLock`；console 日志仅可调试构建输出；版本注释 |
| `desktop/src/main.rs` | #9 两处小修 |
| `desktop/Cargo.toml`、`Cargo.lock`、`tauri.conf.json` | 版本 3.6.0 |
| `.gitignore`、`LICENSE` | 恢复完整版 |
| `README.md` | 本文档 |

---

### 11. 版本历史

- **3.6.0**：合并 Android / PC 两条分支；第五轮审查处理 10 项问题；新增地图体检、领地图层、重新生成保护与找回上一张、我的参数方案。
- 3.5.0：新增 PC 版（Rust + Tauri 2），与 Android 共用前端。
- 3.4.0-offline（14）：小地图 PNG 显示出生点与资源点；修复槽位奇偶错乱等 10 项。
- 3.3.0-offline（13）：修复出生点序号 ↔ 玩家（team）映射错误（核心）。
- 3.2.0-offline（12）：第二轮审查，20 项。
- 3.1.0-offline（11）：第一轮审查，25 项。

---

## 附录 B：3.5.0 PC 版文档（原 README，保留）

> 以下为 3.5.0 的 PC 版移植文档，PC 版的环境准备、移植思路、Rust 宿主实现、桥接与专属功能仍然适用；其中的版本号与「上一版本」描述为 3.5.0 时的状态。

### A.1 PC 版：构建与运行

#### 1.1 环境准备

| 平台 | 需要 |
| --- | --- |
| 全部 | Rust 1.77 及以上（推荐用 [rustup](https://rustup.rs) 安装 stable） |
| Windows 10/11 | Microsoft C++ 生成工具（MSVC）；WebView2 运行时（Win11 自带，Win10 一般已随 Edge 安装） |
| macOS 11+ | Xcode Command Line Tools：`xcode-select --install` |
| Linux | `webkit2gtk-4.1`、`libgtk-3`、`librsvg2`、`libssl` 等开发包。Debian/Ubuntu：`sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev` |

> 这些依赖与 Tauri 2 官方「Prerequisites」一致。PC 版没有 Node.js 依赖，前端是现成的静态文件，不需要 npm 构建。

#### 1.2 运行与打包

```bash
cd desktop

# 开发运行（调试版：保留网页右键菜单 / 开发者工具，允许 F5 刷新）
cargo run

# 发布版可执行文件（默认启用 custom-protocol，资源全部内嵌进 exe）
cargo build --release
#   Windows: desktop/target/release/tmx-mapforge.exe
#   macOS/Linux: desktop/target/release/tmx-mapforge

# 生成安装包（.msi / .exe / .dmg / .app / .deb / .AppImage / .rpm）
cargo install tauri-cli --version "^2" --locked   # 只需安装一次
cargo tauri build
#   安装包位于 desktop/target/release/bundle/
```

运行 `cargo test` 会执行 `main.rs` 里的单元测试，覆盖文件名清理、百分号解码，以及 TMX 与小地图在重名时的成对改名。

#### 1.3 数据存放位置

| 数据 | 位置 |
| --- | --- |
| 导出的 TMX / `_map.png` / ZIP / 项目 JSON | 「项目 / 恢复」卡片中的**导出目录**，默认为系统「下载」目录 |
| 项目草稿、偏好设置（IndexedDB / localStorage） | WebView 数据目录（Windows：`%LOCALAPPDATA%\com.tmxmapforge.desktop\`） |
| PC 设置（导出目录、窗口大小与位置） | 应用配置目录下的 `desktop-config.json`（Windows：`%APPDATA%\com.tmxmapforge.desktop\`） |

---

### A.2 PC 版：移植方案与思路

#### 2.1 目标与约束

需求是「把项目移植为 PC 版，用 Rust 语言写，原前端后端逻辑以及布局样式能不改变就不改变」。项目原来分为三层：

| 层 | Android 3.4.0 | 能否原样复用 |
| --- | --- | --- |
| 生成引擎（后端） | Rust 编译成 WASM（`wasm-pkg/`），在 Web Worker 中运行 | ✅ WASM 与平台无关 |
| 前端（逻辑 + 布局 + 样式） | `index.html` / `style.css` / `app.js` / `worker.js` | ✅ 标准 Web 技术 |
| 宿主（窗口、文件保存、系统集成） | Kotlin `MainActivity.kt` + `AndroidBridge` | ❌ Android 专有，**需要用 Rust 重写** |

所以需要移植的只有**宿主层**。

#### 2.2 方案比较

| 方案 | 前端 / 布局 | 引擎 | 结论 |
| --- | --- | --- | --- |
| A. 用 egui / iced 等 Rust 原生 GUI 重写全部界面 | ❌ 约 3000 行 JS 逻辑和全部 CSS 布局、动效都要重写，外观无法保持一致 | 改为原生调用 | 违反「布局样式不变」 |
| B. Rust 宿主 + 系统 WebView 加载现有前端（**Tauri 2**） | ✅ 原样复用，像素级一致 | ✅ 原样复用同一个 WASM | **采用** |
| C. Electron | ✅ | ✅ | 宿主是 JS 而不是 Rust，且体积大（100MB+），不符合要求 |

**选择 Tauri 2 的原因**：
- 它是 Rust 编写的 WebView 应用框架，使用系统自带的 WebView（Windows WebView2 / macOS WKWebView / Linux WebKitGTK），安装包只有几 MB。
- 它与 Android 版「原生宿主 + WebView」的架构一一对应，宿主职责可以逐项平移。
- 它是 Rust 生态中最成熟的桌面 WebView 方案，跨平台打包（msi / dmg / deb / AppImage）开箱即用。

#### 2.3 为什么生成引擎仍使用 WASM，而不是原生编译 Rust 源码

一开始考虑过把 `original-rust-map-gen/` 原生编译进 PC 宿主（不经过 WASM）。审查后发现这份源码**并不完整**：`pipeline.rs` 引用的 `add_resource_pulls`、`clear_pool`、`place_resource_pull` 三个资源点函数在源码中没有定义（`rebuild_cc_matrix` 也曾缺失，3.3.0 已补上），因此它无法编译，也不是 `wasm-pkg/` 二进制的真实来源。

如果为了原生编译而补写这些函数，等于**重写后端逻辑**，生成结果会与 Android 版不一致，违反「后端逻辑不改变」。因此 PC 版直接复用 Android 版的同一个 `rust_map_gen_bg.wasm`：
- 引擎本身仍然是 Rust 编写的。
- PC 与 Android 输入相同参数，得到完全相同的地图。
- WASM 在 WebView 的 Web Worker 中运行，不阻塞界面，崩溃自动重启等容错逻辑全部保留。

需要原生引擎时的路径见第 7 节。

#### 2.4 核心思路：「宿主替换、前端不分叉」

- **一份前端，两个宿主**：Tauri 的 `frontendDist` 直接指向 `../app/src/main/assets`，不复制文件，以后改前端两个平台同时生效。
- **兼容层而不是改调用点**：前端原本通过 `window.AndroidBridge` 调用原生能力。PC 版用 `desktop-bridge.js` 提供同名的兼容对象，并把调用转发给 Rust 命令，`app.js` 的调用点基本不用改。
- **平台检测零侵入**：`desktop-bridge.js` 只在存在 `window.__TAURI__` 时生效；在 Android 上第一行就返回，DOM、样式、行为都不变（已用无 Tauri 环境回归验证）。
- **PC 专属的东西只做加法**：导出目录、拖放、全屏等通过 `html.is-desktop` 作用域内的新元素和样式实现，不修改原有组件的样式规则。

---

### A.3 PC 版：实现方法（Rust 宿主 + 前端桥接）

#### 3.1 职责对照（Android → PC）

| 职责 | Android（`MainActivity.kt`） | PC（`desktop/src/main.rs` + `desktop-bridge.js`） |
| --- | --- | --- |
| 加载前端 | WebView + `WebViewAssetLoader`（`https://appassets.androidplatform.net/assets/`） | Tauri 内嵌资源协议（`tauri://localhost` / `http://tauri.localhost`），编译时打包进可执行文件 |
| WASM 引擎 | Worker 加载 `wasm-pkg` | 相同（WebView2 / WKWebView / WebKitGTK 都支持 Module Worker 与 WASM） |
| 保存导出文件 | `beginSave` / `appendChunk`（Base64 分块）/ `finishSave` → MediaStore「下载」 | `save_file`：**二进制 IPC** 一次传入原始字节（不再 Base64，几十 MB 的 TMX 也无膨胀），写入导出目录 |
| 重名处理 | `xxx_1.tmx` | 相同，并**保证成对**：TMX 改名为 `xxx_1.tmx` 后，随后的小地图写为 `xxx_1_map.png` |
| 文件名清理 | `safeName()` | `safe_name()`：规则相同，另外处理 Windows 保留名（CON、NUL、COM1…） |
| 防止半个文件 | — | 先写 `*.part` 临时文件再原子改名 |
| 主题随动 | `setSystemBars`（状态栏 / 导航栏颜色） | `set_window_theme`：标题栏深色 / 浅色跟随网页主题 |
| 屏幕常亮 | `setKeepScreenOn` | 空实现（PC 不会因空闲自动关屏打断生成） |
| 切到后台保存 | `onPause` → `__onAppPause()` | 关闭窗口时拦截 `CloseRequested` → 网页 `__desktopBeforeClose()` 等待保存完成 → `confirm_close`；4 秒超时兜底，页面异常时也能关闭 |
| 文件选择 | `onShowFileChooser` + SAF | WebView 原生 `<input type=file>` 对话框（无需代码） |
| 返回键 | `__onAndroidBack` | 不需要（Esc 已由网页处理） |
| 渲染进程崩溃恢复 | `onRenderProcessGone` 重建 WebView | 由系统 WebView 自身管理；项目草稿仍按原逻辑自动保存 |

#### 3.2 Rust 命令（`main.rs`）

| 命令 | 说明 |
| --- | --- |
| `save_file(request)` | 请求体为原始字节（`InvokeBody::Raw`），文件名用 `encodeURIComponent` 编码后放在 `x-file-name` 头中（HTTP 头只能放 ASCII），Rust 端百分号解码。旧 WebView 退回 JSON 数组时同样能处理 |
| `get_export_dir` / `choose_export_dir` / `reset_export_dir` | 导出目录的读取、选择（`rfd` 原生对话框）和恢复默认；结果持久化到 `desktop-config.json` |
| `open_path(path)` | 在文件管理器中显示文件：Windows 用 `explorer /select,`，macOS 用 `open -R`，Linux 用 `xdg-open` 打开所在目录 |
| `set_window_theme(light)` | 标题栏主题 |
| `toggle_fullscreen` | F11 全屏 |
| `confirm_close` | 保存完成后真正关闭窗口 |
| `app_info` | 版本、平台、是否调试版（前端据此决定是否禁用刷新和右键菜单） |

几处实现细节：
- **同步命令在主线程执行**：`choose_export_dir` 的原生对话框在主线程弹出，满足 macOS 和 GTK 的要求。
- **配置锁容错**：配置锁中毒时仍可继续使用（`unwrap_or_else(into_inner)`）。
- **窗口启动无跳动**：窗口以 `visible: false` 创建，先恢复上次的大小、位置和最大化状态再显示。只有坐标落在当前某个显示器内才恢复位置，避免拔掉外接屏后窗口跑到屏幕外。
- **`tauri.conf.json` 的两个关键设置**：`dragDropEnabled: false`，让网页能收到 HTML5 拖放事件；`csp: null`，允许原有的 blob 图片预览和 Module Worker。

#### 3.3 前端桥接（`app/src/main/assets/desktop-bridge.js`）

1. **兼容层**：提供 `window.AndroidBridge = { setKeepScreenOn(){}, setSystemBars(color, light) → set_window_theme }`。
2. **保存接口**：`window.DesktopBridge.saveFile(bytes, name, mime)` 调用 `invoke('save_file', Uint8Array, { headers })`。subarray 视图会先复制，确保只发送这一段；Rust 返回的 `Err(String)` 转为标准 `Error`，原有的「导出失败：…」提示照常工作。返回 `{ ok, name, path, dir, desktop: true }`。
3. **关闭前保存**：`window.__desktopBeforeClose()` 调用原有的 `__onAppPause()`（现在返回 Promise），最多等 2.5 秒，然后调用 `confirm_close`。
4. **键盘**：F11 全屏；发布版拦截 F5 / Ctrl+R 刷新，避免生成中途刷新丢失状态。
5. **右键菜单**：发布版只在输入框中保留 WebView 默认右键菜单；画布右键删除等原有逻辑不变。
6. **拖放导入**：`.tmx/.xml/.json` 交给原有的 `#tmxFile` 输入框，图片交给 `#imageFile`（会先切换到「分步编辑」）。通过 `DataTransfer` 设置 `input.files` 再触发 `change`，**完全复用原有的导入代码**。
7. **导出目录行**：插入到「项目 / 恢复」卡片中，显示路径（悬停可看完整路径）和「默认 / 自定义」标签，提供「更改目录 / 打开 / 恢复默认」三个按钮。

---

### A.4 共用前端的改动清单（保证 Android 行为不变）

| 文件 | 改动 | 对 Android 的影响 |
| --- | --- | --- |
| `index.html` | 在 `app.js` 前增加一行 `<script src="desktop-bridge.js">` | 脚本第一行检测到没有 `__TAURI__` 后立即返回，无影响 |
| `app.js` · `saveFile()` | 开头增加一行：存在 `DesktopBridge` 时走 PC 分支 | Android 上不存在，走原分支 |
| `app.js` · `__onAppPause` | 改为返回 Promise | Kotlin 端 `evaluateJavascript(…, null)` 忽略返回值，无影响 |
| `app.js` · 导出提示 | PC 结果（`r.desktop`）显示实际文件名和「打开文件夹」按钮 | Android 仍显示原提示 |
| `app.js` · 版本角标、帮助 | PC 版追加「· PC」和一段 PC 操作说明 | 无影响 |
| `app.js` · `window.TMXApp` | 暴露 `toast` 给桥接脚本 | 无影响 |
| `style.css` | 末尾新增「3.5.0 增补」分节，全部在 `.is-desktop` 作用域内或为 PC 专属新元素 | 无影响 |
| `worker.js` | 仅更新注释 | 无影响 |

原有的生成、编辑、出生点、TMX 映射、小地图等全部逻辑，以及所有布局和组件样式，均未修改。

---

### A.5 PC 版专属功能与界面

- **导出目录**：可选择任意目录并持久化；导出提示中有「打开文件夹」按钮，可直接定位到文件。
- **TMX 与小地图成对命名**：重名改名时，两者使用相同后缀（Android 版重名时可能变成 `x_1.tmx` 与 `x_map_1.png`）。
- **拖放导入**：把 TMX、项目文件或地形图片拖进窗口即可导入。拖入时显示毛玻璃遮罩，提示卡片弹性浮现，图标轻微浮动。
- **F11 全屏**；**窗口大小、位置、最大化状态记忆**。
- **关闭前自动保存**：关闭窗口不会丢失最后几秒的编辑。
- **桌面滚动条**：细圆角滚动条随主题配色，替代 Windows 默认的灰色粗滚动条。
- **标题栏**跟随网页的深色 / 亮白主题。
- 发布版**禁用刷新和网页右键菜单**，调试版（`cargo run`）保留，便于用开发者工具调试。
- 界面布局与 Android 平板横屏布局一致。最小窗口 960×620，保证始终使用桌面双栏布局；拉窄后会自动切换为抽屉式布局（与原响应式规则相同）。

---

### A.6 测试记录

| 用例 | 环境 | 结果 |
| --- | --- | --- |
| 模拟 Tauri 宿主（在 Chromium 中注入 `window.__TAURI__.core.invoke`），加载真实页面和 WASM 引擎 | Headless Chromium 141 | — |
| └ `html.is-desktop`、版本角标「v3.5.0 · PC」、导出目录行显示路径 | 同上 | ✅ |
| └ 生成 160×160 地图 → 导出 TMX+小地图：两次 `save_file`，请求体为 `Uint8Array`，文件名 `[p10]测试地图.tmx` / `[p10]测试地图_map.png` 中文完整，PNG 签名正确，小地图 500×500 · 49KB | 同上 | ✅ |
| └ 导出提示「打开文件夹」→ `open_path` 收到 TMX 完整路径 | 同上 | ✅ |
| └ 切换主题 → `set_window_theme(light)`；F11 → `toggle_fullscreen`；F5 被拦截，页面状态保留 | 同上 | ✅ |
| └ 把导出的 TMX 拖入窗口 → 显示遮罩 → 导入完成（160×160 · 出生点 10 · 资源 12） | 同上 | ✅ |
| └ 帮助弹窗包含 PC 说明；`__desktopBeforeClose()` 保存后调用 `confirm_close` | 同上 | ✅ |
| └ 页面错误与控制台错误 | 同上 | ✅ 0 |
| **Android 模式回归**（无 `__TAURI__`）：无 `is-desktop`、无 `DesktopBridge`、无导出目录行，版本角标为「v3.5.0」 | 同上 | ✅ |
| 3.3.0 / 3.4.0 的单元测试与端到端用例 | Node 22 / Chromium | ✅ |
| Rust 宿主编译与运行 | — | ⚠️ 本环境无 Rust 工具链和网络，未能编译（见第 7 节） |

---

### A.7 已知限制

- **`desktop/` 的 Rust 代码未能在本环境编译**（没有 Rust 工具链，也无法下载依赖）。代码按 Tauri 2 稳定版 API（`tauri::ipc::Request` 原始请求体、`WebviewWindow::set_theme / destroy / set_fullscreen`、`Manager::path()` 等）和 rfd 0.15 编写，`Cargo.toml` 中的依赖版本为 `tauri = "2"`、`rfd = "0.15"`。如果首次编译报错，请把错误信息发给我。前端桥接已在模拟宿主中完整测试。
- **原生引擎**：如需把引擎改为原生 Rust（不经过 WASM），需要先补齐 `original-rust-map-gen` 中缺失的 `add_resource_pulls`、`clear_pool`、`place_resource_pull`（最好取得生成 `wasm-pkg` 的原始完整源码），再在 `main.rs` 中把 `rpc_call` 包装成 Tauri 命令，并让 `worker.js` 改用 `invoke`。为了保证与 Android 版输出完全一致，本版未这样做。
- **Linux**：需要 WebKitGTK 2.40 及以上，才能提供前端使用的 `CompressionStream`（TMX gzip 编解码）。较旧的发行版会在导入或导出时提示「当前 WebView 不支持压缩流」，请升级系统 WebKitGTK。
- **macOS**：未签名的 `.app` 首次打开需要在「系统设置 → 隐私与安全性」中允许。
- PC 版的项目草稿保存在 PC 的 WebView 数据目录中，与手机端不互通。跨设备迁移请使用「导出项目 / 导入 TMX/项目」。

---

### A.8 Android 版：构建与运行

与 3.4.0 相同（JDK 17、AGP 8.7.3、Kotlin 2.0.21、compileSdk 35、minSdk 23）：

```bash
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
```

版本号：`app/build.gradle.kts`（`versionCode = 15`、`versionName = "3.5.0-offline"`）与 `app.js` 的 `APP_VERSION = '3.5.0'`（两个平台共用）。PC 版的版本号在 `desktop/Cargo.toml` 和 `desktop/tauri.conf.json` 中（均为 3.5.0）。

---

### A.9 项目结构

```
app/src/main/                       # Android 版
├── java/.../MainActivity.kt        #   Kotlin 宿主（3.5.0 无逻辑改动）
└── assets/                         # ★ Android 与 PC 共用的前端 + 引擎
    ├── index.html / style.css / app.js / worker.js
    ├── desktop-bridge.js           #   3.5.0 新增：PC 桥接（Android 上为空操作）
    ├── wasm-pkg/                   #   Rust 生成引擎（WASM）
    └── blueprints/                 #   5 套地形模板
desktop/                            # PC 版（Rust + Tauri 2）
├── Cargo.toml                      #   依赖：tauri 2、serde、serde_json、rfd
├── build.rs                        #   tauri_build::build()
├── tauri.conf.json                 #   frontendDist → ../app/src/main/assets
├── capabilities/default.json       #   core:default
├── icons/                          #   由 Android 启动图标生成（png / ico / icns）
└── src/main.rs                     #   宿主：保存、导出目录、主题、全屏、关闭前保存、窗口记忆
original-rust-map-gen/              # 引擎 Rust 参考源码（不完整，见 2.3）
original-web-src/                   # 早期 Next.js 版前端（参考）
```

---

### A.10 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `desktop/**` | **新增** PC 版：Rust 宿主、Tauri 配置、权限、图标 |
| `app/src/main/assets/desktop-bridge.js` | **新增** PC 桥接 |
| `app/src/main/assets/index.html` | 引入 `desktop-bridge.js`（1 行） |
| `app/src/main/assets/app.js` | 见第 4 节（`saveFile` PC 分支、`__onAppPause` 返回 Promise、导出提示、角标、帮助）；版本 3.5.0 |
| `app/src/main/assets/style.css` | 末尾新增「3.5.0 增补」分节 |
| `app/src/main/assets/worker.js` | 仅注释 |
| `app/build.gradle.kts` | versionCode 14→15，versionName 3.4.0-offline→3.5.0-offline |
| `MainActivity.kt` | 仅注释 |
| `.gitignore` | 忽略 `desktop/target/`、`desktop/gen/` |
| `README.md` | 本文档 |

---

### A.11 版本历史

- **3.5.0**：新增 PC 版（Rust + Tauri 2，Windows / macOS / Linux），与 Android 共用前端和 WASM 引擎；提供导出目录、在文件夹中显示、TMX 与小地图成对命名、拖放导入、F11 全屏、窗口记忆、关闭前自动保存。
- 3.4.0-offline（14）：小地图 PNG 与预览一致（出生点编号 / 资源点），≤500×500、≤512KB；第四轮审查修复 10 项问题。
- 3.3.0-offline（13）：修复出生点序号 ↔ 游戏玩家（team）映射错误。
- 3.2.0-offline（12）、3.1.0-offline（11）：第二、第一轮全局审查。
- 3.0.x 及更早：出生点和队伍控制台、项目恢复、主题切换等。

---


---

## 附录 C：3.4.0 修复记录（小地图标注）

以下内容保留自 3.4.0 文档。

### A.1 核心改动：小地图 PNG 显示出生点与资源点

#### A.1.1 需求

| 要求 | 3.4.0 实现 |
| --- | --- |
| 与预览图一样能看到出生点、资源点 | 出生点：金色渐变圆 + 队伍色描边（A 蓝 / B 红）+ 玩家编号 + 投影。资源点：绿色菱形 + 深色描边。墙体叠加层同样绘制。与画布使用同一套配色和形状 |
| 分辨率 ≤ 500×500 | 长边固定为 500，短边按比例（如 400×240 → 500×300），所有路径都钳制在 500 以内 |
| 文件 ≤ 512KB | 编码后检查体积，超限时按 8% 步长逐级缩小重绘，最多 14 级，最小 96px |
| PNG 格式 | `canvas.toBlob(…, 'image/png')` |
| 名称和之前一样 | `地图名 + _map.png`，与 TMX 同名成对，如 `[p2](2)泥沼by_MP97.tmx` → `[p2](2)泥沼by_MP97_map.png`；ZIP 包内同名 |

#### A.1.2 旧版问题（原因分析）

旧版 `drawExportPng()` 虽然画了出生点和资源点，但实际上几乎看不见：

1. **小地图不放大**：缩放系数是 `min(1, 500 / 长边)`，地图小于 500 格时按「1 格 = 1 像素」输出。80×80 的地图只有 80×80 像素，160×160 的地图只有 160×160 像素。
2. **标注尺寸跟着格子走**：出生点半径为 `格子像素 × 1.6`（最小 2.2px），资源点为 `格子像素 × 1.1`（最小 1.6px）。大地图缩到 500px 时格子不到 1px，出生点只是 2px 的小点，也没有编号。
3. **形状与预览不一致**：资源点在画布上是菱形，在 PNG 里是圆点。
4. **体积超限的处理太粗糙**：每次缩小 30%，最多 6 次（500 → 350 → 245 → …），图很快缩到看不清；失败时没有任何提示。

#### A.1.3 修复思路

- **按图片尺寸，而不是格子尺寸来设计标注**：先确定输出画布（长边 500），再按画布短边计算标注大小，地图多大都能看清。
- **复用画布的视觉语言**：使用同一套颜色、渐变、描边和菱形，「所见即所导」。
- **防重叠**：出生点密集时（如 50 人地图）按最小像素间距自动缩小，保证相邻出生点不互相覆盖。
- **体积控制做成闭环**：编码 → 测量 → 不达标则小步缩小重绘，并把最终尺寸和体积反馈到界面。

#### A.1.4 修复方法（`app.js`「小地图 PNG（3.4.0 重写）」分节）

| 函数 | 作用 |
| --- | --- |
| `drawExportPng(maxDim, style)` | 缩放系数 `k = min(500, maxDim) / 长边`（小图放大、大图缩小）。地形与墙体用最近邻采样保持像素风，标注开启抗锯齿 |
| `drawPngResource()` | 资源菱形，半径 `clamp(短边 × 0.013, 2.4, 6.5)px` |
| `drawPngSpawn()` | 出生点：投影 → 径向渐变 → 队伍色描边（线宽 `R × 0.26`）→ 居中编号（两位数时字号略小） |
| 出生点半径 | `R = clamp(短边 × 0.024, 3.2, 11)`，再取 `min(R, 最小间距 × 0.48)`（下限 2.6px）。`R ≥ 4.6px` 时才画编号，保证编号可读 |
| `buildMapPngInfo(style)` | 编码并测量。超过 512KB 时 `maxDim × 0.92` 重绘，返回 `{bytes, width, height, size, style, steps}` |
| `buildMapPng()` | 导出入口（TMX+小地图、ZIP 共用），并把尺寸、体积写入 `S.lastPngInfo`，供提示和 ZIP 说明使用 |
| `showMapPngPreview()` | 预览弹窗：显示最终 PNG、尺寸、体积 / 512KB、样式、文件名，可直接导出 |

小地图有三种样式，在侧栏底部「小地图」中选择，会记入偏好设置：

| 样式 | 内容 |
| --- | --- |
| 标注：编号 + 资源（默认） | 出生点带玩家编号 + 资源点 + 墙体 |
| 标注：仅点位 | 出生点不带编号（适合 50 人等密集地图）+ 资源点 |
| 纯地形 | 与旧版相同，只有地形和墙体 |

#### A.1.5 实测数据（Headless Chromium，真实引擎生成）

| 地图 | 出生点 / 资源 | 编号 + 资源 | 仅点位 | 纯地形 |
| --- | --- | --- | --- | --- |
| 80×80（旧版输出 80×80） | 4 / 8 | 500×500 · 25KB | 500×500 · 25KB | 500×500 · 14KB |
| 160×160（旧版输出 160×160） | 10 / 10 | 500×500 · 48KB | 500×500 · 47KB | 500×500 · 27KB |
| 400×240 | 20 / 20 | 500×300 · 65KB | 500×300 · 64KB | 500×300 · 42KB |
| 1000×1000（大地图分步路径） | 50 / 49 | 500×500 · 163KB | 500×500 · 154KB | 500×500 · 72KB |
| **极端情况**：1000×1000 纯随机噪声地形 + 50 出生点 | — | 500×500 · 464KB（未触发缩小） | — | — |

所有情况都满足 ≤500×500、≤512KB，且都不需要缩小。缩小循环只作为极端情况的保险。

---

### A.2 3.4.0 审查方法

1. **对照需求逐项测量**：在浏览器中生成 80 到 1000 格、1 到 50 人的地图，读出 PNG 的宽高和字节数；再构造纯噪声地形，测试 PNG 体积上限。
2. **视觉核对**：把导出的 PNG 与画布截图并排比较，检查颜色、编号、菱形和墙体是否一致。
3. **出生点「结构性修改」排查**：3.3.0 修好了「设为玩家 1」后，继续检查其他会改变列表长度或位置的操作（删除、放置、拖动、导入），验证它们是否破坏「槽位奇偶 = 队伍」的约定。
4. **异步时序排查**：找出所有未 `await` 的引擎调用（`applyPolygons`），检查乱序响应。
5. **文件名链路**：从 `sanitizeName()` 到 Android 端的 `safeName()`，检查 TMX 与 PNG 能否保持同名成对。

---

### A.3 3.4.0 修复总览

| # | 级别 | 问题 | 文件 |
| --- | --- | --- | --- |
| 1 | 🔴 严重 | 小地图 PNG 中出生点和资源点几乎不可见、没有编号；小地图不放大（80×80 地图只输出 80px） | app.js |
| 2 | 🟠 严重 | 小地图超过 512KB 时每次缩小 30%，很快缩到看不清；失败时无提示 | app.js |
| 3 | 🟠 严重 | 删除出生点后，其后所有玩家前移一位，交替分队下全部玩家的队伍奇偶翻转 | app.js |
| 4 | 🟠 严重 | 在奇数个出生点之后放置一对镜像点，新点的队伍与槽位奇偶错开 | app.js |
| 5 | 🟠 严重 | 拖动出生点跨过地图中轴后，队伍按左右半边被悄悄改变，与槽位不一致 | app.js |
| 6 | 🟡 一般 | 多边形闭合时的同步未 `await`，快速连续编辑时较早的引擎响应覆盖较新的快照（多边形「回退」） | app.js |
| 7 | 🟡 一般 | 导入地图按左右半边推断队伍，与地图真实的槽位分队不一致；映射表大量「≠槽位」，「按队伍排槽位」还会打乱原作者的槽位 | app.js |
| 8 | 🟡 一般 | 读回校验未通过时仍静默导出 | app.js |
| 9 | 🟢 轻微 | 地图名首尾有点号或空格时，Android 存储会拒绝或改名，TMX 与 `_map.png` 不再同名成对 | app.js、MainActivity.kt |
| 10 | 🟢 轻微 | 「设为玩家 1」下拉框、删除提示、无障碍标签仍称「出生点 N」，与 3.3.0 的「玩家 N」不统一 | app.js |

---

### A.4 3.4.0 Bug 修复详解

#1 和 #2 见 A.1。

#### #3 / #4 删除和放置后槽位奇偶错乱 🟠
**现象**：10 人交替分队（1·3·5·7·9 为 A，2·4·6·8·10 为 B），删除玩家 3 后原玩家 4–10 变为 3–9，A 和 B 整体互换。
**原因**：`removeSpawnIndex()` 直接 `splice`；`placeSpawnAt()` 直接追加在末尾。两者都不考虑「槽位奇偶 = 队伍」的约定（3.3.0 只在改队伍、设为玩家 1 时维护了这条约定）。
**方法**：新增 `normalizeSlots(list)`，在删除和放置之后按当前「槽位顺序」规则（`orderBySlot`，含镜像对位）整理一次（「保持原顺序」模式除外）。槽位发生变化时，状态栏和 Toast 会注明「槽位已整理」，并可撤销。
**验证**：20 人地图删除玩家 3 后，队伍序列为 `ABABABABABABABABABB`（奇偶保持，落单的 B 排在末尾），读回校验通过。

#### #5 拖动跨中轴改变队伍 🟠
**原因**：没有手动指定队伍的出生点，队伍由 `sideTeam()` 按位置推断。
**方法**：`moveSpawn()` 移动前读取原队伍，写入新位置的 `teamOverrides`，状态栏提示「队伍保持不变」。需要换队时请在列表中修改队伍（会自动重排槽位）。

#### #6 多边形同步乱序 🟡
**方法**：`applyPolygons()` 改为串行队列（`polySyncChain`），同时用序号 `polySyncSeq` 只执行最后一次请求。因为每次请求发送的都是当时最新的 `S.polygons`，跳过中间请求不会丢数据。

#### #7 导入地图的队伍推断 🟡
**方法**：`loadTmxBytes()` 导入时，按当前「槽位顺序」规则由槽位推出队伍：交替模式下奇数号玩家为 A、偶数号为 B；A 队在前模式下前一半为 A。恢复项目时仍使用项目里保存的队伍。

#### #8 校验失败时的导出确认
`prepareTmxForExport()` 在 `S.slotVerified === false` 时弹出确认框，用户确认后才导出。

#### #9 文件名
JS 的 `sanitizeName()` 和 Kotlin 的 `safeName()` 都会去掉首尾的点号和空格，保证 `xxx.tmx` 与 `xxx_map.png` 始终同名成对。

#### #10 文案统一
下拉框、删除提示、移动提示、无障碍标签统一为「玩家 N」。

---

### A.5 3.4.0 功能优化与新增

- **小地图样式**：编号 + 资源 / 仅点位 / 纯地形，记入偏好设置。
- **小地图预览**：侧栏底部「预览」按钮或快捷键 <kbd>I</kbd>。显示最终导出的 PNG 及尺寸、体积、样式、文件名，可在弹窗中直接导出。
- **导出反馈**：导出成功的提示显示小地图实际尺寸和体积（如「_map.png（500×500 · 48KB）」）；ZIP 的 `说明.txt` 新增「小地图」一行。
- **槽位自动整理**：删除和放置出生点后自动维持队伍奇偶（见 #3、#4）。
- 帮助弹窗新增 <kbd>I</kbd> 快捷键；调试接口新增 PNG 和槽位相关函数。

---

### A.6 3.4.0 UI 与动效增强

- **预览弹窗**：棋盘格底衬托 PNG 边界；图片带模糊 → 清晰的弹性入场（`pngIn`），随后一道光泽扫过（`pngSheen`）；尺寸、体积、格式、样式以胶囊标签依次浮现。宽弹窗自适应手机屏幕。
- **底部「小地图」行**：样式选择与预览按钮并排，紧凑地放在导出按钮下方，地图生成后预览按钮才可用。
- **导出就绪提示**：「导出 TMX+小地图」按钮变为可用时，播放一次青色光晕，提示可以导出。
- 列表槽位整理沿用 3.3.0 的 FLIP 平移动画；所有新动画都遵循 `prefers-reduced-motion`。

---

### A.7 测试记录

环境：Headless Chromium 141（Playwright），加载真实页面和 WASM 引擎。

| 用例 | 结果 |
| --- | --- |
| 80×80 / 160×160 / 400×240 / 1000×1000 地图，三种样式的 PNG 尺寸与体积 | ✅ 全部 ≤500×500、≤512KB（见 A.1.5） |
| 1000×1000 纯噪声地形 + 50 出生点（PNG 最难压缩的情况） | ✅ 500×500 · 464KB |
| 导出 PNG 与画布视觉对比：出生点编号、队伍色环、菱形资源、墙体 | ✅（截图核对） |
| 50 人地图：出生点不重叠，编号可读 | ✅ |
| 预览弹窗：图片、尺寸 / 体积 / 格式 / 样式标签、文件名 | ✅ |
| 删除玩家 3 后队伍奇偶 | ✅ `ABAB…ABB` |
| 3.3.0 的映射单元测试与端到端用例回归 | ✅ |
| 全程页面错误与控制台错误 | ✅ 0 |

---

### A.8 已知限制

- **`wasm-pkg/` 未重新编译**（本环境没有 Rust 工具链）。引擎的出生点 GID 由导出前的 JS 按 team 属性重写并读回校验，结果正确；重新编译的方法见附录 B.8。
- **`MainActivity.kt` 未能实际编译**（本环境没有 Android SDK）。本轮只修改了一行文件名清理（`String.trim(vararg Char)` 是 Kotlin 标准库函数）。如果构建报错，请把错误信息反馈给我。
- 选择「导出旧版 TMX」（地图在生成 TMX 之后又被编辑过）时，小地图按**当前画布**绘制，可能与旧版 TMX 的地形略有不同。
- 小地图中的编号使用系统字体，不同设备的字形会略有差异。

---

### A.9 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/build.gradle.kts` | versionCode 13→14，versionName 3.3.0-offline→3.4.0-offline |
| `assets/app.js` | 小地图 PNG 重写、预览与样式、导出反馈、槽位整理、移动时锁定队伍、多边形同步串行化、导入队伍推断、校验失败确认、文件名清理、文案统一；版本 3.4.0 / 格式 340 |
| `assets/index.html` | 底部「小地图」样式选择与预览按钮、说明文案 |
| `assets/style.css` | 末尾新增「3.4.0 增补」分节 |
| `assets/worker.js` | 仅更新版本注释 |
| `MainActivity.kt` | 版本注释、`safeName()` 去掉首尾点号和空格 |
| `README.md` | 本文档 |

---

---

## 附录 D：3.3.0 修复记录（出生点序号映射）

以下内容保留自 3.3.0 文档。

### B.1 核心修复：出生点序号映射错误

#### B.1.1 现象

以 10 人地图为例，界面显示 10 个出生点，编号 1–10，导出后在游戏中：

| 界面出生点 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **旧版**游戏内实际玩家 | 1 | **3** | **5** | **7** | **9** | **2** | **4** | **6** | **8** | 10 |
| **3.3.0** 游戏内实际玩家 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |

后果有三个：
- 「玩家 1 与玩家 2 互为镜像对手」的布局被打乱。
- 按奇偶分队时，A 队几乎全部聚到地图同一侧。
- 「设为玩家 1」「按队伍排槽位」等功能在游戏里看起来全部失效。

#### B.1.2 根因

**铁锈战争识别指挥中心时，读的是瓦片自带的 `unit` / `team` 属性，而不是瓦片在瓦片集里的序号。** NotTiled 等铁锈地图编辑器也遵循同一约定：编辑器中放置的单位由瓦片属性决定。

内置的 5 套蓝图都包含 `50pCommandCenter` 瓦片集（`firstgid="101"`，5 列 × 10 行，50 个瓦片）。它的 `team` 属性**不是线性排列**的，而是每 10 个瓦片（两行）为一组：

| 瓦片序号 (local id) | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | … |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GID | 101 | 102 | 103 | 104 | 105 | 106 | 107 | 108 | 109 | 110 | 111 | 112 | … |
| `team` 属性 | 0 | 2 | 4 | 6 | 8 | 1 | 3 | 5 | 7 | 9 | 10 | 12 | … |

也就是说，每组的第 1 行是偶数 team，第 2 行是奇数 team。图片中每一**列**正好是一对相邻玩家（0/1、2/3……）。原始 Web 版 `original-web-src/lib/canvasRenderer.ts` 的标号代码 `pair * 2 + team` 也印证了这一布局。

旧版有三处都按「GID = 101 + 序号」处理：
1. **Rust 引擎** `placement.rs` 写入 `101 + i`。
2. **JS 导出修补** `patchTmxUnits()` 写入 `ccBase + i`。
3. **JS 导入** `parseTmx()` 按 GID 大小排序。

所以 GID 102（team 2 = 玩家 3）被当成了「出生点 2」。

#### B.1.3 为什么 3.1.0 / 3.2.0 的修复没有发现它

3.1.0 修正了「扫描顺序 ≠ 槽位」，3.2.0 修正了「firstgid 不是 101」。两次的验证方式都是「写入 TMX → 用本工具的解析器读回 → 顺序一致」。

但写入方和读取方用的是**同一个错误假设**（GID 与 team 线性对应），往返测试必然通过，而游戏并不按这个假设读取。3.3.0 的验证改为**以瓦片的 `team` 属性为唯一标准**：读回时也从属性解析 team，并用真实引擎输出复现了旧版的错误（见 B.7）。

#### B.1.4 修复思路

**以瓦片属性为唯一事实来源，不再推测 GID 规律。** 统一约定：

> **出生点 N（界面编号）= 游戏玩家 N = 瓦片 `team` 属性 N-1 = 对应的 GID**

#### B.1.5 修复方法（`app.js`「出生点槽位 ↔ GID 映射」分节）

| 函数 | 作用 |
| --- | --- |
| `tmxHeadXml(bytes)` | 只解码 TMX 中第一个 `<layer` 之前的部分（瓦片集都在这里），避免为读属性解码几十 MB 的图层数据 |
| `parseTilesets(xml)` | 解析所有内嵌瓦片集及每个 `<tile>` 的 `<property>`，跳过自闭合 tile，兼容单引号属性和 XML 实体 |
| `buildCcMap(xmlHead)` | 收集所有 `unit=commandCenter` 的瓦片，建立 **team ↔ GID 双向表**。优先使用名称含 CommandCenter 的瓦片集，缺失的 team 从其他瓦片集补齐 |
| `ccMapFor(bytes)` | 当前地图的映射（WeakMap 缓存）。没有 TMX 时（分步编辑中）使用内置蓝图的 50p 布局 |
| `readSpawnSlots()` | 按 **team** 排序读取出生点，并报告缺号、重号、无 team 属性的指挥中心 |
| `patchTmxUnits()` | 出生点 i 写入 `gidForTeam(i)`；清除所有指挥中心 GID（包括其他瓦片集中的），其他单位原样保留；支持 csv / base64 / gzip / zlib |
| `verifySpawnMapping()` | **导出前读回校验**：重新解码 Units 图层，用属性映射核对「team = i 的指挥中心坐标 = 出生点 i 的坐标」，并检查多余或重复的指挥中心 |

回退策略（找不到 `team` 属性时）：

| 情况 | 处理 | 界面标识 |
| --- | --- | --- |
| 瓦片有 `unit/team` 属性 | 按属性映射（标准情况） | 瓦片 team 属性 |
| CommandCenter 瓦片集为外部 `.tsx`、5 列、数量为 10 的倍数 | 按 50p 布局公式推断 | 50p 布局推断 |
| 其他无属性的 CommandCenter 瓦片集 | 线性顺序，并在导出时警告 | 线性顺序 |
| 尚未生成 TMX | 内置蓝图 50p 布局 | 内置蓝图 50p 布局 |

50p 布局公式（JS 与 Rust 一致，互为反函数，50 个值全部验证过）：

```
team → local:  block = ⌊team/10⌋, r = team mod 10
               local = block*10 + (r 为偶数 ? r/2 : 5 + (r-1)/2)
local → team:  block = ⌊local/10⌋, k = local mod 10
               team  = block*10 + (k < 5 ? 2k : 2(k-5)+1)
```

#### B.1.6 Rust 源码同步修复（`original-rust-map-gen/`）

- `placement.rs` 新增 `cc_gid_for_team()`、`cc_team_for_gid()`，`add_command_centers` 改为写入 `cc_gid_for_team(i)`。
- 补上被引用但缺失定义的 `rebuild_cc_matrix()`（原源码无法编译），按 `cc_positions` 顺序重写 GID。
- `pipeline.rs` 的 `run_place_cc_random` 改为按 GID 解码出的 team 排序收集出生点，不再按行扫描顺序。

`wasm-pkg/` 未重新编译（见 B.8），但这不影响正确性：引擎每次输出 TMX 后都会把 `unitsDirty` 置为 true，导出前由 JS 按属性统一重写并读回校验。重新编译后，引擎输出本身也会是正确的。

#### B.1.7 对旧地图的影响

- **导入旧版导出的地图**：现在按 team 属性读取，界面顺序就是游戏中的真实玩家顺序，所见即所得。若想恢复当初设计的对位关系，点「按队伍排槽位」即可。
- **导入缺号或重号的第三方地图**：给出提示，按 team 顺序重新编号，导出时写成连续的 team 0…n-1。游戏中缺号会少玩家，重号会让两个出生点属于同一个玩家。

---

### B.2 3.3.0 审查方法

1. **从数据源头核对**：用脚本解析 5 套蓝图的全部 50 个指挥中心瓦片属性，得出非线性布局；再对照 Rust、JS 的所有 GID 读写点（`grep 101 / firstgid / ccBase`）。
2. **用真实引擎复现**：在 Node 中直接加载 `rust_map_gen_bg.wasm` 运行 `quick_generate`，证实引擎原始输出的玩家顺序与引擎意图不一致。
3. **逐个检查出生点相关功能**：队伍选择、设为玩家 1、按队伍排槽位、导入、撤销等，确认每一项「界面上的变化是否真正落到导出 TMX」。
4. **全局通读**：`app.js`、`MainActivity.kt`、`worker.js`、`index.html`、`style.css`。
5. **回归**：Node 单元测试（映射与编码）+ Headless Chromium 加载真实页面和 WASM 的端到端测试（第 9 节）。

---

### B.3 3.3.0 修复总览

| # | 级别 | 问题 | 文件 |
| --- | --- | --- | --- |
| 1 | 🔴 致命 | 出生点序号 ↔ 游戏玩家（team）映射错误：导出与导入都按线性 GID 处理 | app.js、placement.rs、pipeline.rs |
| 2 | 🔴 严重 | 3.1.0/3.2.0 的往返校验使用同一错误假设，无法发现 #1 | app.js（verifySpawnMapping） |
| 3 | 🟠 严重 | 修改出生点的队伍 A/B 只改颜色，导出槽位不变，游戏里仍按原槽位分队 | app.js |
| 4 | 🟠 严重 | 「设为玩家 1」把选中点插到首位，其余所有玩家后移一位，交替分队的奇偶全部错乱 | app.js |
| 5 | 🟠 严重 | 导入 TMX 按 GID 大小排序出生点，与游戏内玩家顺序不同；缺号和重号无提示 | app.js |
| 6 | 🟡 一般 | 「A/B 交替」按列表顺序硬拼，玩家 1 的对位玩家经常不是它的镜像点 | app.js |
| 7 | 🟡 一般 | Rust 源码引用了未定义的 `rebuild_cc_matrix`，无法编译 | placement.rs |
| 8 | 🟡 一般 | TMX 属性只支持双引号，单引号属性（部分编辑器）读不到；XML 实体未反转义 | app.js |
| 9 | 🟡 一般 | 图层名大小写敏感，`units` / `ground` 图层被当作缺失 | app.js |
| 10 | 🟢 轻微 | 「撤销出生点」的回退分支删除出生点后残留其队伍设置 | app.js |
| 11 | 🟢 轻微 | 「按队伍排槽位」在顺序已正确时仍记录历史并提示成功 | app.js |
| 12 | 🟢 轻微 | 系统内存告急时不保存，随后渲染进程被回收会丢失最近的编辑 | MainActivity.kt |

---

### B.4 3.3.0 其他 Bug 修复详解

#### #3 修改队伍不影响导出 🟠
**原因**：`teamOverrides` 只用于着色和公平度计算。游戏中的分队由玩家槽位决定，而槽位排序只在生成或智能布置时执行一次。
**方法**：新增 `changeSpawnTeam()`。修改队伍后，按当前「槽位顺序」规则（`orderBySlot`）重排槽位，提示「玩家 X → 玩家 Y」，并提供撤销按钮。选择「保持原顺序」时不重排，只标记 TMX 需重写。
**验证**：把玩家 1 由 A 改为 B（4A/6B），槽位队伍序列变为 `ABABABABBB`，符合规则，读回校验通过。

#### #4「设为玩家 1」打乱全部槽位 🟠
**原因**：`splice + unshift` 让选中点之前的所有玩家编号整体 +1。
**方法**：新增 `makePlayerOne()`，改为「交换」。
- 「A/B 交替」模式：把目标所在的那一对与第 1 对整对交换，保持镜像对手关系。若目标是对中的 B 方，再交换这一对内部的位置和队伍。
- 其他模式：只交换两个槽位及其队伍归属。

其余玩家的编号和队伍完全不变。
**验证**：6 人镜像图中把玩家 4 设为玩家 1，结果为玩家 1/2 = 原 4/3，玩家 5/6 不变，队伍序列仍为 `ABABAB`。

#### #5 导入顺序 🟠
用 `readSpawnSlots()` 按 team 排序。存在缺号、重号或未知 team 时设置 `unitsDirty`，导出时规整为连续槽位，并提示具体缺哪些玩家、哪些重复。

#### #6 镜像对位
`orderBySlot()` 的交替模式下，对每个 A 点计算其镜像点（`mirrorPoint`），从 B 队中挑出离镜像点最近的点作为对手，于是玩家 2k-1 与 2k 互为镜像。不对称模式保持原有顺序。

#### #8 / #9 TMX 兼容性
`xmlAttrs()` 同时匹配 `"…"` 和 `'…'` 并反转义 `&amp;` 等实体；`parseTmx` 和 `findUnitsLayer` 查找图层名时不区分大小写。

#### #10 – #12
- #10：回退分支同步删除 `teamOverrides`。
- #11：顺序已符合规则时提示「无需重排」。
- #12：`onTrimMemory(TRIM_MEMORY_RUNNING_LOW+)` 调用网页 `__onAppPause` 立即自动保存。

---

### B.5 3.3.0 功能优化与新增

- **槽位映射表**（按钮或快捷键 <kbd>M</kbd>）：逐行列出玩家、team、GID、坐标、队伍和校验结果。打开时先写入 TMX，再读回核对。若某玩家的队伍与其槽位规则不符，会标出「≠槽位」，并可一键「按队伍重排槽位」。
- **导出读回校验**：每次写入出生点后自动执行。校验失败时给出错误提示，并在徽标中显示。
- **槽位映射徽标**：显示映射来源、已用/可用槽位（如 10/50）和校验状态。出生点数量超出瓦片集容量时标红，列表中超出部分显示为虚线。
- **出生点列表**：标题改为「玩家 N」，副标题显示 `team N-1 · GID`，与游戏内含义一一对应。
- **ZIP 说明文件**：附带完整的出生点槽位表（玩家 / team / GID / 坐标 / 队伍）。
- **帮助**：新增槽位规则说明和 <kbd>M</kbd> 快捷键。
- 调试接口 `window.__tmx` 新增映射相关函数。

---

### B.6 3.3.0 UI 与动效增强

- **列表重排动画（FLIP）**：改队伍、设为玩家 1、按队伍排槽位时，已有的行从旧位置平滑移到新位置（340ms，cubic-bezier(.2,.8,.2,1)），不再整表闪烁重建。新出现的行仍有入场动画。
- **对位连线**：在交替模式下选中出生点时，画布上画出到对位玩家的流动虚线（金色，虚线偏移随时间流动）。
- **选中标签**：选中点上方显示「玩家 N · team N-1 · A/B 队」气泡，描边颜色为队伍色。
- **校验徽标动效**：通过时 ✓ 弹性旋入，失败时 ! 左右抖动，待校验时呼吸闪烁。
- **映射表**：表头吸顶，行逐条错峰淡入，悬停高亮，A/B 队伍彩色标签。三套主题都适配，宽表格自动使用加宽弹窗。
- 主按钮悬停光晕、列表徽标悬停微放大、卡片箭头回弹。
- 所有新动画都遵循 `prefers-reduced-motion`。

---

### B.7 测试记录

**单元测试（Node 22，直接抽取 app.js 中的真实函数）**

| 用例 | 结果 |
| --- | --- |
| 蓝图 50 个瓦片：属性映射 = 50p 公式，正反函数互逆 | ✅ |
| 旧版线性写法：读回的玩家顺序 ≠ 写入顺序（复现 bug） | ✅ 已复现 |
| 修补后读回校验；parseTmx 顺序与界面一致；玩家 2 → GID 106、玩家 6 → GID 108 | ✅ |
| Units 图层中的非指挥中心单位保留 | ✅ |
| CSV 编码 + 小写 `units` 图层 | ✅ |
| firstgid=601 + 单引号属性 | ✅ GID 606 = team 1 |
| 外部 `.tsx`（无属性）→ 50p 推断 | ✅ |
| 导入缺号（team 1）、重号（team 2）报告 | ✅ |
| 50 人满员：50 个 GID 互不相同且校验通过 | ✅ |
| 镜像对位排序（Y 轴对称，打乱顺序输入） | ✅ 1↔2、3↔4、5↔6 均为镜像 |
| 设为玩家 1（交换） | ✅ |

**真实引擎（Node 加载 `rust_map_gen_bg.wasm`，quick_generate 160×160、10 人、Y 轴对称）**

| 用例 | 结果 |
| --- | --- |
| 引擎原始 TMX：GID 101–110 线性写入，游戏内玩家顺序 = 引擎意图？ | ❌ 否（复现 bug） |
| 经 3.3.0 修补后 | ✅ GID 101,106,102,107,103,108,104,109,105,110，校验通过 |

**端到端（Headless Chromium 141 / Playwright，加载真实页面和 WASM）**

| 用例 | 结果 |
| --- | --- |
| 生成 10 人地图 → 自动写入并校验，徽标显示「导出读回校验通过」 | ✅ |
| 改队伍 → 槽位重排；设为玩家 1 → 交换 | ✅ |
| 槽位映射表 10 行全部 ✓；导出 TMX 再用 parseTmx 读回，顺序与界面一致 | ✅ |
| 对位连线、选中标签、版本角标 v3.3.0 | ✅（截图检查） |
| 全程页面错误与控制台错误 | ✅ 0 |

---

### B.8 已知限制

本环境没有 Rust 工具链和 Android SDK：

- **`wasm-pkg/` 二进制未重新编译**。引擎仍按 `101 + 序号` 写 GID，由导出前的 JS 按属性重写并读回校验，结果正确。若要根治，请在 `original-rust-map-gen/` 中运行 `wasm-pack build --target web --release`，再把产物复制到 `assets/wasm-pkg/`。Rust 源码已同步修复。注意 `original-rust-map-gen` 是参考源码，可能还有其他缺失项需要补齐。
- **`MainActivity.kt` 未能实际编译**。本轮只新增了 `onTrimMemory`（系统 API，无新依赖）。如果构建报错，请把错误信息反馈给我。
- 游戏中的**队伍（联盟）在房间界面设置**，地图只决定玩家槽位。本工具保证槽位的奇偶（交替模式）或前后（A 队在前模式）与界面上的 A/B 一致，便于按「奇偶分队」等常见惯例开局。
- 「线性顺序」回退只适用于既没有 team 属性、又不是 50p 布局的自制瓦片集。这类地图在游戏中如何识别取决于具体瓦片集，导出时会给出警告。

---

### B.9 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/build.gradle.kts` | versionCode 12→13，versionName 3.2.0-offline→3.3.0-offline |
| `assets/app.js` | 槽位映射模块、patch/parse 重写、读回校验、队伍重排、玩家 1 交换、镜像对位、映射表、徽标、FLIP、画布连线与标签、ZIP 槽位表、快捷键 M、兼容性修复；版本 3.3.0 / 格式 330 |
| `assets/index.html` | 槽位映射表按钮、槽位映射徽标、选项文案 |
| `assets/style.css` | 末尾新增「3.3.0 增补」分节 |
| `assets/worker.js` | 仅更新版本注释 |
| `MainActivity.kt` | 版本注释、`onTrimMemory` 自动保存 |
| `original-rust-map-gen/src/algorithms/placement.rs` | `cc_gid_for_team` / `cc_team_for_gid` / `rebuild_cc_matrix`，写入改为按 team |
| `original-rust-map-gen/src/pipeline.rs` | 出生点按 team 排序收集 |
| `README.md` | 本文档 |

---

---

## 附录 E：3.2.0 修复记录

以下内容保留自 3.2.0 文档。注意其中 #7「第三方 TMX 的出生点编号」的修复仍沿用线性 GID 假设，已在 3.3.0 中彻底更正（见附录 B）。

### C.1 3.2.0 审查方法

3.1.0 已经修复了 25 项明显问题，这一轮的重点是「表面能用、但在特定操作或特定设备上会出错」的问题。具体做法：

1. **逐行通读**：完整阅读 `app.js`（约 2600 行）、`MainActivity.kt`、`worker.js`、`index.html`、`style.css`，对照引擎源码 `pipeline.rs`、`placement.rs`、`tmx.rs` 核对 JS 与引擎之间的约定（坐标、镜像规则、笔刷形状、GID 编码）。
2. **追踪状态写入点**：对每个状态字段（如 `S.smartPlacement`、`S.history`、`pendingLegacy`）用 `grep` 找出所有读写位置，检查是否「只写不读」或「并发覆盖」。
3. **构造边界场景**：快速拖动、连续弹窗、双指中途抬起、Android 9 未授权导出两个文件、第三方 TMX、0 个出生点、超大地图等。
4. **实测复现**：在 Headless Chromium（Playwright）中加载真实页面和 WASM 引擎，先在 3.1.0 上复现问题、记录数据，修复后用同一脚本回归验证（见第 9 节）。

---

### C.2 3.2.0 修复总览

| # | 严重度 | 问题 | 涉及文件 |
| --- | --- | --- | --- |
| 1 | 🔴 致命 | 快速拖动画笔时墙体变成「虚线」，单位可从缺口穿过 | app.js |
| 2 | 🔴 致命 | Android 9 及以下未授权时导出 TMX+小地图，TMX 文件被删除丢失 | MainActivity.kt |
| 3 | 🟠 严重 | 「自动优化：开/关」按钮没有任何实际作用 | app.js |
| 4 | 🟠 严重 | 大地图（>60 万格）出生点放不满时整次生成失败 | app.js |
| 5 | 🟠 严重 | 连续弹出两个对话框时第二个被错误隐藏，界面卡死 | app.js |
| 6 | 🟠 严重 | WebView 渲染进程被系统回收（大地图内存不足）时整个 App 闪退 | MainActivity.kt / app.js |
| 7 | 🟠 严重 | 第三方 TMX 的出生点瓦片集起始编号不是 101 时，导出的出生点被写成错误单位；缺少 Units 图层时出生点修改被静默丢弃 | app.js |
| 8 | 🟡 一般 | 全局撤销在子系统无记录时撤销栈错位 | app.js |
| 9 | 🟡 一般 | 等待权限的保存结果从不回传网页，网页一直显示「等待中」 | MainActivity.kt / app.js |
| 10 | 🟡 一般 | 双指缩放后抬起一指，剩下的手指无法继续平移 | app.js |
| 11 | 🟡 一般 | 双指打断后，画笔笔迹预览 / 出生点拖动残影一直显示到抬手 | app.js |
| 12 | 🟡 一般 | 桌面端在画布上拖动时选中图例、小地图等界面文字 | style.css |
| 13 | 🟡 一般 | 加载遮罩淡出的 220ms 内仍拦截画布点击 | style.css |
| 14 | 🟡 一般 | 恢复「仅参数」的项目时，画布保留旧地图并套用新项目的队伍数据；编辑模式未恢复 | app.js |
| 15 | 🟡 一般 | 「智能重新布置」在出生点数量为 0 时仍放置 1 个 | app.js |
| 16 | 🟢 轻微 | 按住空格切换窗口后，空格平移状态一直卡住 | app.js |
| 17 | 🟢 轻微 | 选中出生点后，即使 App 在后台也以约 22fps 持续重绘整张画布 | app.js |
| 18 | 🟢 轻微 | 相同 Toast 去重时只放大不重新计时，连续触发时提示一闪而过 | app.js |
| 19 | 🟢 轻微 | 对话框打开时按回车，焦点按钮和主按钮会被同时触发 | app.js |
| 20 | 🟢 轻微 | 启动时「发现上次草稿」的提示藏在可能被折叠的卡片 / 关闭的抽屉里 | app.js |

---

### C.3 3.2.0 Bug 修复详解

#### #1 画笔快速拖动断线 🔴

**现象**：在「② 墙体」步骤快速划一笔，画出来的墙是一串分离的方块。游戏里单位可以从方块之间的空隙穿过，墙体失去意义。

**原因**：引擎的 `draw_brush_walls`（`pipeline.rs`）只在 JS 传入的每个点上按笔刷尺寸落一个方块，**不会在点与点之间插值**。而浏览器的 `pointermove` 事件频率有限（尤其是手机），手指快速移动时一个事件就跨过好几格，旧实现只把事件所在的格子放进笔画。

**实测**：3.1.0 上用 5 次移动事件划一条约 76 格长的斜线（笔刷 3、Y 轴对称），只得到 **106** 个墙体格（6 个点 × 9 格 × 2 侧镜像），连续笔画应约 450 格。

**修复思路**：问题在 JS 采样，不在引擎，所以在 JS 侧把笔画补连续即可，引擎无需重编译。

**修复方法**：
- 新增 `appendStrokeCell()`：每收到一个新格子，用 **Bresenham 直线算法**把它和上一个格子之间的所有格子补进笔画。
- 优先读取 `PointerEvent.getCoalescedEvents()`：浏览器在两帧之间合并掉的中间采样点也一并使用，曲线更顺滑。
- 新增 `compactStroke()`：插值后点数变多，按笔刷半径抽稀后再发给引擎。笔刷是边长 `2r+1` 的方块，相邻中心点距离不超过 `r` 时覆盖仍然连续，同时减少 JSON 体积。

**验证**：同一脚本修复后得到 **575** 格，笔画连续；全局撤销后回到 0。

#### #2 Android 9 及以下导出时 TMX 丢失 🔴

**现象**：在 Android 6–9 上首次导出且还没授予存储权限时，「导出 TMX+小地图」最后只保存了小地图，TMX 不见了，权限对话框还可能弹两次。

**原因**：一次导出会先后调用两次 `finishSave`（TMX 和 PNG）。旧实现用单个字段 `pendingLegacy` 记录等待权限的文件，第二次调用时执行了 `pendingLegacy?.temp?.delete()` 再覆盖，**第一个文件的临时文件被直接删除**，并且又发起一次权限请求。

**修复方法**：
- `pendingLegacy` 改为队列（`ArrayList` + `pendingLock` 同步，因为 `finishSave` 运行在 JS 桥线程，权限回调运行在主线程）。
- 用 `permissionInFlight` 标记保证只发起一次权限请求；授权后在后台线程按顺序写入全部文件，拒绝时清理全部临时文件。
- `onDestroy` 中同样清理队列里的临时文件。

#### #3「自动优化：开/关」按钮无效 🟠

**原因**：`grep` 发现 `S.smartPlacement` 只在按钮点击、偏好保存和读取三处出现，生成流程从未读取它。按钮只改了文字。

**修复思路**：「自动优化」的合理含义是「如果 JS 的布局更公平就用 JS 的，否则保留引擎的」，而不是无条件替换。

**修复方法**：
- `spawnFairness()` 重构为可传入任意出生点列表和快照（原来只能评估当前状态）。
- `applySpawnPolicy()` 在 `quick_generate` 时：开启状态下额外运行一次最远点布局 `placeSpawns()`，在数量不少于引擎布局的前提下比较两者公平度，取得分高者；关闭状态下完全保留引擎布局（不足时才由 JS 补齐）。
- 采用优化时，生成完成的提示里会写明「已自动优化布局（公平度 +N）」。
- 引擎的出生点不影响地形（只写 Units 图层），替换位置后由导出前的 Units 修补写入 TMX，因此替换是安全的。

**验证**：160²/10 人/Y 轴对称各生成 3 次，开启时公平度 89/89/88，关闭时 89/74/85。

#### #4 大地图出生点不足导致整次生成失败 🟠

**原因**：面积超过 60 万格时走分步生成：海岸线 → 高度 → 资源 → JS 布出生点 → 完成。第 4 步调用 `smartPlaceAll()`，放不满就抛异常，前 3 步（可能已耗时十几秒）全部作废。

**修复方法**：`smartPlaceAll()` 新增 `allowPartial` 选项，能放几个就放几个，并用警告提示说明原因和建议；只有一个都放不下时才报错。分步编辑里的「智能随机」和「完成地图」时的自动补齐也使用该选项。

#### #5 连续弹窗竞态 🟠

**原因**：`closeModal()` 用无条件的 `setTimeout(() => m.hidden = true, 200)` 等淡出动画结束。若 200ms 内又调用 `uiChoice()`（确认后紧接着弹出下一个选择），新对话框会被这个旧定时器隐藏。它的 Promise 永远不会 resolve，调用方一直等待，界面处于锁定状态。

**修复方法**：引入 `modalToken`，每次打开加 1；关闭定时器只在令牌未变时才隐藏，打开时清除旧定时器。另外关闭后把焦点还给打开前的元素，危险操作的对话框带红色「!」图标。

**验证**：确认对话框点击确定后立即弹出第二个，900ms 后第二个仍然可见。

#### #6 渲染进程崩溃导致 App 闪退 🟠

**原因**：Android 8.0 起，WebView 渲染进程被系统杀死（最常见的是生成 2000×2000 级地图时内存不足）后，如果宿主没有处理 `onRenderProcessGone` 并返回 `true`，系统会连带杀死整个 App 进程。

**修复方法**：
- 把 WebView 的创建抽成 `createWebView()`。`onRenderProcessGone` 中销毁旧实例、关闭未完成的保存会话、重建 WebView，并以 `?recovered=1` 重新加载。
- 网页启动时检测到该参数，弹出带「立即恢复」按钮的提示，一键载入崩溃前自动保存到 IndexedDB 的草稿。
- 60 秒内崩溃超过 3 次时提示用户减小地图尺寸并退出，避免无限重启。
- 清单中声明 `android:largeHeap="true"`，降低分块 Base64 解码时 Java 堆内存不足的概率。

#### #7 第三方 TMX 的出生点编号 🟠

**原因**：导入时 `parseTmx()` 会读取文件中名为 `*CommandCenter*` 的瓦片集的 `firstgid`，但导出时 `patchTmxUnits()` 固定按 101 起写入。其他工具做的地图 firstgid 可能不同，写进去的 GID 会变成别的单位或瓦片。另外文件没有 Units 图层时函数直接返回「未修改」，用户对出生点的所有编辑都被静默丢弃。

**修复方法**：
- `patchTmxUnits()` 同样读取 CommandCenter 瓦片集的 `firstgid` 和 `tilecount`，按真实范围清除并写入出生点；超出槽位数时提示。
- 缺少 Units 图层时返回 `missing` 标记，导出时明确提示「出生点修改无法写入，地形照常导出」。

**验证**：把导出 TMX 的 firstgid 改为 601 后写入 3 个出生点，再用解析器读回，坐标与顺序完全一致。

#### #8 全局撤销栈错位

**原因**：`globalUndo()` 先把记录从撤销栈移到重做栈，再调用子系统。子系统没有记录、引擎状态失效或正忙时实际什么都没做，但两个栈已经变了，之后的撤销和重做会作用到错误的子系统。

**修复方法**：先查看栈顶，子系统真正执行成功（`undoSpawn` / `undoPolygonLocal` 返回 `true`，画笔撤销返回引擎结果）后才移动记录；已失效的记录直接丢弃，避免卡死；忙碌时直接拒绝。同时新增 `updateUndoButtons()`，所有撤销 / 重做按钮按是否有记录自动启用或禁用。

**验证**：删除出生点（10→9），全局撤销（→10），再次撤销时撤销栈为 0、重做栈为 1，撤销按钮禁用、重做按钮可用。

#### #9 异步保存结果不回传

**修复方法**：Kotlin 新增 `notifyWeb()`，用 `evaluateJavascript` 调用 `window.__onNativeSaveResult(ok, msg)`，消息经 `JSONObject.quote` 转义，避免文件名中的引号破坏脚本。网页没有该回调时退回系统 Toast。

#### #10 / #11 双指手势收尾

**原因**：第二根手指落下时，单指手势被标记为 `cancelled`。抬起一根手指后旧实现只清除了缩放状态，剩下那根手指仍挂在已作废的手势上，什么都做不了，必须全部抬起重来。被作废的画笔预览和拖动残影也没有检查 `cancelled`。

**修复方法**：缩放结束且只剩一根手指时，立即为它创建一个新的平移手势，起点取当前位置，避免画面跳动。画笔预览、拖动残影和出生点隐藏逻辑都增加 `cancelled` 判断。

**验证**：用合成触摸事件模拟双指缩放后抬起一指，剩下的手指移动 120px，画面跟随平移 120px。

#### #12 / #13 文字误选与遮罩拦截

- 地图面板、顶栏、工具栏、图例、小地图、悬浮按钮等加 `user-select: none` 和 `-webkit-touch-callout: none`。3.1.0 的截图中可以看到拖动后图例被选成蓝色。
- `.busy:not(.show) { pointer-events: none }`：遮罩淡出期间不再吞掉点击。

#### #14 – #20 其他

| # | 修复方法 |
| --- | --- |
| #14 | 项目不含 TMX 时先 `resetAll({ keepParams: true })` 清空画布再套用参数；项目文件中的 `mode` 会被恢复（快速生成 / 分步编辑）；项目格式版本号改为 `PROJECT_FORMAT = 320` |
| #15 | 出生点数量为 0 时，「智能重新布置」和「智能随机」都提示先设置数量，不再强行放 1 个 |
| #16 | 监听 `window.blur`，失焦时复位空格平移状态 |
| #17 | 选中光环的循环重绘在 `document.hidden` 时暂停，回到前台（`visibilitychange`）立即重绘 |
| #18 | Toast 去重时重新计时，并重置寿命进度条动画 |
| #19 | 回车只在焦点不在对话框按钮上时触发主按钮，避免双重触发 |
| #20 | 启动时发现草稿，除卡片内链接外，再弹出带「立即恢复」按钮的 Toast（9 秒） |

---

### C.4 3.2.0 功能优化与新增

- **手机端悬浮操作按钮**：屏幕宽度 ≤900px 时，右下角显示「撤销 / 导出 / 生成」三个悬浮按钮，不用打开抽屉就能完成最常用的操作。生成时主按钮图标旋转，没有地图时导出按钮禁用。横屏小屏时改为横排，并隐藏图例，避免与视图控制重叠。
- **Toast 操作按钮**：删除出生点、清空出生点、智能重新布置之后，提示里带「撤销」按钮；启动时的草稿提示带「立即恢复」按钮。点击 Toast 可提前关闭。
- **撤销按钮状态**：出生点撤销/重做、全局撤销/重做、多边形撤销/重做按钮按是否有记录自动启用或禁用。
- **画笔镜像预览**：绘制时同时预览按地图对称方式镜像的笔画（与引擎 `get_mirrored_positions` 规则完全一致），笔刷形状改为与引擎一致的方块，悬停时显示虚线方框。旧版只画圆点，松手后才发现另一侧也被画上。
- **自动优化有实际效果**（见 #3），并在提示里显示公平度提升了多少。
- **首次启动跟随系统深浅色**：没有手动选择过主题时，系统为浅色模式就使用「亮白」主题。
- **新快捷键**：`[` / `]` 调整画笔大小，`H` / `?` 打开帮助。
- **加载遮罩显示已用时间**：超过 1 秒后显示「已用时 x.xs」，连续的多步操作累计计时。
- **步骤条**：已完成的步骤显示 ✓，下方增加完成进度条。

---

### C.5 3.2.0 UI 与动效增强

- **出生点弹出动画**：新出现或移动到新位置的出生点在画布上以弹性缩放（easeOutBack，360ms）出现。只在动画期间持续重绘，结束后停止。
- **悬浮按钮**：入场弹性上浮，生成按钮外圈周期性扩散光环，按下有涟漪反馈。
- **对话框**：标题前加语气图标（普通为蓝色「i」，危险操作为红色「!」），按钮依次浮入，卡片背景磨砂。
- **Toast**：离开时上移并缩小；操作按钮为胶囊样式。
- **步骤条**：步骤依次浮入，完成时 ✓ 弹出，进度条平滑增长并带辉光。
- **卡片**：桌面端悬停时边框和阴影加深。
- **空状态**：背景加入缓慢漂移、边缘渐隐的网格。
- **亮白主题**：地图四周暗角减弱，与浅色界面更协调。
- 所有新动画都遵循系统的「减少动态效果」设置；不支持 `color-mix()` 的旧 WebView 有纯色回退。

---

### C.6 3.2.0 测试记录

环境：Headless Chromium 141（Playwright），1280×800 桌面与 390×844 手机视口，加载真实页面和 WASM 引擎。

| 用例 | 3.1.0 | 3.2.0 |
| --- | --- | --- |
| 快速拖动画笔（5 次移动事件、约 76 格斜线、笔刷 3、Y 轴对称）墙体格数 | ❌ 106（断线） | ✅ 575（连续） |
| 画笔笔画全局撤销 | ✅ | ✅ 回到 0 |
| 自动优化开 / 关，各生成 3 次的公平度 | ❌ 开关无效 | ✅ 开 89/89/88，关 89/74/85 |
| 确认对话框关闭后立即弹出第二个，900ms 后是否可见 | ❌ 被隐藏 | ✅ 可见 |
| 删除出生点 → 全局撤销 → 空栈再撤销 | ⚠️ 栈可能错位 | ✅ 10→9→10，栈 0/1，按钮状态正确 |
| 删除后出现「撤销」Toast 按钮 | — | ✅ |
| 导出 TMX（浏览器下载）并重新导入，出生点坐标与顺序一致 | ✅ | ✅ |
| CommandCenter firstgid 改为 601 后写入并读回 | ❌ 写成 101 起 | ✅ 一致 |
| 双指缩放后抬起一指再拖动 | ❌ 不动 | ✅ 平移 120px |
| 手机端悬浮按钮：桌面隐藏、手机显示，点击生成、导出按钮启用 | — | ✅ |
| 手机端分步模式：工具栏与悬浮按钮不重叠 | — | ✅ |
| 帮助弹窗（含新快捷键）、首次启动跟随系统主题 | — | ✅ |
| 全程页面错误与控制台错误 | ✅ 0 | ✅ 0 |

Android 侧的 #2、#6、#9 依赖真机或模拟器，本环境无法运行，已按 API 文档逐项核对逻辑。

---

### C.7 3.2.0 改动文件清单

| 文件 | 改动 |
| --- | --- |
| `app/build.gradle.kts` | versionCode 11→12，versionName 3.1.0-offline→3.2.0-offline |
| `app/src/main/AndroidManifest.xml` | 新增 `android:largeHeap="true"` |
| `MainActivity.kt` | 保存队列、结果回传、渲染进程崩溃恢复、WebView 创建函数化 |
| `assets/app.js` | 上述 #1、#3–#5、#7、#8、#10、#11、#14–#20 修复及全部新功能 |
| `assets/index.html` | 悬浮按钮组、步骤进度条、用时显示 |
| `assets/style.css` | 末尾新增「3.2.0 增补」分节（修复 #12、#13 和所有新样式） |
| `assets/worker.js` | 仅更新版本注释，逻辑不变 |
| `README.md` | 本文档 |

---

---

---

## 附录 F：3.1.0 修复记录

以下内容保留自 3.1.0 文档，便于追溯。

### D.1 3.1.0 修复总览

| # | 严重度 | 问题 | 涉及文件 |
| --- | --- | --- | --- |
| 1 | 🔴 致命 | WASM 引擎 panic 一次后永久失效，后续所有操作都失败 | worker.js / app.js |
| 2 | 🔴 致命 | App 内「导入 TMX」和「从图片导入」点了没反应 | MainActivity.kt |
| 3 | 🔴 致命 | 导出的 TMX 玩家槽位与界面编号不一致，槽位还可能不连续 | app.js |
| 4 | 🟠 严重 | 「新建项目」在 App 内永远无法执行（`confirm()` 恒为 false） | app.js |
| 5 | 🟠 严重 | 分步编辑第 1 步就自动铺满出生点 | app.js |
| 6 | 🟠 严重 | 出生点的撤销、清空、删除被立即还原 | app.js |
| 7 | 🟠 严重 | 编辑多边形后出生点从画面消失 | app.js |
| 8 | 🟠 严重 | 分步模式下单指拖动永远在画墙，无法平移 | app.js |
| 9 | 🟠 严重 | Android 15 上顶栏被状态栏遮挡（targetSdk 35 强制边到边） | MainActivity.kt |
| 10 | 🟠 严重 | 项目保存超出 localStorage 配额；恢复项目时不显示地图 | app.js |
| 11 | 🟡 一般 | 「随机资源」「完成地图」会把手动布置的出生点补齐到参数数量 | app.js |
| 12 | 🟡 一般 | 导入 TMX 后地形几乎全是陆地，资源点丢失，只支持 gzip | app.js |
| 13 | 🟡 一般 | ZIP 内的中文文件名乱码，修改时间为 1980 年 | app.js |
| 14 | 🟡 一般 | 大文件导出时整段 Base64 穿过 JS 桥，内存峰值翻倍；导出结果无法回传给网页 | MainActivity.kt / app.js |
| 15 | 🟡 一般 | 多边形模式下，多边形内部无法放置出生点 | app.js |
| 16 | 🟡 一般 | 点击出生点列表会静默切换为「放置出生点」工具 | app.js |
| 17 | 🟡 一般 | 长按删除后抬手仍会画出一笔墙 | app.js |
| 18 | 🟡 一般 | 抽屉里点任何按钮（包括海岸线方格）都会自动收起抽屉 | app.js |
| 19 | 🟡 一般 | 海岸线生成动画缩在画布左上角 | app.js |
| 20 | 🟡 一般 | 「亮白」主题下工具栏、图例、遮罩、输入框仍是深色 | style.css |
| 21 | 🟡 一般 | 「恢复默认」不恢复参数；每次操作都弹「项目已保存」 | app.js |
| 22 | 🟢 轻微 | HTML 中 `<section>` 未闭合；缺 favicon 导致 404；wasm 初始化有弃用警告 | index.html / worker.js |
| 23 | 🟢 轻微 | 导出项目的文件名写死为旧版本号 `3.0.4` | app.js |
| 24 | 🟢 轻微 | 「项目/恢复」卡片中 4 个按钮排进 3 列网格，布局错乱 | style.css |
| 25 | 🟢 轻微 | 返回键使用已废弃的 `onBackPressed`；无法关闭网页内的弹窗或抽屉 | MainActivity.kt |

---

### D.2 3.1.0 Bug 修复详解

#### #1 WASM 引擎 panic 后永久失效 🔴

**现象**：在「25V25 + XY 双轴对称」或「40×40 + 50 人」等组合下生成失败，此后连普通地图也生成不了，只能重启 App。

**原因**：引擎内置的指挥中心搜索在候选点不足时会越界，触发 Rust panic，表现为 `RuntimeError: unreachable`。wasm32 目标的 panic 策略是 abort，直接陷入 trap，栈不会展开。因此全局状态 `thread_local! RefCell<WizardState>` 的可变借用标志永远不会被释放，之后每次 `rpc_call` 执行 `borrow_mut()` 都会再次 panic。原代码在失败后用 `numPlayers=0` 重试，但面对的是同一个已经损坏的实例，重试必然失败。

我在 Node 和 Chromium 中都复现了这个问题：panic 之后，连 `get_state_snapshot` 都会报 `unreachable`。

**修复思路**：WASM 实例无法修复，只能整体替换。所以要做到三件事：识别致命错误、销毁旧 Worker、新建 Worker 后重试。

**修复方法**：

- `worker.js`：用 `isFatal()` 识别 `WebAssembly.RuntimeError`、`unreachable`、`already borrowed`、`memory access out of bounds` 等错误。一旦命中就标记为 `poisoned`，并在回传结果中带上 `fatal: true`。
- `app.js` 的 `Engine.restart()`：调用 `terminate()` 销毁旧 Worker，拒绝所有挂起的请求，然后新建 Worker 并重新初始化。每次重启 `engineEpoch` 加 1。为防止死循环，10 秒内重启超过 4 次就停止自动重启，并提示用户。
- `generate()`：`quick_generate` 失败后，先等待新引擎就绪，再用 `numPlayers=0` 重试，出生点改由 JS 的智能布局补齐。
- 分步编辑依赖引擎内部状态。引擎重启后，`engineStateUsable()` 会拦截依赖旧状态的操作，并提示用户从「① 海岸线」重新开始，避免在空状态上继续操作得到错误结果。
- 附带新增「取消」按钮：长时间生成时可以点击取消，实现方式同样是重建 Worker。

#### #2 App 内文件导入无反应 🔴

**原因**：Android WebView 默认不处理 `<input type="file">`，宿主必须实现 `WebChromeClient.onShowFileChooser`。原代码完全没有设置 `WebChromeClient`。

**修复方法**：

- 实现 `onShowFileChooser`，通过 `ActivityResultContracts.StartActivityForResult` 启动 `ACTION_OPEN_DOCUMENT`，再用 `FileChooserParams.parseResult` 把结果回传给网页。
- `.tmx` 和 `.json` 不是标准 MIME 类型，按 accept 过滤会导致系统选择器里什么都选不了。所以非图片一律使用 `*/*`，图片使用 `image/*`。
- 选择器返回的是 `content://` URI，因此设置 `allowContentAccess = true`。同时新增 `shouldOverrideUrlLoading`，禁止页面跳转到本地资源域以外的地址，安全边界不变。

#### #3 导出 TMX 的玩家槽位与界面不一致 🔴

**原因**：

1. 引擎快照里的 `cc_positions` 是按行扫描的顺序，真正的玩家槽位编码在 `units_matrix` 的 GID（101 起）里。界面按扫描顺序编号，所以「出生点 1」不一定是游戏里的玩家 1。
2. 引擎写出的 GID 可能不连续。实测 6 人图写成了 101、102、103、106、107、108，游戏内会缺少玩家 4 和 5。
3. 原代码只在「出生点坐标变化」时才修补 TMX，坐标不变但槽位错乱的情况不会被修正。

**修复方法**：

- `enginePositionsBySlot()`：读取引擎快照时，按 `units_matrix` 中的 GID 排序，得到真实的槽位顺序。
- `patchTmxUnits()`：重写 Units 图层修补逻辑。只清除并重写出生点 GID（101–150），图层里的其他单位保持不动；按 JS 出生点列表的顺序写入连续的 101、102……；同时支持 csv、gzip、zlib 三种编码。
- 每次引擎产出 TMX 后，都会把 `unitsDirty` 标记置为 true，导出前统一修补一次。出生点编辑只修改标记，不会每次都重新压缩 TMX。

**验证**：导出后用 Python 解压 Units 图层，确认 GID 为 101 到 106、彼此连续，且坐标与界面列表逐一对应（`SLOT MATCH: true`）。

#### #4「新建项目」永远无法执行 🟠

**原因**：WebView 没有设置 `WebChromeClient` 时，`window.confirm()` 不弹窗并直接返回 false。

**修复方法**：新增网页内的模态对话框组件 `uiConfirm()` 和 `uiChoice()`，基于 Promise，支持多个按钮，带缩放和淡入动画，支持 Esc 键和返回键关闭。全局已不再使用 `confirm()` 和 `alert()`。

#### #5 / #6 / #7 / #11 出生点状态混乱 🟠

这四个问题的根源相同：出生点同时存在于 Rust 引擎和 JS 覆盖层两处，原代码每次收到引擎响应后都会用一套模糊规则合并两边的数据。

| 问题 | 具体原因 |
| --- | --- |
| #5 第 1 步就出现出生点 | 生成海岸线时 `spawnOverridePositions` 为 null，于是按 `meta.num_command_centers` 自动补满 |
| #6 撤销、清空无效 | 撤销和清空发给了引擎，但 JS 覆盖层随后又把出生点补了回来 |
| #7 编辑多边形后出生点消失 | `applyPolygons()` 直接使用引擎快照，而引擎快照里没有 JS 放置的出生点 |
| #11 手动布局被补齐 | 「随机资源」和「完成地图」使用参数中的出生点数量作为目标 |

**修复思路**：出生点由 JS 唯一管理，引擎只负责地形和资源。

**修复方法**：

- `S.spawnAuthority` 作为出生点的唯一权威列表。放置、移动、删除、撤销、清空、智能布局都在 JS 中完成，与 Rust 的 cc 状态无关。
- 所有引擎响应统一经过 `applyEngineResult()`，再由 `spawnTargetFor(action)` 按操作类型决定目标数量：
  - `quick_generate`：使用参数中的人数。
  - `run_coastline`、`run_height_ocean`、`set_coastline_from_image`：清零，因为后续步骤都已失效。
  - 其他操作：保持当前数量。如果新地形让某些出生点变得不合法，只重新安置这部分，并提示用户。
- 「完成地图」时如果还没有出生点，会自动智能布置，并提示用户。

#### #8 / #16 / #17 手势冲突 🟠

**原因**：原 `pointerdown` 逻辑里，只要满足「分步模式 + 画笔模式 + 没有放置工具」，任何单指拖动都会开始画墙，所以根本无法平移。点击出生点列表会顺手设置 `placeTool='cc'`，但界面上没有任何提示。长按触发删除后，`pointerup` 仍然会提交一笔墙。

**修复方法**：

- 引入显式的工具概念，可选值为 `pan`、`brush`、`polygon`、`cc`、`resource`。画布左侧新增浮动工具栏，切换分步编辑的步骤时会自动切到对应工具，快捷键为 V、B、P、C、R。
- 重写手势状态机 `beginGesture()` / `endGesture()`，每次手势在按下时就确定类型：`pan`、`paint`、`spawn`（拖动出生点）、`context`（删除）、`tap-place`、`tap-polygon`。
- 手势被长按或第二根手指打断时会标记为 `cancelled`，抬手时直接丢弃，不再提交笔画。
- 任何工具下都可以用「中键拖动」或「按住空格拖动」临时平移，双指操作始终是缩放加平移。
- 点击出生点列表只做两件事：选中该出生点，并平滑移动视角居中显示。不再修改当前工具。

#### #9 Android 15 顶栏被状态栏遮挡 🟠

**原因**：targetSdk 35 的应用在 Android 15 上会被强制边到边显示，`statusBarColor` 也不再生效。WebView 中的 `env(safe-area-inset-*)` 在多数系统版本上取不到值。

**修复方法**：所有系统版本统一执行 `WindowCompat.setDecorFitsSystemWindows(window, false)`，再在 `OnApplyWindowInsetsListener` 中把系统栏、刘海和输入法的 Insets 设为根布局的内边距。底部内边距取导航栏与输入法高度中的较大值，所以输入框不会被键盘挡住。根布局的背景色会随网页主题同步（通过 `AndroidBridge.setSystemBars`），状态栏图标的明暗也会跟着切换。

#### #10 项目保存与恢复 🟠

**原因**：localStorage 的配额约为 5MB，而 TMX 转成 Base64 后体积膨胀约 33%，稍大的地图就会保存失败。每次 `run()` 后自动保存都会弹出「项目已保存」，提示刷屏。「恢复项目」只回填了参数，地图快照并没有恢复。另外 `humanSlot` 在下拉选项生成之前就被赋值，导致赋值无效；多边形的 ID 计数器也没有恢复，新多边形会与旧的 ID 冲突。

**修复方法**：

- 新增 `ProjectStore`（IndexedDB）。TMX 以 `Uint8Array` 原样存储，不经过 Base64，容量可达数百 MB（限制为 64MB 以内的 TMX）。
- 自动保存改为 1.5 秒防抖、静默执行，状态显示在卡片底部；只有手动保存才弹提示。
- 恢复项目时，用 TMX 解析器重建地图快照，然后再套用保存时的出生点和队伍设置，多边形 ID 计数器也同步恢复。
- 首次启动会把旧版 localStorage 中的草稿自动迁移到 IndexedDB。如果检测到上次的草稿，会显示「立即恢复」链接。
- 支持导出和导入 `.json` 项目文件（内含 Base64 编码的 TMX），可以跨设备迁移。

#### #12 TMX 导入不准确

**原因**：原代码把 Ground 图层的 GID 用 `(gid-201)/14` 线性映射为高度，而水面瓦片 GID 并不是 0，所以几乎整张地图都被判成陆地。Items 图层被直接丢弃，只支持 base64+gzip 编码。另外用 DOMParser 解析数十 MB 的 XML 会明显卡顿。

**修复方法**：

- 根据引擎源码 `tiles.rs` 中的 `TERRAIN_LEVELS` 和装饰瓦片表，构建「瓦片 ID → 高度层级」的反查表 `TILE_HEIGHT`。实际的 firstgid 从文件中名为 AutoLight 的瓦片集读取。如果超过 40% 的瓦片无法识别（例如非本工具生成的地图），就退化为近似显示，并提示用户。
- 资源池通过 8 邻域连通块分析求中心点得到；出生点按 GID 排序，即按槽位顺序。
- 支持 csv、base64、base64+gzip、base64+zlib 四种编码。图层提取改用正则配合字符串扫描，不再构建 DOM。
- 新增地图对称性检测 `detectSymmetry()`，能识别 X、Y、XY、两条对角线共五种对称，并自动设置对称选项。这样之后点「智能重新布置」也会保持对称。

#### #13 ZIP 中文文件名乱码

**原因**：本地文件头和中央目录的通用标志位都写成了 0，解压工具因此按 CP437 或 GBK 解码 UTF-8 文件名。修改时间和日期字段也都是 0。

**修复方法**：通用标志位设置 bit 11（`0x0800`，表示文件名为 UTF-8），并写入当前的 DOS 时间和日期。CRC32 从逐位计算改为查表计算，大文件打包明显更快。验证结果：Python 的 `zipfile` 读取到 `flag_bits = 0x800`，中文文件名显示正确，`unzip -t` 校验无错误。

#### #14 大文件导出

**原因**：原代码把整个文件转成一个 Base64 字符串，一次性穿过 `@JavascriptInterface`。2000×2000 的地图对应数十 MB 的字符串，JS 和 Java 两侧各持有一份 UTF-16 副本，内存峰值是文件大小的 5 倍以上。保存结果只在 Java 侧弹 Toast，网页始终认为「导出成功」。

**修复方法**：

- 新增分块桥接：`beginSave(name, mime)` 返回会话 ID；`appendChunk(id, base64)` 每次传约 768KB，块大小是 3 的倍数，保证每块 Base64 能独立解码；`finishSave(id)` 返回 `ok:<文件名>`、`pending` 或 `error:<原因>`。
- Java 侧先把数据流式写入缓存文件，最后再复制到 MediaStore（Android 10 及以上）或公共下载目录（Android 9 及以下，需要运行时权限）。
- MediaStore 写入失败时会删除残留的待定条目。启动时清理上次遗留的缓存，文件名统一过滤非法字符。
- 旧接口 `saveBase64File` 保留，内部改为调用新流程，以保持兼容。

#### #15 多边形内部无法放出生点

**原因**：多边形模式下，`wall_matrix` 存的是分层深度（深度大于 0 表示高地），不是墙体。原代码一律按「值大于 0 即为墙」判断，导致多边形内部全部被判定为不合法。

**修复方法**：`spawnCellValid()` 按模式区分判断。画笔模式只把值等于 1 的格子视为墙线；多边形模式只把分层边界视为墙线，即 3×3 范围内存在不同深度的位置。其他判定规则也与 Rust 的 `add_command_centers` 对齐：中心 3×3 必须是陆地，半径 2 内没有资源池，半径 1 内没有墙线。

#### #18 – #25 其他问题

| # | 修复方法 |
| --- | --- |
| #18 | 抽屉只在执行生成、步骤操作、导入、导出等主要操作后自动收起，调整参数、点方格、开关图层时保持打开 |
| #19 | 海岸线动画帧的分辨率低于最终地图（5→10→20→…），改为按最终地图尺寸拉伸绘制 |
| #20 | 样式表整体重写，所有颜色都由 CSS 变量提供，三套主题各自定义一组变量 |
| #21 | 「恢复默认」会把全部参数恢复为默认值（需确认）；「新建项目」保留参数，只清除地图 |
| #22 | 补上 `</section>`，内联 SVG favicon，wasm 初始化改为对象形式传参 `{ module_or_path }` |
| #23 | 导出项目的文件名改为 `<地图名>_project.json`，版本号统一由常量 `APP_VERSION` 提供 |
| #24 | 工具按钮行改为 `auto-fit` 自适应网格；4 个按钮的行使用 `.quad` 固定 4 列，窄屏时变为 2 列 |
| #25 | 改用 `OnBackPressedDispatcher`，返回键先调用网页的 `__onAndroidBack()`，依次尝试关闭弹窗、跳过动画、收起抽屉、取消多边形绘制、取消选中；网页都未处理时才退出 App |

---

### D.3 3.1.0 功能优化与新增

#### 出生点系统

- **最远点采样智能布局**：原算法按扫描顺序挑选候选点，出生点会从左上角开始扎堆。新算法 `placeSpawns()` 在真实分辨率地形上构建对称轨道（每条轨道包含一个点及其所有镜像点），每一轮选择「与已选点最小距离最大」的轨道，并从接近最优的前几名中随机挑一个，兼顾分散度与多样性。距离阈值从地图短边的 10% 开始逐步放宽，尽量放满。实测在 160×160、10 人的设置下，各对称模式的公平度从 84 提升到约 88，两队均为 5:5。
- **对称完整性**：优先使用完整的对称轨道；落在对称轴上、只能映射到自身的点视为残缺轨道，最后才使用，从而保证两侧人数平衡。
- **拖动移动**：可直接在画布上拖动出生点。拖动时显示预览，不合法的位置标红，松手后自动校验。
- **点击选中**：选中的出生点在画布上有脉冲光环，列表同步高亮并滚动到对应行，视角平滑居中。
- **队伍与槽位**：默认按出生点位于对称轴哪一侧分配 A、B 队，也可以逐个修改。「槽位顺序」可选「A/B 交替」「A 队在前」「保持原顺序」，另有「按队伍排槽位」按钮可一键重排。
- **设为玩家 1**：把任意出生点移到槽位 1。
- **镜像手动放置**：手动放置时按当前对称方式自动生成镜像点，单个镜像点不合法时自动跳过。
- **公平度分析**：在间距、边缘安全、资源平衡之外，新增两队人数平衡；结果配有环形仪表盘和颜色分级。

#### 编辑能力

- 画笔绘制时实时预览笔迹；鼠标悬停时显示画笔范围圈。
- 多边形绘制时显示跟随鼠标的预览线；选中的边会高亮。
- 第 ③ 步新增「墙体吸附强度」（引擎已有的 `wallMagnetism` 参数）和「随机种子」，可复现同样的地形。
- 海岸线模板新增「随机模板」（按当前对称方式联动）、「反转」「默认」三个按钮；联动的镜像方格会闪烁提示。
- 新增尺寸预设：80²、120²、160²、256²、400²。
- 全局撤销和重做按操作类型分派到出生点、多边形、画笔三个子系统。各卡片内的局部撤销按钮会同步更新全局撤销栈，避免之后的全局撤销多撤一步。
- 随机生成的资源点在引擎中属于同一组，删除前会弹窗确认（详见第 7 节）。

#### 导出

- 可自定义地图名称；留空时自动命名为 `[p人数]铁锈地图_时间`，与《铁锈战争》的地图命名习惯一致。
- 如果生成 TMX 之后又修改了地形或资源，导出时会弹窗提供三个选项：重新生成并导出、导出旧版、取消。侧栏底部也会持续显示「地图已修改」提示。
- 导出结果会真实回传给网页，失败时显示原因。

#### 性能

- Worker 回传的矩阵转为 `Int32Array`，以 Transferable 零拷贝传输，大地图消息传递耗时和内存明显下降。
- 图片导入的数据以 TypedArray 方式 transfer 给 Worker，不再用 `Array.from` 生成 400 万个元素的普通数组。
- 地形底图和墙体叠加层都做了离屏缓存（`WeakMap`），平移缩放时只需 `drawImage`，不再逐格 `fillRect`。
- 网格线只绘制可视区域内的部分。
- 大地图（面积超过 60 万）路径改为先放资源、再由 JS 放出生点，出生点会自动避开资源池；同时省去一次多余的整图快照传输。
- 生成动画总时长自适应，控制在约 1.5 秒以内，也可以点「跳过动画」，或在设置里关闭动画。
- 渲染统一通过 `requestAnimationFrame` 合并；`ResizeObserver` 监听画布尺寸变化。

#### 快捷键（桌面端）

| 快捷键 | 功能 |
| --- | --- |
| `Ctrl+Enter` | 生成地图 |
| `Ctrl+Z` / `Ctrl+Y` | 全局撤销 / 重做 |
| `Ctrl+S` | 保存项目 |
| `Ctrl+E` | 导出 TMX 和小地图 |
| `F` / `0` / `+` / `-` | 适应画布 / 1:1 像素 / 放大 / 缩小 |
| `V` `B` `P` `C` `R` | 切换工具：平移 / 画笔 / 多边形 / 出生点 / 资源 |
| `Del` | 删除选中的出生点 |
| `Space` + 拖动 | 临时平移 |
| `Esc` | 取消绘制、取消选中、关闭弹窗或抽屉 |

点击右上角的「?」按钮可查看完整说明。

---

### D.4 3.1.0 UI 与动效重做

- **设计系统**：「深空」「青岚」「亮白」三套主题完全由 CSS 变量驱动，切换时 Android 系统栏颜色同步变化。WebView 版本较旧、不支持 `color-mix()` 时，会使用 `@supports` 提供的纯色回退样式。
- **布局**：
  - 侧栏卡片可折叠，折叠状态会被记住，展开收起时有高度动画。
  - 「生成地图」等主要按钮固定在侧栏底部，滚动时始终可见。
  - 地图右侧有浮动的视图控制按钮，左侧有工具栏（手机上移到底部居中）。
  - 没有地图时显示空状态插画；横屏手机有专门的紧凑布局。
- **动效**：
  - 启动屏 Logo 浮动加进度条。
  - 卡片依次上浮入场，海岸线方格逐个弹出，出生点列表逐行滑入。
  - 模式切换标签带弹性滑块；开关按钮带弹性动画。
  - 所有按钮有涟漪反馈；主按钮有流光效果，运行中显示加载圈。
  - Toast 分为成功、警告、错误、信息四类，带图标、寿命进度条，相同消息只放大提示一次而不重复弹出。
  - 忙碌遮罩为三环旋转加弹性缩放；模态框缩放淡入。
  - 生成完成时画布描边脉冲；新地图淡入显示；视角移动带缓动。
  - 公平度仪表盘与数字带滚动动画；选中的出生点有脉冲光环。
  - 遵循系统的「减少动态效果」设置。
- **地图配色**：按高度分层设色（沙地、草地、深林、土地、岩石、雪地）并叠加简易山体阴影。水深采用渐变，浅滩会提亮。出生点为金色圆标，外圈颜色表示队伍（A 蓝 / B 红），内部显示编号；资源点为绿色菱形；墙体为琥珀色，缺口为青色。

---

