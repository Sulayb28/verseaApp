export interface ReligiousText {
  id: string;
  name: string;
  display_name: string;
  description?: string;
}

export interface Book {
  id: string;
  name: string;
  display_name: string;
  order_index: number;
  religious_text_id: string;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  order_index: number;
  book_id: string;
  xp_reward: number;
  is_unlocked_by_default: boolean;
}

export interface Verse {
  id: string;
  reference: string;
  text: string;
  translation?: string;
  phonetic?: string;
  order_index: number;
  lesson_id: string;
}

export interface VerseData {
  reference: string;
  text: string;
  book: string;
  chapter: number;
  verse: number;
}

export interface LessonContent {
  id: string;
  title: string;
  description: string;
  type: 'memorize' | 'recite' | 'comprehend';
  isCompleted: boolean;
  isLocked: boolean;
  progress: number;
  xpReward: number;
}
