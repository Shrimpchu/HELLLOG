import React, { useMemo, useState } from 'react';
import { FolderOpen, Image as ImageIcon } from 'lucide-react';
import type { Profile } from '../types';
import { CATALOG, getRankByLevel } from '../lib/stats';
import { DOG_TAGS, getDogTagTitle } from '../lib/progression';
import { t } from '../lib/i18n';

interface CustomizeViewProps {
  profile: Profile;
  dataDir: string;
  unlockedDogTags: Set<string>;
  onSave: (patch: Partial<Profile>) => void;
  onPickImage: (field: 'customAvatarDataUrl' | 'customBgDataUrl') => void;
  onPickDataDir: () => void;
  onOpenDataFolder: () => void;
}

export const CustomizeView: React.FC<CustomizeViewProps> = ({
  profile,
  dataDir,
  unlockedDogTags,
  onSave,
  onPickImage,
  onPickDataDir,
  onOpenDataFolder,
}) => {
  const lang = profile.lang;
  const [armorQuery, setArmorQuery] = useState('');

  const filteredArmors = useMemo(() => {
    const q = armorQuery.trim().toLowerCase();
    return CATALOG.armors
      .filter((a) => !q || a.name.toLowerCase().includes(q) || a.zh_cn.toLowerCase().includes(q) || a.zh_tw.toLowerCase().includes(q))
      .slice(0, 30);
  }, [armorQuery]);

  const initRank = getRankByLevel(profile.initialLevel);
  const rankTitle = lang === 'zh_cn' ? initRank.zh_cn : lang === 'zh_tw' ? initRank.zh_tw : initRank.title;

  return (
    <div className="grid-2">
      <section className="bf-panel">
        <div className="bf-panel-head">
          <span>{t(lang, 'soldierProfile')}</span>
        </div>
        <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t(lang, 'soldierName')}
              </label>
              <input
                className="bf-input"
                value={profile.soldierName}
                maxLength={24}
                onChange={(e) => onSave({ soldierName: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t(lang, 'clanTag')}
              </label>
              <input
                className="bf-input"
                value={profile.clanTag}
                maxLength={4}
                onChange={(e) => onSave({ clanTag: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--bf-amber)', marginBottom: 8 }}>
              {t(lang, 'levelSetup')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {t(lang, 'initialLevel')}
                </label>
                <input
                  className="bf-input"
                  type="number"
                  min={1}
                  max={300}
                  value={profile.initialLevel}
                  onChange={(e) => {
                    const lv = Math.max(1, Math.min(300, Number(e.target.value) || 1));
                    const r = getRankByLevel(lv);
                    onSave({ initialLevel: lv, initialXp: r.xp_total });
                  }}
                />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  LV {initRank.level} · {rankTitle}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {t(lang, 'xpOffset')}
                </label>
                <input
                  className="bf-input"
                  type="number"
                  value={profile.xpOffset}
                  onChange={(e) => onSave({ xpOffset: Number(e.target.value) || 0 })}
                />
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--bf-amber)', marginBottom: 8 }}>
              {t(lang, 'customMedia')}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button className="bf-btn" onClick={() => onPickImage('customAvatarDataUrl')}>
                <ImageIcon size={13} />
                <span>{t(lang, 'pickAvatar')}</span>
              </button>
              {profile.customAvatarDataUrl && (
                <button className="bf-btn" onClick={() => onSave({ customAvatarDataUrl: '' })}>
                  {t(lang, 'clearAvatar')}
                </button>
              )}
              <button className="bf-btn" onClick={() => onPickImage('customBgDataUrl')}>
                <ImageIcon size={13} />
                <span>{t(lang, 'pickBg')}</span>
              </button>
              {profile.customBgDataUrl && (
                <button className="bf-btn" onClick={() => onSave({ customBgDataUrl: '' })}>
                  {t(lang, 'clearBg')}
                </button>
              )}
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--bf-amber)', marginBottom: 8 }}>
              {t(lang, 'dogTagSetup')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {t(lang, 'dogTagLeft')}
                </label>
                <select
                  className="bf-select"
                  value={profile.dogTagLeft}
                  onChange={(e) => onSave({ dogTagLeft: e.target.value })}
                >
                  {DOG_TAGS.filter((d) => unlockedDogTags.has(d.id) || d.id === profile.dogTagLeft).map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {getDogTagTitle(tag, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {t(lang, 'dogTagRight')}
                </label>
                <select
                  className="bf-select"
                  value={profile.dogTagRight}
                  onChange={(e) => onSave({ dogTagRight: e.target.value })}
                >
                  {DOG_TAGS.filter((d) => unlockedDogTags.has(d.id) || d.id === profile.dogTagRight).map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {getDogTagTitle(tag, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--bf-amber)', marginBottom: 8 }}>
              {t(lang, 'dataSource')}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, wordBreak: 'break-all' }}>
              {dataDir}
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <button className="bf-btn" onClick={onPickDataDir}>
                {t(lang, 'pickDir')}
              </button>
              <button className="bf-btn" onClick={onOpenDataFolder}>
                <FolderOpen size={13} />
                <span>{t(lang, 'openDir')}</span>
              </button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={profile.demoMode}
                onChange={(e) => onSave({ demoMode: e.target.checked })}
              />
              <span>{t(lang, 'demoToggle')}</span>
            </label>
          </div>
        </div>
      </section>

      <section className="bf-panel">
        <div className="bf-panel-head">
          <span>{t(lang, 'portraitSetup')}</span>
        </div>
        <div className="bf-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`bf-btn ${profile.portraitMode === 'rank' ? 'bf-btn-primary' : ''}`}
              onClick={() => onSave({ portraitMode: 'rank' })}
            >
              {t(lang, 'portraitModeRank')}
            </button>
            <button
              className={`bf-btn ${profile.portraitMode === 'armor' ? 'bf-btn-primary' : ''}`}
              onClick={() => onSave({ portraitMode: 'armor' })}
            >
              {t(lang, 'portraitModeArmor')}
            </button>
          </div>

          {profile.portraitMode === 'armor' && (
            <>
              <input
                className="bf-input"
                placeholder={t(lang, 'searchArmor')}
                value={armorQuery}
                onChange={(e) => setArmorQuery(e.target.value)}
              />
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  maxHeight: 460,
                  overflowY: 'auto',
                }}
              >
                {filteredArmors.map((armor) => {
                  const selected = profile.armorId === armor.id;
                  const aName = lang === 'zh_cn' ? armor.zh_cn : lang === 'zh_tw' ? armor.zh_tw : armor.name;
                  return (
                    <div
                      key={armor.id}
                      onClick={() => onSave({ armorId: armor.id })}
                      style={{
                        padding: 8,
                        cursor: 'pointer',
                        background: selected ? 'rgba(232, 140, 36, 0.2)' : 'rgba(0,0,0,0.35)',
                        border: selected ? '1px solid var(--bf-orange)' : '1px solid rgba(255,255,255,0.08)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: 4,
                      }}
                    >
                      <img src={armor.image} alt={aName} style={{ width: 72, height: 72, objectFit: 'contain' }} />
                      <div style={{ fontSize: 11, fontWeight: 700, lineHeight: 1.2 }}>{aName}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
