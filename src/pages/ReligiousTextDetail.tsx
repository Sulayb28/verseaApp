import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { religiousTextService, type Book, type Lesson, type ReligiousText, type Verse } from '@/services/religiousTextService';
import { userProgressService } from '@/services/userProgressService';
import { SearchBar } from '@/components/SearchBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Play, Lock, ScrollText, ChevronLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export default function ReligiousTextDetail() {
  const { textName } = useParams<{ textName: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [religiousText, setReligiousText] = useState<ReligiousText | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [currentView, setCurrentView] = useState<'books' | 'lessons' | 'verses'>('books');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    if (!textName || !user) return;
    
    loadReligiousTextData();
  }, [textName, user]);

  const loadReligiousTextData = async () => {
    if (!textName || !user) return;
    
    setLoading(true);
    try {
      // Validate textName is a valid religious text
      if (textName !== 'bible' && textName !== 'quran' && textName !== 'torah') {
        toast({
          title: "Invalid religious text",
          description: "Please select a valid religious text.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      const text = await religiousTextService.getReligiousTextByName(textName);
      if (!text) {
        toast({
          title: "Religious text not found",
          description: "The requested religious text could not be found.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      setReligiousText(text);
      
      const booksData = await religiousTextService.getBooksForReligiousText(text.id);
      setBooks(booksData);
      
      if (booksData.length > 0) {
        setSelectedBook(booksData[0]);
        const lessonsData = await religiousTextService.getLessonsForBook(booksData[0].id);
        setLessons(lessonsData);
      }
    } catch (error) {
      console.error('Error loading religious text data:', error);
      toast({
        title: "Error loading content",
        description: "Failed to load religious text content.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookSelect = async (book: Book) => {
    setSelectedBook(book);
    setCurrentView('lessons');
    try {
      const lessonsData = await religiousTextService.getLessonsForBook(book.id);
      setLessons(lessonsData);
    } catch (error) {
      console.error('Error loading lessons:', error);
      toast({
        title: "Error loading lessons",
        description: "Failed to load lessons for the selected book.",
        variant: "destructive",
      });
    }
  };

  const handleLessonSelect = async (lesson: Lesson) => {
    if (!lesson.is_unlocked_by_default) {
      toast({
        title: "Lesson locked",
        description: "Complete previous lessons to unlock this one.",
        variant: "destructive",
      });
      return;
    }

    setSelectedLesson(lesson);
    setCurrentView('verses');
    setLoadingVerses(true);
    try {
      const versesData = await religiousTextService.getVersesForLesson(lesson.id);
      setVerses(versesData);
    } catch (error) {
      console.error('Error loading verses:', error);
      toast({
        title: "Error loading verses",
        description: "Failed to load verses for the selected lesson.",
        variant: "destructive",
      });
    } finally {
      setLoadingVerses(false);
    }
  };

  const handleLessonStart = (lesson: Lesson) => {
    if (!lesson.is_unlocked_by_default) {
      toast({
        title: "Lesson locked",
        description: "Complete previous lessons to unlock this one.",
        variant: "destructive",
      });
      return;
    }

    // Set current lesson for tracking
    if (user) {
      userProgressService.setCurrentLesson(user.id, lesson.id);
    }

    // Navigate to lesson with lesson ID
    navigate(`/lesson/${lesson.id}`);
  };

  const handleVerseStart = (verse: Verse) => {
    if (!selectedLesson || !user) return;

    // Set current lesson for tracking
    userProgressService.setCurrentLesson(user.id, selectedLesson.id);

    // Navigate to lesson starting from this specific verse
    navigate(`/lesson/${selectedLesson.id}?startVerse=${verse.order_index}`);
  };

  const handlePlayVerse = async (verse: Verse) => {
    if (isPlayingAudio) return;

    try {
      setIsPlayingAudio(true);
      
      // Use appropriate voice based on religious text
      let voiceType = 'alloy';
      if (religiousText?.name === 'torah') {
        voiceType = 'echo'; // Deeper voice for Hebrew
      } else if (religiousText?.name === 'quran') {
        voiceType = 'fable'; // Clear voice for Arabic
      }

      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: {
          text: verse.text,
          voice: voiceType
        }
      });

      if (error) {
        console.error('Error generating speech:', error);
        toast({
          title: "Speech Error",
          description: "Failed to generate audio. Please try again.",
          variant: "destructive",
        });
        return;
      }

      if (data?.audioContent) {
        // Create audio element and play
        const audio = new Audio(`data:audio/mp3;base64,${data.audioContent}`);
        audio.onended = () => setIsPlayingAudio(false);
        audio.onerror = () => {
          setIsPlayingAudio(false);
          toast({
            title: "Playback Error",
            description: "Failed to play audio. Please try again.",
            variant: "destructive",
          });
        };
        await audio.play();
      }
    } catch (error) {
      console.error('Error playing verse:', error);
      setIsPlayingAudio(false);
      toast({
        title: "Audio Error",
        description: "Failed to play verse audio.",
        variant: "destructive",
      });
    }
  };

  const handleSearchResult = (result: any) => {
    if (result.type === 'book') {
      const book = books.find(b => b.id === result.id);
      if (book) {
        handleBookSelect(book);
      }
    } else if (result.type === 'lesson') {
      const lesson = lessons.find(l => l.id === result.id);
      if (lesson) {
        handleLessonSelect(lesson);
      }
    }
  };

  const goBack = () => {
    if (currentView === 'verses') {
      setCurrentView('lessons');
      setSelectedLesson(null);
      setVerses([]);
    } else if (currentView === 'lessons') {
      setCurrentView('books');
      setSelectedBook(null);
      setLessons([]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <div className="text-foreground text-xl">Loading {textName}...</div>
        </div>
      </div>
    );
  }

  if (!religiousText) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-foreground text-xl">Religious text not found</div>
          <Button onClick={() => navigate('/')} className="mt-4">
            Go Back Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <div className="bg-card shadow-gentle border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={currentView === 'books' ? () => navigate('/') : goBack}
            >
              {currentView === 'books' ? <ArrowLeft className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                {currentView === 'books' && religiousText.display_name}
                {currentView === 'lessons' && selectedBook?.display_name}
                {currentView === 'verses' && selectedLesson?.title}
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentView === 'books' && religiousText.description}
                {currentView === 'lessons' && `${lessons.length} lessons available`}
                {currentView === 'verses' && `${verses.length} verses in this lesson`}
              </p>
            </div>
          </div>
          
          {/* Search Bar */}
          <SearchBar 
            placeholder={`Search ${religiousText.display_name}...`}
            onSearchResult={handleSearchResult}
          />
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Books View */}
        {currentView === 'books' && (
          <div className="space-y-3">
            {books.map((book) => (
              <Card
                key={book.id}
                className="transition-all hover:shadow-md cursor-pointer hover:scale-[1.02]"
                onClick={() => handleBookSelect(book)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className={`font-semibold text-foreground ${
                        religiousText?.name === 'torah' ? 'font-hebrew text-lg' : 'text-base'
                      }`}>
                        {book.display_name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Book {book.order_index}
                      </p>
                    </div>
                    <ChevronLeft className="h-5 w-5 text-muted-foreground rotate-180" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Lessons View */}
        {currentView === 'lessons' && (
          <div className="space-y-3">
            {lessons.map((lesson) => (
              <Card
                key={lesson.id}
                className={`transition-all hover:shadow-md cursor-pointer hover:scale-[1.02] ${
                  !lesson.is_unlocked_by_default ? 'opacity-60' : ''
                }`}
                onClick={() => lesson.is_unlocked_by_default && handleLessonSelect(lesson)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {lesson.order_index}
                        </Badge>
                        {!lesson.is_unlocked_by_default && (
                          <Lock className="h-3 w-3 text-muted-foreground" />
                        )}
                      </div>
                      <h3 className="font-semibold text-foreground">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        XP: {lesson.xp_reward}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      {lesson.is_unlocked_by_default && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLessonSelect(lesson);
                            }}
                          >
                            <ScrollText className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLessonStart(lesson);
                            }}
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Start
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {lessons.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No lessons available for this book yet.
              </div>
            )}
          </div>
        )}

        {/* Verses View */}
        {currentView === 'verses' && (
          <div className="space-y-4">
            {loadingVerses ? (
              <div className="text-center py-8">
                <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <div className="text-sm text-muted-foreground">Loading verses...</div>
              </div>
            ) : (
              <>
                {verses.map((verse) => (
                  <Card key={verse.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="mb-3">
                        <Badge variant="outline" className="text-xs">
                          {verse.reference}
                        </Badge>
                      </div>
                      
                       {/* For Torah, show Hebrew first */}
                      {religiousText?.name === 'torah' ? (
                        <>
                          <div className="mb-4 text-right flex items-center justify-between" dir="rtl">
                            <div className="flex-1">
                              <p className="text-lg leading-relaxed font-hebrew text-foreground">
                                {verse.text}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handlePlayVerse(verse)}
                              className="ml-2"
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          </div>
                          {verse.translation && (
                            <div className="text-left" dir="ltr">
                              <p className="text-sm text-muted-foreground italic leading-relaxed">
                                {verse.translation}
                              </p>
                            </div>
                          )}
                        </>
                      ) : religiousText?.name === 'quran' ? (
                        /* For Quran, show Arabic first with play button */
                        <>
                          <div className="mb-4 text-right flex items-center justify-between" dir="rtl">
                            <div className="flex-1">
                              <p className="text-lg leading-relaxed text-foreground" style={{ fontFamily: 'Arial, sans-serif' }}>
                                {verse.text}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handlePlayVerse(verse)}
                              className="ml-2"
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          </div>
                          {verse.translation && (
                            <div className="text-left" dir="ltr">
                              <p className="text-sm text-muted-foreground italic leading-relaxed">
                                {verse.translation}
                              </p>
                            </div>
                          )}
                        </>
                      ) : (
                        /* For other texts, show original text first */
                        <>
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex-1">
                              <p className="text-base leading-relaxed text-foreground">
                                {verse.text}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handlePlayVerse(verse)}
                              className="ml-2"
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          </div>
                          {verse.translation && (
                            <div>
                              <p className="text-sm text-muted-foreground italic leading-relaxed">
                                {verse.translation}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                      
                      {verse.phonetic && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-xs text-muted-foreground">
                            <span className="font-medium">Phonetic:</span> {verse.phonetic}
                          </p>
                        </div>
                      )}
                      
                      {/* Click to learn button */}
                      <div className="mt-4 pt-3 border-t border-border">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleVerseStart(verse)}
                          className="w-full"
                        >
                          <BookOpen className="h-3 w-3 mr-2" />
                          Start Learning This Verse
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {verses.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No verses available for this lesson yet.
                  </div>
                )}
                
                {verses.length > 0 && selectedLesson && (
                  <div className="flex justify-center pt-4">
                    <Button 
                      onClick={() => handleLessonStart(selectedLesson)}
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start Learning This Lesson
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}