#!/bin/bash

echo "🚀 Deploying PulseOne..."

# Stop existing containers
echo "📦 Stopping existing containers..."
docker compose down

# Build and start production containers
echo "🔨 Building and starting production containers..."
docker compose -f docker-compose.prod.yml up --build -d

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
echo "✅ Checking service status..."
docker compose -f docker-compose.prod.yml ps

echo "🎉 Deployment complete!"
echo "📱 Frontend: http://localhost"
echo "🔧 Backend API: http://localhost/api"

# Test the deployment
echo "🧪 Testing deployment..."
if curl -s http://localhost > /dev/null; then
    echo "✅ Frontend is accessible"
else
    echo "❌ Frontend is not accessible"
fi

if curl -s http://localhost/api/devices > /dev/null; then
    echo "✅ Backend API is accessible"
else
    echo "❌ Backend API is not accessible"
fi
