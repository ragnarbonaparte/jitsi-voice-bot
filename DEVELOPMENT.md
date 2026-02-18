# Development Guide

Setup and contribute to Jitsi Voice Bot locally.

## Prerequisites

- Node.js 22+ (`node --version`)
- npm 10+ (`npm --version`)
- Git
- VS Code (optional but recommended)

## Setup

### 1. Clone Repository

```bash
git clone https://github.com/ragnarbonaparte/jitsi-voice-bot.git
cd jitsi-voice-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

```bash
# Copy example env file
cp .env.example .env.local

# Add your API keys
nano .env.local
```

Required variables:
- `OPENAI_API_KEY` - Get from https://platform.openai.com/api-keys
- `ELEVENLABS_API_KEY` - Get from https://elevenlabs.io
- `OPENCLAW_API_URL` - Backend URL (http://localhost:8000 for local)

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
jitsi-voice-bot/
├── app/                        # Next.js App Router
│   ├── api/                   # API routes
│   │   ├── chat/route.ts      # AI response endpoint
│   │   ├── transcribe/route.ts # Whisper transcription
│   │   └── tts/route.ts       # ElevenLabs TTS
│   ├── globals.css            # Global Tailwind styles
│   ├── layout.tsx             # Root layout with Jitsi SDK
│   └── page.tsx               # Home page (join form + room)
├── components/
│   └── JitsiMeet.tsx          # Jitsi integration component
├── lib/
│   ├── audioCapture.ts        # Audio streaming from Jitsi
│   └── voiceBot.ts            # Orchestration (transcribe → AI → TTS)
├── .github/workflows/
│   └── deploy.yml             # CI/CD pipeline
├── systemd/
│   └── jitsi-voice-bot.service # Linux systemd service
├── Dockerfile                 # Production container
├── docker-compose.yml         # Local dev environment
├── next.config.js             # Next.js config
├── tsconfig.json              # TypeScript config
├── tailwind.config.js         # Tailwind CSS config
├── postcss.config.js          # PostCSS plugins
└── package.json               # Dependencies
```

## Development Workflow

### File Watching

Changes auto-reload in dev mode. Edit any file and refresh the browser.

### Adding Components

Create new components in `/components`:

```typescript
// components/MyComponent.tsx
'use client';

import React from 'react';

interface MyComponentProps {
  title: string;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return <div className="text-2xl font-bold">{title}</div>;
};
```

### Adding API Routes

Create in `/app/api/[endpoint]/route.ts`:

```typescript
// app/api/myendpoint/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { data } = await request.json();
    // Process request
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Styling

Uses Tailwind CSS. Add classes to elements:

```typescript
<div className="flex items-center justify-center w-full h-screen bg-gradient-to-br from-gray-900 to-gray-800">
  <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
    Click me
  </button>
</div>
```

## Testing

### Build for Production

```bash
npm run build
```

This generates `.next/` folder and checks for errors.

### Lint Code

```bash
npm run lint
```

Checks for TypeScript and ESLint errors.

### Test Locally with Docker

```bash
# Build image
docker build -t jitsi-voice-bot:dev .

# Run container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=sk-... \
  -e ELEVENLABS_API_KEY=sk_... \
  jitsi-voice-bot:dev
```

## Debugging

### Browser DevTools

1. Open [http://localhost:3000](http://localhost:3000)
2. Press `F12` to open DevTools
3. Check Console for errors
4. Check Network tab for API calls

### Server-side Logging

Add `console.log()` statements:

```typescript
// lib/voiceBot.ts
const transcribeAudio = async (audioBlob: Blob) => {
  console.log('Transcribing audio...');
  const response = await fetch('/api/transcribe', { /* ... */ });
  console.log('Transcription response:', response);
  // ...
};
```

View logs in terminal running `npm run dev`.

### API Testing

Use cURL or Postman:

```bash
# Test transcription
curl -X POST http://localhost:3000/api/transcribe \
  -F "file=@audio.webm" \
  -F "model=whisper-1"

# Test chat
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello"}'

# Test TTS
curl -X POST http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world"}' \
  -o output.mp3
```

## Performance Profiling

### Next.js Analytics

Built-in to dev mode. View metrics in terminal.

### Chrome DevTools Performance

1. Open DevTools → Performance tab
2. Record during user interaction
3. Analyze flame chart and bottlenecks

### Bundle Analysis

```bash
# Install analyzer
npm install --save-dev @next/bundle-analyzer

# Run with analysis
ANALYZE=true npm run build
```

Opens bundle size report in browser.

## Code Style

### TypeScript

- Use strict mode (already enabled)
- Type all props and return values
- Avoid `any` type
- Use interfaces for objects

### React

- Use functional components with hooks
- Mark client components with `'use client'`
- Keep components small and focused
- Memoize expensive computations

### Formatting

Uses ESLint. Run before committing:

```bash
npm run lint
```

## Git Workflow

### Branch Naming

- Feature: `feature/description`
- Bug: `fix/description`
- Release: `release/v1.0.0`

### Commit Messages

```
feat: Add audio capture feature
fix: Resolve transcription timeout
docs: Update deployment guide
test: Add audio capture unit tests
refactor: Simplify voiceBot hook
```

### Before Pushing

```bash
git pull origin main       # Get latest changes
npm run lint              # Check code style
npm run build             # Verify build
git push origin branch    # Push changes
```

### Create Pull Request

1. Push to your branch
2. Go to GitHub repo
3. Click "Compare & Pull Request"
4. Write description
5. Request review
6. Merge after approval

## Troubleshooting

### "Cannot find module" errors

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Port 3000 already in use

```bash
# Kill process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Environment variables not loading

- Restart dev server: `npm run dev`
- Check `.env.local` exists and has all required variables
- Use `console.log(process.env.OPENAI_API_KEY)` to debug

### Jitsi SDK not loading

- Check browser console for CORS errors
- Verify `https://jitsi.litsuite.app/external_api.js` is accessible
- Try in incognito mode to rule out cache issues

### Type errors in IDE

- Run `npm run build` to see full errors
- Reload TypeScript server in VS Code (Cmd+Shift+P → "TypeScript: Reload")

## Performance Tips

### Optimize Images

Always provide width/height for images:
```typescript
<img src="..." width={800} height={600} alt="..." />
```

### Code Splitting

Next.js auto-splits at route level. For components:
```typescript
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />,
});
```

### Caching

Set appropriate headers in API routes:
```typescript
return NextResponse.json(data, {
  headers: { 'Cache-Control': 'public, max-age=3600' },
});
```

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Jitsi SDK](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-web)
- [OpenAI API](https://platform.openai.com/docs)
- [ElevenLabs API](https://elevenlabs.io/docs)

---

Happy coding! 🚀
