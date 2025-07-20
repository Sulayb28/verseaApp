// Scripture service for fetching verses from Supabase
import { supabase } from "@/integrations/supabase/client";

export interface VerseData {
  reference: string;
  text: string;
  book: string;
  chapter: number;
  verse: number;
}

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

  // Generate fill-in-the-blank questions
  generateFillInBlank(verse: VerseData, difficulty: 'easy' | 'medium' | 'hard' = 'medium'): {
    text: string;
    blanks: Array<{ word: string; position: number }>;
    options?: string[];
  } {
    const words = verse.text.split(/\s+/);
    const wordCount = words.length;
    
    // Determine how many words to blank out based on difficulty
    let blankCount: number;
    switch (difficulty) {
      case 'easy':
        blankCount = Math.max(1, Math.floor(wordCount * 0.1)); // 10%
        break;
      case 'medium':
        blankCount = Math.max(2, Math.floor(wordCount * 0.2)); // 20%
        break;
      case 'hard':
        blankCount = Math.max(3, Math.floor(wordCount * 0.3)); // 30%
        break;
    }

    // Select random positions to blank out (avoid very short words and punctuation)
    const candidatePositions = words
      .map((word, index) => ({ word: word.replace(/[.,!?;:]/g, ''), index }))
      .filter(item => item.word.length > 3) // Only words longer than 3 characters
      .map(item => item.index);

    const selectedPositions = candidatePositions
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.min(blankCount, candidatePositions.length));

    const blanks = selectedPositions.map(pos => ({
      word: words[pos].replace(/[.,!?;:]/g, ''),
      position: pos
    }));

    // Create text with blanks
    const textWithBlanks = words.map((word, index) => 
      selectedPositions.includes(index) ? '____' : word
    ).join(' ');

    // Generate multiple choice options for easier difficulty
    const options = difficulty === 'easy' ? this.generateMultipleChoiceOptions(blanks) : undefined;

    return {
      text: textWithBlanks,
      blanks,
      options
    };
  }

  private generateMultipleChoiceOptions(blanks: Array<{ word: string; position: number }>): string[] {
    const correctWords = blanks.map(blank => blank.word);
    const commonWords = ['Lord', 'God', 'love', 'life', 'truth', 'light', 'way', 'word', 'spirit', 'heart'];
    
    // Add some incorrect options
    const incorrectOptions = commonWords
      .filter(word => !correctWords.includes(word))
      .slice(0, Math.max(0, 6 - correctWords.length));

    return [...correctWords, ...incorrectOptions].sort(() => 0.5 - Math.random());
  }
}

export const scriptureApi = new ScriptureApiService();