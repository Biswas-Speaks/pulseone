# PulseOne
**The Network Pulse for ISPs**  
*by Biswas AI Labs*

A full-stack network monitoring web application designed for ISPs to monitor OLT devices, servers, and network nodes with real-time ICMP ping checks.

## Features

- **Real-time Dashboard**: Monitor device status with live updates via WebSockets
- **Device Management**: Add/remove devices dynamically with IP/hostname, description, and device type
- **ICMP Ping Monitoring**: Automated ping checks every 10 seconds showing Up/Down status
- **Response Time Tracking**: Display ping response times in milliseconds
- **Status Indicators**: Green for online, red for offline devices
- **Search & Filter**: Find devices quickly by IP, description, or type
- **SQLite Database**: Persistent storage for device configurations and logs
- **Modern UI**: React + Tailwind CSS + shadcn/ui components

## Quick Start with Docker

```bash
# Clone and navigate to project
cd pulseone

# Start the application
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
```

## Manual Setup

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

## Usage

1. **Add Devices**: Click "Add Device" to register new network equipment
2. **Monitor Status**: View real-time status updates on the dashboard
3. **Search Devices**: Use the search bar to filter devices
4. **View Metrics**: Check response times and last checked timestamps
5. **Remove Devices**: Delete devices using the trash icon

## Device Types Supported

- OLT (Optical Line Terminal)
- Server
- Router
- Switch

## API Endpoints

- `GET /devices` - List all devices
- `POST /devices` - Add new device
- `DELETE /devices/{id}` - Remove device
- `WebSocket /ws` - Real-time updates

## Architecture

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: FastAPI + SQLite + WebSockets
- **Monitoring**: Python subprocess ping utility
- **Deployment**: Docker + Docker Compose

## Development

The application uses WebSockets for real-time updates and performs ICMP ping checks every 10 seconds. The SQLite database stores device configurations and monitoring history.

Built with modern web technologies for ISP network monitoring needs.
