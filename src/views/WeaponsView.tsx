import React, { useMemo } from 'react';
import type { CareerStats, Lang } from '../types';
import { formatNum } from '../lib/stats';
import { t } from '../lib/i18n';

interface WeaponsViewProps {
  stats: CareerStats;
  lang: Lang;
}

export const WeaponsView: React.FC<WeaponsViewProps> = ({ stats, lang }) => {
  const weapons = useMemo(
    () =>
      stats.weapons
        .filter((w) => !w.isMelee && w.kills > 0)
        .sort((a, b) => b.kills - a.kills || a.displayName.localeCompare(b.displayName)),
    [stats.weapons]
  );

  const totalKills = useMemo(() => weapons.reduce((acc, w) => acc + w.kills, 0), [weapons]);

  return (
    <section className="bf-panel">
      <div className="bf-panel-head">
        <span>{t(lang, 'weaponsPageTitle')}</span>
        <span style={{ color: 'var(--text-muted)' }}>
          {weapons.length} {t(lang, 'weaponsCountUnit')} · {formatNum(totalKills)} {t(lang, 'killsCol')}
        </span>
      </div>
      <div className="bf-panel-body">
        {weapons.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noWeaponData')}</div>
        ) : (
          <div className="weapons-grid">
            {weapons.map((w, idx) => (
              <article key={w.displayName} className="weapon-tile">
                <div className="weapon-tile-head">
                  <div className="weapon-tile-title-group">
                    <span className={`weapon-rank-badge ${idx < 3 ? 'top' : ''}`}>#{idx + 1}</span>
                    <span className="weapon-tile-name" title={w.displayName}>
                      {w.displayName}
                    </span>
                  </div>
                  <span className={`weapon-tile-stars ${w.serviceStars > 0 ? 'earned' : ''}`}>
                    ★ {w.serviceStars}
                  </span>
                </div>

                <div className="weapon-tile-media">
                  <img src={w.image} alt={w.displayName} />
                </div>

                <div className="weapon-tile-stats">
                  <div>
                    <div className="stat-mini-label">{t(lang, 'killsCol')}</div>
                    <div className="weapon-tile-stat-val kills">{formatNum(w.kills)}</div>
                  </div>
                  <div>
                    <div className="stat-mini-label">{t(lang, 'headshotsCol')}</div>
                    <div className="weapon-tile-stat-val">{formatNum(w.headshots)}</div>
                  </div>
                  <div>
                    <div className="stat-mini-label">{t(lang, 'heavyCol')}</div>
                    <div className="weapon-tile-stat-val">{formatNum(w.heavy)}</div>
                  </div>
                </div>

                <div className="weapon-tile-progress">
                  <div className="bf-progress-track" style={{ height: 14 }}>
                    <div className="bf-progress-fill" style={{ width: `${w.starProgress}%` }} />
                    <div className="bf-progress-label">{w.starProgress} / 100</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
