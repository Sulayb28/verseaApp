// Scripture API service for fetching real Bible verses
export interface VerseData {
  reference: string;
  text: string;
  book: string;
  chapter: number;
  verse: number;
}

export interface BibleApiResponse {
  reference: string;
  verses: Array<{
    book_id: string;
    book_name: string;
    chapter: number;
    verse: number;
    text: string;
  }>;
  text: string;
  translation_id: string;
  translation_name: string;
  translation_note: string;
}

class ScriptureApiService {
  private baseUrl = 'https://bible-api.com';

  async getVerse(reference: string): Promise<VerseData> {
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(reference)}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch verse: ${response.statusText}`);
      }

      const data: BibleApiResponse = await response.json();
      
      return {
        reference: data.reference,
        text: data.text.trim(),
        book: data.verses[0]?.book_name || '',
        chapter: data.verses[0]?.chapter || 0,
        verse: data.verses[0]?.verse || 0
      };
    } catch (error) {
      console.error('Error fetching scripture:', error);
      // Fallback to local data if API fails
      return this.getFallbackVerse(reference);
    }
  }

  async getRandomVerse(): Promise<VerseData> {
    const popularVerses = [
      'John 3:16',
      'Psalm 23:1',
      'Romans 8:28',
      'Philippians 4:13',
      'Jeremiah 29:11',
      'Isaiah 41:10',
      'Matthew 28:20',
      'Proverbs 3:5-6',
      '1 Corinthians 13:4-5',
      'Joshua 1:9'
    ];
    
    const randomRef = popularVerses[Math.floor(Math.random() * popularVerses.length)];
    return this.getVerse(randomRef);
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