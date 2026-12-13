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
   - **常用武器 / 常用载具 (`TOP WEAPONS` / `TOP VEHICLES`)** 与 **近期战报 (`BATTLE REPORTS`)**。

2. **武器库平铺视图 (`WEAPONS`)**
   - 每行 3 张卡片平铺展示所有已有击杀记录的武器（自动排除近战武器），按击杀数降序排列，呈现击杀、爆头、重型击杀及勤务之星进度。

3. **全量数据统计 (`STATS`)**
   - 可排序、可搜索的武器与载具明细表（击杀数、爆头数、重型击杀、武器服役星 `100 杀/星`），以及敌方单位击杀明细。

4. **16 种勋带与 16 种奖章 (`AWARDS`)**
   - 完整收录 Mod 的 16 种战地 4 勋带及对应 16 枚战地 4 奖章（**每 50 条勋带晋升 1 枚奖章**）。

5. **战报历史与实时监控 (`REPORTS` & `IN MISSION`)**
   - 自动监听 `%USERPROFILE%\Documents\HELLLOG\sessions\`（实时任务 JSONL 流）与 `reports\`（任务结算 JSON）。
   - 支持单场战报经验值手动修正与战报删除。

6. **个性化设置 (`CUSTOMIZE`) & 三语界面**
   - 支持 **简体中文 / 繁體中文 / English** 一键切换、演示数据（Demo Data）预览模式与自定义遥测数据目录。

### 快速开始

1. 从 [Releases](https://github.com/Shrimpchu/HELLLOG/releases) 下载 `HELLLOG-v0.2.0-win-x64.exe` 直接运行（便携单文件，无需安装）。
2. 在《绝地潜兵 2》中安装 **[BF4 Kill Feedback v0.10.0+](https://github.com/Shrimpchu/hd2-bf4-killfeed/releases)** 并保持 `HELLLOG 数据导出` 开启（默认开启）。
3. 正常进行任务，HELLLOG 会自动在 `%USERPROFILE%\Documents\HELLLOG\` 中实时更新战绩。

---

<a id="english"></a>

## English

**HELLLOG** is an external **Electron + Vite + React + TypeScript** desktop companion app for **Helldivers 2**, styled after **Battlefield 4 Battlelog** (`battlelog.battlefield.com/bf4`). It reads real-time mission telemetry exported by [BF4 Kill Feedback](https://github.com/Shrimpchu/hd2-bf4-killfeed) (`v0.10.0+`) to track your career progression, weapons, awards, and battle reports.

### Features

- **BF4 Battlelog Dashboard (`OVERVIEW`)**: Official HD2 **Lv 1–300** ranks & XP curve, dynamic `0–500` **SKILL** rating, `K/D` / `SPM` / `KPM`, 3-Faction **Service Stars** (`100 missions = 1 ★`), Team Play completion donut, customizable Dual **Dog Tags**, Top Weapons & Vehicles (100% offline assets), Soldier Showcase (enlarged Helldiver portrait over a left-aligned current rank icon backdrop, or Rank Icon mode + custom avatar/background), and recent Battle Reports.
- **Tiled Weapons Arsenal (`WEAPONS`)**: 3-column tiled gallery displaying all weapons with recorded kills (excluding melee), sorted descending by kills with headshots, heavy kills, and Weapon Service Stars (`100 kills = 1 ★`) progress.
- **Full Arsenal & Enemy Stats (`STATS`)**: Searchable and sortable weapon/stratagem/vehicle table with Weapon Service Stars (`100 kills = 1 ★`) and enemy breakdown.
- **16 Ribbons & 16 Medals (`AWARDS`)**: Tracks all 16 BF4 Ribbons and their 16 corresponding BF4 Medals (`50 ribbons = 1 medal`).
- **Battle Reports & Live Telemetry (`REPORTS` & `IN MISSION`)**: Automatically watches `%USERPROFILE%\Documents\HELLLOG\sessions\` (live JSONL) and `reports\` (post-mission JSON), with per-report XP editing and deletion.
- **Trilingual UI (`CUSTOMIZE`)**: Supports Simplified Chinese, Traditional Chinese, and English, plus Demo Data mode and custom data folder selection.

### Development

```bash
npm install
npm run typecheck
npm run dist:win
```
