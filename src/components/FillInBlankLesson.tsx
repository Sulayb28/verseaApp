import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, X, RotateCcw } from "lucide-react";
import { scriptureApi, VerseData } from "@/services/scriptureApi";

interface FillInBlankLessonProps {
  verses: VerseData[];
  onComplete?: (score: number) => void;
  difficulty?: 'easy' | 'medium' | 'hard';
  startIndex?: number;
}

export function FillInBlankLesson({ verses, onComplete, difficulty = 'medium', startIndex = 0 }: FillInBlankLessonProps) {
  const [currentVerseIndex, setCurrentVerseIndex] = useState(startIndex);
  const [exercise, setExercise] = useState<{
    text: string;
    blanks: Array<{ word: string; position: number }>;
    options?: string[];
  } | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [draggedWord, setDraggedWord] = useState<string | null>(null);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());

  const currentVerse = verses[currentVerseIndex];

  useEffect(() => {
    if (verses.length > 0) {
      loadExercise();
    }
  }, [verses, currentVerseIndex, difficulty]);

  const loadExercise = async () => {
    if (!currentVerse) return;
    
    setLoading(true);
    try {
      const verseData: VerseData = {
        reference: currentVerse.reference,
        text: currentVerse.text,
        book: currentVerse.reference.split(' ')[0] || '',
        chapter: 1,
        verse: 1
      };
      
      const fillInBlankEx = scriptureApi.generateFillInBlank(verseData, difficulty);
      setExercise(fillInBlankEx);
    } catch (error) {
      console.error('Failed to generate exercise:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (position: number, value: string) => {
    setAnswers(prev => {
      const newAnswers = { ...prev };
      const oldValue = newAnswers[position];
      
      // Remove old value from used words if it exists
      if (oldValue) {
        setUsedWords(prev => {
          const newUsed = new Set(prev);
          newUsed.delete(oldValue);
          return newUsed;
        });
      }
      
      // Add new value to used words and answers
      if (value) {
        setUsedWords(prev => new Set([...prev, value]));
        newAnswers[position] = value;
      } else {
        delete newAnswers[position];
      }
      
      return newAnswers;
    });
  };

  const handleDragStart = (e: React.DragEvent, word: string) => {
    setDraggedWord(word);
    e.dataTransfer.setData('text/plain', word);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: number) => {
    e.preventDefault();
    const word = e.dataTransfer.getData('text/plain');
    if (word && !usedWords.has(word)) {
      handleAnswerChange(position, word);
    }
    setDraggedWord(null);
  };

  const removeAnswer = (position: number) => {
    const currentAnswer = answers[position];
    if (currentAnswer) {
      handleAnswerChange(position, '');
    }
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
    setUsedWords(new Set());
  };

  const handleComplete = () => {
    if (currentVerseIndex < verses.length - 1) {
      // Move to next verse
      setCurrentVerseIndex(prev => prev + 1);
      setAnswers({});
      setSubmitted(false);
      setScore(0);
      setUsedWords(new Set());
    } else {
      // All verses completed
      onComplete?.(score);
    }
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

  if (!currentVerse || !exercise) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Failed to load verse. Please try again.</p>
        <Button onClick={loadExercise} className="mt-4">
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
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="outline">
              {currentVerse.reference}
            </Badge>
            {verses.length > 1 && (
              <Badge variant="secondary">
                {currentVerseIndex + 1} of {verses.length}
              </Badge>
            )}
          </div>
          <div className="text-lg leading-relaxed space-y-2">
            {exercise.text.split(' ').map((word, index) => {
              if (word === '____') {
                const blankIndex = exercise.text.split(' ').slice(0, index + 1).filter(w => w === '____').length - 1;
                const actualBlank = exercise.blanks[blankIndex];
                const position = actualBlank?.position;
                
                if (position !== undefined) {
                  const hasAnswer = answers[position];
                  
                  return (
                    <span key={index} className="inline-block mx-1">
                      <div
                        className={`
                          min-w-20 h-10 border-2 border-dashed rounded-lg inline-flex items-center justify-center
                          transition-colors cursor-pointer relative
                          ${hasAnswer 
                            ? submitted 
                              ? isCorrectAnswer(position)
                                ? 'border-green-500 bg-green-50'
                                : 'border-red-500 bg-red-50'
                              : 'border-primary bg-primary/10'
                            : 'border-gray-300 hover:border-primary/50'
                          }
                        `}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, position)}
                        onClick={() => !submitted && hasAnswer && removeAnswer(position)}
                      >
                        {hasAnswer ? (
                          <span className="text-sm font-medium px-2">
                            {answers[position]}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Drop here</span>
                        )}
                        
                        {!submitted && hasAnswer && (
                          <button
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAnswer(position);
                            }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                      
                      {submitted && !isCorrectAnswer(position) && (
                        <div className="text-xs text-green-600 mt-1 text-center">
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

        {/* Word Bank */}
        <div className="mb-6">
          <p className="text-sm text-muted-foreground mb-3 text-center">
            Drag words to fill in the blanks:
          </p>
          <div className="flex flex-wrap gap-2 justify-center p-4 bg-muted/50 rounded-lg">
            {exercise.options?.map((option, index) => {
              const isUsed = usedWords.has(option);
              return (
                <div
                  key={index}
                  draggable={!isUsed && !submitted}
                  onDragStart={(e) => !isUsed && handleDragStart(e, option)}
                  className={`
                    px-3 py-2 rounded-lg border text-sm font-medium transition-all
                    ${isUsed 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50' 
                      : submitted
                      ? 'bg-gray-100 text-gray-600 cursor-default'
                      : 'bg-background border-primary/20 hover:border-primary cursor-grab active:cursor-grabbing hover:shadow-sm'
                    }
                    ${draggedWord === option ? 'opacity-50' : ''}
                  `}
                >
                  {option}
                </div>
              );
            }) || exercise.blanks.map((blank, index) => {
              const isUsed = usedWords.has(blank.word);
              return (
                <div
                  key={index}
                  draggable={!isUsed && !submitted}
                  onDragStart={(e) => !isUsed && handleDragStart(e, blank.word)}
                  className={`
                    px-3 py-2 rounded-lg border text-sm font-medium transition-all
                    ${isUsed 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50' 
                      : submitted
                      ? 'bg-gray-100 text-gray-600 cursor-default'
                      : 'bg-background border-primary/20 hover:border-primary cursor-grab active:cursor-grabbing hover:shadow-sm'
                    }
                    ${draggedWord === blank.word ? 'opacity-50' : ''}
                  `}
                >
                  {blank.word}
                </div>
              );
            })}
          </div>
        </div>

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
              <p className="text-sm italic">{currentVerse.text}</p>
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
              {currentVerseIndex < verses.length - 1 ? 'Next Verse' : 'Complete Lesson'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}