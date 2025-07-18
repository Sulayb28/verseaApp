import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, X, RotateCcw } from "lucide-react";
import { scriptureApi, VerseData } from "@/services/scriptureApi";

interface FillInBlankLessonProps {
  reference: string;
  onComplete: (score: number) => void;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export function FillInBlankLesson({ reference, onComplete, difficulty = 'medium' }: FillInBlankLessonProps) {
  const [verse, setVerse] = useState<VerseData | null>(null);
  const [exercise, setExercise] = useState<{
    text: string;
    blanks: Array<{ word: string; position: number }>;
    options?: string[];
  } | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVerse();
  }, [reference]);

  const loadVerse = async () => {
    setLoading(true);
    try {
      const verseData = await scriptureApi.getVerse(reference);
      setVerse(verseData);
      
      const fillInBlankEx = scriptureApi.generateFillInBlank(verseData, difficulty);
      setExercise(fillInBlankEx);
    } catch (error) {
      console.error('Failed to load verse:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (position: number, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [position]: value.trim()
    }));
  };

  const handleSubmit = () => {
    if (!exercise) return;

    let correctCount = 0;
    exercise.blanks.forEach(blank => {
      const userAnswer = answers[blank.position]?.toLowerCase() || '';
      const correctAnswer = blank.word.toLowerCase();
      if (userAnswer === correctAnswer) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / exercise.blanks.length) * 100);
    setScore(scorePercentage);
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const handleComplete = () => {
    onComplete(score);
  };

  const isCorrectAnswer = (position: number): boolean => {
    if (!exercise || !submitted) return false;
    const userAnswer = answers[position]?.toLowerCase() || '';
    const correctAnswer = exercise.blanks.find(b => b.position === position)?.word.toLowerCase() || '';
    return userAnswer === correctAnswer;
  };

  const getCorrectAnswer = (position: number): string => {
    return exercise?.blanks.find(b => b.position === position)?.word || '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading verse...</p>
        </div>
      </div>
    );
  }

  if (!verse || !exercise) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Failed to load verse. Please try again.</p>
        <Button onClick={loadVerse} className="mt-4">
          <RotateCcw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 shadow-gentle">
        <div className="text-center mb-6">
          <Badge variant="outline" className="mb-4">
            {verse.reference}
          </Badge>
          <div className="text-lg leading-relaxed">
            {exercise.text.split(' ').map((word, index) => {
              const blankIndex = exercise.blanks.findIndex(blank => 
                exercise.text.split(' ').slice(0, index + 1).filter(w => w === '____').length === 
                exercise.blanks.findIndex(b => b === blank) + 1 && word === '____'
              );
              
              if (word === '____') {
                const actualBlank = exercise.blanks[exercise.text.split(' ').slice(0, index + 1).filter(w => w === '____').length - 1];
                const position = actualBlank?.position;
                
                if (position !== undefined) {
                  return (
                    <span key={index} className="inline-block mx-1">
                      <Input
                        className={`w-20 h-8 text-center inline-block ${
                          submitted 
                            ? isCorrectAnswer(position)
                              ? 'border-green-500 bg-green-50'
                              : 'border-red-500 bg-red-50'
                            : ''
                        }`}
                        value={answers[position] || ''}
                        onChange={(e) => handleAnswerChange(position, e.target.value)}
                        disabled={submitted}
                        placeholder="?"
                      />
                      {submitted && !isCorrectAnswer(position) && (
                        <div className="text-xs text-green-600 mt-1">
                          {getCorrectAnswer(position)}
                        </div>
                      )}
                    </span>
                  );
                }
              }
              
              return (
                <span key={index} className="mx-1">
                  {word}
                </span>
              );
            })}
          </div>
        </div>

        {exercise.options && difficulty === 'easy' && (
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-3 text-center">
              Choose from these words:
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {exercise.options.map((option, index) => (
                <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                  {option}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {submitted && (
          <div className="mt-6 p-4 rounded-lg bg-muted">
            <div className="flex items-center justify-center gap-2 mb-2">
              {score >= 70 ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <X className="h-5 w-5 text-red-600" />
              )}
              <span className="font-semibold">
                Score: {score}% ({exercise.blanks.filter((_, i) => isCorrectAnswer(exercise.blanks[i].position)).length}/{exercise.blanks.length})
              </span>
            </div>
            
            <div className="text-center text-sm text-muted-foreground mb-4">
              {score >= 90 ? 'Excellent work!' : 
               score >= 70 ? 'Good job!' : 
               'Keep practicing!'}
            </div>

            <div className="text-center space-y-2">
              <p className="text-sm font-medium">Complete verse:</p>
              <p className="text-sm italic">{verse.text}</p>
            </div>
          </div>
        )}
      </Card>

      <div className="flex gap-3">
        {!submitted ? (
          <Button 
            onClick={handleSubmit} 
            className="flex-1"
            disabled={exercise.blanks.some(blank => !answers[blank.position])}
          >
            Check Answers
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={handleReset} className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button onClick={handleComplete} className="flex-1">
              Continue
            </Button>
          </>
        )}
      </div>
    </div>
  );
}