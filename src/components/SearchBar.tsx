import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { religiousTextService } from '@/services/religiousTextService';
import { useAuth } from '@/hooks/useAuth';

interface SearchBarProps {
  placeholder?: string;
  onSearchResult?: (result: any) => void;
}

export function SearchBar({ placeholder = "Search books, chapters, verses...", onSearchResult }: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = async (query: string) => {
    if (!query.trim() || !user) return;

    setIsSearching(true);
    try {
      // Search across books, lessons, and verses
      const results = await religiousTextService.searchContent(query, user.id);
      
      if (results.length > 0) {
        const firstResult = results[0];
        
        if (onSearchResult) {
          onSearchResult(firstResult);
        } else {
          // Navigate to the appropriate location
          if (firstResult.type === 'book') {
            navigate(`/religious-text/${firstResult.religiousText}`);
          } else if (firstResult.type === 'lesson') {
            navigate(`/religious-text/${firstResult.religiousText}`);
          } else if (firstResult.type === 'verse') {
            navigate(`/religious-text/${firstResult.religiousText}`);
          }
        }
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyPress={handleKeyPress}
        className="pl-10"
        disabled={isSearching}
      />
      {isSearching && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
        </div>
      )}
    </div>
  );
}