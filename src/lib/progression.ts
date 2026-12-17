import type { AssignmentStatus, CareerStats, DogTagDef, Lang, MissionReport, Profile } from '../types';
import { getMedalTitle, getRibbonTitle, t } from './i18n';

export const DOG_TAGS: DogTagDef[] = [
  {
    id: 'bf4_obsidian',
    cssClass: 'dogtag-obsidian',
    titleEn: 'Obsidian Carbon',
    titleZhCn: '黑曜石碳纤',
    titleZhTw: '黑曜石碳纖',
    unlockEn: 'Starter Tag',
    unlockZhCn: '初始解锁',
    unlockZhTw: '初始解鎖',
    starter: true,
  },
  {
    id: 'super_earth_gold',
    cssClass: 'dogtag-gold',
    titleEn: 'Super Earth Gold',
    titleZhCn: '超级地球金标',
    titleZhTw: '超級地球金標',
    unlockEn: 'Starter Tag',
    unlockZhCn: '初始解锁',
    unlockZhTw: '初始解鎖',
    starter: true,
  },
  {
    id: 'helldiver_cobalt',
    cssClass: 'dogtag-cobalt',
    titleEn: 'Super Earth Cobalt',
    titleZhCn: '超级地球钴蓝',
    titleZhTw: '超級地球鈷藍',
    unlockEn: 'Starter Tag',
    unlockZhCn: '初始解锁',
    unlockZhTw: '初始解鎖',
    starter: true,
  },
  {
    id: 'crimson_veteran',
    cssClass: 'dogtag-crimson',
    titleEn: 'Malevelon Crimson',
    titleZhCn: '麦哲伦猩红',
    titleZhTw: '麥哲倫猩紅',
    unlockEn: 'Starter Tag',
    unlockZhCn: '初始解锁',
    unlockZhTw: '初始解鎖',
    starter: true,
  },
  {
    id: 'seaf_veteran',
    cssClass: 'dogtag-steel',
    titleEn: 'SEAF Vanguard',
    titleZhCn: 'SEAF 精锐先锋',
    titleZhTw: 'SEAF 精銳先鋒',
    unlockEn: 'Complete Assignment: First Blood',
    unlockZhCn: '完成委任：初露锋芒',
    unlockZhTw: '完成委任：初露鋒芒',
    assignmentId: 'first_blood',
  },
  {
    id: 'deadeye_bronze',
    cssClass: 'dogtag-bronze',
    titleEn: 'Deadeye Marksman',
    titleZhCn: '神射手铜章',
    titleZhTw: '神射手銅章',
    unlockEn: 'Complete Assignment: Precision Doctrine',
    unlockZhCn: '完成委任：精确火力',
    unlockZhTw: '完成委任：精確火力',
    assignmentId: 'precision_doctrine',
  },
  {
    id: 'terminid_hunter',
    cssClass: 'dogtag-amber',
    titleEn: 'Termicide Stalker',
    titleZhCn: '终结族猎手',
    titleZhTw: '終結族獵手',
    unlockEn: 'Complete Assignment: Bug Exterminator',
    unlockZhCn: '完成委任：虫群清道夫',
    unlockZhTw: '完成委任：蟲群清道夫',
    assignmentId: 'bug_exterminator',
  },
  {
    id: 'demo_expert',
    cssClass: 'dogtag-slate',
    titleEn: 'Ordnance Breacher',
    titleZhCn: '爆破突击专家',
    titleZhTw: '爆破突擊專家',
    unlockEn: 'Complete Assignment: Siege Breaker',
    unlockZhCn: '完成委任：堡垒粉碎者',
    unlockZhTw: '完成委任：堡壘粉碎者',
    assignmentId: 'siege_breaker',
  },
  {
    id: 'tank_buster',
    cssClass: 'dogtag-emerald',
    titleEn: 'Armor Piercer',
    titleZhCn: '重甲克星',
    titleZhTw: '重甲剋星',
    unlockEn: 'Complete Assignment: Heavy Hunter',
    unlockZhCn: '完成委任：重型猎手',
    unlockZhTw: '完成委任：重型獵手',
    assignmentId: 'heavy_hunter',
  },
  {
    id: 'deathless_vanguard',
    cssClass: 'dogtag-midnight',
    titleEn: 'Unbroken Diver',
    titleZhCn: '零伤亡铁壁',
    titleZhTw: '零傷亡鐵壁',
    unlockEn: 'Complete Assignment: Ghost Protocol',
    unlockZhCn: '完成委任：幽灵行动',
    unlockZhTw: '完成委任：幽靈行動',
    assignmentId: 'ghost_protocol',
  },
  {
    id: 'malevelon_creek',
    cssClass: 'dogtag-violet',
    titleEn: 'Automaton Bane',
    titleZhCn: '智械终结者',
    titleZhTw: '智械終結者',
    unlockEn: 'Complete Assignment: Iron Curtain',
    unlockZhCn: '完成委任：铁幕肃清',
    unlockZhTw: '完成委任：鐵幕肅清',
    assignmentId: 'iron_curtain',
  },
  {
    id: 'super_earth_legend',
    cssClass: 'dogtag-imperial',
    titleEn: 'Galactic Marshal',
    titleZhCn: '银河元帅荣耀',
    titleZhTw: '銀河元帥榮耀',
    unlockEn: 'Complete Assignment: Living Legend',
    unlockZhCn: '完成委任：超级地球传奇',
    unlockZhTw: '完成委任：超級地球傳奇',
    assignmentId: 'living_legend',
  },
];

export function getDogTagCssClass(id: string, fallback = 'dogtag-obsidian'): string {
  const found = DOG_TAGS.find((d) => d.id === id);
  return found ? found.cssClass : fallback;
}

export function getDogTagTitle(tag: DogTagDef, lang: Lang): string {
  if (lang === 'zh_cn') return tag.titleZhCn;
  if (lang === 'zh_tw') return tag.titleZhTw;
  return tag.titleEn;
}

export function getDogTagUnlockText(tag: DogTagDef, lang: Lang): string {
  if (lang === 'zh_cn') return tag.unlockZhCn;
  if (lang === 'zh_tw') return tag.unlockZhTw;
  return tag.unlockEn;
}

interface AssignmentMeta {
  en: string;
  zh_cn: string;
  zh_tw: string;
  descEn: string;
  descZhCn: string;
  descZhTw: string;
}

const ASSIGNMENT_META: Record<string, AssignmentMeta> = {
  first_blood: {
    en: 'FIRST BLOOD',
    zh_cn: '初露锋芒',
    zh_tw: '初露鋒芒',
    descEn: 'Eliminate 500 enemies across recorded missions',
    descZhCn: '在战报记录中累计击杀 500 名敌人',
    descZhTw: '在戰報記錄中累計擊殺 500 名敵人',
  },
  precision_doctrine: {
    en: 'PRECISION DOCTRINE',
    zh_cn: '精确火力',
    zh_tw: '精確火力',
    descEn: 'Score 250 career headshots',
    descZhCn: '累计达成 250 次爆头击杀',
    descZhTw: '累計達成 250 次爆頭擊殺',
  },
  bug_exterminator: {
    en: 'BUG EXTERMINATOR',
    zh_cn: '虫群清道夫',
    zh_tw: '蟲群清道夫',
    descEn: 'Eliminate 600 Terminids',
    descZhCn: '累计击杀 600 只终结族单位',
    descZhTw: '累計擊殺 600 隻終結族單位',
  },
  siege_breaker: {
    en: 'SIEGE BREAKER',
    zh_cn: '堡垒粉碎者',
    zh_tw: '堡壘粉碎者',
    descEn: 'Destroy 30 enemy nests, fabricators, or warpships',
    descZhCn: '累计摧毁 30 个虫巢、制造厂或跃迁飞船',
    descZhTw: '累計摧毀 30 個蟲巢、製造廠或躍遷飛船',
  },
  heavy_hunter: {
    en: 'HEAVY HUNTER',
    zh_cn: '重型猎手',
    zh_tw: '重型獵手',
    descEn: 'Destroy 150 heavy armor units',
    descZhCn: '累计击杀 150 个重型装甲单位',
    descZhTw: '累計擊殺 150 個重型裝甲單位',
  },
  ghost_protocol: {
    en: 'GHOST PROTOCOL',
    zh_cn: '幽灵行动',
    zh_tw: '幽靈行動',
    descEn: 'Complete a mission with 200+ kills and 0 deaths',
    descZhCn: '在单场任务中以 0 阵亡达成 200+ 击杀',
    descZhTw: '在單場任務中以 0 陣亡達成 200+ 擊殺',
  },
  iron_curtain: {
    en: 'IRON CURTAIN',
    zh_cn: '铁幕肃清',
    zh_tw: '鐵幕肅清',
    descEn: 'Eliminate 1,000 Automatons',
    descZhCn: '累计击杀 1,000 台机器人单位',
    descZhTw: '累計擊殺 1,000 台機器人單位',
  },
  arsenal_master: {
    en: 'ARSENAL MASTER',
    zh_cn: '全能军械库',
    zh_tw: '全能軍械庫',
    descEn: 'Earn 10 total Weapon Service Stars',
    descZhCn: '累计获得 10 颗武器勤务之星',
    descZhTw: '累計獲得 10 顆武器勤務之星',
  },
  medal_collector: {
    en: 'MEDAL COLLECTOR',
    zh_cn: '勋章收藏家',
    zh_tw: '勳章收藏家',
    descEn: 'Earn 5 total BF4 Medals',
    descZhCn: '累计获得 5 枚战地 4 奖章',
    descZhTw: '累計獲得 5 枚戰地風雲 4 獎章',
  },
  unstoppable_streak: {
    en: 'UNSTOPPABLE STREAK',
    zh_cn: '势不可挡',
    zh_tw: '勢不可擋',
    descEn: 'Reach a 50+ kill streak in a single mission',
    descZhCn: '单场任务达到 50+ 连杀',
    descZhTw: '單場任務達到 50+ 連殺',
  },
  war_hero: {
    en: 'WAR HERO',
    zh_cn: '战区英雄',
    zh_tw: '戰區英雄',
    descEn: 'Reach 5,000 total career kills',
    descZhCn: '生涯累计击杀达到 5,000',
    descZhTw: '生涯累計擊殺達到 5,000',
  },
  living_legend: {
    en: 'LIVING LEGEND',
    zh_cn: '超级地球传奇',
    zh_tw: '超級地球傳奇',
    descEn: 'Earn 25 total Weapon Service Stars',
    descZhCn: '累计获得 25 颗武器勤务之星',
    descZhTw: '累計獲得 25 顆武器勤務之星',
  },
};

export function getAssignmentTitle(id: string, lang: Lang): string {
  const m = ASSIGNMENT_META[id];
  if (!m) return id;
  if (lang === 'zh_cn') return m.zh_cn;
  if (lang === 'zh_tw') return m.zh_tw;
  return m.en;
}

export function getAssignmentDesc(id: string, lang: Lang): string {
  const m = ASSIGNMENT_META[id];
  if (!m) return '';
  if (lang === 'zh_cn') return m.descZhCn;
  if (lang === 'zh_tw') return m.descZhTw;
  return m.descEn;
}

export function computeAssignments(stats: CareerStats, reports: MissionReport[]): AssignmentStatus[] {
  const hasGhostRun = reports.some((r) => (r.kills || 0) >= 200 && (r.deaths || 0) === 0);
  const maxZeroDeathKills = reports.reduce(
    (best, r) => ((r.deaths || 0) === 0 && (r.kills || 0) > best ? r.kills || 0 : best),
    0
  );

  const defs: Array<{
    id: string;
    tier: 'bronze' | 'silver' | 'gold';
    current: number;
    target: number;
    rewardDogTagId: string;
  }> = [
    { id: 'first_blood', tier: 'bronze', current: stats.totalKills, target: 500, rewardDogTagId: 'seaf_veteran' },
    { id: 'precision_doctrine', tier: 'bronze', current: stats.totalHeadshots, target: 250, rewardDogTagId: 'deadeye_bronze' },
    { id: 'bug_exterminator', tier: 'bronze', current: stats.factionKills.terminids, target: 600, rewardDogTagId: 'terminid_hunter' },
    { id: 'siege_breaker', tier: 'bronze', current: stats.totalStructures, target: 30, rewardDogTagId: 'demo_expert' },
    { id: 'heavy_hunter', tier: 'silver', current: stats.totalHeavyKills, target: 150, rewardDogTagId: 'tank_buster' },
    { id: 'ghost_protocol', tier: 'silver', current: hasGhostRun ? 200 : maxZeroDeathKills, target: 200, rewardDogTagId: 'deathless_vanguard' },
    { id: 'iron_curtain', tier: 'silver', current: stats.factionKills.automatons, target: 1000, rewardDogTagId: 'malevelon_creek' },
    { id: 'arsenal_master', tier: 'silver', current: stats.totalWeaponStars, target: 10, rewardDogTagId: 'seaf_veteran' },
    { id: 'medal_collector', tier: 'gold', current: stats.totalMedals, target: 5, rewardDogTagId: 'super_earth_legend' },
    { id: 'unstoppable_streak', tier: 'gold', current: stats.maxKillStreak, target: 50, rewardDogTagId: 'deathless_vanguard' },
    { id: 'war_hero', tier: 'gold', current: stats.totalKills, target: 5000, rewardDogTagId: 'super_earth_legend' },
    { id: 'living_legend', tier: 'gold', current: stats.totalWeaponStars, target: 25, rewardDogTagId: 'super_earth_legend' },
  ];

  return defs.map((d) => {
    const capped = Math.min(d.target, Math.max(0, d.current));
    const pct = Math.min(100, Math.round((capped / d.target) * 100));
    return {
      id: d.id,
      tier: d.tier,
      current: d.current,
      target: d.target,
      pct,
      completed: d.current >= d.target,
      rewardDogTagId: d.rewardDogTagId,
    };
  });
}

export function getUnlockedDogTagIds(assignments: AssignmentStatus[]): Set<string> {
  const unlocked = new Set<string>();
  for (const tag of DOG_TAGS) {
    if (tag.starter) unlocked.add(tag.id);
  }
  for (const a of assignments) {
    if (a.completed && a.rewardDogTagId) {
      unlocked.add(a.rewardDogTagId);
    }
  }
  return unlocked;
}

export interface ResolvedGoalCard {
  key: string;
  kind: 'award' | 'weapon' | 'assignment';
  id: string;
  title: string;
  subtitle: string;
  current: number;
  target: number;
  pct: number;
  icon?: string;
  isPinned: boolean;
}

export function resolveTrackedGoals(
  profile: Profile,
  stats: CareerStats,
  assignments: AssignmentStatus[],
  lang: Lang
): ResolvedGoalCard[] {
  const pinned = profile.trackedGoals || [];
  const cards: ResolvedGoalCard[] = [];

  for (const g of pinned.slice(0, 4)) {
    if (g.kind === 'award') {
      const aw = stats.awards.find((a) => a.id === g.id);
      if (aw) {
        cards.push({
          key: `award:${aw.id}`,
          kind: 'award',
          id: aw.id,
          title: getMedalTitle(aw.id, lang),
          subtitle: getRibbonTitle(aw.id, lang),
          current: aw.medalProgress,
          target: 50,
          pct: Math.round((aw.medalProgress / 50) * 100),
          icon: aw.medalImage,
          isPinned: true,
        });
      }
    } else if (g.kind === 'weapon') {
      const w = [...stats.weapons, ...stats.vehicles].find((x) => x.displayName === g.id || x.key === g.id);
      if (w) {
        cards.push({
          key: `weapon:${w.displayName}`,
          kind: 'weapon',
          id: w.displayName,
          title: w.displayName,
          subtitle: `★ ${w.serviceStars} → ★ ${w.serviceStars + 1}`,
          current: w.starProgress,
          target: 100,
          pct: w.starProgress,
          icon: w.image,
          isPinned: true,
        });
      }
    } else if (g.kind === 'assignment') {
      const asg = assignments.find((a) => a.id === g.id);
      if (asg) {
        cards.push({
          key: `assignment:${asg.id}`,
          kind: 'assignment',
          id: asg.id,
          title: getAssignmentTitle(asg.id, lang),
          subtitle: t(lang, `${asg.tier}Tier`),
          current: Math.min(asg.target, asg.current),
          target: asg.target,
          pct: asg.pct,
          isPinned: true,
        });
      }
    }
  }

  if (cards.length > 0) return cards;

  // Auto-suggest up to 3 closest-to-completion goals when none are pinned
  const bestAward = [...stats.awards].sort((a, b) => b.medalProgress - a.medalProgress)[0];
  if (bestAward) {
    cards.push({
      key: `award:${bestAward.id}`,
      kind: 'award',
      id: bestAward.id,
      title: getMedalTitle(bestAward.id, lang),
      subtitle: getRibbonTitle(bestAward.id, lang),
      current: bestAward.medalProgress,
      target: 50,
      pct: Math.round((bestAward.medalProgress / 50) * 100),
      icon: bestAward.medalImage,
      isPinned: false,
    });
  }

  const bestWeapon = [...stats.weapons]
    .filter((w) => !w.isMelee && w.kills > 0)
    .sort((a, b) => b.starProgress - a.starProgress || b.kills - a.kills)[0];
  if (bestWeapon) {
    cards.push({
      key: `weapon:${bestWeapon.displayName}`,
      kind: 'weapon',
      id: bestWeapon.displayName,
      title: bestWeapon.displayName,
      subtitle: `★ ${bestWeapon.serviceStars} → ★ ${bestWeapon.serviceStars + 1}`,
      current: bestWeapon.starProgress,
      target: 100,
      pct: bestWeapon.starProgress,
      icon: bestWeapon.image,
      isPinned: false,
    });
  }

  const bestAsg = [...assignments]
    .filter((a) => !a.completed)
    .sort((a, b) => b.pct - a.pct)[0];
  if (bestAsg) {
    cards.push({
      key: `assignment:${bestAsg.id}`,
      kind: 'assignment',
      id: bestAsg.id,
      title: getAssignmentTitle(bestAsg.id, lang),
      subtitle: t(lang, `${bestAsg.tier}Tier`),
      current: Math.min(bestAsg.target, bestAsg.current),
      target: bestAsg.target,
      pct: bestAsg.pct,
      isPinned: false,
    });
  }

  return cards;
}
