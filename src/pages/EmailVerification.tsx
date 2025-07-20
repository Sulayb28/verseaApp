import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const EmailVerification = () => {
  const { user, session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isResending, setIsResending] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    // If user is already verified, redirect to onboarding
    if (user?.email_confirmed_at) {
      navigate('/onboarding');
      return;
    }

    // If no user, redirect to auth
    if (!user) {
      navigate('/auth');
      return;
    }

    // Poll for email verification status every 3 seconds
    const interval = setInterval(async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser?.email_confirmed_at) {
        toast({
          title: "Email verified!",
          description: "Great! Let's continue setting up your experience.",
        });
        navigate('/onboarding');
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [user, navigate, toast]);

  const handleResendEmail = async () => {
    if (!user?.email) return;
    
    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });

      if (error) throw error;

      toast({
        title: "Email sent!",
        description: "We've sent another confirmation email to your inbox.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to resend email",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleCheckStatus = async () => {
    setCheckingStatus(true);
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser?.email_confirmed_at) {
        toast({
          title: "Email verified!",
          description: "Great! Let's continue setting up your experience.",
        });
        navigate('/onboarding');
      } else {
        toast({
          title: "Not verified yet",
          description: "Please check your email and click the confirmation link.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to check verification status",
        variant: "destructive",
      });
    } finally {
      setCheckingStatus(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-lg">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">
              Please confirm your email address. We've sent a confirmation email to:
            </p>
            <p className="font-semibold text-foreground break-all">
              {user.email}
            </p>
            <p className="text-sm text-muted-foreground">
              Once you verify it, we'll continue setting up your experience.
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleCheckStatus}
              disabled={checkingStatus}
              className="w-full"
              variant="outline"
            >
              {checkingStatus ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  I've verified my email
                </>
              )}
            </Button>

            <Button 
              onClick={handleResendEmail}
              disabled={isResending}
              variant="ghost"
              className="w-full"
            >
              {isResending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                "Resend confirmation email"
              )}
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Didn't receive the email? Check your spam folder or try resending.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerification;