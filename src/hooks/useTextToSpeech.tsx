import { useState, useCallback } from 'react';
import { supabase } from "@/integrations/supabase/client";

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const speak = useCallback(async (text: string, voice: string = 'alloy') => {
    try {
      setIsLoading(true);

      // Call text-to-speech API
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text, voice }
      });

      if (error) {
        // Check for specific OpenAI quota error
        if (error.message && error.message.includes('quota')) {
          throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account at https://platform.openai.com/settings/organization/billing');
        }
        throw new Error(`Speech generation failed: ${error.message}`);
      }

      // Convert base64 to audio and play
      const audioContent = data.audioContent;
      const audioBlob = new Blob(
        [Uint8Array.from(atob(audioContent), c => c.charCodeAt(0))],
        { type: 'audio/mpeg' }
      );

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      setIsLoading(false);
      setIsPlaying(true);

      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };

      audio.onerror = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
        throw new Error('Failed to play audio');
      };

      await audio.play();
    } catch (error) {
      setIsLoading(false);
      setIsPlaying(false);
      console.error('Text-to-speech error:', error);
      throw error;
    }
  }, []);

  return {
    speak,
    isPlaying,
    isLoading
  };
}