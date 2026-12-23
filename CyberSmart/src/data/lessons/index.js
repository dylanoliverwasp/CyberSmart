import lesson1 from './lesson-1-passwords.json';
import lesson2a from './lesson-2a-fake-messages.json';
import lesson2b from './lesson-2b-dangerous-links.json';
import lesson3 from './lesson-3-personal-info.json';
import lesson4 from './lesson-4-fake-websites.json';
import lesson5 from './lesson-5-when-things-go-wrong.json';
import lesson6 from './lesson-6-social-privacy.json';
import lesson7 from './lesson-7-safe-downloads.json';
import lesson8 from './lesson-8-screen-time.json';
import bonusPublicWifi from './bonus-public-wifi.json';
import bonusAiScams from './bonus-ai-scams.json';
import bonusCyberbullying from './bonus-cyberbullying.json';

export const ALL_LESSONS = [
  lesson1,
  lesson2a,
  lesson2b,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
  lesson8,
  bonusPublicWifi,
  bonusAiScams,
  bonusCyberbullying,
];

export function getLessonById(id) {
  return ALL_LESSONS.find((lesson) => lesson.id === id) || null;
}
