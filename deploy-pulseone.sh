#!/bin/bash

echo "🚀 Deploying PulseOne Application"
echo "================================="

# Check if Docker is running
if ! docker --version > /dev/null 2>&1; then
    echo "❌ Docker is not installed or not running"
    echo "Please run ./setup-ubuntu.sh first"
    exit 1
fi

# Check if user is in docker group
if ! groups $USER | grep -q docker; then
    echo "❌ User is not in docker group"
    echo "Please logout and login again, then run this script"
    exit 1
fi

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker compose down 2>/dev/null || true

# Build and start the application
echo "🔨 Building and starting PulseOne..."
docker compose up --build -d

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 15

# Check if containers are running
echo "✅ Checking service status..."
docker compose ps

# Test the deployment
echo "🧪 Testing deployment..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Frontend is accessible at http://localhost:3000"
else
    echo "❌ Frontend is not accessible"
fi

if curl -s http://localhost:8000/devices > /dev/null; then
    echo "✅ Backend API is accessible at http://localhost:8000"
else
    echo "❌ Backend API is not accessible"
fi

echo ""
echo "🎉 PulseOne deployment complete!"
echo "📱 Access your application at: http://localhost:3000"
echo "🔧 API documentation at: http://localhost:8000/docs"
echo ""
echo "📋 Useful commands:"
echo "  View logs: docker compose logs"
echo "  Stop app: docker compose down"
echo "  Restart: docker compose restart"
