import React, { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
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
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  reports,
  profile,
  selectedId,
  onSelect,
  onEditXp,
  onDelete,
}) => {
  const lang = profile.lang;
  const active = reports.find((r) => r.session_id === selectedId) || reports[0] || null;
  const [editingXp, setEditingXp] = useState(false);
  const [xpInput, setXpInput] = useState('');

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

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 12 }}>
      <section className="bf-panel" style={{ maxHeight: 680, overflowY: 'auto' }}>
        <div className="bf-panel-head">
          <span>{t(lang, 'battleReports')}</span>
          <span>{reports.length}</span>
        </div>
        <div>
          {reports.map((r) => {
            const isSel = active?.session_id === r.session_id;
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
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                  <span style={{ color: 'var(--bf-amber)' }}>{t(lang, r.faction || 'unknown')}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{formatDuration(r.duration_sec)}</span>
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
            <div className="bf-panel-head">
              <span>
                {t(lang, active.faction || 'unknown')} — {String(active.started_at || active.session_id).replace('T', ' ')}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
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

            <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="stat-mini-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', background: 'rgba(0,0,0,0.3)', padding: 12 }}>
                <div>
                  <div className="stat-mini-label">{t(lang, 'kills')}</div>
                  <div className="stat-mini-val">{active.kills}</div>
                </div>
                <div>
                  <div className="stat-mini-label">{t(lang, 'liveDeaths')}</div>
                  <div className="stat-mini-val">{active.deaths}</div>
                </div>
                <div>
                  <div className="stat-mini-label">{t(lang, 'headshots')}</div>
                  <div className="stat-mini-val">{active.headshots}</div>
                </div>
                <div>
                  <div className="stat-mini-label">{t(lang, 'maxStreak')}</div>
                  <div className="stat-mini-val">{active.max_streak}</div>
                </div>
                <div>
                  <div className="stat-mini-label">{t(lang, 'structures')}</div>
                  <div className="stat-mini-val">{stTotal}</div>
                </div>
                <div>
                  <div className="stat-mini-label">{t(lang, 'score')}</div>
                  <div className="stat-mini-val">{formatNum(active.score_total)}</div>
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
                      {Object.entries(active.weapons || {})
                        .sort((a, b) => (b[1].kills || 0) - (a[1].kills || 0))
                        .map(([wKey, wVal]) => {
                          const m = matchCatalogWeapon(wKey, lang);
                          return (
                            <tr key={wKey}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <img src={m.image} alt={m.displayName} style={{ width: 80, height: 44, objectFit: 'contain' }} />
                                  <span>{m.displayName}</span>
                                </div>
                              </td>
                              <td style={{ textAlign: 'right', fontWeight: 700 }}>{wVal.kills}</td>
                            </tr>
                          );
                        })}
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
                    {t(lang, 'tabAwards')}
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
