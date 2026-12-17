import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Pin } from 'lucide-react';
import type { AssignmentStatus, CareerStats, Profile, TrackedGoal } from '../types';
import { formatNum } from '../lib/stats';
import { getMedalTitle, getRibbonRule, getRibbonTitle, t } from '../lib/i18n';
import {
  DOG_TAGS,
  getAssignmentDesc,
  getAssignmentTitle,
  getDogTagCssClass,
  getDogTagTitle,
  getDogTagUnlockText,
  getUnlockedDogTagIds,
} from '../lib/progression';

interface AwardsViewProps {
  stats: CareerStats;
  profile: Profile;
  assignments: AssignmentStatus[];
  initialSubTab?: 'awards' | 'assignments' | 'dogtags';
  onToggleTrack: (goal: TrackedGoal) => void;
  onSaveProfile: (patch: Partial<Profile>) => void;
}

export const AwardsView: React.FC<AwardsViewProps> = ({
  stats,
  profile,
  assignments,
  initialSubTab,
  onToggleTrack,
  onSaveProfile,
}) => {
  const lang = profile.lang;
  const [subTab, setSubTab] = useState<'awards' | 'assignments' | 'dogtags'>(initialSubTab || 'awards');
  const [selectedAwardId, setSelectedAwardId] = useState<string>(stats.awards[0]?.id || 'anti_tank');
  const [tagSlot, setTagSlot] = useState<'left' | 'right'>('left');
  const [selectedTagId, setSelectedTagId] = useState<string>(profile.dogTagLeft || 'bf4_obsidian');

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setSelectedTagId(tagSlot === 'left' ? profile.dogTagLeft : profile.dogTagRight);
  }, [tagSlot, profile.dogTagLeft, profile.dogTagRight]);

  const unlockedTagIds = useMemo(() => getUnlockedDogTagIds(assignments), [assignments]);
  const trackedGoals = profile.trackedGoals || [];

  const selectedAward = useMemo(
    () => stats.awards.find((a) => a.id === selectedAwardId) || stats.awards[0],
    [stats.awards, selectedAwardId]
  );

  const selectedTag = useMemo(
    () => DOG_TAGS.find((d) => d.id === selectedTagId) || DOG_TAGS[0],
    [selectedTagId]
  );

  const isAwardTracked = selectedAward
    ? trackedGoals.some((g) => g.kind === 'award' && g.id === selectedAward.id)
    : false;

  const tiers: Array<'bronze' | 'silver' | 'gold'> = ['bronze', 'silver', 'gold'];

  const isTagEquippedInSlot =
    tagSlot === 'left' ? profile.dogTagLeft === selectedTag.id : profile.dogTagRight === selectedTag.id;
  const isTagUnlocked = unlockedTagIds.has(selectedTag.id);

  return (
    <section className="bf-panel">
      <div className="bf-panel-head">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`bf-btn ${subTab === 'awards' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('awards')}
          >
            {t(lang, 'medalsRibbonsTab')}
          </button>
          <button
            className={`bf-btn ${subTab === 'assignments' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('assignments')}
          >
            {t(lang, 'assignmentsTab')} ({assignments.filter((a) => a.completed).length}/{assignments.length})
          </button>
          <button
            className={`bf-btn ${subTab === 'dogtags' ? 'bf-btn-primary' : ''}`}
            onClick={() => setSubTab('dogtags')}
          >
            {t(lang, 'dogTagsTab')} ({unlockedTagIds.size}/{DOG_TAGS.length})
          </button>
        </div>
      </div>

      <div className="bf-panel-body">
        {subTab === 'awards' && selectedAward && (
          <div className="awards-split">
            <div className="awards-grid">
              {stats.awards.map((a) => {
                const isSel = selectedAward.id === a.id;
                const locked = a.medals === 0 && a.ribbons === 0;
                return (
                  <div
                    key={a.id}
                    className={`award-pair-card ${locked ? 'locked' : ''} ${isSel ? 'selected' : ''}`}
                    onClick={() => setSelectedAwardId(a.id)}
                  >
                    <div className="award-pair-top">
                      <img src={a.medalImage} alt={getMedalTitle(a.id, lang)} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                        {getMedalTitle(a.id, lang)}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--bf-amber)', fontWeight: 700 }}>
                        × {a.medals}
                      </div>
                    </div>

                    <div className="bf-progress-track" style={{ height: 12 }}>
                      <div className="bf-progress-fill" style={{ width: `${Math.round((a.medalProgress / 50) * 100)}%` }} />
                      <div className="bf-progress-label" style={{ fontSize: 10 }}>
                        {a.medalProgress} / 50
                      </div>
                    </div>

                    <div className="award-pair-bottom">
                      <img src={a.ribbonImage} alt={getRibbonTitle(a.id, lang)} style={{ width: 96, height: 42, objectFit: 'contain' }} />
                      <div style={{ fontSize: 11, color: 'var(--bf-amber)', fontWeight: 800 }}>× {a.ribbons}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="weapon-inspector">
              <div className="weapon-inspector-head">
                <span>{getMedalTitle(selectedAward.id, lang)}</span>
                <button
                  type="button"
                  className={`bf-btn ${isAwardTracked ? 'bf-btn-primary' : ''}`}
                  style={{ padding: '3px 8px', fontSize: 10 }}
                  onClick={() => onToggleTrack({ kind: 'award', id: selectedAward.id })}
                >
                  <Pin size={11} />
                  <span>{isAwardTracked ? t(lang, 'tracking') : t(lang, 'track')}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '8px 0' }}>
                <img
                  src={selectedAward.medalImage}
                  alt={getMedalTitle(selectedAward.id, lang)}
                  style={{ width: 104, height: 104, objectFit: 'contain' }}
                />
                <div style={{ fontSize: 12, color: 'var(--bf-amber)', fontWeight: 800 }}>
                  {t(lang, 'earned')}: {selectedAward.medals}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{t(lang, 'progress')}</span>
                  <span>{selectedAward.medalProgress} / 50</span>
                </div>
                <div className="bf-progress-track" style={{ height: 14 }}>
                  <div
                    className="bf-progress-fill"
                    style={{ width: `${Math.round((selectedAward.medalProgress / 50) * 100)}%` }}
                  />
                  <div className="bf-progress-label">{selectedAward.medalProgress} / 50</div>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                  paddingTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 6,
                }}
              >
                <img
                  src={selectedAward.ribbonImage}
                  alt={getRibbonTitle(selectedAward.id, lang)}
                  style={{ width: 150, height: 68, objectFit: 'contain' }}
                />
                <div style={{ fontSize: 13, fontWeight: 800 }}>{getRibbonTitle(selectedAward.id, lang)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{getRibbonRule(selectedAward.id, lang)}</div>
                <div style={{ fontSize: 13, color: 'var(--bf-amber)', fontWeight: 800 }}>
                  × {formatNum(selectedAward.ribbons)}
                </div>
              </div>
            </aside>
          </div>
        )}

        {subTab === 'assignments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tiers.map((tier) => {
              const list = assignments.filter((a) => a.tier === tier);
              return (
                <div key={tier}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--bf-amber)', marginBottom: 8, letterSpacing: '0.1em' }}>
                    {t(lang, `${tier}Tier`)} ({list.filter((a) => a.completed).length}/{list.length})
                  </div>
                  <div className="assignments-grid">
                    {list.map((a) => {
                      const rewardTag = DOG_TAGS.find((d) => d.id === a.rewardDogTagId);
                      const isTracked = trackedGoals.some((g) => g.kind === 'assignment' && g.id === a.id);
                      return (
                        <div key={a.id} className={`assignment-card tier-${a.tier} ${a.completed ? 'completed' : ''}`}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 800, color: '#ffffff' }}>
                                {getAssignmentTitle(a.id, lang)}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                                {getAssignmentDesc(a.id, lang)}
                              </div>
                            </div>
                            {a.completed ? (
                              <span className="assignment-done-badge">
                                <Check size={12} /> {t(lang, 'completed')}
                              </span>
                            ) : (
                              <button
                                type="button"
                                className={`bf-btn ${isTracked ? 'bf-btn-primary' : ''}`}
                                style={{ padding: '3px 7px', fontSize: 10 }}
                                onClick={() => onToggleTrack({ kind: 'assignment', id: a.id })}
                              >
                                <Pin size={11} />
                              </button>
                            )}
                          </div>

                          <div className="bf-progress-track" style={{ height: 14 }}>
                            <div className="bf-progress-fill" style={{ width: `${a.pct}%` }} />
                            <div className="bf-progress-label">
                              {formatNum(Math.min(a.target, a.current))} / {formatNum(a.target)}
                            </div>
                          </div>

                          {rewardTag && (
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                              <span>{t(lang, 'rewardTag')}</span>
                              <span style={{ color: 'var(--bf-amber)', fontWeight: 700 }}>
                                {getDogTagTitle(rewardTag, lang)}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'dogtags' && (
          <div className="awards-split">
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button
                  type="button"
                  className={`bf-btn ${tagSlot === 'left' ? 'bf-btn-primary' : ''}`}
                  onClick={() => setTagSlot('left')}
                >
                  {t(lang, 'leftSlot')}
                </button>
                <button
                  type="button"
                  className={`bf-btn ${tagSlot === 'right' ? 'bf-btn-primary' : ''}`}
                  onClick={() => setTagSlot('right')}
                >
                  {t(lang, 'rightSlot')}
                </button>
              </div>

              <div className="dogtags-gallery-grid">
                {DOG_TAGS.map((tag) => {
                  const unlocked = unlockedTagIds.has(tag.id);
                  const isSel = selectedTag.id === tag.id;
                  const equippedHere =
                    tagSlot === 'left' ? profile.dogTagLeft === tag.id : profile.dogTagRight === tag.id;
                  return (
                    <div
                      key={tag.id}
                      className={`dogtag-gallery-item ${isSel ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`}
                      onClick={() => setSelectedTagId(tag.id)}
                    >
                      <div className={`dogtag-mini-plate ${tag.cssClass}`}>
                        <span>HELLDIVERS 2</span>
                        <strong>{getDogTagTitle(tag, lang)}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10 }}>
                        <span style={{ color: unlocked ? 'var(--bf-amber)' : 'var(--text-dim)', fontWeight: 700 }}>
                          {equippedHere ? t(lang, 'equipped') : unlocked ? 'UNLOCKED' : t(lang, 'locked')}
                        </span>
                        {!unlocked && <Lock size={11} color="var(--text-dim)" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <aside className="weapon-inspector">
              <div className="weapon-inspector-head">
                <span>{getDogTagTitle(selectedTag, lang)}</span>
                <span style={{ color: 'var(--bf-amber)' }}>
                  {tagSlot === 'left' ? t(lang, 'leftSlot') : t(lang, 'rightSlot')}
                </span>
              </div>

              <div className="dogtags-wrap" style={{ minHeight: 132 }}>
                <div
                  className={`dogtag-plate ${getDogTagCssClass(
                    tagSlot === 'left' ? selectedTag.id : profile.dogTagLeft,
                    'dogtag-obsidian'
                  )}`}
                >
                  <div style={{ fontSize: 10, opacity: 0.75, letterSpacing: '0.1em' }}>HELLDIVERS 2</div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.85 }}>
                      {profile.clanTag ? `[${profile.clanTag}]` : '[SEAF]'}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{profile.soldierName || 'Helldiver'}</div>
                  </div>
                </div>
                <div
                  className={`dogtag-plate ${getDogTagCssClass(
                    tagSlot === 'right' ? selectedTag.id : profile.dogTagRight,
                    'dogtag-gold'
                  )}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, fontWeight: 800 }}>LV {stats.rank.level}</span>
                    <img src={stats.rank.icon} alt="Rank" style={{ width: 22, height: 22, objectFit: 'contain' }} />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800 }}>
                    {formatNum(stats.totalKills)} {t(lang, 'kills')}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {getDogTagUnlockText(selectedTag, lang)}
              </div>

              <button
                type="button"
                className={`bf-btn ${isTagEquippedInSlot ? '' : 'bf-btn-primary'}`}
                disabled={!isTagUnlocked || isTagEquippedInSlot}
                onClick={() =>
                  onSaveProfile(
                    tagSlot === 'left' ? { dogTagLeft: selectedTag.id } : { dogTagRight: selectedTag.id }
                  )
                }
              >
                {!isTagUnlocked
                  ? t(lang, 'locked')
                  : isTagEquippedInSlot
                  ? t(lang, 'equipped')
                  : t(lang, 'equip')}
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
