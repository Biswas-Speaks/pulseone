# PulseOne - Complete Deployment Guide for Fresh Ubuntu

## 📋 Prerequisites
- Fresh Ubuntu 20.04+ system
- Internet connection
- sudo privileges

## 🚀 Step-by-Step Deployment

### Step 1: Copy PulseOne Folder
```bash
# Copy the entire pulseone folder to your new Ubuntu system
# You can use scp, rsync, or any file transfer method
scp -r pulseone/ user@new-server:/home/user/
```

### Step 2: Navigate to PulseOne Directory
```bash
cd pulseone/
```

### Step 3: Make Scripts Executable
```bash
chmod +x *.sh
```

### Step 4: Setup Fresh Ubuntu System
```bash
./setup-ubuntu.sh
```
**This script will:**
- Update Ubuntu system
- Install Docker and Docker Compose
- Install additional tools (git, curl, wget)
- Add user to docker group
- Set timezone to Asia/Kolkata

### Step 5: Logout and Login Again
```bash
# IMPORTANT: Logout and login again to apply docker group changes
logout
# Or reboot the system
sudo reboot
```

### Step 6: Deploy PulseOne Application

#### For Development Mode:
```bash
./deploy-pulseone.sh
```
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

#### For Production Mode:
```bash
./deploy-production.sh
```
- Application: http://localhost

## 🛠️ Manual Commands (Alternative)

If you prefer manual setup:

### Install Docker:
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin
sudo usermod -aG docker $USER
```

### Deploy Application:
```bash
# Development
docker compose up --build -d

# Production
docker compose -f docker-compose.prod.yml up --build -d
```

## 📊 Verify Deployment

### Check Container Status:
```bash
docker compose ps
```

### View Logs:
```bash
# All services
docker compose logs

# Specific service
docker compose logs backend
docker compose logs frontend
```

### Test API:
```bash
# Test backend
curl http://localhost:8000/devices

# Test frontend
curl http://localhost:3000
```

## 🔧 Management Commands

### Stop Application:
```bash
docker compose down
```

### Restart Application:
```bash
docker compose restart
```

### Update Application:
```bash
docker compose down
docker compose up --build -d
```

### View Real-time Logs:
```bash
docker compose logs -f
```

### Reset Database:
```bash
docker compose down -v
docker compose up --build -d
```

## 🌐 Network Configuration

### For External Access:
If you want to access from other machines, update docker-compose.yml:
```yaml
services:
  frontend:
    ports:
      - "0.0.0.0:3000:3000"  # Allow external access
  backend:
    ports:
      - "0.0.0.0:8000:8000"  # Allow external access
```

### Firewall Configuration:
```bash
# Allow ports through firewall
sudo ufw allow 3000
sudo ufw allow 8000
sudo ufw enable
```

## 🚨 Troubleshooting

### Docker Permission Issues:
```bash
sudo usermod -aG docker $USER
# Logout and login again
```

### Port Already in Use:
```bash
# Check what's using the port
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :8000

# Kill process if needed
sudo kill -9 <PID>
```

### Container Build Issues:
```bash
# Clean Docker cache
docker system prune -a
docker compose up --build --force-recreate -d
```

### Database Issues:
```bash
# Reset database
docker compose down -v
docker volume prune
docker compose up --build -d
```

## 📱 Application Features

Once deployed, your PulseOne application will have:
- ✅ Real-time network device monitoring
- ✅ Add/Remove devices with toast notifications
- ✅ Individual device refresh buttons
- ✅ Global refresh functionality
- ✅ CSV report downloads
- ✅ WebSocket real-time updates
- ✅ Search and filter devices
- ✅ ISP network monitoring dashboard

## 🔐 Security Notes

For production deployment:
- Change default ports if needed
- Set up SSL/TLS certificates
- Configure proper firewall rules
- Use environment variables for sensitive data
- Regular backups of database

## 📞 Support

If you encounter issues:
1. Check container logs: `docker compose logs`
2. Verify all containers are running: `docker compose ps`
3. Test network connectivity
4. Check firewall settings
