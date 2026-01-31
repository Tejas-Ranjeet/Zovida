#!/bin/bash
# Zovida Backend Deployment Script
# This script deploys the backend to Google Cloud Run with optimized settings

echo "🚀 Starting deployment to Google Cloud Run..."

# Set deployment parameters
SERVICE_NAME="zovida-backend"
REGION="us-central1"
MEMORY="1Gi"  # Increased memory for ML/Pandas
TIMEOUT="300" # Increased timeout (5 mins) for startup
SOURCE_DIR="backend"

# Run the deployment command
gcloud run deploy $SERVICE_NAME \
  --source $SOURCE_DIR \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --memory $MEMORY \
  --timeout $TIMEOUT

echo "✅ Deployment command executed."
