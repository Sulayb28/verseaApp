import { getDefaultLessons as getDefaultLessonFallback, getReligiousTextLabel as labelForText, getWelcomeQuote as quoteForText, selectBooksForUser, selectLessonsForUser, selectRecentLessons, selectSuggestedLessons } from "@/services/contentSelection";
import { fetchUserReligiousPreference } from "@/services/contentDataAccess";
import { LessonContent } from "@/services/contentTypes";

class ReligiousContentService {
  async getUserReligiousPreference(userId: string): Promise<'bible' | 'quran' | 'torah' | null> {
    return fetchUserReligiousPreference(userId);
  }

  async getLessonsForUser(userId: string): Promise<LessonContent[]> {
    return selectLessonsForUser(userId);
  }

  async getSuggestedLessons(userId: string): Promise<LessonContent[]> {
    return selectSuggestedLessons(userId);
  }

  async getRecentLessons(userId: string): Promise<LessonContent[]> {
    return selectRecentLessons(userId);
  }

  async getBooksForUser(userId: string) {
    return selectBooksForUser(userId);
  }

  getReligiousTextLabel(textType: 'bible' | 'quran' | 'torah'): string {
    return labelForText(textType);
  }

  getWelcomeQuote(textType: 'bible' | 'quran' | 'torah'): string {
    return quoteForText(textType);
  }

  private getDefaultLessons(): LessonContent[] {
    return getDefaultLessonFallback();
  }
}

export const religiousContentService = new ReligiousContentService();
