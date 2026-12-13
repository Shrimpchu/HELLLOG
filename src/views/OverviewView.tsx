import React from 'react';
import type { CareerStats, LiveSession, MissionReport, Profile } from '../types';
import { CATALOG, formatDuration, formatNum, localizeEnemyName } from '../lib/stats';
import { t } from '../lib/i18n';

interface OverviewViewProps {
  profile: Profile;
  stats: CareerStats;
  reports: MissionReport[];
  liveSession: LiveSession | null;
  onOpenReport: (sessionId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  profile,
  stats,
  reports,
  liveSession,
  onOpenReport,
}) => {
  const lang = profile.lang;
  const rankTitle = lang === 'zh_cn' ? stats.rank.zh_cn : lang === 'zh_tw' ? stats.rank.zh_tw : stats.rank.title;
  const armorItem = CATALOG.armors.find((a) => a.id === profile.armorId) || CATALOG.armors[0];
  const isArmorMode = profile.portraitMode === 'armor' && Boolean(armorItem);
  const showcaseFigure = isArmorMode && armorItem ? armorItem.image : stats.rank.icon;
  const showcaseName =
    isArmorMode && armorItem
      ? lang === 'zh_cn'
        ? armorItem.zh_cn
        : lang === 'zh_tw'
        ? armorItem.zh_tw
        : armorItem.name
      : rankTitle;

  const skillPct = Math.min(100, Math.max(0, (stats.skill / 500) * 100));
  const donutRadius = 28;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutDash = (stats.completionRate / 100) * donutCirc;

  const factionRows = [
    { id: 'terminids', label: t(lang, 'terminids'), data: stats.factionMissions.terminids, tag: 'BUGS' },
    { id: 'automatons', label: t(lang, 'automatons'), data: stats.factionMissions.automatons, tag: 'BOTS' },
    { id: 'illuminate', label: t(lang, 'illuminate'), data: stats.factionMissions.illuminate, tag: 'SQUIDS' },
  ];

  const topWeapons = stats.weapons.slice(0, 3);
  const topVehicles = stats.vehicles.slice(0, 3);

  const dogTagClass = (style: string, fallback: string) => {
    if (style === 'super_earth_gold') return 'dogtag-gold';
    if (style === 'helldiver_cobalt') return 'dogtag-cobalt';
    if (style === 'crimson_veteran') return 'dogtag-crimson';
    if (style === 'bf4_obsidian') return 'dogtag-obsidian';
    return fallback;
  };

  return (
    <div>
      {liveSession && (
        <div
          className="bf-panel"
          style={{ marginBottom: 12, borderColor: 'rgba(232, 140, 36, 0.55)', background: 'rgba(25, 18, 10, 0.86)' }}
        >
          <div className="bf-panel-head">
            <span style={{ color: '#ffd391' }}>
              ● {t(lang, 'inMission')} — {t(lang, liveSession.faction)}
            </span>
            <span>{formatDuration(liveSession.elapsed_sec)}</span>
          </div>
          <div
            className="bf-panel-body"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}
          >
            <div style={{ display: 'flex', gap: 28 }}>
              <div>
                <div className="stat-mini-label">{t(lang, 'liveKills')}</div>
                <div className="stat-mini-val">{liveSession.kills}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'headshots')}</div>
                <div className="stat-mini-val">{liveSession.headshots}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'liveDeaths')}</div>
                <div className="stat-mini-val">{liveSession.deaths}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'liveScore')}</div>
                <div className="stat-mini-val">{formatNum(liveSession.score)}</div>
              </div>
            </div>
            {liveSession.lastKill && (
              <div style={{ fontSize: 12, color: '#ffd391' }}>
                [{liveSession.lastKill.weapon}] → {localizeEnemyName(liveSession.lastKill.enemy, lang)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Row 1: RANK | SKILL | SOLDIER SHOWCASE */}
      <div className="grid-3">
        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'rank')}</span>
            <span style={{ color: 'var(--bf-amber)' }}>LV {stats.rank.level}</span>
          </div>
          <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ textAlign: 'center', marginTop: 4 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--bf-amber)' }}>{stats.rank.level}</div>
              <img src={stats.rank.icon} alt={rankTitle} style={{ width: 92, height: 92, objectFit: 'contain' }} />
            </div>
            <div style={{ width: '100%' }}>
              <div className="bf-progress-track">
                <div className="bf-progress-fill" style={{ width: `${stats.rankProgressPct}%` }} />
                <div className="bf-progress-label">{stats.rankProgressPct}%</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                <span style={{ color: '#e6edf5', fontWeight: 700 }}>{rankTitle}</span>
                <span>
                  {stats.nextRank
                    ? `${formatNum(stats.xpIntoLevel)} / ${formatNum(stats.xpForLevel)}`
                    : `${formatNum(stats.totalXp)} XP (MAX)`}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'skill')}</span>
          </div>
          <div className="bf-panel-body">
            <div className="skill-number">{stats.skill}</div>
            <div className="skill-slider-track">
              <div className="skill-slider-marker" style={{ left: `${skillPct}%` }} />
            </div>
            <div className="stat-mini-grid">
              <div>
                <div className="stat-mini-label">{t(lang, 'kd')}</div>
                <div className="stat-mini-val">{stats.kd.toFixed(2)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'spm')}</div>
                <div className="stat-mini-val">{formatNum(stats.spm)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'kpm')}</div>
                <div className="stat-mini-val">{stats.kpm.toFixed(2)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'kills')}</div>
                <div className="stat-mini-val">{formatNum(stats.totalKills)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'score')}</div>
                <div className="stat-mini-val">{formatNum(stats.totalScore)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'time')}</div>
                <div className="stat-mini-val">{formatDuration(stats.totalDurationSec)}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="bf-panel">
          <div className="showcase-card" style={{ height: '100%' }}>
            <img
              className={`showcase-bg-rank ${isArmorMode ? '' : 'showcase-bg-rank-subtle'}`}
              src={stats.rank.icon}
              alt={rankTitle}
            />
            <img
              className={`showcase-figure ${isArmorMode ? 'showcase-figure-armor' : 'showcase-figure-rank'}`}
              src={showcaseFigure}
              alt={showcaseName}
            />
            <div className="showcase-caption">
              <span>{showcaseName}</span>
              <span style={{ color: 'var(--bf-amber)' }}>
                {profile.clanTag ? `[${profile.clanTag}]` : ''}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: SERVICE STARS | TEAM PLAY | DOG TAGS */}
      <div className="grid-3">
        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'serviceStars')}</span>
            <span style={{ color: 'var(--text-muted)' }}>100 {t(lang, 'missionsUnit')} = ★</span>
          </div>
          <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
            {factionRows.map((row) => (
              <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 64, fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                  {row.label}
                </div>
                <div className="bf-progress-track" style={{ flex: 1, height: 20 }}>
                  <div
                    className="bf-progress-fill"
                    style={{ width: `${row.data.count > 0 && row.data.pct === 0 ? 100 : row.data.pct}%` }}
                  />
                  <div className="bf-progress-label" style={{ justifyContent: 'space-between', padding: '0 8px' }}>
                    <span>{row.data.count} {t(lang, 'missionsUnit')}</span>
                    <span style={{ color: '#fff3d1' }}>★ {row.data.stars}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'teamPlay')}</span>
          </div>
          <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <svg width="74" height="74" viewBox="0 0 74 74">
                <circle cx="37" cy="37" r={donutRadius} fill="none" stroke="rgba(220, 75, 45, 0.75)" strokeWidth="9" />
                <circle
                  cx="37"
                  cy="37"
                  r={donutRadius}
                  fill="none"
                  stroke="#3ca4e6"
                  strokeWidth="9"
                  strokeDasharray={`${donutDash} ${donutCirc}`}
                  transform="rotate(-90 37 37)"
                />
              </svg>
              <div>
                <div className="stat-mini-label">{t(lang, 'completion')}</div>
                <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.completionRate}%</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 28, textAlign: 'center' }}>
              <div>
                <div className="stat-mini-label">{t(lang, 'structures')}</div>
                <div className="stat-mini-val">{formatNum(stats.totalStructures)}</div>
              </div>
              <div>
                <div className="stat-mini-label">{t(lang, 'score')}</div>
                <div className="stat-mini-val">{formatNum(stats.totalScore)}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'dogTags')}</span>
          </div>
          <div className="bf-panel-body dogtags-wrap">
            <div className={`dogtag-plate ${dogTagClass(profile.dogTagLeft, 'dogtag-obsidian')}`}>
              <div style={{ fontSize: 10, opacity: 0.75, letterSpacing: '0.1em' }}>HELLDIVERS 2</div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.85 }}>
                  {profile.clanTag ? `[${profile.clanTag}]` : '[SEAF]'}
                </div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>{profile.soldierName || 'Helldiver'}</div>
              </div>
            </div>
            <div className={`dogtag-plate ${dogTagClass(profile.dogTagRight, 'dogtag-gold')}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, fontWeight: 800 }}>LV {stats.rank.level}</span>
                <img src={stats.rank.icon} alt="Rank" style={{ width: 22, height: 22, objectFit: 'contain' }} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 800 }}>
                {formatNum(stats.totalKills)} {t(lang, 'kills')}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: TOP WEAPONS | TOP VEHICLES */}
      <div className="grid-2">
        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'topWeapons')}</span>
          </div>
          <div className="bf-panel-body">
            {topWeapons.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noWeaponData')}</div>
            ) : (
              <div className="top-item-grid">
                <div className="top-featured">
                  <img src={topWeapons[0].image} alt={topWeapons[0].displayName} />
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{topWeapons[0].displayName}</div>
                    <div style={{ fontSize: 18, fontWeight: 800 }}>
                      {formatNum(topWeapons[0].kills)} {t(lang, 'kills')}
                    </div>
                  </div>
                </div>
                <div className="top-runners">
                  {topWeapons.slice(1, 3).map((w) => (
                    <div key={w.displayName} className="top-runner">
                      <img src={w.image} alt={w.displayName} />
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{w.displayName}</div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          {formatNum(w.kills)} {t(lang, 'kills')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bf-panel">
          <div className="bf-panel-head">
            <span>{t(lang, 'topVehicles')}</span>
          </div>
          <div className="bf-panel-body">
            {topVehicles.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noVehicleData')}</div>
            ) : (
              <div className="top-item-grid">
                <div className="top-featured">
                  <img src={topVehicles[0].image} alt={topVehicles[0].displayName} />
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{topVehicles[0].displayName}</div>
                    <div style={{ fontSize: 18, fontWeight: 800 }}>
                      {formatNum(topVehicles[0].kills)} {t(lang, 'kills')}
                    </div>
                  </div>
                </div>
                <div className="top-runners">
                  {topVehicles.slice(1, 3).map((v) => (
                    <div key={v.displayName} className="top-runner">
                      <img src={v.image} alt={v.displayName} />
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{v.displayName}</div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          {formatNum(v.kills)} {t(lang, 'kills')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Row 4: BATTLE REPORTS (full width, TOP GAME MODES removed per spec) */}
      <section className="bf-panel">
        <div className="bf-panel-head">
          <span>{t(lang, 'battleReports')}</span>
          <span style={{ color: 'var(--text-muted)' }}>{reports.length}</span>
        </div>
        <div className="bf-panel-body">
          {reports.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noReports')}</div>
          ) : (
            <table className="bf-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>FACTION</th>
                  <th>{t(lang, 'duration')}</th>
                  <th>{t(lang, 'kills')}</th>
                  <th>{t(lang, 'kd')}</th>
                  <th>{t(lang, 'score')}</th>
                  <th>{t(lang, 'xpEarned')}</th>
                </tr>
              </thead>
              <tbody>
                {reports.slice(0, 6).map((r) => {
                  const xp = profile.reportXpOverrides?.[r.session_id] ?? r.xp_estimated ?? 0;
                  const kd = (r.deaths || 0) > 0 ? (r.kills / r.deaths).toFixed(2) : String(r.kills);
                  return (
                    <tr
                      key={r.session_id}
                      onClick={() => onOpenReport(r.session_id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{String(r.started_at || r.session_id).replace('T', ' ')}</td>
                      <td style={{ color: 'var(--bf-amber)', fontWeight: 700 }}>{t(lang, r.faction || 'unknown')}</td>
                      <td>{formatDuration(r.duration_sec)}</td>
                      <td>{r.kills}</td>
                      <td>{kd}</td>
                      <td>{formatNum(r.score_total)}</td>
                      <td>+{formatNum(xp)} XP</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
