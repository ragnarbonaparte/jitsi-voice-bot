# Jitsi Voice Bot 🎤

Real-time voice conversations with AI using Jitsi WebRTC, OpenAI Whisper, and ElevenLabs TTS.

## Features

- **Real-time Voice**: WebRTC audio streaming via Jitsi
- **Auto-Transcription**: OpenAI Whisper API converts speech to text
- **AI Responses**: Integrated with OpenClaw for intelligent replies
- **Text-to-Speech**: ElevenLabs TTS for natural voice responses
- **Clean UI**: Simple join → converse workflow
- **Production Ready**: Docker, GitHub Actions, systemd deployment

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **WebRTC**: Jitsi Meet SDK
- **Transcription**: OpenAI Whisper API
- **AI**: OpenClaw (or custom LLM)
- **TTS**: ElevenLabs API
- **Deployment**: Docker, GitHub Actions, VPS

## Quick Start

### Prerequisites

- Node.js 22+
- Docker & Docker Compose
- Environment variables (see `.env.example`)

### Local Development

```bash
# Clone the repo
git clone https://github.com/yourusername/jitsi-voice-bot.git
cd jitsi-voice-bot

# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Edit .env.local with your API keys

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Docker

```bash
# Build image
docker build -t jitsi-voice-bot:latest .

# Run container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=sk-... \
  -e ELEVENLABS_API_KEY=sk_... \
  jitsi-voice-bot:latest
```

Or use `docker-compose`:

```bash
# Copy environment file
cp .env.example .env

# Edit .env with your credentials
nano .env

# Start services
docker-compose up -d
```

## Environment Variables

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-...

# ElevenLabs Configuration
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Default: Rachel

# OpenClaw Integration
OPENCLAW_API_URL=http://localhost:8000

# Node Environment
NODE_ENV=production
```

## Deployment

### VPS Deployment (46.62.133.237)

1. **SSH into VPS**:
   ```bash
   ssh -i ~/.ssh/hetzner_vps root@46.62.133.237
   ```

2. **Setup application**:
   ```bash
   mkdir -p /opt/jitsi-voice-bot
   cd /opt/jitsi-voice-bot
   git clone https://github.com/yourusername/jitsi-voice-bot.git .
   cp .env.example .env
   # Edit .env with production credentials
   nano .env
   ```

3. **Install systemd service**:
   ```bash
   cp systemd/jitsi-voice-bot.service /etc/systemd/system/
   systemctl daemon-reload
   systemctl enable jitsi-voice-bot
   systemctl start jitsi-voice-bot
   ```

4. **Verify deployment**:
   ```bash
   systemctl status jitsi-voice-bot
   docker ps | grep jitsi-voice-bot
   curl http://localhost:3000
   ```

### GitHub Actions

The workflow automatically:
1. Builds Docker image on push to `main`/`develop`
2. Pushes to GitHub Container Registry
3. Deploys to VPS via SSH

**Required GitHub Secrets**:
- `VPS_HOST`: 46.62.133.237
- `VPS_USER`: root
- `VPS_SSH_KEY`: Private SSH key
- `VPS_PORT`: 22

## API Endpoints

### POST `/api/transcribe`
Transcribe audio to text using OpenAI Whisper.

```bash
curl -X POST http://localhost:3000/api/transcribe \
  -F "file=@audio.webm" \
  -F "model=whisper-1" \
  -F "language=en"
```

Response:
```json
{
  "text": "Hello, how are you?"
}
```

### POST `/api/chat`
Get AI response to a message.

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, how are you?"}'
```

Response:
```json
{
  "response": "I'm doing well, thanks for asking!"
}
```

### POST `/api/tts`
Convert text to speech using ElevenLabs.

```bash
curl -X POST http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world"}' \
  -o speech.mp3
```

Response: MP3 audio stream

## Architecture

```
┌─────────────────────┐
│   Web Browser       │
│  (Next.js Client)   │
└──────────┬──────────┘
           │
           │ WebRTC
           ▼
┌─────────────────────┐
│   Jitsi Server      │
│ jitsi.litsuite.app  │
└──────────┬──────────┘
           │
           │ Audio Stream
           ▼
┌─────────────────────┐
│  Next.js Backend    │
│  (API Routes)       │
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    │             │
    ▼             ▼
┌─────────┐  ┌──────────────┐
│ Whisper │  │  OpenClaw    │
│  (STT)  │  │    (AI)      │
└────┬────┘  └──────┬───────┘
     │               │
     └───────┬───────┘
             │
             ▼
       ┌────────────┐
       │ ElevenLabs │
       │    (TTS)   │
       └────────────┘
             │
             ▼
       ┌────────────┐
       │ Browser    │
       │ (Playback) │
       └────────────┘
```

## Development

### Project Structure

```
jitsi-voice-bot/
├── app/                   # Next.js app directory
│   ├── api/              # API routes
│   │   ├── transcribe/
│   │   ├── chat/
│   │   └── tts/
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/
│   └── JitsiMeet.tsx     # Jitsi integration
├── lib/
│   ├── audioCapture.ts   # Audio capture logic
│   └── voiceBot.ts       # Voice bot orchestration
├── .github/workflows/
│   └── deploy.yml        # GitHub Actions
├── systemd/
│   └── jitsi-voice-bot.service
├── Dockerfile
├── docker-compose.yml
├── next.config.js
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

### Running Tests

```bash
npm run lint
npm run build
```

## Troubleshooting

### "Jitsi API not loaded"
- Ensure Jitsi domain is accessible: `https://jitsi.litsuite.app/external_api.js`
- Check browser console for CORS errors

### No audio capture
- Check microphone permissions in browser
- Verify Jitsi connection is established
- Check browser's audio input settings

### Transcription fails
- Verify `OPENAI_API_KEY` is correct
- Check OpenAI API quota and billing
- Ensure audio format is supported (WebM/MP3)

### TTS not playing
- Verify `ELEVENLABS_API_KEY` is correct
- Check ElevenLabs API quota
- Verify audio HTML element exists in DOM

## Security

- API keys stored in environment variables
- No secrets in code or git history
- Use `.env` for local development
- Use GitHub Secrets for CI/CD
- Use systemd user isolation in production

## Performance

- Audio streaming: 128 kbps (configurable)
- Transcription batch: 1-second chunks
- TTS response time: ~500ms
- Total latency: ~1-2 seconds (network dependent)

## License

MIT

## Support

For issues, feature requests, or contributions, please open an issue on GitHub.

---

Built with ❤️ using Jitsi, Next.js, and AI
