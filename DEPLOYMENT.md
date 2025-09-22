# PulseOne Production Deployment

## Quick Start

### Development Mode
```bash
docker compose up --build -d
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

### Production Mode
```bash
./deploy.sh
# Application: http://localhost
```

Or manually:
```bash
docker compose -f docker-compose.prod.yml up --build -d
```

## Features Fixed

✅ **Add Device**: Now works with proper error handling  
✅ **Remove Device**: Functional with success/error notifications  
✅ **Report Download**: CSV reports download correctly  
✅ **Real-time Updates**: WebSocket connections optimized  
✅ **Production Ready**: Nginx reverse proxy, optimized builds  

## Production Optimizations

- **Backend**: Faster ping timeouts (2s), connection pooling, better error handling
- **Frontend**: Production build with Nginx, API routing through reverse proxy
- **Database**: Connection context managers, proper error handling
- **Monitoring**: Real-time ping checks every 10 seconds
- **Security**: CORS configured, proper error messages

## API Endpoints

- `GET /devices` - List all devices
- `POST /devices` - Add new device
- `DELETE /devices/{id}` - Remove device
- `GET /report` - Download CSV report
- `POST /refresh` - Force refresh all devices
- `WebSocket /ws` - Real-time updates

## Environment Variables

### Development
- `VITE_API_URL=http://localhost:8000`
- `VITE_WS_URL=ws://localhost:8000/ws`

### Production
- API calls routed through Nginx reverse proxy
- WebSocket connections handled by Nginx

## Troubleshooting

### Check container status
```bash
docker compose ps
```

### View logs
```bash
docker compose logs backend
docker compose logs frontend
```

### Reset database
```bash
docker compose down -v
docker compose up --build -d
```
