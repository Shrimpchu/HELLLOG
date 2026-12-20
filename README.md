# HELLLOG

[简体中文](#简体中文) | [English](#english)

---

<a id="简体中文"></a>

## 简体中文

**HELLLOG** 是一款为《绝地潜兵 2》（Helldivers 2）打造的外部桌面战绩与生涯档案面板，视觉风格致敬《战地 4》Battlelog（`battlelog.battlefield.com/bf4`），通过读取 [BF4 Kill Feedback](https://github.com/Shrimpchu/hd2-bf4-killfeed)（`v0.10.0+`）实时导出的遥测数据，提供完整的作战数据汇总与军衔晋升追踪。

### 核心功能

1. **战地 4 Battlelog 风格总览 (`OVERVIEW`)**
   - **军衔等级 (`RANK`)**：内置《绝地潜兵 2》官方 **Lv 1–300** 全部军衔名称、图标与精确经验值表（`Lv 150 = 1,168,000`、`Lv 300 = 11,080,000`），首次启动可设置当前游戏内等级，后续每场任务自动累计经验并支持手动校准。
   - **动态技术评分 (`SKILL`)**：根据近期任务的 SPM（每分钟得分）、KPM（每分钟击杀）、K/D、爆头率动态计算 `0–500` 技术评分，并展示 `K/D`、`SPM`、`KPM`、`总击杀`、`总得分`、`作战时长`。
   - **士兵立绘展示**：以当前军衔图标作为左对齐背景，由放大后的 **117 套官方护甲立绘**前景部分遮挡展示；亦支持切换为纯官方军衔徽章，并支持上传本地自定义头像与背景图。
   - **阵营服役星 (`SERVICE STARS`)**：终结族 / 机器人 / 光能族三大阵营独立进度条，**每 100 场任务晋升 1 颗服役星（`★`）**。
   - **团队协作 (`TEAM PLAY`)** 与 **双狗牌 (`DOG TAGS`)**：任务完成率环形图、摧毁设施统计，以及可自定义样式的战地风格双狗牌。
   - **追踪目标与生涯完成度 (`TRACKED GOALS` & `COMPLETION LEVEL`)**：支持一键钉选奖章、武器勤务之星或委任任务，并在总览展示 6 项生涯完成度进度条。
   - **近期 15 场战绩走势 (`RECENT 15 MISSIONS`)** 与 **近期战报 (`BATTLE REPORTS`)**：按阵营着色的交互式 15 场击杀走势柱状图与星标收藏。

2. **武器库平铺视图 (`WEAPONS`)**
   - 支持按主武器 / 佩枪 / 支援武器 / 投掷物 / 战略配备分类筛选，每行 3 张卡片平铺展示所有已有击杀记录的武器（自动排除近战武器），点击卡片可在右侧详情面板查看爆头率、单场最高击杀、出战次数与追踪按钮。

3. **全量数据统计 (`STATS`)**
   - 包含 **6 卡片生涯明细 (`DETAILS`)**（常规作战、作战效率、三大阵营、高价值目标、设施摧毁、荣誉进度）、可排序搜索的武器与载具明细表，以及敌方单位击杀明细。

4. **勋带奖章、委任任务与狗牌馆 (`AWARDS` / `ASSIGNMENTS` / `DOG TAGS`)**
   - 16 对战地 4 勋带/奖章配对卡片与右侧详情追踪面板。
   - 12 项青铜/白银/黄金 **委任任务 (`ASSIGNMENTS`)** 与 12 款可解锁 **狗牌 (`DOG TAGS`)** 实时双槽位预览。

5. **战报历史 2.0 与实时监控 (`REPORTS` & `IN MISSION`)**
   - 新增战报收藏筛选、阵营英雄横幅、4 项本场高光徽章、得分构成环形图与最佳武器/载具卡片。
   - 自动监听 `%USERPROFILE%\Documents\HELLLOG\sessions\`（实时任务 JSONL 流）与 `reports\`（任务结算 JSON），支持手动修正经验与删除战报。

6. **个性化设置 (`CUSTOMIZE`) & 三语界面**
   - 支持 **简体中文 / 繁體中文 / English** 一键切换、演示数据（Demo Data）预览模式与自定义遥测数据目录。

### 快速开始

1. 从 [Releases](https://github.com/Shrimpchu/HELLLOG/releases) 下载 `HELLLOG-v0.3.0-win-x64.exe` 直接运行（便携单文件，无需安装）。
2. 在《绝地潜兵 2》中安装 **[BF4 Kill Feedback v0.10.0+](https://github.com/Shrimpchu/hd2-bf4-killfeed/releases)** 并保持 `HELLLOG 数据导出` 开启（默认开启）。
3. 正常进行任务，HELLLOG 会自动在 `%USERPROFILE%\Documents\HELLLOG\` 中实时更新战绩。

### 开源协议

本项目采用 **MIT + NO CLAUDE License (`MITNC-1.0` / `LicenseRef-MITNC-1.0`)** 协议开源，详见 [LICENSE](./LICENSE)。  
`Copyright (c) 2026 Shrimpchu`

---

<a id="english"></a>

## English

**HELLLOG** is an external **Electron + Vite + React + TypeScript** desktop companion app for **Helldivers 2**, styled after **Battlefield 4 Battlelog** (`battlelog.battlefield.com/bf4`). It reads real-time mission telemetry exported by [BF4 Kill Feedback](https://github.com/Shrimpchu/hd2-bf4-killfeed) (`v0.10.0+`) to track your career progression, weapons, awards, and battle reports.

### Features

- **BF4 Battlelog Dashboard (`OVERVIEW`)**: Official HD2 **Lv 1–300** ranks & XP curve, dynamic `0–500` **SKILL** rating, `K/D` / `SPM` / `KPM`, 3-Faction **Service Stars** (`100 missions = 1 ★`), Team Play completion donut, Dual **Dog Tags**, Tracked/Suggested Goals, 6-bar **Completion Level**, 15-match interactive Sparkline, Top Weapons & Vehicles, Soldier Showcase (enlarged Helldiver portrait over a left-aligned current rank icon backdrop), and recent Battle Reports.
- **Tiled Weapons Arsenal (`WEAPONS`)**: 3-column tiled gallery with category filters (Primary, Secondary, Support, Throwable, Stratagem), excluding melee and sorted descending by kills, plus a sticky right-hand Weapon Inspector (HS%, Elite kills, Best Round, Missions Used, and Track toggle).
- **Full Arsenal, Details & Enemy Stats (`STATS`)**: 6-card Battlelog **Details** breakdown, searchable/sortable weapon/stratagem/vehicle table, and enemy breakdown.
- **Awards, Assignments & Dog Tags (`AWARDS`)**: Paired Medal + Ribbon tiles with sticky inspector & Track pinning, 12 Bronze/Silver/Gold **Assignments**, and a 12-tag **Dog Tags** gallery with live dual-slot preview.
- **Battle Reports 2.0 & Live Telemetry (`REPORTS` & `IN MISSION`)**: Favorite report filtering, faction hero banner, 4 Round Highlight cards, Score Breakdown Donut, Best Weapon/Vehicle cards, plus live JSONL tailing and per-report XP editing/deletion.
- **Trilingual UI (`CUSTOMIZE`)**: Supports Simplified Chinese, Traditional Chinese, and English, plus Demo Data mode and custom data folder selection.

### Development

```bash
npm install
npm run typecheck
npm run dist:win
```

### License

Licensed under the **MIT + NO CLAUDE License (`MITNC-1.0` / `LicenseRef-MITNC-1.0`)**. See [LICENSE](./LICENSE) for the full license text.  
`Copyright (c) 2026 Shrimpchu`
