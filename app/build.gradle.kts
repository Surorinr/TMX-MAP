import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release 签名配置只从本机 signing/keystore.properties 读取（该目录已被 .gitignore 排除）。
// 文件不存在时（如其他开发者克隆仓库后）不配置 release 签名，assembleRelease 产出未签名包，
// debug 构建不受影响。
val keystorePropertiesFile = rootProject.file("signing/keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.exists()) {
        FileInputStream(keystorePropertiesFile).use { load(it) }
    }
}

android {
    namespace = "com.tmxmapforge.offline"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.tmxmapforge.offline"
        minSdk = 23
        targetSdk = 35
        // 3.2.0-offline (12) → 3.3.0-offline (13)：修复出生点序号 ↔ 游戏玩家(team)映射错误 + 第三轮全局审查
        // 3.3.0-offline (13) → 3.4.0-offline (14)：小地图 PNG 显示出生点/资源点 + 第四轮全局审查
        // 3.4.0-offline (14) / 3.5.0-offline (15) → 3.6.0-offline (16)：合并两条分支 + 第五轮审查 + 地图体检 / 领地图层 / 生成保护
        // 3.6.0-offline (16) → 3.7.0-offline (17)：第六轮审查（TMX 写回竞态 / 小地图成对命名等）+ 择优生成 / 接敌距离 / 体检精确化 / 分享海报
        // 3.7.0-offline (17) → 3.8.0-offline (18)：11 套地形形态模板 + 另存为 / 导出文件夹（SAF）+ 第七轮全局审查 + UI 动效
        // 3.8.0-offline (18) → 3.9.0-offline (19)：近家资源点 + 第八轮全局审查
        // 3.9.0-offline (19) → 3.10.0-offline (20)：屏幕方向锁定持久化（竖屏 / 横屏重启后保持）+ 第九轮全局审查 + UI 动效升级
        // 3.12.0-offline (22) → 3.13.0-offline (23)：离线启动回归测试修复 + 动效可访问性 + 第十二轮全局审查
        // 3.13.0-offline (23) → 3.14.0-offline (24)：第十三轮全局审查（近家资源点状态泄漏 / TMX 写回竞态 / 历史存储重构）+ 测距 / 历史收藏 / 导出候选 ZIP / 密度提示 / Android 一键分享
        // 3.14.0-offline (24) → 3.15.0-offline (25)：新图标 + 第十四轮全局审查（Toast 撤销错位 / TMX 补丁跨地图 / 近家资源撤销复活 / 处理中改出生点 / 引擎停用无法恢复）+ 命令面板 / 地形剖面 / 随机起名 / 复制小地图
        // 3.15.0-offline (25) → 3.16.0-offline (26)：5 套动态主题（极光 / 熔岩 / 星云 / 深潮 / 樱雾）+ 跟随系统 / 昼夜流转 + 主题选择面板
        // 3.16.0-offline (26) → 3.17.0-offline (27)：第十五轮全局审查（取消生成丢编辑状态 / Toast 撤销被去重吞掉 / 测距右键误删等 9 项）+ 配方码 / 实时体检徽章 / 触屏放大镜 / 专注模式 / 视图截图
        // 3.17.0-offline (27) → 3.18.0-offline (28)：第十六轮全局审查（海岸线 / 图片导入失败丢编辑状态、畸形 TMX 队伍号致主线程卡死、Android 文件选择器回调与持久授权泄漏、图层与标签页 aria 状态缺失，共 6 项）
        // 3.18.0-offline (28) → 3.19.0-offline (29)：第十七轮全局审查（多步生成取消后半成品地图与旧 TMX 错配、配方码混用参数、文件选择器回调重复完成、导出文件夹被瞬时错误遗忘等）+ 出生点上限 100 / 30V30·40V40·50V50 / 自由混战 FFA + 对称检查 / 出生点巡视 / 玩家对比
        // 3.19.0-offline (29) → 3.20.0-offline (30)：第十八轮全局审查（分步重跑步骤后导出 / 自动保存抹掉上一张地图出生点、项目载荷错配、51 号之后槽位误报、FFA 编号起点、FFA 对位连线）+ 公平度一键微调 / 落点热力 / 对称修复
        // 3.20.0-offline (30) → 3.21.0-offline (31)：近家陆地占比偏好读取范围放宽到 10～90
        // 3.21.0-offline (31) → 3.22.0-offline (32)：陆地占比真正作用于所有模板（海平面按目标分位数校准 / 修正降序 smooth / 后处理偏差反馈）
        // 3.22.1-offline (33) → 3.23.0-offline (34)：以 50% 模板为基准做有符号距离场形态学缩放，保护岛屿/群岛/河道/山湖/火山结构骨架并校准实际陆地比例
        // 3.23.1-offline (35) → 3.23.2-offline (36)：修复结构性水域被比例缩放填平（双河三块陆地被连通）、群岛 / 迷宫高陆地档水道退化
        // 3.23.2-offline (36) → 3.24.0-offline (37)：重写地形形态模板层（比例无关的陆地优先级场 + 精确选格），陆地占比只改变陆地多少、不改变模板形态
        // 3.24.0-offline (37) → 3.24.1-offline (38)：全量审查修复（种子折叠 / 配方码版本 / 模板场缓存 / 山地档位 / 对角对称宽度 / open_path 限定）
        // 3.24.1-offline (38) → 3.25.0-offline (39)：地形形态按「陆地比例参照物」重做（山湖 / 火山 / 两岸狭路 / 群岛 / 沙漠 / 大陆）
        // 3.25.0-offline (39) → 3.26.0-offline (40)：第二十轮审查修复 + 新旧对比 / 种子画廊 + 6 套新主题 + 9 种界面语言
        // 3.26.0-offline (40) → 3.27.0-offline (41)：第二十一轮 · 4 套衍生地形形态 + 形态总览 / 种子收藏 + 6 套新主题
        // 3.27.0-offline (41) → 3.28.0-offline (42)：主题切换闪帧 / 连续点击竞态修复 + 画布去重重绘 + 轻量颜色过渡
        // 3.28.0-offline (42) → 3.29.0-offline (43)：第二十三轮全量审查确认 + 跨文件版本标注同步
        // 3.29.0-offline (43) → 3.30.0-offline (44)：自动保存状态独立显示 / 失败备份入口 / 未处理错误提示
        // 3.30.0-offline (44) → 3.31.0-offline (45)：可调海岸线网格编辑器（5–30 / 画笔 / 橡皮 / 悬停预览 / 撤销重做）+ 引擎细分次数按种子网格尺寸计算 + 配方码 v5
        // 3.31.0-offline (45) → 3.32.0-offline (46)：移植上游起始建造者（starting_builders 瓦片集 + TMX 每个指挥中心旁生成同队建造者）
        // 3.32.0-offline (46) → 3.33.0-offline (47)：网格编辑器间隙落笔 / 预览增量更新 / 拖出后清残留 / 形态模式 inert 禁用 / 方格无障碍多语言 / 50+ 人边界回归
        // 3.33.0-offline (47) → 3.34.0-offline (48)：出生点 / 矿点落在水面或岩浆上的缺陷修复 + 成图地形真值与落点体检
        // 3.34.0-offline (48) → 3.35.0-offline (49)：修复引擎语法错误并重编译 WASM（3×3 硬约束生效）+ 移除随机性平滑保护 + 手动放置 3×3 校验 + 落点体检不再误迁合法落点
        // 3.35.0-offline (49) → 3.36.0-offline (50)：实景贴图 / 镜像联动 / 方向键微调 + 旧墙残留、清空不可撤销、资源池重叠与读回丢点、编号与队伍错乱等修复（引擎与原生层未改动）
        // 3.36.0-offline (50) → 3.37.0-offline (51)：引擎侧旧墙清理 + 镜像轨道不重叠 + PC 跟随系统标题栏 + 实景贴图刷新修复
        // 3.37.0-offline (51) → 3.38.0-offline (52)：右键删一个资源点误删全部 / 旧草稿与导入前地图被覆盖等修复 + 导入地图可编辑资源点 + 资源点撤销 + 配方码二维码 + 坐标标尺与跳转（引擎与原生层未改动）
        // 3.38.0-offline (52) → 3.39.0-offline (53)：资源点镜像删除一致性 + 草稿卡片收起 + 二维码错误提示
        // 3.39.0-offline (53) → 3.40.0-offline (54)：审查修复（跨地图 TMX 污染 / 未备份编辑被丢弃 / 视图被重置等）+ 分步编辑进度保存与恢复 + 多边形顶点拖动 + CI（引擎与原生层未改动）
        versionCode = 54
        versionName = "3.40.0-offline"
    }
    signingConfigs {
        create("release") {
            if (keystorePropertiesFile.exists()) {
                keyAlias = keystoreProperties["keyAlias"] as String
                keyPassword = keystoreProperties["keyPassword"] as String
                storeFile = rootProject.file(keystoreProperties["storeFile"] as String)
                storePassword = keystoreProperties["storePassword"] as String
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (keystorePropertiesFile.exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    // 资源目录中的 .wasm / .tmx 不压缩打包，WebViewAssetLoader 读取更快
    androidResources { noCompress.addAll(listOf("wasm", "tmx")) }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
