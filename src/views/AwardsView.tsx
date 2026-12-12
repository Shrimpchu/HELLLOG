import React from 'react';
import type { AwardStatus, Lang } from '../types';
import { getMedalTitle, getRibbonRule, getRibbonTitle, t } from '../lib/i18n';

interface AwardsViewProps {
  awards: AwardStatus[];
  lang: Lang;
}

export const AwardsView: React.FC<AwardsViewProps> = ({ awards, lang }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <section className="bf-panel">
        <div className="bf-panel-head">
          <span>{t(lang, 'medalsTitle')}</span>
        </div>
        <div className="bf-panel-body awards-grid">
          {awards.map((a) => (
            <div key={`medal-${a.id}`} className={`award-card ${a.medals === 0 && a.ribbons === 0 ? 'locked' : ''}`}>
              <img src={a.medalImage} alt={getMedalTitle(a.id, lang)} style={{ width: 78, height: 78, objectFit: 'contain' }} />
              <div style={{ fontSize: 12, fontWeight: 800, color: '#ffffff' }}>{getMedalTitle(a.id, lang)}</div>
              <div style={{ fontSize: 11, color: 'var(--bf-amber)', fontWeight: 700 }}>
                {t(lang, 'earned')}: {a.medals}
              </div>
              <div className="bf-progress-track" style={{ height: 14 }}>
                <div className="bf-progress-fill" style={{ width: `${Math.round((a.medalProgress / 50) * 100)}%` }} />
                <div className="bf-progress-label">{a.medalProgress} / 50</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bf-panel">
        <div className="bf-panel-head">
          <span>{t(lang, 'ribbonsTitle')}</span>
        </div>
        <div className="bf-panel-body awards-grid">
          {awards.map((a) => (
            <div key={`ribbon-${a.id}`} className={`award-card ${a.ribbons === 0 ? 'locked' : ''}`}>
              <img src={a.ribbonImage} alt={getRibbonTitle(a.id, lang)} style={{ width: 130, height: 64, objectFit: 'contain' }} />
              <div style={{ fontSize: 12, fontWeight: 800, color: '#ffffff' }}>{getRibbonTitle(a.id, lang)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{getRibbonRule(a.id, lang)}</div>
              <div style={{ fontSize: 12, color: 'var(--bf-amber)', fontWeight: 800 }}>× {a.ribbons}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
