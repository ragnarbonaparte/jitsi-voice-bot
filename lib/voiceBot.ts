import { useCallback, useState, useRef } from 'react';

export const useVoiceBot = () => {
  const [botResponse, setBotResponse] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const transcribeAudio = useCallback(
    async (audioBlob: Blob): Promise<string | null> => {
      try {
        const formData = new FormData();
        formData.append('file', audioBlob, 'audio.webm');
        formData.append('model', 'whisper-1');
        formData.append('language', 'en');

        const response = await fetch('/api/transcribe', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Transcription failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.text || null;
      } catch (error) {
        console.error('Transcription error:', error);
        return null;
      }
    },
    []
  );

  const getAIResponse = useCallback(
    async (transcription: string): Promise<string | null> => {
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: transcription }),
        });

        if (!response.ok) {
          throw new Error(`AI response failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.response || null;
      } catch (error) {
        console.error('AI response error:', error);
        return null;
      }
    },
    []
  );

  const playTTS = useCallback(async (text: string) => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`TTS failed: ${response.statusText}`);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = audioUrl;
        await audioPlayerRef.current.play();
      }
    } catch (error) {
      console.error('TTS error:', error);
    }
  }, []);

  const sendAudioToBot = useCallback(
    async (audioBlob: Blob) => {
      if (isProcessing) return;

      setIsProcessing(true);

      // Clear any existing timeout
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
      }

      try {
        // Step 1: Transcribe
        const transcription = await transcribeAudio(audioBlob);
        if (!transcription) {
          console.warn('No transcription received');
          setIsProcessing(false);
          return;
        }

        console.log('Transcription:', transcription);

        // Step 2: Get AI response
        const aiResponse = await getAIResponse(transcription);
        if (!aiResponse) {
          console.warn('No AI response received');
          setIsProcessing(false);
          return;
        }

        console.log('AI Response:', aiResponse);
        setBotResponse(aiResponse);

        // Step 3: Play TTS
        await playTTS(aiResponse);

        // Auto-clear response after 10 seconds
        processingTimeoutRef.current = setTimeout(() => {
          setBotResponse('');
          setIsProcessing(false);
        }, 10000);
      } catch (error) {
        console.error('Voice bot error:', error);
        setIsProcessing(false);
      }
    },
    [transcribeAudio, getAIResponse, playTTS, isProcessing]
  );

  return {
    sendAudioToBot,
    botResponse,
    isProcessing,
  };
};
