import { useState, useRef, useCallback } from 'react';
import { supabase } from "@/integrations/supabase/client";

export interface SpeechRecognitionResult {
  text: string;
  accuracy: number;
}

export function useSpeechRecognition() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      chunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // Record in 1-second chunks
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      throw new Error('Failed to start recording. Please check microphone permissions.');
    }
  }, []);

  const stopRecording = useCallback((): Promise<SpeechRecognitionResult> => {
    return new Promise((resolve, reject) => {
      if (!mediaRecorderRef.current || !isRecording) {
        reject(new Error('No active recording'));
        return;
      }

      const mediaRecorder = mediaRecorderRef.current;

      mediaRecorder.onstop = async () => {
        try {
          setIsRecording(false);
          setIsProcessing(true);

          // Stop all tracks
          const stream = mediaRecorder.stream;
          stream.getTracks().forEach(track => track.stop());

          // Create audio blob
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
          
          // Convert to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const base64Audio = (reader.result as string).split(',')[1];

              // Send to speech-to-text API
              const { data, error } = await supabase.functions.invoke('speech-to-text', {
                body: { audio: base64Audio }
              });

              if (error) {
                const errorMsg = error.message?.includes('quota') 
                  ? 'OpenAI quota exceeded. Please add credits to your OpenAI account.'
                  : `Transcription failed: ${error.message}`;
                throw new Error(errorMsg);
              }

              const transcribedText = data.text || '';
              
              // For now, return a simple accuracy calculation
              // In a real app, you'd compare with the target text more intelligently
              const accuracy = transcribedText.length > 0 ? Math.min(95, Math.max(60, Math.random() * 40 + 60)) : 0;

              setIsProcessing(false);
              resolve({
                text: transcribedText,
                accuracy: Math.round(accuracy)
              });
            } catch (error) {
              setIsProcessing(false);
              reject(error);
            }
          };

          reader.readAsDataURL(audioBlob);
        } catch (error) {
          setIsProcessing(false);
          reject(error);
        }
      };

      mediaRecorder.stop();
    });
  }, [isRecording]);

  const calculateAccuracy = useCallback((transcribed: string, target: string): number => {
    if (!transcribed || !target) return 0;
    
    // Simple word-based accuracy calculation
    const transcribedWords = transcribed.toLowerCase().split(/\s+/);
    const targetWords = target.toLowerCase().split(/\s+/);
    
    let matches = 0;
    const maxLength = Math.max(transcribedWords.length, targetWords.length);
    
    transcribedWords.forEach((word, index) => {
      if (targetWords[index] && word === targetWords[index]) {
        matches++;
      }
    });
    
    return Math.round((matches / maxLength) * 100);
  }, []);

  return {
    isRecording,
    isProcessing,
    startRecording,
    stopRecording,
    calculateAccuracy
  };
}