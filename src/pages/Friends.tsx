import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Users, UserPlus, Mail, Trophy, Flame, Clock, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import doveLogoUrl from "@/assets/dove-logo.png";

interface Friend {
  id: string;
  name: string;
  avatar?: string;
  streak: number;
  currentVerse: string;
  lastPracticed: string;
  rank: number;
  totalXp: number;
  badges: string[];
}

interface FriendRequest {
  id: string;
  name: string;
  avatar?: string;
  requestedAt: string;
}

// Mock data for demonstration
const mockFriends: Friend[] = [
  {
    id: '1',
    name: 'Sarah M.',
    streak: 47,
    currentVerse: 'Psalm 23:4',
    lastPracticed: '2 hours ago',
    rank: 1,
    totalXp: 4750,
    badges: ['🔥', '🏆', '📖']
  },
  {
    id: '2',
    name: 'David K.',
    streak: 28,
    currentVerse: 'John 3:16',
    lastPracticed: '5 hours ago',
    rank: 2,
    totalXp: 3200,
    badges: ['🔥', '⭐']
  },
  {
    id: '3',
    name: 'Maria G.',
    streak: 15,
    currentVerse: 'Romans 8:28',
    lastPracticed: '1 day ago',
    rank: 3,
    totalXp: 2850,
    badges: ['🔥']
  },
  {
    id: '4',
    name: 'Ahmed H.',
    streak: 12,
    currentVerse: 'Al-Baqarah 2:255',
    lastPracticed: '3 hours ago',
    rank: 4,
    totalXp: 2100,
    badges: ['🌟']
  },
  {
    id: '5',
    name: 'Rachel L.',
    streak: 8,
    currentVerse: 'Genesis 1:1',
    lastPracticed: '6 hours ago',
    rank: 5,
    totalXp: 1450,
    badges: ['📚']
  }
];

const mockFriendRequests: FriendRequest[] = [
  {
    id: '1',
    name: 'John Smith',
    requestedAt: '2 days ago'
  },
  {
    id: '2',
    name: 'Emma Wilson',
    requestedAt: '1 week ago'
  }
];

export default function Friends() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [friends, setFriends] = useState<Friend[]>(mockFriends);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(mockFriendRequests);
  const [inviteEmail, setInviteEmail] = useState('');
  const [sending, setSending] = useState(false);

  const handleInviteFriend = async () => {
    if (!inviteEmail) return;
    
    setSending(true);
    try {
      // TODO: Implement actual friend invitation
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      toast({
        title: "Invitation sent!",
        description: `Friend request sent to ${inviteEmail}`
      });
      setInviteEmail('');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSending(false);
    }
  };

  const handleAcceptRequest = (requestId: string) => {
    setFriendRequests(prev => prev.filter(req => req.id !== requestId));
    toast({
      title: "Friend added!",
      description: "You're now connected with your new friend."
    });
  };

  const handleRejectRequest = (requestId: string) => {
    setFriendRequests(prev => prev.filter(req => req.id !== requestId));
    toast({
      title: "Request declined",
      description: "Friend request has been declined."
    });
  };

  const getStreakIcon = (streak: number) => {
    if (streak >= 30) return '🔥🔥🔥';
    if (streak >= 15) return '🔥🔥';
    if (streak >= 7) return '🔥';
    return '⚡';
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500';
      case 2: return 'text-gray-400';
      case 3: return 'text-amber-600';
      default: return 'text-muted-foreground';
    }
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
          <h1 className="text-lg font-semibold text-foreground">Friends & Streaks</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Invite Friends */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <UserPlus className="h-5 w-5 text-primary" />
              Invite Friends
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter email or username"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="rounded-xl border-2 focus:border-primary"
              />
              <Button 
                onClick={handleInviteFriend}
                disabled={!inviteEmail || sending}
                className="px-6 rounded-xl bg-gradient-primary"
              >
                {sending ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Share your scripture journey with friends and family!
            </p>
          </CardContent>
        </Card>

        {/* Friend Requests */}
        {friendRequests.length > 0 && (
          <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Users className="h-5 w-5 text-primary" />
                Friend Requests
                <Badge variant="secondary" className="ml-auto">
                  {friendRequests.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {friendRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {request.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-foreground">{request.name}</p>
                      <p className="text-xs text-muted-foreground">{request.requestedAt}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="h-8 w-8 p-0 rounded-full border-green-200 hover:bg-green-50"
                      onClick={() => handleAcceptRequest(request.id)}
                    >
                      <Check className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="h-8 w-8 p-0 rounded-full border-red-200 hover:bg-red-50"
                      onClick={() => handleRejectRequest(request.id)}
                    >
                      <X className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        <Card className="shadow-gentle border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Trophy className="h-5 w-5 text-primary" />
              Friends Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {friends.map((friend) => (
              <div key={friend.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors">
                <div className={`text-lg font-bold w-6 text-center ${getRankColor(friend.rank)}`}>
                  #{friend.rank}
                </div>
                
                <Avatar className="h-12 w-12">
                  {friend.avatar ? (
                    <AvatarImage src={friend.avatar} alt={friend.name} />
                  ) : (
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground font-semibold">
                      {friend.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  )}
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-foreground truncate">{friend.name}</p>
                    <div className="flex gap-1">
                      {friend.badges.map((badge, index) => (
                        <span key={index} className="text-sm">{badge}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-500" />
                      <span className="font-medium">{friend.streak}</span>
                      <span>{getStreakIcon(friend.streak)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{friend.lastPracticed}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-primary font-medium mt-1">
                    📖 {friend.currentVerse}
                  </p>
                </div>
                
                <div className="text-right">
                  <Badge variant="secondary" className="text-xs">
                    {friend.totalXp.toLocaleString()} XP
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Motivational Section */}
        <Card className="shadow-gentle border-0 bg-gradient-peaceful">
          <CardContent className="text-center py-6">
            <div className="text-4xl mb-2">🤝</div>
            <h3 className="font-semibold text-peace-foreground mb-2">
              Iron sharpens iron
            </h3>
            <p className="text-sm text-peace-foreground/80">
              "As iron sharpens iron, so one person sharpens another." - Proverbs 27:17
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}