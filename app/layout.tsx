import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jitsi Voice Bot - Real-time AI Conversations',
  description: 'Talk to AI in real-time using Jitsi WebRTC and OpenAI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          src="https://jitsi.litsuite.app/external_api.js"
          async
          defer
        ></script>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
