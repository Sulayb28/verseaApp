import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mic, MicOff, Play, RotateCcw, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useToast } from "@/hooks/use-toast";

interface VoicePracticeProps {
  verses: any[];
  religiousText: 'bible' | 'quran' | 'torah';
  startIndex?: number;
  onComplete?: (accuracy: number) => void;
}

export function VoicePractice({ verses, religiousText, startIndex = 0, onComplete }: VoicePracticeProps) {
  const [currentVerseIndex, setCurrentVerseIndex] = useState(startIndex);
  const currentVerse = verses[currentVerseIndex];
  const reference = currentVerse?.reference || '';
  const targetText = currentVerse?.text || '';
  const [transcribedText, setTranscribedText] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const { isRecording, isProcessing, startRecording, stopRecording, calculateAccuracy } = useSpeechRecognition();
  const { speak, isPlaying, isLoading: isSpeechLoading } = useTextToSpeech();
  const { toast } = useToast();

  const handleStartRecording = async () => {
    try {
      setTranscribedText("");
      setAccuracy(null);
      await startRecording();
    } catch (error) {
      toast({
        title: "Recording Error",
        description: error instanceof Error ? error.message : "Failed to start recording",
        variant: "destructive"
      });
    }
  };

  const handleStopRecording = async () => {
    try {
      const result = await stopRecording();
      setTranscribedText(result.text);
      
      // Calculate more accurate score by comparing with target text
      const calculatedAccuracy = calculateAccuracy(result.text, targetText);
      setAccuracy(calculatedAccuracy);
    } catch (error) {
      toast({
        title: "Transcription Error", 
        description: error instanceof Error ? error.message : "Failed to process recording",
        variant: "destructive"
      });
    }
  };

  const handlePlayScripture = async () => {
    try {
      await speak(targetText);
    } catch (error) {
      toast({
        title: "Playback Error",
        description: "Failed to play scripture audio",
        variant: "destructive"
      });
    }
  };

  const handleRetry = () => {
    setTranscribedText("");
    setAccuracy(null);
  };

  const handleComplete = () => {
    if (accuracy !== null) {
      onComplete(accuracy);
    }
  };

  const getAccuracyColor = (acc: number) => {
    if (acc >= 90) return "text-green-600";
    if (acc >= 75) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Badge variant="outline" className="mb-4">
          {reference}
        </Badge>
        <Card className="p-6 bg-light shadow-gentle">
          <div className="flex items-center justify-between mb-3">
            <p className="text-lg leading-relaxed text-foreground font-medium flex-1">
              "{targetText}"
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePlayScripture}
              disabled={isPlaying || isSpeechLoading}
              className="ml-4"
            >
              <Volume2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>

      <div className="text-center space-y-4">
        <div className="flex flex-col items-center gap-4">
          <div className={cn(
            "w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300",
            isRecording 
              ? "bg-red-500 animate-pulse shadow-lg" 
              : "bg-gradient-divine shadow-divine hover:shadow-lg"
          )}>
            <Button
              variant="ghost"
              size="lg"
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              disabled={isProcessing}
              className="w-full h-full rounded-full text-white hover:bg-transparent"
            >
              {isRecording ? (
                <MicOff className="h-8 w-8" />
              ) : (
                <Mic className="h-8 w-8" />
              )}
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            {isRecording 
              ? "Recording... Speak clearly" 
              : isProcessing 
                ? "Analyzing your recitation..." 
                : "Tap to start recording"
            }
          </p>
        </div>

        {isProcessing && (
          <div className="space-y-2">
            <Progress value={60} className="h-2" />
            <p className="text-xs text-muted-foreground">Processing audio...</p>
          </div>
        )}

        {transcribedText && accuracy !== null && (
          <div className="space-y-4">
            <Card className="p-4 bg-muted">
              <h4 className="font-medium mb-2">What we heard:</h4>
              <p className="text-sm italic">"{transcribedText}"</p>
            </Card>
            
            <div className="text-center">
              <div className={cn("text-3xl font-bold mb-2", getAccuracyColor(accuracy))}>
                {accuracy}%
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {accuracy >= 90 ? "Excellent recitation!" : 
                 accuracy >= 75 ? "Good job! Try again for better accuracy." :
                 "Keep practicing! You're getting better."}
              </p>
              
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={handleRetry}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Button variant="divine" onClick={handleComplete}>
                  Continue
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}