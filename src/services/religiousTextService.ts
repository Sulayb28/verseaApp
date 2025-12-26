import { fetchBooksForText, fetchLessonsForBook, fetchReligiousTextByName, fetchReligiousTexts, fetchUserReligiousPreference, fetchVerseById, fetchVersesForLesson, searchContentByQuery, updateUserReligiousPreference } from "@/services/contentDataAccess";
import { Book, Lesson, ReligiousText, Verse } from "@/services/contentTypes";

class ReligiousTextService {
  // Get all available religious texts
  async getReligiousTexts(): Promise<ReligiousText[]> {
    return fetchReligiousTexts();
  }

  // Get books for a specific religious text
  async getBooksForReligiousText(religiousTextId: string): Promise<Book[]> {
    return fetchBooksForText(religiousTextId);
  }

  // Get lessons for a specific book
  async getLessonsForBook(bookId: string): Promise<Lesson[]> {
    return fetchLessonsForBook(bookId);
  }

  // Get verses for a specific lesson
  async getVersesForLesson(lessonId: string): Promise<Verse[]> {
    return fetchVersesForLesson(lessonId);
  }

  // Get a specific verse by ID
  async getVerseById(verseId: string): Promise<Verse> {
    return fetchVerseById(verseId);
  }

  // Get a specific religious text by name
  async getReligiousTextByName(name: 'bible' | 'quran' | 'torah'): Promise<ReligiousText | null> {
    return fetchReligiousTextByName(name);
  }

  // Get user's preferred religious text
  async getUserReligiousPreference(userId: string): Promise<'bible' | 'quran' | 'torah' | null> {
    return fetchUserReligiousPreference(userId);
  }

  // Search content across books, lessons, and verses
  async searchContent(query: string, userId: string): Promise<any[]> {
    try {
      const preference = await this.getUserReligiousPreference(userId);
      const religiousText = preference || 'bible';

      const text = await this.getReligiousTextByName(religiousText);
      if (!text) return [];

      return searchContentByQuery(query, text.id, religiousText);
    } catch (error) {
      console.error('Error searching content:', error);
      return [];
    }
  }

  // Update user's religious text preference
  async updateUserReligiousPreference(userId: string, religiousText: 'bible' | 'quran' | 'torah'): Promise<boolean> {
    return updateUserReligiousPreference(userId, religiousText);
  }

  // Get lessons for user's preferred religious text
  async getLessonsForUserPreference(userId: string): Promise<Lesson[]> {
    const preference = await this.getUserReligiousPreference(userId);
    
    if (!preference) {
      return [];
    }

    const religiousText = await this.getReligiousTextByName(preference);
    if (!religiousText) {
      return [];
    }

    const books = await this.getBooksForReligiousText(religiousText.id);
    if (books.length === 0) {
      return [];
    }

    // Get lessons from all books (for now, could be paginated later)
    const allLessons: Lesson[] = [];
    for (const book of books.slice(0, 5)) { // Limit to first 5 books for performance
      const lessons = await this.getLessonsForBook(book.id);
      allLessons.push(...lessons.slice(0, 10)); // Limit to first 10 lessons per book
    }

    return allLessons;
  }
}

export const religiousTextService = new ReligiousTextService();
export type { ReligiousText, Book, Lesson, Verse } from "@/services/contentTypes";
