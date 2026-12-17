import React, { useMemo, useState } from 'react';
import type { CareerStats, Lang } from '../types';
import { formatDuration, formatNum } from '../lib/stats';
import { t } from '../lib/i18n';

interface StatsViewProps {
  stats: CareerStats;
  lang: Lang;
}

type SortKey = 'kills' | 'headshots' | 'heavy' | 'displayName';

export const StatsView: React.FC<StatsViewProps> = ({ stats, lang }) => {
  const [subTab, setSubTab] = useState<'details' | 'weapons' | 'enemies'>('details');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('kills');
  const [sortAsc, setSortAsc] = useState(false);

  const combinedArsenal = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = [...stats.weapons, ...stats.vehicles].filter((item) =>
      !q ? true : item.displayName.toLowerCase().includes(q) || item.key.toLowerCase().includes(q)
    );
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'displayName') cmp = a.displayName.localeCompare(b.displayName);
      else cmp = a[sortKey] - b[sortKey];
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [stats, search, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const hsPct = stats.totalKills > 0 ? Math.round((stats.totalHeadshots / stats.totalKills) * 100) : 0;
  const avgKills = stats.totalMissions > 0 ? Math.round(stats.totalKills / stats.totalMissions) : 0;
  const topEnemy = stats.enemies[0] ? `${stats.enemies[0].name} (${formatNum(stats.enemies[0].kills)})` : t(lang, 'none');

  return (
    <div className="bf-panel">
      <div className="bf-panel-head">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`bf-btn ${subTab === 'details' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('details')}
          >
            {t(lang, 'detailsTab')}
          </button>
          <button
            className={`bf-btn ${subTab === 'weapons' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('weapons')}
          >
            {t(lang, 'weaponsTab')}
          </button>
          <button
            className={`bf-btn ${subTab === 'enemies' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('enemies')}
          >
            {t(lang, 'enemiesTab')}
          </button>
        </div>

        {subTab === 'weapons' && (
          <input
            className="bf-input"
            style={{ width: 240, padding: '4px 8px' }}
            placeholder={t(lang, 'searchWeapon')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}
      </div>

      <div className="bf-panel-body">
        {subTab === 'details' ? (
          <div className="grid-3" style={{ marginBottom: 0 }}>
            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'combatCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'kills')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>{formatNum(stats.totalKills)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'liveDeaths')}</span>
                  <strong>{formatNum(stats.totalDeaths)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'kd')}</span>
                  <strong>{stats.kd.toFixed(2)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'headshots')}</span>
                  <strong>{formatNum(stats.totalHeadshots)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'headshotRate')}</span>
                  <strong>{hsPct}%</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'totalHits')}</span>
                  <strong>{formatNum(stats.totalHits)}</strong>
                </div>
              </div>
            </section>

            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'efficiencyCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'score')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>{formatNum(stats.totalScore)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'spm')}</span>
                  <strong>{formatNum(stats.spm)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'kpm')}</span>
                  <strong>{stats.kpm.toFixed(2)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'time')}</span>
                  <strong>{formatDuration(stats.totalDurationSec)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'avgKills')}</span>
                  <strong>{formatNum(avgKills)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'maxStreak')}</span>
                  <strong>{formatNum(stats.maxKillStreak)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'damageDealt')}</span>
                  <strong>{formatNum(stats.totalDamageDealt)}</strong>
                </div>
              </div>
            </section>

            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'factionsCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'terminids')}</span>
                  <strong>
                    {formatNum(stats.factionKills.terminids)} ({stats.factionMissions.terminids.count})
                  </strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'automatons')}</span>
                  <strong>
                    {formatNum(stats.factionKills.automatons)} ({stats.factionMissions.automatons.count})
                  </strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'illuminate')}</span>
                  <strong>
                    {formatNum(stats.factionKills.illuminate)} ({stats.factionMissions.illuminate.count})
                  </strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'completion')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>{stats.completionRate}%</strong>
                </div>
              </div>
            </section>

            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'hvtCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'heavyCol')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>{formatNum(stats.totalHeavyKills)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'eliteCol')}</span>
                  <strong>{formatNum(stats.totalEliteKills)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'distinctEnemies')}</span>
                  <strong>{stats.enemies.length}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'topEnemy')}</span>
                  <strong style={{ textAlign: 'right' }}>{topEnemy}</strong>
                </div>
              </div>
            </section>

            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'structuresCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'structures')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>{formatNum(stats.totalStructures)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'nestLabel')}</span>
                  <strong>{formatNum(stats.structureBreakdown.nest)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'fabricatorLabel')}</span>
                  <strong>{formatNum(stats.structureBreakdown.fabricator)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'bulkFabLabel')}</span>
                  <strong>{formatNum(stats.structureBreakdown.bulk_fabricator)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'warpshipLabel')}</span>
                  <strong>{formatNum(stats.structureBreakdown.warpship)}</strong>
                </div>
              </div>
            </section>

            <section className="bf-panel">
              <div className="bf-panel-head">
                <span>{t(lang, 'honorsCard')}</span>
              </div>
              <div className="bf-panel-body details-card-list">
                <div className="details-row">
                  <span>{t(lang, 'rank')}</span>
                  <strong style={{ color: 'var(--bf-amber)' }}>LV {stats.rank.level}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'skill')}</span>
                  <strong>{stats.skill}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'totalMedals')}</span>
                  <strong>{formatNum(stats.totalMedals)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'totalRibbons')}</span>
                  <strong>{formatNum(stats.totalRibbons)}</strong>
                </div>
                <div className="details-row">
                  <span>{t(lang, 'weaponStars')}</span>
                  <strong>★ {formatNum(stats.totalWeaponStars)}</strong>
                </div>
              </div>
            </section>
          </div>
        ) : subTab === 'weapons' ? (
          combinedArsenal.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noWeaponData')}</div>
          ) : (
            <table className="bf-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('displayName')}>{t(lang, 'weaponCol')}</th>
                  <th onClick={() => toggleSort('kills')}>{t(lang, 'killsCol')}</th>
                  <th onClick={() => toggleSort('headshots')}>{t(lang, 'headshotsCol')}</th>
                  <th onClick={() => toggleSort('heavy')}>{t(lang, 'heavyCol')}</th>
                  <th>{t(lang, 'starsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {combinedArsenal.map((w) => (
                  <tr key={`${w.isVehicle ? 'v' : 'w'}:${w.displayName}`}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={w.image} alt={w.displayName} style={{ width: 96, height: 52, objectFit: 'contain' }} />
                        <span style={{ fontWeight: 700 }}>{w.displayName}</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatNum(w.kills)}</td>
                    <td>{formatNum(w.headshots)}</td>
                    <td>{formatNum(w.heavy)}</td>
                    <td style={{ width: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: 'var(--bf-amber)', fontWeight: 800, minWidth: 36 }}>
                          ★ {w.serviceStars}
                        </span>
                        <div className="bf-progress-track" style={{ height: 12 }}>
                          <div className="bf-progress-fill" style={{ width: `${w.starProgress}%` }} />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : stats.enemies.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noReports')}</div>
        ) : (
          <table className="bf-table">
            <thead>
              <tr>
                <th>{t(lang, 'enemyCol')}</th>
                <th>{t(lang, 'killsCol')}</th>
              </tr>
            </thead>
            <tbody>
              {stats.enemies.map((e) => (
                <tr key={e.name}>
                  <td style={{ fontWeight: 700 }}>{e.name}</td>
                  <td>{formatNum(e.kills)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
