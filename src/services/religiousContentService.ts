import { supabase } from "@/integrations/supabase/client";

interface LessonContent {
  id: string;
  title: string;
  description: string;
  type: 'memorize' | 'recite' | 'comprehend';
  isCompleted: boolean;
  isLocked: boolean;
  progress: number;
  xpReward: number;
}

interface ReligiousContent {
  bible: LessonContent[];
  quran: LessonContent[];
  torah: LessonContent[];
}

class ReligiousContentService {
  private contentLibrary: ReligiousContent = {
    bible: [
      {
        id: "bible_1",
        title: "John 1:1",
        description: "In the beginning was the Word...",
        type: "memorize",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 50
      },
      {
        id: "bible_2", 
        title: "Psalm 23:1",
        description: "The Lord is my shepherd...",
        type: "recite",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 40
      },
      {
        id: "bible_3",
        title: "Romans 8:28",
        description: "And we know that in all things...",
        type: "comprehend",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 45
      },
      {
        id: "bible_4",
        title: "Philippians 4:13",
        description: "I can do all things through Christ...",
        type: "memorize",
        isCompleted: false,
        isLocked: true,
        progress: 0,
        xpReward: 55
      }
    ],
    quran: [
      {
        id: "quran_1",
        title: "Al-Fatiha 1:1",
        description: "In the name of Allah, the Most Gracious...",
        type: "memorize",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 50
      },
      {
        id: "quran_2",
        title: "Al-Baqarah 2:255",
        description: "Allah - there is no deity except Him...",
        type: "recite",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 40
      },
      {
        id: "quran_3",
        title: "Al-Ikhlas 112:1-4",
        description: "Say: He is Allah, the One...",
        type: "comprehend",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 45
      },
      {
        id: "quran_4",
        title: "An-Nas 114:1-6",
        description: "Say: I seek refuge in the Lord of mankind...",
        type: "memorize",
        isCompleted: false,
        isLocked: true,
        progress: 0,
        xpReward: 55
      }
    ],
    torah: [
      {
        id: "torah_1",
        title: "Genesis 1:1",
        description: "In the beginning God created...",
        type: "memorize",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 50
      },
      {
        id: "torah_2",
        title: "Deuteronomy 6:4",
        description: "Hear, O Israel: The Lord our God...",
        type: "recite",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 40
      },
      {
        id: "torah_3",
        title: "Psalms 23:1",
        description: "The Lord is my shepherd...",
        type: "comprehend",
        isCompleted: false,
        isLocked: false,
        progress: 0,
        xpReward: 45
      },
      {
        id: "torah_4",
        title: "Ecclesiastes 3:1",
        description: "To every thing there is a season...",
        type: "memorize",
        isCompleted: false,
        isLocked: true,
        progress: 0,
        xpReward: 55
      }
    ]
  };

  async getUserReligiousPreference(userId: string): Promise<'bible' | 'quran' | 'torah' | null> {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('preferred_religious_text')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user religious preference:', error);
        return 'bible'; // Default fallback
      }

      return profile?.preferred_religious_text || 'bible';
    } catch (error) {
      console.error('Failed to get user religious preference:', error);
      return 'bible';
    }
  }

  async getLessonsForUser(userId: string): Promise<LessonContent[]> {
    const preference = await this.getUserReligiousPreference(userId);
    
    if (!preference) {
      return this.contentLibrary.bible; // Default fallback
    }

    // Get content based on user's preference
    const lessons = this.contentLibrary[preference] || this.contentLibrary.bible;
    
    // TODO: In the future, get user progress from database and update lesson states
    // For now, return the static content
    return lessons;
  }

  getReligiousTextLabel(textType: 'bible' | 'quran' | 'torah'): string {
    const labels = {
      bible: 'Bible',
      quran: 'Quran',
      torah: 'Torah'
    };
    return labels[textType] || 'Bible';
  }

  getWelcomeQuote(textType: 'bible' | 'quran' | 'torah'): string {
    const quotes = {
      bible: '"Study to show yourself approved unto God" - 2 Timothy 2:15',
      quran: '"Read! In the name of your Lord who created" - Quran 96:1',
      torah: '"These words shall be upon your heart" - Deuteronomy 6:6'
    };
    return quotes[textType] || quotes.bible;
  }
}

export const religiousContentService = new ReligiousContentService();