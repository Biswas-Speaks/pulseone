#!/bin/bash

echo "🔍 PulseOne System Requirements Check"
echo "===================================="

# Check Ubuntu version
echo "📋 System Information:"
lsb_release -a 2>/dev/null | grep -E "(Description|Release)"
echo "Architecture: $(uname -m)"
echo "Kernel: $(uname -r)"
echo ""

# Check available space
echo "💾 Disk Space:"
df -h / | tail -1 | awk '{print "Available: " $4 " / " $2}'
echo ""

# Check memory
echo "🧠 Memory:"
free -h | grep Mem | awk '{print "Available: " $7 " / " $2}'
echo ""

# Check Docker
echo "🐳 Docker Status:"
if command -v docker &> /dev/null; then
    echo "✅ Docker installed: $(docker --version)"
    if docker ps &> /dev/null; then
        echo "✅ Docker service running"
    else
        echo "❌ Docker service not running"
    fi
else
    echo "❌ Docker not installed"
fi
echo ""

# Check Docker Compose
echo "📦 Docker Compose Status:"
if docker compose version &> /dev/null; then
    echo "✅ Docker Compose available: $(docker compose version --short)"
else
    echo "❌ Docker Compose not available"
fi
echo ""

# Check ports
echo "🌐 Port Availability:"
if netstat -tuln 2>/dev/null | grep -q ":3000 "; then
    echo "❌ Port 3000 is in use"
else
    echo "✅ Port 3000 is available"
fi

if netstat -tuln 2>/dev/null | grep -q ":8000 "; then
    echo "❌ Port 8000 is in use"
else
    echo "✅ Port 8000 is available"
fi

if netstat -tuln 2>/dev/null | grep -q ":80 "; then
    echo "❌ Port 80 is in use"
else
    echo "✅ Port 80 is available"
fi
echo ""

# Check internet connectivity
echo "🌍 Internet Connectivity:"
if ping -c 1 google.com &> /dev/null; then
    echo "✅ Internet connection available"
else
    echo "❌ No internet connection"
fi
echo ""

echo "📋 Recommendations:"
echo "- Minimum 2GB RAM recommended"
echo "- At least 5GB free disk space"
echo "- Ubuntu 20.04+ recommended"
echo "- Stable internet connection required"
