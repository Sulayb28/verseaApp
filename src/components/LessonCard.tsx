import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, Play, Mic, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface LessonCardProps {
  id: string;
  title: string;
  description: string;
  type: "memorize" | "recite" | "comprehend";
  isCompleted: boolean;
  isLocked: boolean;
  progress?: number;
  xpReward: number;
  onStart: () => void;
}

export function LessonCard({
  title,
  description,
  type,
  isCompleted,
  isLocked,
  progress = 0,
  xpReward,
  onStart
}: LessonCardProps) {
  const getTypeIcon = () => {
    switch (type) {
      case "memorize":
        return <BookOpen className="h-4 w-4" />;
      case "recite":
        return <Mic className="h-4 w-4" />;
      case "comprehend":
        return <Play className="h-4 w-4" />;
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case "memorize":
        return "bg-wisdom text-wisdom-foreground";
      case "recite":
        return "bg-gradient-golden text-gold-foreground";
      case "comprehend":
        return "bg-gradient-peaceful text-peace-foreground";
    }
  };

  return (
    <div className={cn(
      "relative bg-card rounded-xl p-5 shadow-gentle border transition-all duration-200",
      isCompleted && "border-gold shadow-golden",
      isLocked && "opacity-60"
    )}>
      {isCompleted && (
        <div className="absolute -top-2 -right-2 bg-gold rounded-full p-1.5 shadow-golden">
          <CheckCircle className="h-5 w-5 text-gold-foreground" />
        </div>
      )}

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn("rounded-lg p-2", getTypeColor())}>
            {getTypeIcon()}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        
        <Badge variant="secondary" className="text-xs">
          +{xpReward} XP
        </Badge>
      </div>

      {!isCompleted && progress > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-gradient-divine h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <Button
        onClick={onStart}
        disabled={isLocked}
        variant={isCompleted ? "outline" : "divine"}
        className="w-full"
      >
        {isLocked && <Lock className="h-4 w-4 mr-2" />}
        {isCompleted ? "Review" : isLocked ? "Locked" : "Start Lesson"}
      </Button>
    </div>
  );
}