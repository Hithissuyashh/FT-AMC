# Deployment Guide
## Production Deployment (Linux Server)
### 1. Build and Deploy with Docker Compose
\\\ash
# Clone repository
git clone <your-repo-url>
cd FT-AMC
# Build images
docker compose build
# Start services
docker compose up -d
# Check status
docker compose ps
docker compose logs -f
\\\
### 2. Environment Variables
Create \.env\ file:
\\\
BACKEND_PORT=8000
UI_PORT=3000
FT_AMC_BINARY_PATH=/app/ft_amc
\\\
### 3. Health Checks
\\\ash
# Backend health
curl http://localhost:8000/health
# UI health
curl http://localhost:3000
# Check logs
docker compose logs backend
docker compose logs ui
\\\
## Windows/WSL2 Development Setup
See README.md Option 2 for hybrid deployment instructions.
## Monitoring
Access Prometheus metrics at: \http://localhost:8000/metrics\ (if implemented)
## Backup
Important directories to backup:
- \/logs\ - Mission logs
- \/config\ - Configuration files
- \/data\ - Telemetry data
