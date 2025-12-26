// Scripture service for fetching verses from Supabase
import { supabase } from "@/integrations/supabase/client";
import { VerseData } from "./contentTypes";
import { generateFillInBlank as generateFillInBlankExercise } from "./practiceRules";

class ScriptureApiService {
  async getVerse(reference: string, religiousTextName?: 'bible' | 'quran' | 'torah'): Promise<VerseData> {
    try {
      // Query Supabase for the verse by reference, optionally filtered by religious text
      let query = supabase
        .from('verses')
        .select(`
          *,
          lessons!inner(
            books!inner(
              religious_texts!inner(name)
            )
          )
        `)
        .eq('reference', reference);

      if (religiousTextName) {
        query = query.eq('lessons.books.religious_texts.name', religiousTextName);
      }

      const { data: verses, error } = await query;

      if (error || !verses || verses.length === 0) {
        console.error('Error fetching verse from Supabase:', error);
        return this.getFallbackVerse(reference);
      }

      const verse = verses[0];

      // Parse the reference to extract book, chapter, and verse
      const referenceMatch = verse.reference.match(/^(.+?)\s+(\d+):(\d+)$/);
      const book = referenceMatch?.[1] || '';
      const chapter = parseInt(referenceMatch?.[2] || '0');
      const verseNum = parseInt(referenceMatch?.[3] || '0');

      return {
        reference: verse.reference,
        text: verse.text.trim(),
        book,
        chapter,
        verse: verseNum
      };
    } catch (error) {
      console.error('Error fetching scripture:', error);
      return this.getFallbackVerse(reference);
    }
  }

  async getRandomVerse(religiousTextName?: 'bible' | 'quran' | 'torah'): Promise<VerseData> {
    try {
      // Get a random verse from Supabase, optionally filtered by religious text
      let query = supabase
        .from('verses')
        .select(`
          *,
          lessons!inner(
            books!inner(
              religious_texts!inner(name)
            )
          )
        `)
        .limit(50);

      if (religiousTextName) {
        query = query.eq('lessons.books.religious_texts.name', religiousTextName);
      }

      const { data: verses, error } = await query;

      if (error || !verses || verses.length === 0) {
        console.error('Error fetching random verse from Supabase:', error);
        // Fallback to hardcoded reference
        return this.getVerse('John 3:16');
      }

      const randomVerse = verses[Math.floor(Math.random() * verses.length)];
      
      // Parse the reference to extract book, chapter, and verse
      const referenceMatch = randomVerse.reference.match(/^(.+?)\s+(\d+):(\d+)$/);
      const book = referenceMatch?.[1] || '';
      const chapter = parseInt(referenceMatch?.[2] || '0');
      const verseNum = parseInt(referenceMatch?.[3] || '0');

      return {
        reference: randomVerse.reference,
        text: randomVerse.text.trim(),
        book,
        chapter,
        verse: verseNum
      };
    } catch (error) {
      console.error('Error fetching random verse:', error);
      return this.getVerse('John 3:16');
    }
  }

  private getFallbackVerse(reference: string): VerseData {
    const fallbackVerses: Record<string, VerseData> = {
      'John 3:16': {
        reference: 'John 3:16',
        text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
        book: 'John',
        chapter: 3,
        verse: 16
      },
      'Psalm 23:1': {
        reference: 'Psalm 23:1',
        text: 'The Lord is my shepherd; I shall not want.',
        book: 'Psalms',
        chapter: 23,
        verse: 1
      },
      'Romans 8:28': {
        reference: 'Romans 8:28',
        text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.',
        book: 'Romans',
        chapter: 8,
        verse: 28
      }
    };

    return fallbackVerses[reference] || fallbackVerses['John 3:16'];
  }

  // Generate fill-in-the-blank questions (delegated to practice rules)
  generateFillInBlank(verse: VerseData, difficulty: 'easy' | 'medium' | 'hard' = 'medium') {
    return generateFillInBlankExercise(verse, difficulty);
  }
}

export const scriptureApi = new ScriptureApiService();
export type { VerseData };
