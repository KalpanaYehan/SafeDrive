#!/bin/bash

echo "Setting up SafeDrive Alert..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Start Expo development server
echo "Starting Expo development server..."
echo "Scan the QR code with Expo Go app on your phone"
echo ""

npx expo start
