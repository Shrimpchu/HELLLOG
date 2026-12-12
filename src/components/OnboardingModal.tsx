import React, { useState } from 'react';
import type { Lang, Profile } from '../types';
import { getRankByLevel } from '../lib/stats';
import { t } from '../lib/i18n';

interface OnboardingModalProps {
  profile: Profile;
  onComplete: (patch: Partial<Profile>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ profile, onComplete }) => {
  const [soldierName, setSoldierName] = useState(profile.soldierName || 'Helldiver');
  const [clanTag, setClanTag] = useState(profile.clanTag || 'HJM');
  const [level, setLevel] = useState(profile.initialLevel || 1);
  const [demoMode, setDemoMode] = useState(true);
  const lang: Lang = profile.lang;
  const previewRank = getRankByLevel(level);
  const rankTitle = lang === 'zh_cn' ? previewRank.zh_cn : lang === 'zh_tw' ? previewRank.zh_tw : previewRank.title;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedLv = Math.max(1, Math.min(300, Number(level) || 1));
    const r = getRankByLevel(clampedLv);
    onComplete({
      soldierName: soldierName.trim() || 'Helldiver',
      clanTag: clanTag.trim().slice(0, 4).toUpperCase(),
      initialLevel: clampedLv,
      initialXp: r.xp_total,
      demoMode,
      onboarded: true,
    });
  };

  return (
    <div className="modal-backdrop">
      <form className="modal-card" onSubmit={submit}>
        <div className="bf-panel-head" style={{ fontSize: 13 }}>
          <span>{t(lang, 'onboardTitle')}</span>
          <span style={{ color: 'var(--bf-orange)' }}>LV 1–300</span>
        </div>
        <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {t(lang, 'onboardDesc')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t(lang, 'soldierName')}
              </label>
              <input
                className="bf-input"
                value={soldierName}
                onChange={(e) => setSoldierName(e.target.value)}
                maxLength={24}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t(lang, 'clanTag')}
              </label>
              <input
                className="bf-input"
                value={clanTag}
                onChange={(e) => setClanTag(e.target.value)}
                maxLength={4}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(0,0,0,0.35)',
              padding: 10,
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <img src={previewRank.icon} alt="Rank" style={{ width: 52, height: 52, objectFit: 'contain' }} />
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t(lang, 'initialLevel')}
              </label>
              <input
                className="bf-input"
                type="number"
                min={1}
                max={300}
                value={level}
                onChange={(e) => setLevel(Math.max(1, Math.min(300, Number(e.target.value) || 1)))}
              />
              <div style={{ fontSize: 12, color: 'var(--bf-amber)', marginTop: 4, fontWeight: 700 }}>
                LV {previewRank.level} · {rankTitle} ({previewRank.xp_total.toLocaleString()} XP)
              </div>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
            />
            <span>{t(lang, 'onboardDemo')}</span>
          </label>

          <button className="bf-btn bf-btn-primary" type="submit" style={{ justifyContent: 'center', padding: '10px 14px', fontSize: 13 }}>
            {t(lang, 'onboardStart')}
          </button>
        </div>
      </form>
    </div>
  );
};
