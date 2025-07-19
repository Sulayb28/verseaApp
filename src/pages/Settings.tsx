import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { userProgressService } from "@/services/userProgressService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, User, Bell, Shield, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import doveLogoUrl from "@/assets/dove-logo.png";

interface UserSettings {
  displayName: string;
  preferredReligion: 'bible' | 'quran' | 'torah';
  translationVersion: string;
  dailyReminder: boolean;
  weeklyReminder: boolean;
  darkMode: boolean;
}

const translationOptions = {
  bible: [
    { value: 'kjv', label: 'King James Version (KJV)' },
    { value: 'niv', label: 'New International Version (NIV)' },
    { value: 'esv', label: 'English Standard Version (ESV)' },
    { value: 'nasb', label: 'New American Standard Bible' }
  ],
  quran: [
    { value: 'sahih', label: 'Sahih International' },
    { value: 'pickthall', label: 'Marmaduke Pickthall' },
    { value: 'yusuf', label: 'Abdullah Yusuf Ali' },
    { value: 'shakir', label: 'M. H. Shakir' }
  ],
  torah: [
    { value: 'jps', label: 'Jewish Publication Society' },
    { value: 'mechon', label: 'Mechon Mamre' },
    { value: 'artscroll', label: 'ArtScroll' },
    { value: 'stone', label: 'Stone Edition' }
  ]
};

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState<UserSettings>({
    displayName: '',
    preferredReligion: 'bible',
    translationVersion: 'kjv',
    dailyReminder: true,
    weeklyReminder: true,
    darkMode: false
  });
  
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      // Load user settings
      setSettings(prev => ({
        ...prev,
        displayName: user.user_metadata?.display_name || '',
        preferredReligion: user.user_metadata?.preferred_religion || 'bible',
        translationVersion: user.user_metadata?.translation_version || 'kjv'
      }));
    }
  }, [user]);

  const handleSaveSettings = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      // Update user profile with new settings
      await userProgressService.updateUserPreferences(user.id, {
        display_name: settings.displayName,
        preferred_religious_text: settings.preferredReligion,
        translation_version: settings.translationVersion
      });
      
      toast({
        title: "Settings saved!",
        description: "Your preferences have been updated successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <div className="bg-card shadow-gentle border-b sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <img src={doveLogoUrl} alt="Versea AI" className="w-6 h-6" />
          <h1 className="text-lg font-semibold text-foreground">Settings</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Profile Settings */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <User className="h-5 w-5 text-primary" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="text-sm font-medium text-foreground">
                Display Name
              </Label>
              <Input
                id="displayName"
                value={settings.displayName}
                onChange={(e) => setSettings(prev => ({ ...prev, displayName: e.target.value }))}
                placeholder="Your name"
                className="rounded-xl border-2 focus:border-primary"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="religion" className="text-sm font-medium text-foreground">
                Preferred Scripture
              </Label>
              <Select
                value={settings.preferredReligion}
                onValueChange={(value: 'bible' | 'quran' | 'torah') => 
                  setSettings(prev => ({ 
                    ...prev, 
                    preferredReligion: value,
                    translationVersion: translationOptions[value][0].value
                  }))
                }
              >
                <SelectTrigger className="rounded-xl border-2 focus:border-primary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bible">Bible</SelectItem>
                  <SelectItem value="quran">Quran</SelectItem>
                  <SelectItem value="torah">Torah</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="translation" className="text-sm font-medium text-foreground">
                Translation Version
              </Label>
              <Select
                value={settings.translationVersion}
                onValueChange={(value) => setSettings(prev => ({ ...prev, translationVersion: value }))}
              >
                <SelectTrigger className="rounded-xl border-2 focus:border-primary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {translationOptions[settings.preferredReligion].map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Bell className="h-5 w-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-foreground">Daily Reminder</Label>
                <p className="text-xs text-muted-foreground">Get reminded to practice daily</p>
              </div>
              <Switch
                checked={settings.dailyReminder}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, dailyReminder: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-foreground">Weekly Summary</Label>
                <p className="text-xs text-muted-foreground">Weekly progress updates</p>
              </div>
              <Switch
                checked={settings.weeklyReminder}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, weeklyReminder: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              {settings.darkMode ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />}
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-foreground">Dark Mode</Label>
                <p className="text-xs text-muted-foreground">Switch between light and dark themes</p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, darkMode: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Account Management */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Shield className="h-5 w-5 text-primary" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              variant="outline" 
              className="w-full rounded-xl border-2 hover:border-primary"
              onClick={() => {
                // TODO: Implement change password functionality
                toast({
                  title: "Coming Soon",
                  description: "Password change feature will be available soon."
                });
              }}
            >
              Change Password
            </Button>
            
            <Button 
              variant="destructive" 
              className="w-full rounded-xl"
              onClick={handleSignOut}
            >
              Sign Out
            </Button>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}