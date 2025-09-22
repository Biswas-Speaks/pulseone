#!/bin/bash

echo "🚀 PulseOne - Fresh Ubuntu Setup Script"
echo "======================================="

# Update system
echo "📦 Updating Ubuntu system..."
sudo apt update && sudo apt upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Add user to docker group
echo "👤 Adding user to docker group..."
sudo usermod -aG docker $USER

# Install additional tools
echo "🛠️ Installing additional tools..."
sudo apt install -y git curl wget unzip

# Set timezone to Kolkata
echo "🕐 Setting timezone to Asia/Kolkata..."
sudo timedatectl set-timezone Asia/Kolkata
sudo timedatectl set-ntp true

echo "✅ Ubuntu setup complete!"
echo ""
echo "⚠️  IMPORTANT: Please logout and login again (or reboot) to apply docker group changes"
echo "Then run: ./deploy-pulseone.sh"
