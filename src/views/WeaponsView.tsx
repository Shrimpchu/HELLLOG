import React, { useMemo, useState } from 'react';
import { Pin, X } from 'lucide-react';
import type { CareerStats, Lang, TrackedGoal, WeaponCategory } from '../types';
import { formatNum } from '../lib/stats';
import { t } from '../lib/i18n';

interface WeaponsViewProps {
  stats: CareerStats;
  lang: Lang;
  trackedGoals: TrackedGoal[];
  onToggleTrack: (goal: TrackedGoal) => void;
}

const CATEGORIES: Array<{ id: 'all' | WeaponCategory; labelKey: string }> = [
  { id: 'all', labelKey: 'catAll' },
  { id: 'primary', labelKey: 'catPrimary' },
  { id: 'secondary', labelKey: 'catSecondary' },
  { id: 'support', labelKey: 'catSupport' },
  { id: 'throwable', labelKey: 'catThrowable' },
  { id: 'stratagem', labelKey: 'catStratagem' },
];

export const WeaponsView: React.FC<WeaponsViewProps> = ({
  stats,
  lang,
  trackedGoals,
  onToggleTrack,
}) => {
  const [category, setCategory] = useState<'all' | WeaponCategory>('all');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const allWeapons = useMemo(
    () =>
      stats.weapons
        .filter((w) => !w.isMelee && w.kills > 0)
        .sort((a, b) => b.kills - a.kills || a.displayName.localeCompare(b.displayName)),
    [stats.weapons]
  );

  const weapons = useMemo(
    () => (category === 'all' ? allWeapons : allWeapons.filter((w) => w.category === category)),
    [allWeapons, category]
  );

  const selectedWeapon = useMemo(
    () => weapons.find((w) => w.displayName === selectedName) || null,
    [weapons, selectedName]
  );

  const totalKills = useMemo(() => weapons.reduce((acc, w) => acc + w.kills, 0), [weapons]);

  const isSelectedTracked = selectedWeapon
    ? trackedGoals.some((g) => g.kind === 'weapon' && g.id === selectedWeapon.displayName)
    : false;

  const catLabel = (cat: WeaponCategory) => {
    if (cat === 'primary') return t(lang, 'catPrimary');
    if (cat === 'secondary') return t(lang, 'catSecondary');
    if (cat === 'support') return t(lang, 'catSupport');
    if (cat === 'throwable') return t(lang, 'catThrowable');
    return t(lang, 'catStratagem');
  };

  return (
    <section className="bf-panel">
      <div className="bf-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span>{t(lang, 'weaponsPageTitle')}</span>
          <div className="filter-pills">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-pill ${category === c.id ? 'active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                {t(lang, c.labelKey)}
              </button>
            ))}
          </div>
        </div>
        <span style={{ color: 'var(--text-muted)' }}>
          {weapons.length} {t(lang, 'weaponsCountUnit')} · {formatNum(totalKills)} {t(lang, 'killsCol')}
        </span>
      </div>

      <div className="bf-panel-body">
        {weapons.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t(lang, 'noWeaponData')}</div>
        ) : (
          <div className={`weapons-split ${selectedWeapon ? 'has-inspector' : ''}`}>
            <div className="weapons-grid">
              {weapons.map((w, idx) => {
                const isSel = selectedWeapon?.displayName === w.displayName;
                return (
                  <article
                    key={w.displayName}
                    className={`weapon-tile ${isSel ? 'selected' : ''}`}
                    onClick={() => setSelectedName(isSel ? null : w.displayName)}
                    style={{ cursor: 'pointer' }}
                  >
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
                );
              })}
            </div>

            {selectedWeapon && (
              <aside className="weapon-inspector">
                <div className="weapon-inspector-head">
                  <span>{t(lang, 'weaponInspector')}</span>
                  <button
                    type="button"
                    className="bf-btn"
                    style={{ padding: '2px 6px' }}
                    onClick={() => setSelectedName(null)}
                    aria-label="Close inspector"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="weapon-inspector-media">
                  <img src={selectedWeapon.image} alt={selectedWeapon.displayName} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#ffffff' }}>{selectedWeapon.displayName}</div>
                    <div style={{ fontSize: 11, color: 'var(--bf-amber)', fontWeight: 700, marginTop: 2 }}>
                      {catLabel(selectedWeapon.category)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`bf-btn ${isSelectedTracked ? 'bf-btn-primary' : ''}`}
                    onClick={() => onToggleTrack({ kind: 'weapon', id: selectedWeapon.displayName })}
                  >
                    <Pin size={12} />
                    <span>{isSelectedTracked ? t(lang, 'tracking') : t(lang, 'track')}</span>
                  </button>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{t(lang, 'starsCol')}</span>
                    <span style={{ color: 'var(--bf-amber)', fontWeight: 800 }}>★ {selectedWeapon.serviceStars}</span>
                  </div>
                  <div className="bf-progress-track" style={{ height: 14 }}>
                    <div className="bf-progress-fill" style={{ width: `${selectedWeapon.starProgress}%` }} />
                    <div className="bf-progress-label">{selectedWeapon.starProgress} / 100</div>
                  </div>
                </div>

                <div className="details-card-list">
                  <div className="details-row">
                    <span>{t(lang, 'killsCol')}</span>
                    <strong style={{ color: 'var(--bf-amber)' }}>{formatNum(selectedWeapon.kills)}</strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'headshotsCol')}</span>
                    <strong>{formatNum(selectedWeapon.headshots)}</strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'headshotRate')}</span>
                    <strong>
                      {selectedWeapon.kills > 0
                        ? `${Math.round((selectedWeapon.headshots / selectedWeapon.kills) * 100)}%`
                        : '0%'}
                    </strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'heavyCol')}</span>
                    <strong>{formatNum(selectedWeapon.heavy)}</strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'eliteCol')}</span>
                    <strong>{formatNum(selectedWeapon.elite)}</strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'missionsUsed')}</span>
                    <strong>{formatNum(selectedWeapon.missionsUsed)}</strong>
                  </div>
                  <div className="details-row">
                    <span>{t(lang, 'bestMission')}</span>
                    <strong>{formatNum(selectedWeapon.bestMissionKills)}</strong>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
