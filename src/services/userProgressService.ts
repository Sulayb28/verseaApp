import { supabase } from "@/integrations/supabase/client";

interface UserProgress {
  level: number;
  totalXp: number;
  streakCount: number;
  lastLoginDate?: string;
  currentLessonId?: string;
  lastPracticeDate?: string;
}

interface CompleteLessonResult {
  lesson_id: string;
  xp_awarded: number;
  total_xp: number;
  level: number;
  streak_count: number;
  attempts: number;
  completion_date: string;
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

  async updateDailyLogin(userId: string): Promise<{ streakCount: number; isNewStreak: boolean }> {
    try {
      // Rely on server-side logic (e.g., RPCs) to manage streaks.
      const currentProgress = await this.getUserProgress(userId);
      return { streakCount: currentProgress.streakCount, isNewStreak: false };
    } catch (error) {
      console.error('Failed to update daily login:', error);
      return { streakCount: 0, isNewStreak: false };
    }
  }

  async completeLesson(lessonId: string, practiceType?: string): Promise<CompleteLessonResult | null> {
    try {
      const { data, error } = await supabase.rpc('complete_lesson', {
        p_lesson_id: lessonId,
        p_practice_type: practiceType || null
      });

      if (error) {
        console.error('Error completing lesson via RPC:', error);
        return null;
      }

      if (!data || data.length === 0) {
        console.warn('No progression data returned from complete_lesson RPC');
        return null;
      }

      return data[0] as CompleteLessonResult;
    } catch (error) {
      console.error('Failed to complete lesson via RPC:', error);
      return null;
    }
  }

  async getLessonProgress(userId: string): Promise<{
    totalLessons: number;
    completedLessons: number;
    completedToday: number;
  }> {
    try {
      // Get total lessons count
      const { count: totalLessons } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true });

      const { data: progress, error } = await supabase
        .from('user_lesson_progress')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching lesson progress:', error);
        return { totalLessons: totalLessons || 25, completedLessons: 0, completedToday: 0 };
      }

      const completed = progress?.filter(p => p.is_completed) || [];
      const today = new Date().toDateString();
      const completedToday = completed.filter(p => 
        p.completion_date && new Date(p.completion_date).toDateString() === today
      ).length;

      return {
        totalLessons: totalLessons || 25,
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
