-- Add current lesson tracking to profiles table
ALTER TABLE public.profiles 
ADD COLUMN current_lesson_id UUID REFERENCES public.lessons(id),
ADD COLUMN last_practice_date TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Add index for better performance
CREATE INDEX idx_profiles_current_lesson ON public.profiles(current_lesson_id);

-- Update user progress tracking with more granular data
ALTER TABLE public.user_lesson_progress 
ADD COLUMN current_verse_index INTEGER DEFAULT 0,
ADD COLUMN practice_sessions INTEGER DEFAULT 0,
ADD COLUMN total_time_spent INTEGER DEFAULT 0; -- in seconds