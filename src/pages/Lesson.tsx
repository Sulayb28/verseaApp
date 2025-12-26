import { useState, useEffect } from "react";
import { ScriptureCard } from "@/components/ScriptureCard";
import { VoicePractice } from "@/components/VoicePractice";
import { FillInBlankLesson } from "@/components/FillInBlankLesson";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle, Star } from "lucide-react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { scriptureApi, VerseData } from "@/services/scriptureApi";
import { userProgressService } from "@/services/userProgressService";
import { religiousTextService } from "@/services/religiousTextService";
import { useAuth } from "@/hooks/useAuth";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useToast } from "@/hooks/use-toast";

export default function Lesson() {
  const navigate = useNavigate();
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const { speak, isLoading: isPlayingAudio, isPlaying } = useTextToSpeech();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState<"scripture" | "practice" | "complete">("scripture");
  const [lessonProgress, setLessonProgress] = useState(0);
  const [voiceAccuracy, setVoiceAccuracy] = useState<number | null>(null);
  const [verses, setVerses] = useState<any[]>([]);
  const [verse, setVerse] = useState<VerseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [startVerseParam] = useState(searchParams.get('startVerse'));

  // Get lesson parameters from URL
  const lessonType = searchParams.get('type') || 'memorize';
  const reference = searchParams.get('reference') || 'John 3:16';
  const difficulty = searchParams.get('difficulty') || 'medium';
  const religiousText = searchParams.get('text') as 'bible' | 'quran' | 'torah' | null;

  const lessonData = {
    reference: verse?.reference || reference,
    text: verse?.text || "Loading...",
    xpReward: 50,
    type: lessonType
  };

  useEffect(() => {
    if (lessonId) {
      // Check if this is a verse ID by trying to load it as a verse first
      loadLessonByIdOrVerse();
    } else {
      loadVerse();
    }
  }, [reference, lessonId]);

  const loadLessonByIdOrVerse = async () => {
    if (!lessonId) return;
    
    setLoading(true);
    try {
      // First try to load as a verse ID
      try {
        const verseData = await religiousTextService.getVerseById(lessonId);
        // If successful, this is a verse ID
        const versesData = await religiousTextService.getVersesForLesson(verseData.lesson_id);
        
        setVerses(versesData);
        setVerse({
          reference: verseData.reference,
          text: verseData.text,
          book: verseData.reference.split(' ')[0] || '',
          chapter: 1,
          verse: 1
        });
        
        // Set the starting verse index to the specific verse
        const startIndex = versesData.findIndex(v => v.id === lessonId);
        if (startIndex > 0) {
          setLessonProgress(Math.min(30, startIndex * 10)); // Progress based on verse position
        }
        setCurrentStep("scripture");
      } catch (verseError) {
        // If verse loading fails, try as lesson ID
        const versesData = await religiousTextService.getVersesForLesson(lessonId);
        setVerses(versesData);
        
        if (versesData.length > 0) {
          const firstVerse = versesData[0];
          setVerse({
            reference: firstVerse.reference,
            text: firstVerse.text,
            book: firstVerse.reference.split(' ')[0] || '',
            chapter: 1,
            verse: 1
          });
        }
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
      toast({
        title: "Error loading lesson",
        description: "Failed to load lesson content.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadVerse = async () => {
    setLoading(true);
    try {
      let verseData;
      if (reference === 'random') {
        verseData = await scriptureApi.getRandomVerse(religiousText || undefined);
      } else {
        verseData = await scriptureApi.getVerse(reference);
      }
      setVerse(verseData);
    } catch (error) {
      console.error('Failed to load verse:', error);
    } finally {
      setLoading(false);
    }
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

  const handleListen = async () => {
    if (!verse?.text) return;
    
    try {
      await speak(verse.text);
      setLessonProgress(Math.min(lessonProgress + 10, 90));
    } catch (error) {
      console.error('Text-to-speech error:', error);
      toast({
        title: "Audio Error",
        description: "Failed to play audio. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleVoiceComplete = async (accuracy: number) => {
    setVoiceAccuracy(accuracy);
    setLessonProgress(100);
    
    if (user && lessonId && accuracy >= 70) {
      try {
        await userProgressService.completeLesson(lessonId, lessonType || undefined);
      } catch (error) {
        console.error('Failed to record completion via RPC', error);
        toast({
          title: "Progress not saved",
          description: "We couldn't sync your progress. Please try again.",
          variant: "destructive",
        });
      }
    } else if (!lessonId) {
      console.warn('No lessonId available to sync completion via RPC');
    }
    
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
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading scripture...</p>
            </div>
          </div>
        )}

        {!loading && currentStep === "scripture" && lessonType === 'fill-blank' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold text-foreground">Fill in the Blanks</h2>
              <p className="text-muted-foreground">
                Complete the missing words in this verse
              </p>
            </div>
            
            <FillInBlankLesson
              verses={verses.length > 0 ? verses : verse ? [{
                reference: verse.reference,
                text: verse.text,
                order_index: 1
              }] : []}
              difficulty={difficulty as 'easy' | 'medium' | 'hard'}
              startIndex={startVerseParam ? parseInt(startVerseParam, 10) - 1 : 0}
              onComplete={handleVoiceComplete}
            />
          </div>
        )}

        {!loading && currentStep === "scripture" && lessonType !== 'fill-blank' && (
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
              isPlayingAudio={isPlaying}
              isLoadingAudio={isPlayingAudio}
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
              verses={verses.length > 0 ? verses : verse ? [{
                reference: verse.reference,
                text: verse.text,
                order_index: 1
              }] : []}
              religiousText={religiousText || 'bible'}
              startIndex={startVerseParam ? parseInt(startVerseParam, 10) - 1 : 0}
              onComplete={handleVoiceComplete}
            />
          </div>
        )}
      </div>
    </div>
  );
}
