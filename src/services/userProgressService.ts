import { supabase } from "@/integrations/supabase/client";

interface UserProgress {
  level: number;
  totalXp: number;
  streakCount: number;
  lastLoginDate?: string;
}

class UserProgressService {
  async getUserProgress(userId: string): Promise<UserProgress> {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('level, total_xp, streak_count, updated_at')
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
        lastLoginDate: profile?.updated_at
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
}

export const userProgressService = new UserProgressService();