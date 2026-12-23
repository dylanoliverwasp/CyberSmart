export const MODE_INFO = {
  kids: {
    id: 'kids',
    label: 'Kids Mode',
    ageTag: 'Kids Mode · Ages 8–14',
    shortAge: 'Ages 8–14',
    description: 'Play, explore and learn how to stay safe online.',
    features: [
      'Bright illustrations & friendly mascot',
      'Simple language & short chunks',
      'Picture-based quizzes & sticker badges',
    ],
    nav: [
      { id: 'dashboard', label: 'Home', icon: 'home' },
      { id: 'path', label: 'Missions', icon: 'map' },
      { id: 'badges', label: 'Badges', icon: 'award' },
      { id: 'progress', label: 'Progress', icon: 'trending' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
  adults: {
    id: 'adults',
    label: 'Teens & Adults',
    ageTag: 'Teens & Adults · Ages 15+',
    shortAge: 'Ages 15+',
    description: 'Build confidence for the digital situations you face every day.',
    features: [
      'Clean, calm visual design',
      'Realistic banking, work & shopping scenarios',
      'Detailed explanations & Go deeper notes',
    ],
    nav: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home' },
      { id: 'path', label: 'Learning Path', icon: 'compass' },
      { id: 'progress', label: 'Progress', icon: 'trending' },
      { id: 'badges', label: 'Achievements', icon: 'award' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
};

export function getLessonsForMode(allLessons, mode) {
  return allLessons.filter((lesson) => lesson.availableModes.includes(mode));
}

export function getLessonStatus(lessonId, modeProgress) {
  if (modeProgress.completedLessons[lessonId]) return 'completed';
  if (modeProgress.inProgress[lessonId]) return 'in_progress';
  return 'not_started';
}

export function getRecommendedLesson(lessons, modeProgress) {
  // First check if there is an in-progress lesson
  const inProgressLesson = lessons.find((l) => modeProgress.inProgress[l.id]);
  if (inProgressLesson) return inProgressLesson;

  // Otherwise first uncompleted core lesson
  const nextCore = lessons.find(
    (l) => l.track === 'core' && !modeProgress.completedLessons[l.id],
  );
  if (nextCore) return nextCore;

  // Otherwise first uncompleted bonus lesson
  const nextBonus = lessons.find(
    (l) => l.track === 'bonus' && !modeProgress.completedLessons[l.id],
  );
  if (nextBonus) return nextBonus;

  // All complete — return first core lesson for review
  return lessons[0] || null;
}

export function getNextLessonAfter(currentLessonId, lessons) {
  const idx = lessons.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx >= lessons.length - 1) return null;
  return lessons[idx + 1];
}

export function getPathStats(lessons, modeProgress) {
  const coreLessons = lessons.filter((l) => l.track === 'core');
  const bonusLessons = lessons.filter((l) => l.track === 'bonus');
  const coreCompleted = coreLessons.filter((l) => modeProgress.completedLessons[l.id]).length;
  const bonusCompleted = bonusLessons.filter((l) => modeProgress.completedLessons[l.id]).length;
  const totalCompleted = coreCompleted + bonusCompleted;
  const totalLessons = lessons.length;
  const corePercent = coreLessons.length
    ? Math.round((coreCompleted / coreLessons.length) * 100)
    : 0;
  const allCoreDone = coreLessons.length > 0 && coreCompleted === coreLessons.length;
  const allDone = totalLessons > 0 && totalCompleted === totalLessons;

  return {
    coreTotal: coreLessons.length,
    coreCompleted,
    corePercent,
    bonusTotal: bonusLessons.length,
    bonusCompleted,
    totalLessons,
    totalCompleted,
    allCoreDone,
    allDone,
  };
}
