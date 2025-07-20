import { supabase } from "@/integrations/supabase/client";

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

class ReligiousTextService {
  // Get all available religious texts
  async getReligiousTexts(): Promise<ReligiousText[]> {
    const { data, error } = await supabase
      .from('religious_texts')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching religious texts:', error);
      return [];
    }

    return data || [];
  }

  // Get books for a specific religious text
  async getBooksForReligiousText(religiousTextId: string): Promise<Book[]> {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('religious_text_id', religiousTextId)
      .order('order_index');

    if (error) {
      console.error('Error fetching books:', error);
      return [];
    }

    return data || [];
  }

  // Get lessons for a specific book
  async getLessonsForBook(bookId: string): Promise<Lesson[]> {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('book_id', bookId)
      .order('order_index');

    if (error) {
      console.error('Error fetching lessons:', error);
      return [];
    }

    return data || [];
  }

  // Get verses for a specific lesson
  async getVersesForLesson(lessonId: string): Promise<Verse[]> {
    const { data, error } = await supabase
      .from('verses')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('order_index');

    if (error) {
      console.error('Error fetching verses:', error);
      return [];
    }

    return data || [];
  }

  // Get a specific verse by ID
  async getVerseById(verseId: string): Promise<Verse> {
    const { data, error } = await supabase
      .from('verses')
      .select('*')
      .eq('id', verseId)
      .single();

    if (error) {
      console.error('Error fetching verse by ID:', error);
      throw error;
    }

    return data;
  }

  // Get a specific religious text by name
  async getReligiousTextByName(name: 'bible' | 'quran' | 'torah'): Promise<ReligiousText | null> {
    const { data, error } = await supabase
      .from('religious_texts')
      .select('*')
      .eq('name', name)
      .maybeSingle();

    if (error) {
      console.error('Error fetching religious text:', error);
      return null;
    }

    return data;
  }

  // Get user's preferred religious text
  async getUserReligiousPreference(userId: string): Promise<'bible' | 'quran' | 'torah' | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('preferred_religious_text')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching user preference:', error);
      return null;
    }

    return data?.preferred_religious_text || null;
  }

  // Search content across books, lessons, and verses
  async searchContent(query: string, userId: string): Promise<any[]> {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('preferred_religious_text')
        .eq('user_id', userId)
        .single();

      const religiousText = profile?.preferred_religious_text || 'bible';
      
      const { data: religiousTextData } = await supabase
        .from('religious_texts')
        .select('id')
        .eq('name', religiousText)
        .single();

      if (!religiousTextData) return [];

      // Search books
      const { data: books } = await supabase
        .from('books')
        .select('*')
        .eq('religious_text_id', religiousTextData.id)
        .ilike('display_name', `%${query}%`);

      // Search lessons
      const { data: lessons } = await supabase
        .from('lessons')
        .select('*, books!inner(*)')
        .eq('books.religious_text_id', religiousTextData.id)
        .ilike('title', `%${query}%`);

      // Search verses
      const { data: verses } = await supabase
        .from('verses')
        .select('*, lessons!inner(*, books!inner(*))')
        .eq('lessons.books.religious_text_id', religiousTextData.id)
        .or(`text.ilike.%${query}%,translation.ilike.%${query}%,reference.ilike.%${query}%`);

      const results = [
        ...(books || []).map(book => ({ ...book, type: 'book', religiousText })),
        ...(lessons || []).map(lesson => ({ ...lesson, type: 'lesson', religiousText })),
        ...(verses || []).map(verse => ({ ...verse, type: 'verse', religiousText }))
      ];

      return results.slice(0, 10); // Limit to 10 results
    } catch (error) {
      console.error('Error searching content:', error);
      return [];
    }
  }

  // Update user's religious text preference
  async updateUserReligiousPreference(userId: string, religiousText: 'bible' | 'quran' | 'torah'): Promise<boolean> {
    const { error } = await supabase
      .from('profiles')
      .update({ preferred_religious_text: religiousText })
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating user preference:', error);
      return false;
    }

    return true;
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