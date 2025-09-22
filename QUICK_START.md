# 🚀 PulseOne - Quick Start Guide

## For Fresh Ubuntu System

### 1️⃣ Copy Files
Copy the entire `pulseone` folder to your new Ubuntu system.

### 2️⃣ Run Setup (One-time only)
```bash
cd pulseone/
chmod +x *.sh
./setup-ubuntu.sh
```
**Then logout and login again!**

### 3️⃣ Deploy Application
```bash
# Development Mode
./deploy-pulseone.sh

# OR Production Mode  
./deploy-production.sh
```

### 4️⃣ Access Application
- **Development**: http://localhost:3000
- **Production**: http://localhost

## That's it! 🎉

Your PulseOne ISP network monitoring application is now running with:
- Real-time device monitoring
- Add/Remove devices
- Individual refresh buttons
- CSV reports
- Toast notifications

## Need Help?
Check `DEPLOYMENT_GUIDE.md` for detailed instructions.
