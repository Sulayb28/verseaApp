import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

const religiousTexts = [
  {
    id: 'bible',
    name: 'Bible',
    description: 'Christian Holy Scripture',
    icon: '✝️',
    gradient: 'from-blue-500 to-purple-600'
  },
  {
    id: 'quran',
    name: 'Quran', 
    description: 'Islamic Holy Scripture',
    icon: '☪️',
    gradient: 'from-green-500 to-teal-600'
  },
  {
    id: 'torah',
    name: 'Torah',
    description: 'Jewish Holy Scripture', 
    icon: '✡️',
    gradient: 'from-indigo-500 to-blue-600'
  }
];

const Onboarding = () => {
  const [selectedText, setSelectedText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSelection = async () => {
    if (!selectedText || !user) {
      toast({
        title: "Please select a religious text",
        description: "Choose your preferred scripture to continue",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          preferred_religious_text: selectedText as 'bible' | 'quran' | 'torah'
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Preference saved!",
        description: `You've selected ${religiousTexts.find(t => t.id === selectedText)?.name}`,
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Error saving preference",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-light to-secondary-light flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-surface/95 backdrop-blur-md border-primary/20">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center">
            <span className="text-2xl">🕊️</span>
          </div>
          <CardTitle className="text-3xl text-foreground">Choose Your Sacred Text</CardTitle>
          <CardDescription className="text-muted-foreground text-lg">
            Select your preferred religious scripture to personalize your learning journey
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            {religiousTexts.map((text) => (
              <Card
                key={text.id}
                className={`cursor-pointer transition-all duration-200 hover:scale-105 border-2 ${
                  selectedText === text.id 
                    ? 'border-primary bg-primary/5 shadow-glow' 
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => setSelectedText(text.id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${text.gradient} flex items-center justify-center text-white text-xl`}>
                      {text.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-foreground">{text.name}</h3>
                      <p className="text-muted-foreground">{text.description}</p>
                    </div>
                    {selectedText === text.id && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <Button 
            onClick={handleSelection}
            disabled={!selectedText || loading}
            className="w-full text-lg py-6"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <span className="mr-2">🚀</span>
            )}
            {loading ? 'Saving...' : 'Start Your Journey'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Onboarding;