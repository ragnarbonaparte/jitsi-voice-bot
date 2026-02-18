import { useCallback, useRef, useState } from 'react';

export const useAudioCapture = () => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startAudioCapture = useCallback(async (jitsiApi: any) => {
    try {
      // Access the Jitsi local audio stream
      const localTracks = jitsiApi.getLocalTracks?.();
      if (!localTracks || localTracks.length === 0) {
        console.warn('No local tracks available');
        return;
      }

      const audioTrack = localTracks.find(
        (track: any) => track.getType() === 'audio'
      );
      if (!audioTrack) {
        console.warn('No audio track found');
        return;
      }

      const stream = audioTrack.getOriginalStream?.();
      if (!stream) {
        console.warn('No stream available from track');
        return;
      }

      streamRef.current = stream;
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000,
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // Collect data every 1 second
      mediaRecorderRef.current = mediaRecorder;

      console.log('Audio capture started');
    } catch (error) {
      console.error('Error starting audio capture:', error);
    }
  }, []);

  const stopAudioCapture = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    mediaRecorderRef.current = null;
    streamRef.current = null;
  }, []);

  const getAudioBlob = useCallback((): Blob | null => {
    if (audioChunksRef.current.length === 0) return null;
    const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    audioChunksRef.current = [];
    return blob;
  }, []);

  return {
    startAudioCapture,
    stopAudioCapture,
    getAudioBlob,
  };
};
