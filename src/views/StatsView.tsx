import React, { useMemo, useState } from 'react';
import type { CareerStats, Lang } from '../types';
import { formatNum } from '../lib/stats';
import { t } from '../lib/i18n';

interface StatsViewProps {
  stats: CareerStats;
  lang: Lang;
}

type SortKey = 'kills' | 'headshots' | 'heavy' | 'displayName';

export const StatsView: React.FC<StatsViewProps> = ({ stats, lang }) => {
  const [subTab, setSubTab] = useState<'weapons' | 'enemies'>('weapons');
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

  return (
    <div className="bf-panel">
      <div className="bf-panel-head">
        <div style={{ display: 'flex', gap: 8 }}>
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
        {subTab === 'weapons' ? (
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
                        <img src={w.image} alt={w.displayName} style={{ width: 52, height: 28, objectFit: 'contain' }} />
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
