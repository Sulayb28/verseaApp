import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Flame, Star, Target } from "lucide-react";

interface VoyageProgressProps {
  currentLevel: number;
  xp: number;
  xpToNext: number;
  streak: number;
  totalLessons: number;
  completedLessons: number;
}

export function VoyageProgress({ 
  currentLevel, 
  xp, 
  xpToNext, 
  streak, 
  totalLessons, 
  completedLessons 
}: VoyageProgressProps) {
  const progressPercentage = ((xp % xpToNext) / xpToNext) * 100;

  return (
    <div className="bg-card rounded-xl p-4 shadow-gentle">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-divine rounded-full p-2 shadow-divine">
            <Star className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Level {currentLevel}</h3>
            <p className="text-sm text-muted-foreground">{xp} XP</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Flame className="h-3 w-3 text-orange-500" />
            {streak} day streak
          </Badge>
          
          <Badge variant="outline" className="flex items-center gap-1">
            <Target className="h-3 w-3 text-primary" />
            {completedLessons}/{totalLessons}
          </Badge>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Progress to Level {currentLevel + 1}</span>
          <span className="text-foreground font-medium">{xp % xpToNext}/{xpToNext} XP</span>
        </div>
        <Progress value={progressPercentage} className="h-3" />
      </div>
    </div>
  );
}