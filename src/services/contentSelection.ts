import { fetchBooksForText, fetchLessonsForBook, fetchReligiousTextByName, fetchUserReligiousPreference } from "./contentDataAccess";
import { Lesson, LessonContent } from "./contentTypes";

type TextKey = 'bible' | 'quran' | 'torah';

const fallbackContent: Record<TextKey, LessonContent[]> = {
  bible: [
    { id: "bible_1", title: "John 1:1", description: "In the beginning was the Word...", type: "memorize", isCompleted: false, isLocked: false, progress: 0, xpReward: 50 },
    { id: "bible_2", title: "Psalm 23:1", description: "The Lord is my shepherd...", type: "recite", isCompleted: false, isLocked: false, progress: 0, xpReward: 40 },
    { id: "bible_3", title: "Romans 8:28", description: "And we know that in all things...", type: "comprehend", isCompleted: false, isLocked: false, progress: 0, xpReward: 45 },
    { id: "bible_4", title: "Philippians 4:13", description: "I can do all things through Christ...", type: "memorize", isCompleted: false, isLocked: true, progress: 0, xpReward: 55 }
  ],
  quran: [
    { id: "quran_1", title: "Al-Fatiha 1:1", description: "In the name of Allah, the Most Gracious...", type: "memorize", isCompleted: false, isLocked: false, progress: 0, xpReward: 50 },
    { id: "quran_2", title: "Al-Baqarah 2:255", description: "Allah - there is no deity except Him...", type: "recite", isCompleted: false, isLocked: false, progress: 0, xpReward: 40 },
    { id: "quran_3", title: "Al-Ikhlas 112:1-4", description: "Say: He is Allah, the One...", type: "comprehend", isCompleted: false, isLocked: false, progress: 0, xpReward: 45 },
    { id: "quran_4", title: "An-Nas 114:1-6", description: "Say: I seek refuge in the Lord of mankind...", type: "memorize", isCompleted: false, isLocked: true, progress: 0, xpReward: 55 }
  ],
  torah: [
    { id: "torah_1", title: "Genesis 1:1", description: "In the beginning God created...", type: "memorize", isCompleted: false, isLocked: false, progress: 0, xpReward: 50 },
    { id: "torah_2", title: "Deuteronomy 6:4", description: "Hear, O Israel: The Lord our God...", type: "recite", isCompleted: false, isLocked: false, progress: 0, xpReward: 40 },
    { id: "torah_3", title: "Psalms 23:1", description: "The Lord is my shepherd...", type: "comprehend", isCompleted: false, isLocked: false, progress: 0, xpReward: 45 },
    { id: "torah_4", title: "Ecclesiastes 3:1", description: "To every thing there is a season...", type: "memorize", isCompleted: false, isLocked: true, progress: 0, xpReward: 55 }
  ]
};

export function getReligiousTextLabel(textType: TextKey): string {
  const labels = { bible: 'Bible', quran: 'Quran', torah: 'Torah' };
  return labels[textType] || 'Bible';
}

export function getWelcomeQuote(textType: TextKey): string {
  const quotes = {
    bible: '"Study to show yourself approved unto God" - 2 Timothy 2:15',
    quran: '"Read! In the name of your Lord who created" - Quran 96:1',
    torah: '"These words shall be upon your heart" - Deuteronomy 6:6'
  };
  return quotes[textType] || quotes.bible;
}

export function getDefaultLessons(): LessonContent[] {
  return fallbackContent.bible;
}

function mapLessonsToContent(lessons: Lesson[]): LessonContent[] {
  return lessons.map((lesson, index) => ({
    id: lesson.id,
    title: lesson.title,
    description: lesson.description || `Learn ${lesson.title}`,
    type: index % 3 === 0 ? 'memorize' : index % 3 === 1 ? 'recite' : 'comprehend',
    isCompleted: false,
    isLocked: !lesson.is_unlocked_by_default,
    progress: 0,
    xpReward: lesson.xp_reward
  }));
}

export async function selectLessonsForUser(userId: string): Promise<LessonContent[]> {
  const userPreference = await fetchUserReligiousPreference(userId);
  if (!userPreference) return getDefaultLessons();

  const religiousText = await fetchReligiousTextByName(userPreference);
  if (!religiousText) return getDefaultLessons();

  const books = await fetchBooksForText(religiousText.id);
  if (books.length === 0) return getDefaultLessons();

  const allLessons: Lesson[] = [];
  for (const book of books.slice(0, 3)) {
    const lessons = await fetchLessonsForBook(book.id);
    allLessons.push(...lessons.slice(0, 8));
  }

  return mapLessonsToContent(allLessons);
}

export async function selectSuggestedLessons(userId: string): Promise<LessonContent[]> {
  const userPreference = await fetchUserReligiousPreference(userId);
  if (!userPreference) return getDefaultLessons().slice(0, 3);

  const religiousText = await fetchReligiousTextByName(userPreference);
  if (!religiousText) return getDefaultLessons().slice(0, 3);

  const books = await fetchBooksForText(religiousText.id);
  if (books.length === 0) return getDefaultLessons().slice(0, 3);

  const firstBook = books[0];
  const lessons = await fetchLessonsForBook(firstBook.id);
  const unlockedLessons = lessons.filter(l => l.is_unlocked_by_default).slice(0, 3);

  return unlockedLessons.map((lesson, index) => ({
    id: lesson.id,
    title: lesson.title,
    description: lesson.description || `Learn ${lesson.title}`,
    type: index % 3 === 0 ? 'memorize' : index % 3 === 1 ? 'recite' : 'comprehend',
    isCompleted: false,
    isLocked: false,
    progress: 0,
    xpReward: lesson.xp_reward
  }));
}

export async function selectRecentLessons(userId: string): Promise<LessonContent[]> {
  const allLessons = await selectLessonsForUser(userId);
  return allLessons.slice(0, 2);
}

export async function selectBooksForUser(userId: string) {
  const userPreference = await fetchUserReligiousPreference(userId);
  if (!userPreference) return [];

  const religiousText = await fetchReligiousTextByName(userPreference);
  if (!religiousText) return [];

  return fetchBooksForText(religiousText.id);
}
