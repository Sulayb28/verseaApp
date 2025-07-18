import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, User, ChevronRight } from 'lucide-react';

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
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedText, setSelectedText] = useState<string>('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!displayName.trim()) {
        toast({
          title: "Please enter your name",
          description: "We need your name to personalize your experience",
          variant: "destructive"
        });
        return;
      }
      setCurrentStep(2);
    }
  };

  const handleComplete = async () => {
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
          display_name: displayName.trim(),
          preferred_religious_text: selectedText as 'bible' | 'quran' | 'torah'
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Profile complete!",
        description: "Welcome to your spiritual learning journey",
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Error saving profile",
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
          
          {/* Progress indicator */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-primary text-white' : 'bg-border text-muted-foreground'
              }`}>
                1
              </div>
              <div className={`w-12 h-1 rounded-full ${
                currentStep >= 2 ? 'bg-primary' : 'bg-border'
              }`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-primary text-white' : 'bg-border text-muted-foreground'
              }`}>
                2
              </div>
            </div>
          </div>
          
          {currentStep === 1 ? (
            <>
              <CardTitle className="text-3xl text-foreground">Welcome!</CardTitle>
              <CardDescription className="text-muted-foreground text-lg">
                Let's set up your account to personalize your spiritual learning journey
              </CardDescription>
            </>
          ) : (
            <>
              <CardTitle className="text-3xl text-foreground">Choose Your Sacred Text</CardTitle>
              <CardDescription className="text-muted-foreground text-lg">
                Select your preferred religious scripture to customize your experience
              </CardDescription>
            </>
          )}
        </CardHeader>
        
        <CardContent className="space-y-6">
          {currentStep === 1 ? (
            // Step 1: Account Settings
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-lg font-semibold text-foreground">
                  <User className="w-5 h-5" />
                  <span>Account Information</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-foreground">Display Name</Label>
                  <Input
                    id="displayName"
                    type="text"
                    placeholder="Enter your preferred name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="text-lg py-3"
                  />
                  <p className="text-sm text-muted-foreground">
                    This is how you'll appear in the app and your progress tracking
                  </p>
                </div>
              </div>
              
              <Button 
                onClick={handleNextStep}
                disabled={!displayName.trim()}
                className="w-full text-lg py-6"
              >
                <span className="mr-2">Continue</span>
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          ) : (
            // Step 2: Religious Text Selection
            <div className="space-y-6">
              <div className="grid gap-4">
                {religiousTexts.map((text) => (
                <Card
                  key={text.id}
                  className={`cursor-pointer transition-all duration-200 hover:scale-105 border-2 ${
                    selectedText === text.id 
                      ? 'border-primary bg-primary/5 shadow-glow' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    console.log('Selected text:', text.id);
                    setSelectedText(text.id);
                  }}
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
              
              <div className="flex space-x-4">
                <Button 
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                  className="flex-1 text-lg py-6"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleComplete}
                  disabled={!selectedText || loading}
                  className="flex-1 text-lg py-6"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <span className="mr-2">🚀</span>
                  )}
                  {loading ? 'Saving...' : 'Complete Setup'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Onboarding;