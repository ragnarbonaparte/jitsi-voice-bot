# Deployment Guide

Complete guide to deploy Jitsi Voice Bot to VPS at `46.62.133.237`.

## Prerequisites

- SSH access to VPS (`ssh -i ~/.ssh/hetzner_vps root@46.62.133.237`)
- Docker and Docker Compose installed
- GitHub token with write access (already configured)
- Environment variables ready

## Quick Deploy (Automated)

### 1. SSH into VPS

```bash
ssh -i ~/.ssh/hetzner_vps root@46.62.133.237
```

Password: `PVUgxjnbKLtx` (if SSH key fails)

### 2. Setup Application Directory

```bash
mkdir -p /opt/jitsi-voice-bot
cd /opt/jitsi-voice-bot

# Clone repository
git clone https://github.com/ragnarbonaparte/jitsi-voice-bot.git .

# Create environment file
cp .env.example .env
nano .env  # Add your API keys
```

### 3. Configure Environment Variables

Edit `/opt/jitsi-voice-bot/.env`:

```env
# OpenAI Whisper - Get key from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-...

# ElevenLabs TTS - Get key from https://elevenlabs.io/api/keys
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# OpenClaw Integration
OPENCLAW_API_URL=http://localhost:8000

# Environment
NODE_ENV=production
```

**Note:** Store actual API keys in GitHub Secrets, not in code or documentation.

### 4. Install Systemd Service

```bash
sudo cp systemd/jitsi-voice-bot.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable jitsi-voice-bot
sudo systemctl start jitsi-voice-bot
```

### 5. Verify Deployment

```bash
# Check service status
sudo systemctl status jitsi-voice-bot

# View logs
sudo journalctl -u jitsi-voice-bot -f

# Test HTTP endpoint
curl http://localhost:3000

# Verify Docker container
docker ps | grep jitsi-voice-bot
```

## Manual Deployment Steps

### 1. Install Docker (if not installed)

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker root
```

### 2. Build and Run

```bash
cd /opt/jitsi-voice-bot

# Build image
docker build -t jitsi-voice-bot:latest .

# Run with Docker Compose
docker-compose up -d
```

### 3. Configure Nginx Reverse Proxy (Optional)

Create `/etc/nginx/sites-available/jitsi-voice-bot`:

```nginx
server {
    listen 80;
    server_name jitsi-voice-bot.example.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/jitsi-voice-bot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## GitHub Actions Setup

### 1. Add GitHub Secrets

Go to: `https://github.com/ragnarbonaparte/jitsi-voice-bot/settings/secrets/actions`

Add these secrets:
- `VPS_HOST`: `46.62.133.237`
- `VPS_USER`: `root`
- `VPS_SSH_KEY`: (contents of `/root/.openclaw/workspace/ssh/hetzner_vps`)
- `VPS_PORT`: `22`

### 2. Trigger Deployment

On push to `main` branch:
```bash
git push origin main
```

GitHub Actions will:
1. Build Docker image
2. Push to GitHub Container Registry
3. SSH into VPS
4. Pull and restart service

## Monitoring

### View Logs

```bash
# Real-time logs
sudo journalctl -u jitsi-voice-bot -f

# Last 50 lines
sudo journalctl -u jitsi-voice-bot -n 50

# Docker logs
docker logs -f jitsi-voice-bot
```

### Health Checks

```bash
# API health
curl http://localhost:3000

# Transcription API
curl -X POST http://localhost:3000/api/transcribe \
  -F "file=@test.webm" \
  -F "model=whisper-1"

# TTS API
curl -X POST http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world"}' \
  -o test.mp3
```

## Troubleshooting

### Service won't start

```bash
# Check service status
sudo systemctl status jitsi-voice-bot

# Check system logs
sudo journalctl -xe

# Test Docker manually
docker run -p 3000:3000 jitsi-voice-bot:latest
```

### Out of memory

```bash
# Check memory usage
docker stats

# Limit container memory in docker-compose.yml
services:
  app:
    mem_limit: 512m
    memswap_limit: 512m
```

### Port already in use

```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

## Rollback

If deployment fails, roll back to previous version:

```bash
cd /opt/jitsi-voice-bot
git revert HEAD
git push origin main

# Or manually restart old container
docker-compose down
docker-compose up -d  # Uses previous image
```

## Updating

To update to latest version:

```bash
cd /opt/jitsi-voice-bot
git pull origin main
docker-compose down
docker-compose pull
docker-compose up -d
```

## Performance Tuning

### Increase Node worker threads

In `docker-compose.yml`:
```yaml
environment:
  - NODE_OPTIONS=--max-old-space-size=1024
```

### Enable compression

Already configured in Next.js, but ensure:
```javascript
// next.config.js
compress: true
```

### Cache strategies

Adjust in headers:
```typescript
// app/layout.tsx
headers: {
  'Cache-Control': 'public, max-age=3600',
}
```

## Security

### Firewall Rules

```bash
# Only allow HTTP/HTTPS
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### SSL/TLS (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

## Maintenance

### Backup

```bash
# Backup application data
tar -czf /backup/jitsi-voice-bot-$(date +%Y%m%d).tar.gz /opt/jitsi-voice-bot

# Backup environment file separately
sudo cp /opt/jitsi-voice-bot/.env /backup/jitsi-voice-bot.env.bak
```

### Cleanup

```bash
# Remove old Docker images
docker image prune -a

# Remove unused containers
docker container prune

# Remove unused volumes
docker volume prune
```

---

For more help, check [README.md](./README.md) or open an issue on GitHub.
