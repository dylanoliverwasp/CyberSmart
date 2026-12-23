import React, { useState, useMemo, useEffect } from 'react';
import { ALL_LESSONS, getLessonById } from './data/lessons/index.js';
import { getLessonsForMode, getLessonStatus, getNextLessonAfter } from './data/curriculum.js';
import { useAppState } from './state/useAppState.js';
import { Onboarding } from './components/Onboarding.jsx';
import { AppShell } from './components/AppShell.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { LearningPath } from './components/LearningPath.jsx';
import { LessonOverview } from './components/LessonOverview.jsx';
import { LessonPlayer } from './components/LessonPlayer.jsx';
import { ProgressView } from './components/ProgressView.jsx';
import { SettingsView } from './components/SettingsView.jsx';
import { ErrorState } from './components/ui/ErrorState.jsx';

export default function App() {
  const {
    state,
    currentMode,
    modeProgress,
    completeOnboarding,
    setMode,
    updatePreferences,
    replayOnboarding,
    saveLessonProgress,
    completeLesson,
    resetProgress,
  } = useAppState();

  // Apply dark mode to the whole page, including onboarding
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(state.preferences.darkMode));
  }, [state.preferences.darkMode]);

  const [activeView, setActiveView] = useState('dashboard'); // dashboard | path | badges | progress | settings | overview | player
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [playerStartBlock, setPlayerStartBlock] = useState(0);

  const modeLessons = useMemo(
    () => getLessonsForMode(ALL_LESSONS, currentMode),
    [currentMode],
  );

  const selectedLesson = selectedLessonId ? getLessonById(selectedLessonId) : null;
  const nextLesson = selectedLessonId
    ? getNextLessonAfter(selectedLessonId, modeLessons)
    : null;

  // Show 4-screen onboarding on first visit (or when user clicks Replay onboarding)
  if (!state.onboardingComplete || !state.mode) {
    return (
      <Onboarding
        initialMode={state.mode}
        initialPrefs={state.preferences}
        onComplete={(chosenMode, prefs) => {
          completeOnboarding(chosenMode, prefs);
          setActiveView('dashboard');
        }}
      />
    );
  }

  const handleOpenLesson = (lessonId) => {
    setSelectedLessonId(lessonId);
    setActiveView('overview');
    window.scrollTo({ top: 0 });
  };

  const handleStartLesson = (startBlockIdx = 0) => {
    setPlayerStartBlock(startBlockIdx);
    setActiveView('player');
    window.scrollTo({ top: 0 });
  };

  const handleSwitchMode = () => {
    const nextMode = currentMode === 'kids' ? 'adults' : 'kids';
    setMode(nextMode);
    // Keep view clean and avoid staying inside a mode-specific bonus lesson
    if (activeView === 'overview' || activeView === 'player') {
      setActiveView('dashboard');
      setSelectedLessonId(null);
    }
    window.scrollTo({ top: 0 });
  };

  const handleNavigate = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0 });
  };

  const hideNav = activeView === 'player';

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            mode={currentMode}
            lessons={modeLessons}
            modeProgress={modeProgress}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleNavigate}
          />
        );

      case 'path':
        return (
          <LearningPath
            mode={currentMode}
            lessons={modeLessons}
            modeProgress={modeProgress}
            onOpenLesson={handleOpenLesson}
          />
        );

      case 'badges':
        return (
          <ProgressView
            mode={currentMode}
            tab="badges"
            lessons={modeLessons}
            modeProgress={modeProgress}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleNavigate}
          />
        );

      case 'progress':
        return (
          <ProgressView
            mode={currentMode}
            tab="progress"
            lessons={modeLessons}
            modeProgress={modeProgress}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleNavigate}
          />
        );

      case 'settings':
        return (
          <SettingsView
            mode={currentMode}
            preferences={state.preferences}
            onSetMode={setMode}
            onUpdatePreferences={updatePreferences}
            onReplayOnboarding={replayOnboarding}
            onResetProgress={resetProgress}
          />
        );

      case 'overview':
        if (!selectedLesson || !selectedLesson.availableModes.includes(currentMode)) {
          return (
            <ErrorState
              mode={currentMode}
              title="That lesson isn’t available in this mode"
              description="Choose another lesson from your Learning Path."
              onBack={() => handleNavigate('path')}
            />
          );
        }
        return (
          <LessonOverview
            lesson={selectedLesson}
            mode={currentMode}
            status={getLessonStatus(selectedLesson.id, modeProgress)}
            savedBlockIndex={modeProgress.inProgress[selectedLesson.id]?.blockIndex || 0}
            onStart={handleStartLesson}
            onBack={() => handleNavigate('path')}
          />
        );

      case 'player':
        return (
          <LessonPlayer
            key={`${currentMode}-${selectedLessonId}-${playerStartBlock}`}
            lesson={selectedLesson}
            mode={currentMode}
            initialBlockIndex={playerStartBlock}
            isCompleted={Boolean(modeProgress.completedLessons[selectedLessonId])}
            soundEnabled={state.preferences.soundEffects}
            reducedMotion={state.preferences.reducedMotion}
            nextLesson={nextLesson}
            onSaveProgress={saveLessonProgress}
            onCompleteLesson={completeLesson}
            onExit={() => handleNavigate('path')}
            onNextLesson={(nextId) => {
              setSelectedLessonId(nextId);
              setPlayerStartBlock(0);
              setActiveView('overview');
              window.scrollTo({ top: 0 });
            }}
          />
        );

      default:
        return (
          <Dashboard
            mode={currentMode}
            lessons={modeLessons}
            modeProgress={modeProgress}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <AppShell
      mode={currentMode}
      activeView={activeView === 'overview' ? 'path' : activeView}
      onNavigate={handleNavigate}
      onSwitchMode={handleSwitchMode}
      hideNav={hideNav}
    >
      {renderContent()}
    </AppShell>
  );
}
