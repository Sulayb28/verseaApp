import { useState } from "react";
import { ScriptureCard } from "@/components/ScriptureCard";
import { VoicePractice } from "@/components/VoicePractice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Lesson() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<"scripture" | "practice" | "complete">("scripture");
  const [lessonProgress, setLessonProgress] = useState(0);
  const [voiceAccuracy, setVoiceAccuracy] = useState<number | null>(null);

  const lessonData = {
    reference: "John 1:1",
    text: "In the beginning was the Word, and the Word was with God, and the Word was God.",
    xpReward: 50
  };

  const handlePracticeReading = () => {
    setLessonProgress(33);
    // Simulate reading practice
    setTimeout(() => {
      setLessonProgress(66);
    }, 2000);
  };

  const handlePracticeReciting = () => {
    setCurrentStep("practice");
    setLessonProgress(66);
  };

  const handleListen = () => {
    // Simulate audio playback
    setLessonProgress(Math.min(lessonProgress + 10, 90));
  };

  const handleVoiceComplete = (accuracy: number) => {
    setVoiceAccuracy(accuracy);
    setLessonProgress(100);
    setCurrentStep("complete");
  };

  const handleReturnHome = () => {
    navigate("/");
  };

  if (currentStep === "complete") {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="bg-gradient-divine rounded-full w-24 h-24 mx-auto flex items-center justify-center shadow-divine">
            <CheckCircle className="h-12 w-12 text-white" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Excellent Work!</h1>
            <p className="text-muted-foreground">
              You've successfully completed this lesson
            </p>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-gentle space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Star className="h-5 w-5 text-gold" />
              <span className="text-lg font-semibold">Lesson Complete</span>
              <Star className="h-5 w-5 text-gold" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gold">+{lessonData.xpReward}</p>
                <p className="text-sm text-muted-foreground">XP Earned</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{voiceAccuracy}%</p>
                <p className="text-sm text-muted-foreground">Accuracy</p>
              </div>
            </div>

            <Badge variant="secondary" className="w-full justify-center py-2">
              {lessonData.reference} mastered!
            </Badge>
          </div>

          <div className="space-y-3">
            <Button variant="divine" className="w-full" onClick={handleReturnHome}>
              Continue Journey
            </Button>
            <Button variant="outline" className="w-full">
              Review Lesson
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <div className="bg-card shadow-gentle border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" onClick={handleReturnHome}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="font-semibold text-foreground">Scripture Lesson</h1>
              <p className="text-sm text-muted-foreground">{lessonData.reference}</p>
            </div>
            <Badge variant="secondary">+{lessonData.xpReward} XP</Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Lesson Progress</span>
              <span className="text-foreground">{Math.round(lessonProgress)}%</span>
            </div>
            <Progress value={lessonProgress} className="h-2" />
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {currentStep === "scripture" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold text-foreground">Learn the Scripture</h2>
              <p className="text-muted-foreground">
                Read, listen, and practice reciting this beautiful verse
              </p>
            </div>
            
            <ScriptureCard
              reference={lessonData.reference}
              text={lessonData.text}
              onPracticeReading={handlePracticeReading}
              onPracticeReciting={handlePracticeReciting}
              onListen={handleListen}
            />

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Take your time to familiarize yourself with the verse
              </p>
              <Button 
                variant="divine" 
                className="w-full"
                onClick={handlePracticeReciting}
                disabled={lessonProgress < 30}
              >
                Ready to Recite
              </Button>
            </div>
          </div>
        )}

        {currentStep === "practice" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold text-foreground">Voice Practice</h2>
              <p className="text-muted-foreground">
                Recite the verse aloud. We'll listen and provide feedback
              </p>
            </div>
            
            <VoicePractice
              reference={lessonData.reference}
              targetText={lessonData.text}
              onComplete={handleVoiceComplete}
            />
          </div>
        )}
      </div>
    </div>
  );
}