import { supabase } from "@/integrations/supabase/client";

interface UserProgress {
  level: number;
  totalXp: number;
  streakCount: number;
  lastLoginDate?: string;
  currentLessonId?: string;
  lastPracticeDate?: string;
}

class UserProgressService {
  async getUserProgress(userId: string): Promise<UserProgress> {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('level, total_xp, streak_count, updated_at, current_lesson_id, last_practice_date')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user progress:', error);
        return { level: 1, totalXp: 0, streakCount: 0 };
      }

      return {
        level: profile?.level || 1,
        totalXp: profile?.total_xp || 0,
        streakCount: profile?.streak_count || 0,
        lastLoginDate: profile?.updated_at,
        currentLessonId: profile?.current_lesson_id,
        lastPracticeDate: profile?.last_practice_date
      };
    } catch (error) {
      console.error('Failed to get user progress:', error);
      return { level: 1, totalXp: 0, streakCount: 0 };
    }
  }

  async updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          level: updates.level,
          total_xp: updates.totalXp,
          streak_count: updates.streakCount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating user progress:', error);
      }
    } catch (error) {
      console.error('Failed to update user progress:', error);
    }
  }

  async updateDailyLogin(userId: string): Promise<{ streakCount: number; isNewStreak: boolean }> {
    try {
      const currentProgress = await this.getUserProgress(userId);
      const today = new Date().toDateString();
      const lastLogin = currentProgress.lastLoginDate ? new Date(currentProgress.lastLoginDate).toDateString() : null;
      
      let newStreakCount = currentProgress.streakCount;
      let isNewStreak = false;

      if (lastLogin !== today) {
        // Check if it's consecutive day
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (lastLogin === yesterdayStr) {
          // Consecutive login - increment streak
          newStreakCount += 1;
          isNewStreak = true;
        } else if (lastLogin && lastLogin !== yesterdayStr) {
          // Missed a day - reset streak
          newStreakCount = 1;
          isNewStreak = true;
        } else if (!lastLogin) {
          // First login
          newStreakCount = 1;
          isNewStreak = true;
        }

        await this.updateUserProgress(userId, {
          ...currentProgress,
          streakCount: newStreakCount
        });
      }

      return { streakCount: newStreakCount, isNewStreak };
    } catch (error) {
      console.error('Failed to update daily login:', error);
      return { streakCount: 0, isNewStreak: false };
    }
  }

  async addXp(userId: string, xpAmount: number): Promise<UserProgress> {
    try {
      const currentProgress = await this.getUserProgress(userId);
      const newTotalXp = currentProgress.totalXp + xpAmount;
      
      // Calculate level based on XP (every 100 XP = 1 level)
      const newLevel = Math.floor(newTotalXp / 100) + 1;

      const updatedProgress = {
        ...currentProgress,
        totalXp: newTotalXp,
        level: newLevel
      };

      await this.updateUserProgress(userId, updatedProgress);
      return updatedProgress;
    } catch (error) {
      console.error('Failed to add XP:', error);
      return { level: 1, totalXp: 0, streakCount: 0 };
    }
  }

  async getLessonProgress(userId: string): Promise<{
    totalLessons: number;
    completedLessons: number;
    completedToday: number;
  }> {
    try {
      const { data: progress, error } = await supabase
        .from('user_lesson_progress')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching lesson progress:', error);
        return { totalLessons: 25, completedLessons: 0, completedToday: 0 };
      }

      const completed = progress?.filter(p => p.is_completed) || [];
      const today = new Date().toDateString();
      const completedToday = completed.filter(p => 
        p.completion_date && new Date(p.completion_date).toDateString() === today
      ).length;

      return {
        totalLessons: 25, // Static for now
        completedLessons: completed.length,
        completedToday
      };
    } catch (error) {
      console.error('Failed to get lesson progress:', error);
      return { totalLessons: 25, completedLessons: 0, completedToday: 0 };
    }
  }

  calculateXpToNextLevel(currentXp: number): number {
    const currentLevel = Math.floor(currentXp / 100) + 1;
    const nextLevelXp = currentLevel * 100;
    return nextLevelXp - currentXp;
  }

  async setCurrentLesson(userId: string, lessonId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          current_lesson_id: lessonId,
          last_practice_date: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (error) {
        console.error('Error setting current lesson:', error);
      }
    } catch (error) {
      console.error('Failed to set current lesson:', error);
    }
  }

  async getCurrentLesson(userId: string): Promise<string | null> {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('current_lesson_id')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error getting current lesson:', error);
        return null;
      }

      return profile?.current_lesson_id || null;
    } catch (error) {
      console.error('Failed to get current lesson:', error);
      return null;
    }
  }

  async getRecommendedLesson(userId: string): Promise<any> {
    try {
      // Get user's preferred religious text
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('preferred_religious_text, current_lesson_id')
        .eq('user_id', userId)
        .single();

      if (profileError) {
        console.error('Error getting user profile:', profileError);
        return null;
      }

      // If user has a current lesson, return it
      if (profile?.current_lesson_id) {
        const { data: lesson, error: lessonError } = await supabase
          .from('lessons')
          .select(`
            *,
            books!inner (
              name,
              display_name,
              religious_texts!inner (name)
            )
          `)
          .eq('id', profile.current_lesson_id)
          .single();

        if (!lessonError && lesson) {
          return lesson;
        }
      }

      // Otherwise, find the next uncompleted lesson for their preferred religion
      const preferredReligion = profile?.preferred_religious_text || 'bible';
      
      const { data: lessons, error: lessonsError } = await supabase
        .from('lessons')
        .select(`
          *,
          books!inner (
            name,
            display_name,
            religious_texts!inner (name)
          )
        `)
        .eq('books.religious_texts.name', preferredReligion)
        .order('order_index')
        .limit(1);

      if (lessonsError) {
        console.error('Error getting recommended lesson:', lessonsError);
        return null;
      }

      return lessons?.[0] || null;
    } catch (error) {
      console.error('Failed to get recommended lesson:', error);
      return null;
    }
  }

  async updateUserPreferences(userId: string, preferences: {
    display_name?: string;
    preferred_religious_text?: 'bible' | 'quran' | 'torah';
    translation_version?: string;
  }): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(preferences)
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating user preferences:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to update user preferences:', error);
      throw error;
    }
  }
}

export const userProgressService = new UserProgressService();