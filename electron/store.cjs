const fs = require('fs');
const path = require('path');
const os = require('os');

const DEFAULT_DATA_DIR = path.join(os.homedir(), 'Documents', 'HELLLOG');

const DEFAULT_PROFILE = {
  soldierName: 'Helldiver',
  clanTag: 'HJM',
  initialLevel: 1,
  initialXp: 1,
  xpOffset: 0,
  portraitMode: 'armor', // 'rank' | 'armor'
  armorId: 'b_01_tactical',
  customAvatarDataUrl: '',
  customBgDataUrl: '',
  dogTagLeft: 'bf4_obsidian',
  dogTagRight: 'super_earth_gold',
  lang: 'zh_cn',
  dataDirOverride: '',
  onboarded: false,
  demoMode: false,
  reportXpOverrides: {},
  favoriteReportIds: [],
  trackedGoals: [],
};

function getDataDir(profile) {
  const ov = profile && typeof profile.dataDirOverride === 'string' ? profile.dataDirOverride.trim() : '';
  return ov || DEFAULT_DATA_DIR;
}

function ensureDirs(dataDir) {
  const sessionsDir = path.join(dataDir, 'sessions');
  const reportsDir = path.join(dataDir, 'reports');
  const mediaDir = path.join(dataDir, 'media');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(sessionsDir, { recursive: true });
  fs.mkdirSync(reportsDir, { recursive: true });
  fs.mkdirSync(mediaDir, { recursive: true });
  return { sessionsDir, reportsDir, mediaDir };
}

function getProfilePath() {
  return path.join(DEFAULT_DATA_DIR, 'profile.json');
}

function loadProfile() {
  ensureDirs(DEFAULT_DATA_DIR);
  const p = getProfilePath();
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify(DEFAULT_PROFILE, null, 2), 'utf8');
    return { ...DEFAULT_PROFILE };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
    return {
      ...DEFAULT_PROFILE,
      ...raw,
      reportXpOverrides: { ...(raw.reportXpOverrides || {}) },
      favoriteReportIds: Array.isArray(raw.favoriteReportIds) ? raw.favoriteReportIds : [],
      trackedGoals: Array.isArray(raw.trackedGoals) ? raw.trackedGoals : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function saveProfile(nextProfile) {
  const merged = { ...DEFAULT_PROFILE, ...nextProfile };
  ensureDirs(DEFAULT_DATA_DIR);
  if (merged.dataDirOverride) {
    try {
      ensureDirs(merged.dataDirOverride);
    } catch {
      // Ignore invalid override directory creation error
    }
  }
  fs.writeFileSync(getProfilePath(), JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function readReports(reportsDir) {
  if (!fs.existsSync(reportsDir)) return [];
  const files = fs.readdirSync(reportsDir).filter((f) => f.endsWith('.json'));
  const reports = [];
  for (const file of files) {
    const full = path.join(reportsDir, file);
    try {
      const data = JSON.parse(fs.readFileSync(full, 'utf8'));
      if (data && data.session_id) {
        reports.push({ ...data, _file: full, _isDemo: false });
      }
    } catch {
      // Skip malformed partial file
    }
  }
  reports.sort((a, b) => String(b.started_at || b.session_id).localeCompare(String(a.started_at || a.session_id)));
  return reports;
}

function readLiveSession(sessionsDir) {
  if (!fs.existsSync(sessionsDir)) return null;
  const files = fs
    .readdirSync(sessionsDir)
    .filter((f) => f.endsWith('.jsonl'))
    .map((f) => {
      const full = path.join(sessionsDir, f);
      const st = fs.statSync(full);
      return { f, full, mtimeMs: st.mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  if (files.length === 0) return null;
  const latest = files[0];
  if (Date.now() - latest.mtimeMs > 20 * 60 * 1000) return null;

  try {
    const lines = fs.readFileSync(latest.full, 'utf8').split(/\r?\n/).filter(Boolean);
    if (lines.length === 0) return null;
    const events = [];
    for (const line of lines) {
      try {
        events.push(JSON.parse(line));
      } catch {
        // Ignore partial line
      }
    }
    if (events.length === 0) return null;
    const last = events[events.length - 1];
    if (last.type === 'session_end') return null;

    const startEv = events.find((e) => e.type === 'session_start') || {};
    let kills = 0;
    let deaths = 0;
    let headshots = 0;
    let score = 0;
    let lastKill = null;
    const factions = { terminids: 0, automatons: 0, illuminate: 0 };

    for (const ev of events) {
      if (ev.type === 'kill') {
        kills += 1;
        if (ev.hs) headshots += 1;
        score += ev.score || 100;
        if (ev.faction && factions[ev.faction] !== undefined) factions[ev.faction] += 1;
        lastKill = { enemy: ev.enemy, weapon: ev.weapon, t: ev.t };
      } else if (ev.type === 'structure') {
        score += ev.score || 150;
      } else if (ev.type === 'death') {
        deaths += 1;
      }
    }

    let faction = 'unknown';
    let bestF = 0;
    for (const [k, v] of Object.entries(factions)) {
      if (v > bestF) {
        bestF = v;
        faction = k;
      }
    }

    return {
      session_id: startEv.session_id || path.basename(latest.full, '.jsonl'),
      started_at: startEv.started_at || '',
      elapsed_sec: Math.round(last.t || 0),
      kills,
      deaths,
      headshots,
      score,
      faction,
      lastKill,
    };
  } catch {
    return null;
  }
}

function generateDemoReports() {
  const now = Date.now();
  const templates = [
    {
      offsetHours: 2,
      dur: 1620,
      faction: 'terminids',
      kills: 342,
      deaths: 2,
      headshots: 78,
      hits: 1420,
      max_streak: 24,
      score: 48650,
      xp: 1280,
      weapons: {
        'SG-225 Breaker': { kills: 148, headshots: 34, heavy: 0, elite: 22 },
        'GR-8 Recoilless Rifle': { kills: 31, headshots: 4, heavy: 26, elite: 5 },
        'Eagle 500kg Bomb': { kills: 82, headshots: 0, heavy: 14, elite: 16 },
        'EXO-45 Patriot Exosuit': { kills: 59, headshots: 18, heavy: 6, elite: 11 },
        'P-2 Peacemaker': { kills: 22, headshots: 22, heavy: 0, elite: 0 },
      },
      enemies: {
        'Scavenger': 112,
        'Hunter': 86,
        'Warrior': 64,
        'Brood Commander': 28,
        'Charger': 26,
        'Bile Titan': 14,
        'Impaler': 12,
      },
      structures: { nest: 9, fabricator: 0, bulk_fabricator: 0, warpship: 0 },
      ribbons: { shotgun: 14, anti_tank: 46, eagle: 4, exosuit: 2, mcom: 3, handgun: 2 },
    },
    {
      offsetHours: 7,
      dur: 1940,
      faction: 'automatons',
      kills: 268,
      deaths: 3,
      headshots: 96,
      hits: 1180,
      max_streak: 17,
      score: 44900,
      xp: 1410,
      weapons: {
        'R-63CS Diligence Counter Sniper': { kills: 118, headshots: 74, heavy: 0, elite: 42 },
        'LAS-99 Quasar Cannon': { kills: 36, headshots: 8, heavy: 28, elite: 8 },
        'Orbital 380mm HE Barrage': { kills: 54, headshots: 0, heavy: 11, elite: 14 },
        'A/AC-8 Autocannon Sentry': { kills: 42, headshots: 6, heavy: 7, elite: 13 },
        'TD-220 Bastion': { kills: 18, headshots: 8, heavy: 9, elite: 5 },
      },
      enemies: {
        'Trooper': 94,
        'Heavy Devastator': 62,
        'Berserker': 41,
        'Hulk Bruiser': 32,
        'Annihilator Tank': 19,
        'Factory Strider': 9,
        'Gunship': 11,
      },
      structures: { nest: 0, fabricator: 7, bulk_fabricator: 2, warpship: 0 },
      ribbons: { dmr: 11, anti_tank: 55, orbital: 2, sentry: 2, mcom: 3, support_weapon: 3 },
    },
    {
      offsetHours: 19,
      dur: 1480,
      faction: 'illuminate',
      kills: 415,
      deaths: 1,
      headshots: 112,
      hits: 1890,
      max_streak: 31,
      score: 56200,
      xp: 1350,
      weapons: {
        'AR-23 Liberator': { kills: 184, headshots: 68, heavy: 0, elite: 24 },
        'PLAS-1 Scorcher': { kills: 92, headshots: 26, heavy: 4, elite: 38 },
        'MG-43 Machine Gun': { kills: 78, headshots: 14, heavy: 3, elite: 19 },
        'A/MG-43 Machine Gun Sentry': { kills: 61, headshots: 4, heavy: 0, elite: 11 },
      },
      enemies: {
        'Voteless': 256,
        'Overseer': 74,
        'Elevated Overseer': 51,
        'Harvester': 26,
        'Leviathan': 8,
      },
      structures: { nest: 0, fabricator: 0, bulk_fabricator: 0, warpship: 6 },
      ribbons: { assault_rifle: 18, energy: 9, support_weapon: 7, sentry: 3, anti_tank: 34, mcom: 2 },
    },
    {
      offsetHours: 34,
      dur: 1310,
      faction: 'automatons',
      kills: 214,
      deaths: 2,
      headshots: 64,
      hits: 940,
      max_streak: 15,
      score: 36800,
      xp: 1120,
      weapons: {
        'CB-9 Exploding Crossbow': { kills: 102, headshots: 24, heavy: 2, elite: 36 },
        'AC-8 Autocannon': { kills: 68, headshots: 28, heavy: 16, elite: 24 },
        'EXO-49 Emancipator Exosuit': { kills: 44, headshots: 12, heavy: 8, elite: 14 },
      },
      enemies: {
        'Jet Brigade Trooper': 78,
        'Conflagration Devastator': 54,
        'Hulk Firebomber': 28,
        'Vox Engine': 12,
        'Shredder Tank': 14,
        'Rocket Devastator': 28,
      },
      structures: { nest: 0, fabricator: 6, bulk_fabricator: 1, warpship: 0 },
      ribbons: { demolition: 17, anti_tank: 26, exosuit: 2, mcom: 2 },
    },
    {
      offsetHours: 51,
      dur: 1760,
      faction: 'terminids',
      kills: 389,
      deaths: 4,
      headshots: 84,
      hits: 1620,
      max_streak: 21,
      score: 51400,
      xp: 1390,
      weapons: {
        'SMG-37 Defender': { kills: 154, headshots: 48, heavy: 0, elite: 18 },
        'EAT-17 Expendable Anti-Tank': { kills: 38, headshots: 2, heavy: 34, elite: 4 },
        'Orbital Gatling Barrage': { kills: 112, headshots: 0, heavy: 8, elite: 22 },
        'CQC-19 Stun Lance': { kills: 85, headshots: 34, heavy: 0, elite: 12 },
      },
      enemies: {
        'Hunter': 134,
        'Pouncer': 88,
        'Bile Spewer': 54,
        'Spore Charger': 28,
        'Bile Titan': 16,
        'Alpha Commander': 69,
      },
      structures: { nest: 11, fabricator: 0, bulk_fabricator: 0, warpship: 0 },
      ribbons: { pdw: 15, anti_tank: 42, orbital: 5, melee: 8, mcom: 3 },
    },
  ];

  return templates.map((t, idx) => {
    const startMs = now - t.offsetHours * 3600 * 1000;
    const d = new Date(startMs);
    const pad = (n) => String(n).padStart(2, '0');
    const sid = `demo_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}_${idx}`;
    return {
      session_id: sid,
      mod_version: '0.10.0',
      started_at: d.toISOString().slice(0, 19),
      ended_at: new Date(startMs + t.dur * 1000).toISOString().slice(0, 19),
      duration_sec: t.dur,
      faction: t.faction,
      kills: t.kills,
      deaths: t.deaths,
      headshots: t.headshots,
      hits: t.hits,
      damage_dealt: t.hits * 95,
      max_streak: t.max_streak,
      score_total: t.score,
      xp_estimated: t.xp,
      weapons: t.weapons,
      enemies: t.enemies,
      factions: {
        terminids: t.faction === 'terminids' ? t.kills : 0,
        automatons: t.faction === 'automatons' ? t.kills : 0,
        illuminate: t.faction === 'illuminate' ? t.kills : 0,
      },
      structures: t.structures,
      ribbons: t.ribbons,
      _isDemo: true,
    };
  });
}

class TelemetryStore {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.watchers = [];
    this.debounceTimer = null;
    this.profile = loadProfile();
    this.syncWatchers();
  }

  getState() {
    this.profile = loadProfile();
    const dataDir = getDataDir(this.profile);
    const { sessionsDir, reportsDir } = ensureDirs(dataDir);
    const realReports = readReports(reportsDir);
    const liveSession = readLiveSession(sessionsDir);
    const reports = this.profile.demoMode
      ? [...realReports, ...generateDemoReports()]
      : realReports;

    return {
      profile: this.profile,
      dataDir,
      reports,
      liveSession,
    };
  }

  updateProfile(patch) {
    const prevDir = getDataDir(this.profile);
    this.profile = saveProfile({ ...this.profile, ...patch });
    const nextDir = getDataDir(this.profile);
    if (prevDir !== nextDir) {
      this.syncWatchers();
    }
    return this.getState();
  }

  editReportXp(sessionId, xpValue) {
    const overrides = { ...(this.profile.reportXpOverrides || {}) };
    if (xpValue === null || xpValue === undefined || Number.isNaN(Number(xpValue))) {
      delete overrides[sessionId];
    } else {
      overrides[sessionId] = Math.max(0, Math.round(Number(xpValue)));
    }
    return this.updateProfile({ reportXpOverrides: overrides });
  }

  deleteReport(sessionId) {
    const dataDir = getDataDir(this.profile);
    const { reportsDir, sessionsDir } = ensureDirs(dataDir);
    const rPath = path.join(reportsDir, `${sessionId}.json`);
    const sPath = path.join(sessionsDir, `${sessionId}.jsonl`);
    if (fs.existsSync(rPath)) fs.unlinkSync(rPath);
    if (fs.existsSync(sPath)) fs.unlinkSync(sPath);
    const overrides = { ...(this.profile.reportXpOverrides || {}) };
    delete overrides[sessionId];
    return this.updateProfile({ reportXpOverrides: overrides });
  }

  syncWatchers() {
    for (const w of this.watchers) {
      try {
        w.close();
      } catch {
        // Ignore
      }
    }
    this.watchers = [];

    const dataDir = getDataDir(this.profile);
    const { sessionsDir, reportsDir } = ensureDirs(dataDir);

    const scheduleEmit = () => {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        if (this.onUpdate) this.onUpdate(this.getState());
      }, 250);
    };

    for (const dir of [sessionsDir, reportsDir]) {
      try {
        const w = fs.watch(dir, { persistent: false }, scheduleEmit);
        this.watchers.push(w);
      } catch {
        // Ignore watch failure on unsupported paths
      }
    }
  }

  close() {
    for (const w of this.watchers) {
      try {
        w.close();
      } catch {
        // Ignore
      }
    }
    this.watchers = [];
  }
}

module.exports = {
  TelemetryStore,
  DEFAULT_DATA_DIR,
  getDataDir,
};
