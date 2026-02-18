'use client';

import React, { useState } from 'react';
import { JitsiMeet } from '@/components/JitsiMeet';

export default function Home() {
  const [roomName, setRoomName] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [hasJoined, setHasJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!roomName.trim()) {
      alert('Please enter a room name');
      return;
    }

    setHasJoined(true);
  };

  const handleLeave = () => {
    setHasJoined(false);
    setRoomName('');
    setUserName('');
  };

  return (
    <main className="w-full h-screen">
      {!hasJoined ? (
        <div className="flex items-center justify-center w-full h-screen bg-gradient-to-br from-gray-900 to-gray-800 px-4">
          <div className="w-full max-w-md">
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-white mb-2">
                  Voice Bot
                </h1>
                <p className="text-gray-400">
                  Have real-time conversations with AI
                </p>
              </div>

              <form onSubmit={handleJoin} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Room Name
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="Enter room name"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Use alphanumeric characters only (e.g., "room123")
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 shadow-lg"
                >
                  Join Room
                </button>
              </form>

              <div className="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
                <p className="text-sm text-gray-300">
                  <span className="font-semibold">How it works:</span> Join a room,
                  enable microphone access, and start talking to the AI. Your
                  speech is transcribed, processed, and you'll hear the response.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-screen">
          <JitsiMeet
            roomName={roomName}
            userName={userName || 'Guest'}
          />

          <button
            onClick={handleLeave}
            className="absolute top-4 right-4 z-50 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
          >
            Leave Room
          </button>
        </div>
      )}

      <audio id="audioPlayer" className="hidden" />
    </main>
  );
}
