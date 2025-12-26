import { useState, useEffect } from "react";
import { VoyageProgress } from "@/components/VoyageProgress";
import { LessonCard } from "@/components/LessonCard";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { userProgressService } from "@/services/userProgressService";
import { religiousContentService } from "@/services/religiousContentService";
import { religiousTextService } from "@/services/religiousTextService";
import { Heart, Settings, User, Sparkles, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import doveLogoUrl from "@/assets/dove-logo.png";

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

export default function Home() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [userStats, setUserStats] = useState({
    currentLevel: 1,
    xp: 0,
    xpToNext: 100,
    streak: 0,
    totalLessons: 25,
    completedLessons: 0,
    completedToday: 0,
    daysLoggedIn: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [lessons, setLessons] = useState<LessonContent[]>([]);
  const [suggestedLessons, setSuggestedLessons] = useState<LessonContent[]>([]);
  const [recentLessons, setRecentLessons] = useState<LessonContent[]>([]);
  const [userBooks, setUserBooks] = useState<any[]>([]);
  const [userReligiousText, setUserReligiousText] = useState<'bible' | 'quran' | 'torah'>('bible');
  const [welcomeQuote, setWelcomeQuote] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    } else if (user) {
      loadUserStats();
    }
  }, [user, loading, navigate]);

  const loadUserStats = async () => {
    if (!user) return;
    
    setLoadingStats(true);
    try {
      // Get user's religious preference and content
      const religiousText = await religiousContentService.getUserReligiousPreference(user.id);
      setUserReligiousText(religiousText || 'bible');
      
      // Set welcome quote based on religious text
      const quote = religiousContentService.getWelcomeQuote(religiousText || 'bible');
      setWelcomeQuote(quote);
      
      // Get lessons for user's religious preference
      const userLessons = await religiousContentService.getLessonsForUser(user.id);
      setLessons(userLessons);
      
      // Get suggested and recent lessons
      const suggested = await religiousContentService.getSuggestedLessons(user.id);
      setSuggestedLessons(suggested);
      
      const recent = await religiousContentService.getRecentLessons(user.id);
      setRecentLessons(recent);
      
      // Get books for user's religious text
      const books = await religiousContentService.getBooksForUser(user.id);
      setUserBooks(books);
      
      // Update daily login and get streak info
      const { streakCount } = await userProgressService.updateDailyLogin(user.id);
      
      // Get user progress
      const progress = await userProgressService.getUserProgress(user.id);
      
      // Get lesson progress
      const lessonProgress = await userProgressService.getLessonProgress(user.id);
      
      // Calculate XP to next level
      const xpToNext = userProgressService.calculateXpToNextLevel(progress.totalXp);

      // Calculate days logged in (approximate based on streak and account age)
      const accountCreated = user.created_at ? new Date(user.created_at) : new Date();
      const daysSinceCreation = Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
      const estimatedDaysLoggedIn = Math.min(streakCount + Math.floor(daysSinceCreation * 0.3), daysSinceCreation);

      setUserStats({
        currentLevel: progress.level,
        xp: progress.totalXp,
        xpToNext,
        streak: streakCount,
        totalLessons: lessonProgress.totalLessons,
        completedLessons: lessonProgress.completedLessons,
        completedToday: lessonProgress.completedToday,
        daysLoggedIn: estimatedDaysLoggedIn
      });
    } catch (error) {
      console.error('Failed to load user stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading || loadingStats) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <div className="text-foreground text-xl">Loading your journey...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleLessonStart = (lessonId: string) => {
    const lesson = lessons.find(l => l.id === lessonId);
    if (lesson) {
      // Determine lesson type based on the lesson description
      let lessonType = 'memorize';
      if (lesson.title.includes('fill') || lesson.type === 'comprehend') {
        lessonType = 'fill-blank';
      }
      
      navigate(`/lesson?reference=${encodeURIComponent(lesson.title)}&type=${lessonType}&difficulty=medium`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <div className="bg-card shadow-gentle border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={doveLogoUrl} alt="Versea AI" className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold text-foreground">Versea AI</h1>
              <p className="text-xs text-muted-foreground">Your Scripture Journey</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/friends')}>
              <Heart className="h-5 w-5 text-red-500" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-8">
        {/* Search Bar */}
        <div className="max-w-2xl">
          <SearchBar placeholder="Search books, chapters, verses..." />
        </div>

        {/* Welcome Message */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-gold" />
            <Badge variant="secondary" className="bg-gold text-gold-foreground">
              Welcome back{user.user_metadata?.display_name ? `, ${user.user_metadata.display_name}` : ', faithful student'}!
            </Badge>
            <Sparkles className="h-5 w-5 text-gold" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Continue Your Journey</h2>
          <p className="text-muted-foreground">
            {welcomeQuote || '"Study to show yourself approved unto God" - 2 Timothy 2:15'}
          </p>
        </div>

        {/* Progress Overview */}
        <div className="grid gap-6 lg:grid-cols-[1.6fr,1fr]">
          <VoyageProgress
            currentLevel={userStats.currentLevel}
            xp={userStats.xp}
            xpToNext={userStats.xpToNext}
            streak={userStats.streak}
            totalLessons={userStats.totalLessons}
            completedLessons={userStats.completedLessons}
          />

          {/* Daily Challenge */}
          <div className="bg-gradient-peaceful rounded-xl p-4 shadow-peaceful text-center h-full flex flex-col justify-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-peace-foreground" />
              <span className="text-sm font-medium text-peace-foreground">Today's Challenge</span>
            </div>
            <p className="text-peace-foreground font-medium mb-3">
              Complete 3 lessons today to maintain your streak!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary" className="bg-white/20 text-peace-foreground">
                Progress: {userStats.completedToday}/3 lessons
              </Badge>
              <Badge variant="secondary" className="bg-white/20 text-peace-foreground">
                {userStats.daysLoggedIn} days active
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Suggested Learning */}
          {suggestedLessons.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Suggested Learning</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => navigate(`/religious-text/${userReligiousText}`)}
                >
                  View More
                </Button>
              </div>
              
              <div className="grid gap-3 md:grid-cols-2">
                {suggestedLessons.slice(0, 4).map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    {...lesson}
                    onStart={() => handleLessonStart(lesson.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recent Learning */}
          {recentLessons.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Recent Learning</h3>
                <Button variant="ghost" size="sm">
                  Continue All
                </Button>
              </div>
              
              <div className="space-y-3">
                {recentLessons.slice(0, 4).map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    {...lesson}
                    onStart={() => handleLessonStart(lesson.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <Button 
            variant="wisdom" 
            className="h-16 flex flex-col"
            onClick={() => navigate(`/lesson?reference=random&type=fill-blank&difficulty=medium&text=${userReligiousText}`)}
          >
            <span className="font-medium">Random Verse</span>
            <span className="text-xs opacity-80">Fill in blanks</span>
          </Button>
          <Button 
            variant="golden" 
            className="h-16 flex flex-col"
            onClick={() => navigate(`/religious-text/${userReligiousText}`)}
          >
            <span className="font-medium">Browse {religiousContentService.getReligiousTextLabel(userReligiousText)}</span>
            <span className="text-xs opacity-80">Explore lessons</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
