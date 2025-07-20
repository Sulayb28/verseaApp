import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Book, Moon, Star } from 'lucide-react';

const religiousTexts = [
  {
    id: 'bible',
    name: 'Bible',
    description: 'Christian Holy Scripture',
    icon: Book,
    gradient: 'bg-gradient-to-br from-blue-500 to-purple-600'
  },
  {
    id: 'quran',
    name: 'Quran', 
    description: 'Islamic Holy Scripture',
    icon: Moon,
    gradient: 'bg-gradient-to-br from-green-500 to-teal-600'
  },
  {
    id: 'torah',
    name: 'Torah',
    description: 'Jewish Holy Scripture', 
    icon: Star,
    gradient: 'bg-gradient-to-br from-indigo-500 to-blue-600'
  }
];

const Onboarding = () => {
  const [selectedText, setSelectedText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleTextSelection = async (textId: string) => {
    setSelectedText(textId);
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          display_name: user?.user_metadata?.display_name || 'User',
          preferred_religious_text: textId as any
        })
        .eq('user_id', user?.id);

      if (error) throw error;

      toast({
        title: "Welcome to Versea!",
        description: "Your profile has been set up successfully.",
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Setup failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-lg">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-2xl flex items-center justify-center">
            <span className="text-2xl">🕊️</span>
          </div>
          <CardTitle className="text-2xl font-bold">Great! Now, which text would you like to learn first?</CardTitle>
          <CardDescription>Choose your learning path to begin your scripture journey.</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid gap-3">
            {religiousTexts.map((text) => {
              const IconComponent = text.icon;
              return (
                <Card
                  key={text.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedText === text.id 
                      ? 'ring-2 ring-primary shadow-md' 
                      : 'hover:ring-1 hover:ring-primary/50'
                  }`}
                  onClick={() => handleTextSelection(text.id)}
                >
                  <CardContent className="p-4">
                    <div className={`rounded-lg p-3 mb-3 ${text.gradient}`}>
                      <IconComponent className="w-6 h-6 text-white mx-auto" />
                    </div>
                    <div className="text-center">
                      <h3 className="font-semibold text-sm">{text.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{text.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {loading && (
            <div className="text-center">
              <div className="inline-flex items-center">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2" />
                <span className="text-sm text-muted-foreground">Setting up your experience...</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Onboarding;