import ranksRaw from '../data/ranks.json';
import catalogRaw from '../data/catalog.json';
import enemiesRaw from '../data/enemies.json';
import type {
  AggregatedEnemy,
  AggregatedWeapon,
  AwardStatus,
  CareerStats,
  CatalogData,
  CatalogItem,
  Lang,
  MissionReport,
  Profile,
  RankEntry,
} from '../types';
import { RIBBON_ORDER } from './i18n';

export const RANKS: RankEntry[] = ranksRaw as RankEntry[];
export const CATALOG: CatalogData = catalogRaw as CatalogData;

const VEHICLE_KEYWORDS = [
  'exo-45',
  'exo-49',
  'exo-51',
  'exo-55',
  'patriot exosuit',
  'emancipator exosuit',
  'lumberer',
  'bastion',
  'td-220',
  'td-110',
  'maelstrom',
  'frv',
  'm-102',
  'fast recon',
  '外骨骼',
  '堡垒',
  '堡壘',
  '风暴漩涡',
  '風暴漩渦',
  '侦察车',
  '偵察車',
];

const MELEE_CATALOG_IDS = new Set([
  'cqc_19_stun_lance',
  'cqc_30_stun_baton',
  'cqc_5_combat_hatchet',
  'cqc_2_saber',
  'cqc_42_machete',
  'cqc_73_entrenchment_tool',
  'entrenchment_tool',
  'cqc_9_defoliation_tool',
  'cqc_20_breaching_hammer',
]);

const MELEE_KEYWORDS = [
  'melee',
  'stun lance',
  'stun baton',
  'combat hatchet',
  'hatchet',
  'saber',
  'machete',
  'entrenchment tool',
  'defoliation tool',
  'breaching hammer',
  'one true flag',
  'super earth flag',
  '近战',
  '近戰',
  '眩晕长矛',
  '暈眩長槍',
  '眩晕短棍',
  '暈眩棍',
  '短柄斧',
  '战斗斧',
  '戰鬥斧',
  '军刀',
  '軍刀',
  '砍刀',
  '彎刀',
  '堑壕工具',
  '掘壕工具',
  '除叶工具',
  '除草器',
  '破门锤',
  '破門戰錘',
  '唯一真旗',
  '超级地球旗',
  '超級地球旗',
];

function normName(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d"'`]/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .trim();
}

export function isMeleeWeapon(rawKey: string, matchedItem?: CatalogItem | null): boolean {
  if (matchedItem && MELEE_CATALOG_IDS.has(matchedItem.id)) {
    return true;
  }
  const n = normName(rawKey);
  if (!n) return false;
  if (n === 'cqc' || n.startsWith('cqc ') || n.includes(' cqc ')) {
    return true;
  }
  return MELEE_KEYWORDS.some((kw) => n.includes(kw));
}

const CATALOG_INDEX: Array<{ norm: string; item: CatalogItem; isVehicle: boolean }> = [];
for (const item of CATALOG.vehicles) {
  for (const field of [item.name, item.zh_cn, item.zh_tw]) {
    if (field) CATALOG_INDEX.push({ norm: normName(field), item, isVehicle: true });
  }
}
for (const item of CATALOG.weapons) {
  for (const field of [item.name, item.zh_cn, item.zh_tw]) {
    if (field) CATALOG_INDEX.push({ norm: normName(field), item, isVehicle: false });
  }
}

interface EnemyEntry {
  pat: string;
  en: string;
  zh_cn: string;
  zh_tw: string;
}

const ENEMIES: EnemyEntry[] = enemiesRaw as EnemyEntry[];

export function localizeEnemyName(rawName: string, lang: Lang): string {
  const n = normName(rawName);
  if (!n) return rawName;

  for (const e of ENEMIES) {
    if (
      normName(e.pat) === n ||
      normName(e.en) === n ||
      normName(e.zh_cn) === n ||
      normName(e.zh_tw) === n
    ) {
      return lang === 'zh_cn' ? e.zh_cn : lang === 'zh_tw' ? e.zh_tw : e.en;
    }
  }

  let best: EnemyEntry | null = null;
  let bestLen = 0;
  for (const e of ENEMIES) {
    const p = normName(e.pat);
    if (p && (n.includes(p) || p.includes(n)) && p.length > bestLen) {
      bestLen = p.length;
      best = e;
    }
  }
  if (best) {
    return lang === 'zh_cn' ? best.zh_cn : lang === 'zh_tw' ? best.zh_tw : best.en;
  }
  return rawName;
}

export function matchCatalogWeapon(
  rawKey: string,
  lang: Lang
): { displayName: string; image: string; isVehicle: boolean; isMelee: boolean } {
  const n = normName(rawKey);
  let best: { item: CatalogItem; isVehicle: boolean } | null = null;
  let bestScore = 0;

  for (const entry of CATALOG_INDEX) {
    if (!entry.norm) continue;
    if (entry.norm === n) {
      best = { item: entry.item, isVehicle: entry.isVehicle };
      bestScore = 10000;
      break;
    }
    if (n.includes(entry.norm) || entry.norm.includes(n)) {
      const score = Math.min(n.length, entry.norm.length);
      if (score > bestScore && score >= 4) {
        bestScore = score;
        best = { item: entry.item, isVehicle: entry.isVehicle };
      }
    }
  }

  if (best) {
    const localized =
      lang === 'zh_cn'
        ? best.item.zh_cn || best.item.name
        : lang === 'zh_tw'
        ? best.item.zh_tw || best.item.name
        : best.item.name;
    return {
      displayName: localized,
      image: best.item.image,
      isVehicle: best.isVehicle,
      isMelee: !best.isVehicle && isMeleeWeapon(rawKey, best.item),
    };
  }

  const isVeh = VEHICLE_KEYWORDS.some((kw) => n.includes(kw));
  return {
    displayName: rawKey,
    image: isVeh ? 'assets/vehicles/exo_45_patriot_exosuit.svg' : 'assets/weapons/ar_23_liberator.png',
    isVehicle: isVeh,
    isMelee: !isVeh && isMeleeWeapon(rawKey, null),
  };
}

export function getRankByLevel(level: number): RankEntry {
  const clamped = Math.max(1, Math.min(RANKS.length, Math.round(level)));
  return RANKS[clamped - 1] || RANKS[0];
}

export function computeCareerStats(profile: Profile, reports: MissionReport[]): CareerStats {
  let totalKills = 0;
  let totalDeaths = 0;
  let totalHeadshots = 0;
  let totalScore = 0;
  let totalDurationSec = 0;
  let totalStructures = 0;
  let completedMissions = 0;
  let missionXpSum = 0;

  const factionCounts = { terminids: 0, automatons: 0, illuminate: 0 };
  const weaponMap = new Map<
    string,
    { rawKey: string; displayName: string; image: string; isVehicle: boolean; isMelee: boolean; kills: number; headshots: number; heavy: number; elite: number }
  >();
  const enemyMap = new Map<string, number>();
  const ribbonCounts: Record<string, number> = {};
  for (const rid of RIBBON_ORDER) ribbonCounts[rid] = 0;

  for (const r of reports) {
    totalKills += r.kills || 0;
    totalDeaths += r.deaths || 0;
    totalHeadshots += r.headshots || 0;
    totalScore += r.score_total || 0;
    totalDurationSec += r.duration_sec || 0;

    const st = r.structures || {};
    const stSum = (st.nest || 0) + (st.fabricator || 0) + (st.bulk_fabricator || 0) + (st.warpship || 0);
    totalStructures += stSum;

    if ((r.duration_sec || 0) >= 60 || (r.kills || 0) > 0) {
      completedMissions += 1;
    }

    if (r.faction === 'terminids' || r.faction === 'automatons' || r.faction === 'illuminate') {
      factionCounts[r.faction] += 1;
    }

    const overrideXp = profile.reportXpOverrides?.[r.session_id];
    missionXpSum += overrideXp !== undefined ? overrideXp : r.xp_estimated || 0;

    for (const [wKey, wVal] of Object.entries(r.weapons || {})) {
      const matched = matchCatalogWeapon(wKey, profile.lang);
      const bucketKey = `${matched.isVehicle ? 'V' : 'W'}:${matched.displayName}`;
      const cur = weaponMap.get(bucketKey) || {
        rawKey: wKey,
        displayName: matched.displayName,
        image: matched.image,
        isVehicle: matched.isVehicle,
        isMelee: matched.isMelee,
        kills: 0,
        headshots: 0,
        heavy: 0,
        elite: 0,
      };
      cur.isMelee = cur.isMelee || matched.isMelee;
      cur.kills += wVal.kills || 0;
      cur.headshots += wVal.headshots || 0;
      cur.heavy += wVal.heavy || 0;
      cur.elite += wVal.elite || 0;
      weaponMap.set(bucketKey, cur);
    }

    for (const [eKey, eKills] of Object.entries(r.enemies || {})) {
      const locEnemy = localizeEnemyName(eKey, profile.lang);
      enemyMap.set(locEnemy, (enemyMap.get(locEnemy) || 0) + (eKills || 0));
    }

    for (const [rid, count] of Object.entries(r.ribbons || {})) {
      ribbonCounts[rid] = (ribbonCounts[rid] || 0) + (count || 0);
    }
  }

  const totalMissions = reports.length;
  const completionRate = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;
  const mins = Math.max(1, totalDurationSec / 60);
  const kd = totalDeaths > 0 ? totalKills / totalDeaths : totalKills;
  const spm = totalDurationSec > 0 ? Math.round(totalScore / mins) : 0;
  const kpm = totalDurationSec > 0 ? Number((totalKills / mins).toFixed(2)) : 0;

  // Dynamic BF4-style SKILL (0-500) from up to 10 most recent missions
  let skill = 0;
  if (reports.length > 0) {
    const recent = reports.slice(0, 10);
    let rScore = 0;
    let rKills = 0;
    let rDeaths = 0;
    let rHs = 0;
    let rSec = 0;
    for (const r of recent) {
      rScore += r.score_total || 0;
      rKills += r.kills || 0;
      rDeaths += r.deaths || 0;
      rHs += r.headshots || 0;
      rSec += Math.max(1, r.duration_sec || 1);
    }
    const rMin = rSec / 60;
    const rSpm = rScore / rMin;
    const rKpm = rKills / rMin;
    const rKd = rDeaths > 0 ? rKills / rDeaths : rKills;
    const hsPct = rKills > 0 ? rHs / rKills : 0;
    const rawSkill =
      Math.min(180, (rSpm / 2200) * 160) +
      Math.min(140, (rKpm / 16) * 130) +
      Math.min(110, Math.log1p(rKd) * 38) +
      Math.min(70, hsPct * 180);
    skill = Math.max(1, Math.min(500, Math.round(rawSkill)));
  }

  const baseXp = profile.initialXp > 0 ? profile.initialXp : getRankByLevel(profile.initialLevel).xp_total;
  const totalXp = Math.max(1, baseXp + (profile.xpOffset || 0) + missionXpSum);

  let rankIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (totalXp >= RANKS[i].xp_total) {
      rankIdx = i;
    } else {
      break;
    }
  }
  const rank = RANKS[rankIdx] || RANKS[0];
  const nextRank = rankIdx + 1 < RANKS.length ? RANKS[rankIdx + 1] : null;
  const xpIntoLevel = nextRank ? totalXp - rank.xp_total : 0;
  const xpForLevel = nextRank ? Math.max(1, nextRank.xp_total - rank.xp_total) : 1;
  const rankProgressPct = nextRank ? Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpForLevel) * 100))) : 100;

  const allWeapons: AggregatedWeapon[] = Array.from(weaponMap.values())
    .map((w) => ({
      key: w.rawKey,
      displayName: w.displayName,
      image: w.image,
      isVehicle: w.isVehicle,
      isMelee: w.isMelee,
      kills: w.kills,
      headshots: w.headshots,
      heavy: w.heavy,
      elite: w.elite,
      serviceStars: Math.floor(w.kills / 100),
      starProgress: w.kills % 100,
    }))
    .sort((a, b) => b.kills - a.kills || a.displayName.localeCompare(b.displayName));

  const weapons = allWeapons.filter((w) => !w.isVehicle);
  const vehicles = allWeapons.filter((w) => w.isVehicle);

  const enemies: AggregatedEnemy[] = Array.from(enemyMap.entries())
    .map(([name, kills]) => ({ name, kills }))
    .sort((a, b) => b.kills - a.kills);

  const awards: AwardStatus[] = RIBBON_ORDER.map((id) => {
    const count = ribbonCounts[id] || 0;
    return {
      id,
      ribbons: count,
      medals: Math.floor(count / 50),
      medalProgress: count % 50,
      ribbonImage: `assets/ribbons/${id}.png`,
      medalImage: `assets/medals/${id}.png`,
    };
  });

  const makeFaction = (count: number) => ({
    count,
    stars: Math.floor(count / 100),
    pct: count % 100,
  });

  return {
    totalKills,
    totalDeaths,
    totalHeadshots,
    totalScore,
    totalDurationSec,
    totalStructures,
    totalMissions,
    completedMissions,
    completionRate,
    kd,
    spm,
    kpm,
    skill,
    totalXp,
    rank,
    nextRank,
    xpIntoLevel,
    xpForLevel,
    rankProgressPct,
    factionMissions: {
      terminids: makeFaction(factionCounts.terminids),
      automatons: makeFaction(factionCounts.automatons),
      illuminate: makeFaction(factionCounts.illuminate),
    },
    weapons,
    vehicles,
    enemies,
    awards,
  };
}

export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

export function formatNum(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}
