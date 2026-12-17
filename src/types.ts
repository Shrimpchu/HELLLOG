export type Lang = 'zh_cn' | 'zh_tw' | 'en';
export type TabId = 'overview' | 'weapons' | 'stats' | 'awards' | 'reports' | 'customize';
export type FactionId = 'terminids' | 'automatons' | 'illuminate' | 'unknown';
export type WeaponCategory = 'primary' | 'secondary' | 'support' | 'throwable' | 'stratagem';

export interface TrackedGoal {
  kind: 'award' | 'weapon' | 'assignment';
  id: string;
}

export interface Profile {
  soldierName: string;
  clanTag: string;
  initialLevel: number;
  initialXp: number;
  xpOffset: number;
  portraitMode: 'rank' | 'armor';
  armorId: string;
  customAvatarDataUrl: string;
  customBgDataUrl: string;
  dogTagLeft: string;
  dogTagRight: string;
  lang: Lang;
  dataDirOverride: string;
  onboarded: boolean;
  demoMode: boolean;
  reportXpOverrides: Record<string, number>;
  favoriteReportIds: string[];
  trackedGoals: TrackedGoal[];
}

export interface WeaponReportEntry {
  kills: number;
  headshots: number;
  heavy: number;
  elite: number;
}

export interface MissionReport {
  session_id: string;
  mod_version?: string;
  started_at: string;
  ended_at?: string;
  duration_sec: number;
  faction: FactionId;
  kills: number;
  deaths: number;
  headshots: number;
  hits: number;
  damage_dealt?: number;
  max_streak: number;
  score_total: number;
  xp_estimated: number;
  weapons: Record<string, WeaponReportEntry>;
  enemies: Record<string, number>;
  factions: Record<string, number>;
  structures: {
    nest?: number;
    fabricator?: number;
    bulk_fabricator?: number;
    warpship?: number;
  };
  ribbons: Record<string, number>;
  _isDemo?: boolean;
}

export interface LiveSession {
  session_id: string;
  started_at: string;
  elapsed_sec: number;
  kills: number;
  deaths: number;
  headshots: number;
  score: number;
  faction: FactionId;
  lastKill?: {
    enemy: string;
    weapon: string;
    t: number;
  } | null;
}

export interface AppState {
  profile: Profile;
  dataDir: string;
  reports: MissionReport[];
  liveSession: LiveSession | null;
}

export interface RankEntry {
  level: number;
  title: string;
  zh_cn: string;
  zh_tw: string;
  xp_total: number;
  xp_next: number;
  icon: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  zh_cn: string;
  zh_tw: string;
  kind: 'weapons' | 'vehicles' | 'armors';
  image: string;
}

export interface CatalogData {
  weapons: CatalogItem[];
  vehicles: CatalogItem[];
  armors: CatalogItem[];
}

export interface AggregatedWeapon {
  key: string;
  displayName: string;
  image: string;
  isVehicle: boolean;
  isMelee: boolean;
  category: WeaponCategory;
  kills: number;
  headshots: number;
  heavy: number;
  elite: number;
  bestMissionKills: number;
  missionsUsed: number;
  serviceStars: number;
  starProgress: number;
}

export interface AggregatedEnemy {
  name: string;
  kills: number;
}

export interface AwardStatus {
  id: string;
  ribbons: number;
  medals: number;
  medalProgress: number;
  ribbonImage: string;
  medalImage: string;
}

export interface AssignmentStatus {
  id: string;
  tier: 'bronze' | 'silver' | 'gold';
  current: number;
  target: number;
  pct: number;
  completed: boolean;
  rewardDogTagId: string;
}

export interface DogTagDef {
  id: string;
  cssClass: string;
  titleEn: string;
  titleZhCn: string;
  titleZhTw: string;
  unlockEn: string;
  unlockZhCn: string;
  unlockZhTw: string;
  starter?: boolean;
  assignmentId?: string;
}

export interface CareerStats {
  totalKills: number;
  totalDeaths: number;
  totalHeadshots: number;
  totalHits: number;
  totalDamageDealt: number;
  maxKillStreak: number;
  totalHeavyKills: number;
  totalEliteKills: number;
  totalScore: number;
  totalDurationSec: number;
  totalStructures: number;
  structureBreakdown: {
    nest: number;
    fabricator: number;
    bulk_fabricator: number;
    warpship: number;
  };
  totalMissions: number;
  completedMissions: number;
  completionRate: number;
  kd: number;
  spm: number;
  kpm: number;
  skill: number;
  totalXp: number;
  rank: RankEntry;
  nextRank: RankEntry | null;
  xpIntoLevel: number;
  xpForLevel: number;
  rankProgressPct: number;
  factionMissions: {
    terminids: { count: number; stars: number; pct: number };
    automatons: { count: number; stars: number; pct: number };
    illuminate: { count: number; stars: number; pct: number };
  };
  factionKills: {
    terminids: number;
    automatons: number;
    illuminate: number;
  };
  totalRibbons: number;
  totalMedals: number;
  totalWeaponStars: number;
  weapons: AggregatedWeapon[];
  vehicles: AggregatedWeapon[];
  enemies: AggregatedEnemy[];
  awards: AwardStatus[];
}

declare global {
  interface Window {
    helllog?: {
      getState: () => Promise<AppState>;
      saveProfile: (patch: Partial<Profile>) => Promise<AppState>;
      editReportXp: (sessionId: string, xp: number | null) => Promise<AppState>;
      deleteReport: (sessionId: string) => Promise<AppState>;
      refresh: () => Promise<AppState>;
      openDataFolder: () => Promise<string>;
      pickDataDir: () => Promise<string | null>;
      pickImage: () => Promise<string | null>;
      onUpdate: (cb: (state: AppState) => void) => () => void;
    };
  }
}
