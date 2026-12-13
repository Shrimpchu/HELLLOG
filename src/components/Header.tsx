import React from 'react';
import { RefreshCw, SlidersHorizontal } from 'lucide-react';
import type { Lang, LiveSession, Profile, RankEntry, TabId } from '../types';
import { t } from '../lib/i18n';

interface HeaderProps {
  profile: Profile;
  rank: RankEntry;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onLangChange: (lang: Lang) => void;
  onRefresh: () => void;
  liveSession: LiveSession | null;
}

const TABS: Array<{ id: TabId; labelKey: string }> = [
  { id: 'overview', labelKey: 'tabOverview' },
  { id: 'weapons', labelKey: 'tabWeapons' },
  { id: 'stats', labelKey: 'tabStats' },
  { id: 'awards', labelKey: 'tabAwards' },
  { id: 'reports', labelKey: 'tabReports' },
  { id: 'customize', labelKey: 'tabCustomize' },
];

export const Header: React.FC<HeaderProps> = ({
  profile,
  rank,
  activeTab,
  onTabChange,
  onLangChange,
  onRefresh,
  liveSession,
}) => {
  const lang = profile.lang;
  const rankTitle = lang === 'zh_cn' ? rank.zh_cn : lang === 'zh_tw' ? rank.zh_tw : rank.title;
  const avatarSrc = profile.customAvatarDataUrl || rank.icon;

  return (
    <>
      <div className="top-strip">
        <div className="brand-group">
          <div className="brand-logo">
            HELL<span>LOG</span>
          </div>
          <div className="brand-sub">{t(lang, 'appSub')}</div>
        </div>

        <div className="top-controls">
          {liveSession && (
            <div className="live-pill">
              <span className="live-dot" />
              <span>
                {t(lang, 'inMission')} · {liveSession.kills} {t(lang, 'liveKills')}
              </span>
            </div>
          )}
          {profile.demoMode && <div className="demo-pill">{t(lang, 'demoActive')}</div>}
          <button className="bf-btn" onClick={onRefresh} title="Refresh telemetry">
            <RefreshCw size={12} />
          </button>
          <div className="lang-switch">
            {(['zh_cn', 'zh_tw', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                className={`lang-btn ${lang === l ? 'active' : ''}`}
                onClick={() => onLangChange(l)}
              >
                {l === 'zh_cn' ? '简中' : l === 'zh_tw' ? '繁中' : 'EN'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="main-container" style={{ paddingBottom: 0 }}>
        <div className="soldier-banner">
          <div className="soldier-identity">
            <img className="soldier-avatar-sm" src={avatarSrc} alt="Avatar" />
            <div>
              <div className="soldier-name-line">
                {profile.clanTag ? `[${profile.clanTag}] ` : ''}
                {profile.soldierName || 'Helldiver'}
              </div>
              <div className="soldier-sub-line">
                LV {rank.level} · {rankTitle}
              </div>
            </div>
          </div>

          <button className="bf-btn" onClick={() => onTabChange('customize')}>
            <SlidersHorizontal size={13} />
            <span>{t(lang, 'customizeBtn')}</span>
          </button>
        </div>

        <nav className="nav-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              {t(lang, tab.labelKey)}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
};
