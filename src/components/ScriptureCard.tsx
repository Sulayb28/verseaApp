import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Mic, Volume2 } from "lucide-react";

interface ScriptureCardProps {
  reference: string;
  text: string;
  onPracticeReading: () => void;
  onPracticeReciting: () => void;
  onListen: () => void;
  isPlayingAudio?: boolean;
  isLoadingAudio?: boolean;
}

export function ScriptureCard({
  reference,
  text,
  onPracticeReading,
  onPracticeReciting,
  onListen,
  isPlayingAudio = false,
  isLoadingAudio = false
}: ScriptureCardProps) {
  return (
    <Card className="p-6 shadow-gentle">
      <div className="text-center mb-6">
        <Badge variant="outline" className="mb-4">
          {reference}
        </Badge>
        <p className="text-lg leading-relaxed text-foreground font-medium">
          "{text}"
        </p>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <Button
          variant="peaceful"
          size="sm"
          onClick={onPracticeReading}
          className="flex flex-col items-center p-4 h-auto"
        >
          <BookOpen className="h-5 w-5 mb-2" />
          <span className="text-xs">Read</span>
        </Button>
        
        <Button
          variant="golden"
          size="sm"
          onClick={onPracticeReciting}
          className="flex flex-col items-center p-4 h-auto"
        >
          <Mic className="h-5 w-5 mb-2" />
          <span className="text-xs">Recite</span>
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onListen}
          disabled={isLoadingAudio || isPlayingAudio}
          className="flex flex-col items-center p-4 h-auto"
        >
          {isLoadingAudio ? (
            <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full mb-2" />
          ) : (
            <Volume2 className={`h-5 w-5 mb-2 ${isPlayingAudio ? 'text-primary animate-pulse' : ''}`} />
          )}
          <span className="text-xs">
            {isLoadingAudio ? 'Loading...' : isPlayingAudio ? 'Playing...' : 'Listen'}
          </span>
        </Button>
      </div>
    </Card>
  );
}