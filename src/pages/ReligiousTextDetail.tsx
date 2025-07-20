import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { religiousTextService, type Book, type Lesson, type ReligiousText } from '@/services/religiousTextService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Play, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ReligiousTextDetail() {
  const { textName } = useParams<{ textName: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [religiousText, setReligiousText] = useState<ReligiousText | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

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

  const handleLessonStart = (lesson: Lesson) => {
    if (!lesson.is_unlocked_by_default) {
      toast({
        title: "Lesson locked",
        description: "Complete previous lessons to unlock this one.",
        variant: "destructive",
      });
      return;
    }

    // Navigate to lesson with lesson ID
    navigate(`/lesson/${lesson.id}`);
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
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">{religiousText.display_name}</h1>
              <p className="text-xs text-muted-foreground">{religiousText.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Books Selection */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Books
                </CardTitle>
                <CardDescription>
                  Select a book to view its lessons
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {books.map((book) => (
                  <Button
                    key={book.id}
                    variant={selectedBook?.id === book.id ? "default" : "ghost"}
                    className="w-full justify-start text-left h-auto py-2 px-3"
                    onClick={() => handleBookSelect(book)}
                  >
                    <div>
                      <div className="font-medium">{book.display_name}</div>
                      <div className="text-xs text-muted-foreground">
                        Book {book.order_index}
                      </div>
                    </div>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Lessons */}
          <div className="md:col-span-2">
            {selectedBook && (
              <Card>
                <CardHeader>
                  <CardTitle>{selectedBook.display_name} - Lessons</CardTitle>
                  <CardDescription>
                    {lessons.length} lessons available
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {lessons.map((lesson, index) => (
                      <Card
                        key={lesson.id}
                        className={`transition-all hover:shadow-md ${
                          !lesson.is_unlocked_by_default ? 'opacity-60' : 'cursor-pointer'
                        }`}
                        onClick={() => lesson.is_unlocked_by_default && handleLessonStart(lesson)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline">
                                  Lesson {lesson.order_index}
                                </Badge>
                                <Badge variant="secondary" className="capitalize">
                                  {lesson.difficulty}
                                </Badge>
                                {!lesson.is_unlocked_by_default && (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>
                              <h3 className="font-semibold text-foreground">
                                {lesson.title}
                              </h3>
                              {lesson.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {lesson.description}
                                </p>
                              )}
                              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                <span>XP: {lesson.xp_reward}</span>
                              </div>
                            </div>
                            {lesson.is_unlocked_by_default && (
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLessonStart(lesson);
                                }}
                              >
                                <Play className="h-4 w-4 mr-1" />
                                Start
                              </Button>
                            )}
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
                </CardContent>
              </Card>
            )}
            
            {!selectedBook && (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Select a Book
                  </h3>
                  <p className="text-muted-foreground">
                    Choose a book from the left to view its lessons
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}