import React, { useEffect, useMemo, useState } from 'react';
import type { AppState, Lang, Profile, TabId, TrackedGoal } from './types';
import { computeCareerStats } from './lib/stats';
import { computeAssignments, getUnlockedDogTagIds } from './lib/progression';
import { Header } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { OverviewView } from './views/OverviewView';
import { WeaponsView } from './views/WeaponsView';
import { StatsView } from './views/StatsView';
import { AwardsView } from './views/AwardsView';
import { ReportsView } from './views/ReportsView';
import { CustomizeView } from './views/CustomizeView';

const FALLBACK_STATE: AppState = {
  profile: {
    soldierName: 'Helldiver',
    clanTag: 'HJM',
    initialLevel: 1,
    initialXp: 1,
    xpOffset: 0,
    portraitMode: 'armor',
    armorId: 'b_01_tactical',
    customAvatarDataUrl: '',
    customBgDataUrl: '',
    dogTagLeft: 'bf4_obsidian',
    dogTagRight: 'super_earth_gold',
    lang: 'zh_cn',
    dataDirOverride: '',
    onboarded: true,
    demoMode: true,
    reportXpOverrides: {},
    favoriteReportIds: [],
    trackedGoals: [],
  },
  dataDir: 'Documents\\HELLLOG',
  reports: [],
  liveSession: null,
};

export const App: React.FC = () => {
  const [state, setState] = useState<AppState | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [awardsSubTab, setAwardsSubTab] = useState<'awards' | 'assignments' | 'dogtags'>('awards');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    if (window.helllog) {
      window.helllog.getState().then(setState);
      unsub = window.helllog.onUpdate((next) => setState(next));
    } else {
      setState(FALLBACK_STATE);
    }
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const current = state || FALLBACK_STATE;
  const stats = useMemo(
    () => computeCareerStats(current.profile, current.reports),
    [current.profile, current.reports]
  );
  const assignments = useMemo(
    () => computeAssignments(stats, current.reports),
    [stats, current.reports]
  );
  const unlockedDogTags = useMemo(
    () => getUnlockedDogTagIds(assignments),
    [assignments]
  );

  const saveProfile = async (patch: Partial<Profile>) => {
    if (window.helllog) {
      const next = await window.helllog.saveProfile(patch);
      setState(next);
    } else {
      setState((prev) =>
        prev ? { ...prev, profile: { ...prev.profile, ...patch } } : FALLBACK_STATE
      );
    }
  };

  const handleLangChange = (lang: Lang) => saveProfile({ lang });

  const handleRefresh = async () => {
    if (window.helllog) {
      const next = await window.helllog.refresh();
      setState(next);
    }
  };

  const handlePickImage = async (field: 'customAvatarDataUrl' | 'customBgDataUrl') => {
    if (!window.helllog) return;
    const dataUrl = await window.helllog.pickImage();
    if (dataUrl) {
      await saveProfile({ [field]: dataUrl });
    }
  };

  const handlePickDataDir = async () => {
    if (!window.helllog) return;
    const dir = await window.helllog.pickDataDir();
    if (dir) {
      await saveProfile({ dataDirOverride: dir });
    }
  };

  const handleEditXp = async (sessionId: string, xp: number) => {
    if (!window.helllog) return;
    const next = await window.helllog.editReportXp(sessionId, xp);
    setState(next);
  };

  const handleDeleteReport = async (sessionId: string) => {
    if (!window.helllog) return;
    const next = await window.helllog.deleteReport(sessionId);
    setState(next);
  };

  const handleToggleTrack = (goal: TrackedGoal) => {
    const existing = current.profile.trackedGoals || [];
    const exists = existing.some((g) => g.kind === goal.kind && g.id === goal.id);
    const nextGoals = exists
      ? existing.filter((g) => !(g.kind === goal.kind && g.id === goal.id))
      : [...existing, goal].slice(-4);
    saveProfile({ trackedGoals: nextGoals });
  };

  const handleToggleFavorite = (sessionId: string) => {
    const existing = current.profile.favoriteReportIds || [];
    const exists = existing.includes(sessionId);
    const nextFavs = exists
      ? existing.filter((id) => id !== sessionId)
      : [...existing, sessionId];
    saveProfile({ favoriteReportIds: nextFavs });
  };

  const bgStyle = current.profile.customBgDataUrl
    ? { backgroundImage: `url("${current.profile.customBgDataUrl}")` }
    : undefined;

  return (
    <div
      className={`battlelog-shell ${current.profile.customBgDataUrl ? '' : 'battlelog-default-bg'}`}
      style={bgStyle}
    >
      <div className="battlelog-overlay">
        <Header
          profile={current.profile}
          rank={stats.rank}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLangChange={handleLangChange}
          onRefresh={handleRefresh}
          liveSession={current.liveSession}
        />

        <main className="main-container" style={{ paddingTop: 0 }}>
          {activeTab === 'overview' && (
            <OverviewView
              profile={current.profile}
              stats={stats}
              reports={current.reports}
              assignments={assignments}
              liveSession={current.liveSession}
              onOpenReport={(sid) => {
                setSelectedReportId(sid);
                setActiveTab('reports');
              }}
              onToggleTrack={handleToggleTrack}
              onOpenDogTags={() => {
                setAwardsSubTab('dogtags');
                setActiveTab('awards');
              }}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
          {activeTab === 'weapons' && (
            <WeaponsView
              stats={stats}
              lang={current.profile.lang}
              trackedGoals={current.profile.trackedGoals || []}
              onToggleTrack={handleToggleTrack}
            />
          )}
          {activeTab === 'stats' && <StatsView stats={stats} lang={current.profile.lang} />}
          {activeTab === 'awards' && (
            <AwardsView
              stats={stats}
              profile={current.profile}
              assignments={assignments}
              initialSubTab={awardsSubTab}
              onToggleTrack={handleToggleTrack}
              onSaveProfile={saveProfile}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsView
              reports={current.reports}
              profile={current.profile}
              selectedId={selectedReportId}
              onSelect={setSelectedReportId}
              onEditXp={handleEditXp}
              onDelete={handleDeleteReport}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
          {activeTab === 'customize' && (
            <CustomizeView
              profile={current.profile}
              dataDir={current.dataDir}
              unlockedDogTags={unlockedDogTags}
              onSave={saveProfile}
              onPickImage={handlePickImage}
              onPickDataDir={handlePickDataDir}
              onOpenDataFolder={() => window.helllog?.openDataFolder()}
            />
          )}
        </main>

        {!current.profile.onboarded && (
          <OnboardingModal profile={current.profile} onComplete={saveProfile} />
        )}
      </div>
    </div>
  );
};
