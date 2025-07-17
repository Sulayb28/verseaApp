import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mic, MicOff, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoicePracticeProps {
  reference: string;
  targetText: string;
  onComplete: (accuracy: number) => void;
}

export function VoicePractice({ reference, targetText, onComplete }: VoicePracticeProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleStartRecording = () => {
    setIsRecording(true);
    setTranscribedText("");
    setAccuracy(null);
    
    // Simulate voice recording
    setTimeout(() => {
      setIsRecording(false);
      setIsAnalyzing(true);
      
      // Simulate transcription and analysis
      setTimeout(() => {
        const simulatedText = "In the beginning was the Word, and the Word was with God, and the Word was God.";
        const simulatedAccuracy = 92;
        setTranscribedText(simulatedText);
        setAccuracy(simulatedAccuracy);
        setIsAnalyzing(false);
      }, 2000);
    }, 3000);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsAnalyzing(true);
  };

  const handleRetry = () => {
    setTranscribedText("");
    setAccuracy(null);
    setIsAnalyzing(false);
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
          <p className="text-lg leading-relaxed text-foreground font-medium">
            "{targetText}"
          </p>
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
              disabled={isAnalyzing}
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
              : isAnalyzing 
                ? "Analyzing your recitation..." 
                : "Tap to start recording"
            }
          </p>
        </div>

        {isAnalyzing && (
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