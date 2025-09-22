#!/bin/bash

echo "🚀 Deploying PulseOne in Production Mode"
echo "========================================"

# Check Docker
if ! docker --version > /dev/null 2>&1; then
    echo "❌ Docker is not installed. Run ./setup-ubuntu.sh first"
    exit 1
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker compose -f docker-compose.prod.yml down 2>/dev/null || true
docker compose down 2>/dev/null || true

# Build and start production containers
echo "🔨 Building production containers..."
docker compose -f docker-compose.prod.yml up --build -d

# Wait for services
echo "⏳ Waiting for services to start..."
sleep 20

# Check status
echo "✅ Checking service status..."
docker compose -f docker-compose.prod.yml ps

# Test deployment
echo "🧪 Testing production deployment..."
if curl -s http://localhost > /dev/null; then
    echo "✅ Production app is accessible at http://localhost"
else
    echo "❌ Production app is not accessible"
fi

echo ""
echo "🎉 Production deployment complete!"
echo "🌐 Access your application at: http://localhost"
echo ""
echo "📋 Production commands:"
echo "  View logs: docker compose -f docker-compose.prod.yml logs"
echo "  Stop app: docker compose -f docker-compose.prod.yml down"
echo "  Restart: docker compose -f docker-compose.prod.yml restart"
