import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Star, Trash2 } from 'lucide-react';
import type { MissionReport, Profile } from '../types';
import { formatDuration, formatNum, localizeEnemyName, matchCatalogWeapon } from '../lib/stats';
import { getRibbonTitle, t } from '../lib/i18n';

interface ReportsViewProps {
  reports: MissionReport[];
  profile: Profile;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onEditXp: (sessionId: string, xp: number) => void;
  onDelete: (sessionId: string) => void;
  onToggleFavorite: (sessionId: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  reports,
  profile,
  selectedId,
  onSelect,
  onEditXp,
  onDelete,
  onToggleFavorite,
}) => {
  const lang = profile.lang;
  const [filterFav, setFilterFav] = useState(false);
  const [editingXp, setEditingXp] = useState(false);
  const [xpInput, setXpInput] = useState('');

  const favSet = useMemo(() => new Set(profile.favoriteReportIds || []), [profile.favoriteReportIds]);

  const visibleReports = useMemo(
    () => (filterFav ? reports.filter((r) => favSet.has(r.session_id)) : reports),
    [reports, filterFav, favSet]
  );

  const active =
    visibleReports.find((r) => r.session_id === selectedId) || visibleReports[0] || reports[0] || null;

  useEffect(() => {
    setEditingXp(false);
  }, [active?.session_id]);

  if (reports.length === 0) {
    return (
      <div className="bf-panel">
        <div className="bf-panel-body" style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {t(lang, 'noReports')}
        </div>
      </div>
    );
  }

  const currentXp = active ? (profile.reportXpOverrides?.[active.session_id] ?? active.xp_estimated ?? 0) : 0;
  const st = active?.structures || {};
  const stTotal = (st.nest || 0) + (st.fabricator || 0) + (st.bulk_fabricator || 0) + (st.warpship || 0);

  const activeWeaponEntries = active
    ? Object.entries(active.weapons || {})
        .map(([wKey, wVal]) => ({
          rawKey: wKey,
          ...matchCatalogWeapon(wKey, lang),
          kills: wVal.kills || 0,
          headshots: wVal.headshots || 0,
          heavy: wVal.heavy || 0,
        }))
        .sort((a, b) => b.kills - a.kills)
    : [];

  const bestWeapon = activeWeaponEntries.find((w) => !w.isVehicle) || null;
  const bestVehicle = activeWeaponEntries.find((w) => w.isVehicle) || null;
  const reportHeavyKills = activeWeaponEntries.reduce((acc, w) => acc + w.heavy, 0);

  const activeKd = active
    ? (active.deaths || 0) > 0
      ? (active.kills / active.deaths).toFixed(2)
      : String(active.kills)
    : '0';
  const activeSpm = active
    ? Math.round((active.score_total || 0) / Math.max(1, (active.duration_sec || 1) / 60))
    : 0;
  const activeHsPct =
    active && active.kills > 0 ? Math.round((active.headshots / active.kills) * 100) : 0;

  // Score breakdown donut slices
  const killPts = active ? active.kills * 100 : 0;
  const hsPts = active ? active.headshots * 50 : 0;
  const heavyPts = reportHeavyKills * 250;
  const structPts = stTotal * 300;
  const totalSlice = Math.max(1, killPts + hsPts + heavyPts + structPts);

  const donutR = 32;
  const donutC = 2 * Math.PI * donutR;
  const segs = [
    { label: t(lang, 'combatKills'), val: killPts, color: '#e88c24' },
    { label: t(lang, 'headshotBonus'), val: hsPts, color: '#4aa3df' },
    { label: t(lang, 'heavyBonus'), val: heavyPts, color: '#e2564a' },
    { label: t(lang, 'structureBonus'), val: structPts, color: '#45b87a' },
  ];

  let offsetAcc = 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 12 }}>
      <section className="bf-panel" style={{ maxHeight: 760, overflowY: 'auto' }}>
        <div className="bf-panel-head">
          <span>{t(lang, 'battleReports')}</span>
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${!filterFav ? 'active' : ''}`}
              onClick={() => setFilterFav(false)}
            >
              {t(lang, 'allReports')} ({reports.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${filterFav ? 'active' : ''}`}
              onClick={() => setFilterFav(true)}
            >
              ★ {t(lang, 'favorites')} ({reports.filter((r) => favSet.has(r.session_id)).length})
            </button>
          </div>
        </div>
        <div>
          {visibleReports.map((r) => {
            const isSel = active?.session_id === r.session_id;
            const isFav = favSet.has(r.session_id);
            return (
              <div
                key={r.session_id}
                onClick={() => onSelect(r.session_id)}
                style={{
                  padding: '10px 12px',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer',
                  background: isSel ? 'rgba(232, 140, 36, 0.16)' : 'transparent',
                  borderLeft: isSel ? '3px solid var(--bf-orange)' : '3px solid transparent',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 700 }}>
                  <span style={{ color: 'var(--bf-amber)' }}>{t(lang, r.faction || 'unknown')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{formatDuration(r.duration_sec)}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(r.session_id);
                      }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                      title={t(lang, 'favoriteReport')}
                    >
                      <Star
                        size={13}
                        color={isFav ? 'var(--bf-amber)' : 'var(--text-dim)'}
                        fill={isFav ? 'var(--bf-amber)' : 'none'}
                      />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  {String(r.started_at || r.session_id).replace('T', ' ')}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
                  <span>
                    {r.kills} K / {r.deaths} D
                  </span>
                  <span>{formatNum(r.score_total)} PTS</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bf-panel">
        {!active ? (
          <div className="bf-panel-body" style={{ color: 'var(--text-muted)' }}>
            {t(lang, 'selectReport')}
          </div>
        ) : (
          <>
            <div className={`report-hero ${active.faction || 'unknown'}`}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', letterSpacing: '0.06em' }}>
                  {t(lang, active.faction || 'unknown')}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  {String(active.started_at || active.session_id).replace('T', ' ')} · {formatDuration(active.duration_sec)} · K/D {activeKd} · SPM {formatNum(activeSpm)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`bf-btn ${favSet.has(active.session_id) ? 'bf-btn-primary' : ''}`}
                  onClick={() => onToggleFavorite(active.session_id)}
                >
                  <Star size={12} fill={favSet.has(active.session_id) ? '#0b0f14' : 'none'} />
                  <span>{favSet.has(active.session_id) ? t(lang, 'favorited') : t(lang, 'favoriteReport')}</span>
                </button>
                {!active._isDemo && (
                  <button
                    className="bf-btn bf-btn-danger"
                    onClick={() => {
                      if (window.confirm(t(lang, 'confirmDelete'))) {
                        onDelete(active.session_id);
                      }
                    }}
                  >
                    <Trash2 size={12} />
                    <span>{t(lang, 'deleteReport')}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* 4 Round Highlights */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.08em' }}>
                  {t(lang, 'highlights')}
                </div>
                <div className="report-highlights">
                  <div className="highlight-card">
                    <div className="stat-mini-label">{t(lang, 'streakMaster')}</div>
                    <div className="highlight-val">{active.max_streak}</div>
                  </div>
                  <div className="highlight-card">
                    <div className="stat-mini-label">{t(lang, 'sharpshooter')}</div>
                    <div className="highlight-val">
                      {active.headshots} <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({activeHsPct}%)</span>
                    </div>
                  </div>
                  <div className="highlight-card">
                    <div className="stat-mini-label">{t(lang, 'antiArmor')}</div>
                    <div className="highlight-val">{reportHeavyKills}</div>
                  </div>
                  <div className="highlight-card">
                    <div className="stat-mini-label">{t(lang, 'demolitionExpert')}</div>
                    <div className="highlight-val">{stTotal}</div>
                  </div>
                </div>
              </div>

              {/* Score Breakdown Donut + Best Weapon & Best Vehicle */}
              <div className="grid-2" style={{ marginBottom: 0 }}>
                <div className="score-donut-wrap">
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 10 }}>
                    {t(lang, 'scoreBreakdown')}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <svg width="88" height="88" viewBox="0 0 88 88" style={{ flexShrink: 0 }}>
                      <circle cx="44" cy="44" r={donutR} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
                      {segs.map((s) => {
                        const len = (s.val / totalSlice) * donutC;
                        const dashOffset = -offsetAcc;
                        offsetAcc += len;
                        if (s.val <= 0) return null;
                        return (
                          <circle
                            key={s.label}
                            cx="44"
                            cy="44"
                            r={donutR}
                            fill="none"
                            stroke={s.color}
                            strokeWidth="10"
                            strokeDasharray={`${len} ${donutC}`}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 44 44)"
                          />
                        );
                      })}
                      <text x="44" y="47" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                        {formatNum(active.score_total)}
                      </text>
                    </svg>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11 }}>
                      {segs.map((s) => (
                        <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                            <span style={{ width: 8, height: 8, background: s.color, display: 'inline-block' }} />
                            {s.label}
                          </span>
                          <strong>{formatNum(s.val)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="top-runner" style={{ padding: '10px 12px' }}>
                    {bestWeapon ? (
                      <>
                        <img src={bestWeapon.image} alt={bestWeapon.displayName} />
                        <div>
                          <div className="stat-mini-label">{t(lang, 'bestWeapon')}</div>
                          <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{bestWeapon.displayName}</div>
                          <div style={{ fontSize: 12, color: 'var(--bf-amber)', fontWeight: 700 }}>
                            {bestWeapon.kills} {t(lang, 'kills')}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {t(lang, 'bestWeapon')}: {t(lang, 'none')}
                      </div>
                    )}
                  </div>
                  <div className="top-runner" style={{ padding: '10px 12px' }}>
                    {bestVehicle ? (
                      <>
                        <img src={bestVehicle.image} alt={bestVehicle.displayName} />
                        <div>
                          <div className="stat-mini-label">{t(lang, 'bestVehicle')}</div>
                          <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{bestVehicle.displayName}</div>
                          <div style={{ fontSize: 12, color: 'var(--bf-amber)', fontWeight: 700 }}>
                            {bestVehicle.kills} {t(lang, 'kills')}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {t(lang, 'bestVehicle')}: {t(lang, 'none')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(0,0,0,0.28)', padding: '8px 12px' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t(lang, 'xpEarned')}:</span>
                {editingXp ? (
                  <>
                    <input
                      className="bf-input"
                      type="number"
                      style={{ width: 120, padding: '4px 8px' }}
                      value={xpInput}
                      onChange={(e) => setXpInput(e.target.value)}
                    />
                    <button
                      className="bf-btn bf-btn-primary"
                      onClick={() => {
                        onEditXp(active.session_id, Math.max(0, Number(xpInput) || 0));
                        setEditingXp(false);
                      }}
                    >
                      {t(lang, 'save')}
                    </button>
                    <button className="bf-btn" onClick={() => setEditingXp(false)}>
                      {t(lang, 'cancel')}
                    </button>
                  </>
                ) : (
                  <>
                    <strong style={{ color: 'var(--bf-amber)' }}>+{formatNum(currentXp)} XP</strong>
                    <button
                      className="bf-btn"
                      onClick={() => {
                        setXpInput(String(currentXp));
                        setEditingXp(true);
                      }}
                    >
                      <Pencil size={12} />
                      <span>{t(lang, 'editXp')}</span>
                    </button>
                  </>
                )}
              </div>

              <div className="grid-2" style={{ marginBottom: 0 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {t(lang, 'weaponsTab')}
                  </div>
                  <table className="bf-table">
                    <tbody>
                      {activeWeaponEntries.map((w) => (
                        <tr key={w.rawKey}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <img src={w.image} alt={w.displayName} style={{ width: 80, height: 44, objectFit: 'contain' }} />
                              <span>{w.displayName}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 700 }}>{w.kills}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {t(lang, 'enemiesTab')}
                  </div>
                  <table className="bf-table">
                    <tbody>
                      {Object.entries(active.enemies || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([eName, count]) => (
                          <tr key={eName}>
                            <td>{localizeEnemyName(eName, lang)}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>{count}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {Object.keys(active.ribbons || {}).length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {t(lang, 'earnedRibbons')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {Object.entries(active.ribbons).map(([rid, count]) => (
                      <div
                        key={rid}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 10px',
                          background: 'rgba(0,0,0,0.35)',
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        <img src={`assets/ribbons/${rid}.png`} alt={rid} style={{ width: 58, height: 28, objectFit: 'contain' }} />
                        <div style={{ fontSize: 12 }}>
                          <div>{getRibbonTitle(rid, lang)}</div>
                          <div style={{ color: 'var(--bf-amber)', fontWeight: 800 }}>× {count}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
