'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useAudioCapture } from '@/lib/audioCapture';
import { useVoiceBot } from '@/lib/voiceBot';

interface JitsiMeetProps {
  roomName: string;
  userName?: string;
}

export const JitsiMeet: React.FC<JitsiMeetProps> = ({
  roomName,
  userName = 'User',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [jitsiInstance, setJitsiInstance] = useState<any>(null);
  const { startAudioCapture, stopAudioCapture } = useAudioCapture();
  const { sendAudioToBot, botResponse, isProcessing } = useVoiceBot();

  useEffect(() => {
    if (!window.JitsiMeetExternalAPI) {
      console.error('Jitsi API not loaded');
      return;
    }

    const options = {
      roomName: roomName,
      width: '100%',
      height: '100%',
      parentNode: containerRef.current,
      userInfo: {
        displayName: userName,
      },
      interfaceConfigOverrides: {
        DISABLE_VIDEO: false,
        DISABLE_AUDIO: false,
        TOOLBAR_TIMEOUT: 4000,
        DEFAULT_BACKGROUND: '#1f2937',
        HIDE_INVITE_MORE_HEADER: true,
      },
      configOverrides: {
        startAudioMuted: false,
        startVideoMuted: false,
        constraints: {
          video: {
            aspectRatio: 16 / 9,
            height: {
              ideal: 720,
              max: 1080,
              min: 360,
            },
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        },
      },
    };

    const api = new (window as any).JitsiMeetExternalAPI(
      'jitsi.litsuite.app',
      options
    );

    api.addEventListener('videoConferenceJoined', () => {
      console.log('User joined Jitsi room');
      setIsReady(true);
      startAudioCapture(api);
    });

    api.addEventListener('videoConferenceLeft', () => {
      console.log('User left Jitsi room');
      stopAudioCapture();
    });

    api.addEventListener('audioAvailabilityChanged', (available: any) => {
      console.log('Audio available:', available);
    });

    setJitsiInstance(api);

    return () => {
      api.dispose();
    };
  }, [roomName, userName, startAudioCapture, stopAudioCapture]);

  return (
    <div className="flex flex-col w-full h-screen bg-primary">
      <div className="flex-1 relative" ref={containerRef} />

      {isProcessing && (
        <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg">
          <div className="spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
          <span>Processing...</span>
        </div>
      )}

      {botResponse && (
        <div className="absolute bottom-4 left-4 bg-secondary text-white px-4 py-2 rounded-lg max-w-sm">
          <p className="text-sm font-medium">Bot: {botResponse}</p>
        </div>
      )}
    </div>
  );
};
