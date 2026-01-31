#!/bin/bash
# Deploy to Google Cloud Run (Asia South 1)
echo "🚀 Deploying Zovida Backend to Google Cloud Run (asia-south1)..."

gcloud run deploy zovida-backend-1 \
  --source backend \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --timeout 600 \
  --concurrency 80 \
  --set-env-vars="ALLOWED_ORIGINS=*"

echo "✅ Deployment command finished."
