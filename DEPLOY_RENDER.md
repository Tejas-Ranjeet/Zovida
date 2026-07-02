# Easy Deployment Guide (Render.com)

We recommend using **Render** instead of Google Cloud Run for a simpler, developer-friendly experience.

## Why Render?
- **Easier Setup:** No complex IAM permissions or CLI tools needed.
- **Auto-Deploys:** Automatically deploys when you push to GitHub.
- **Free Tier:** Generous free tier for both web services and static sites.
- **Docker Support:** Uses our existing Dockerfile configuration.

## How to Deploy

1. **Push your code to GitHub** (if you haven't already).
2. **Sign up for Render.com** (you can use your GitHub account).
3. **Create a New Blueprint Instance**:
   - Go to your Dashboard.
   - Click **New +** -> **Blueprint**.
   - Connect your GitHub repository (`Zovida-main`).
   - Render will automatically detect the `render.yaml` file.
4. **Approve & Deploy**:
   - Click **Apply**.
   - Render will deploy both the **Backend** (Python) and **Frontend** (React) automatically.

## Configuration

- **Environment Variables**: The `render.yaml` sets up defaults. You can add secrets (like `COSMOS_ENDPOINT`, `STRIPE_KEY`) in the Render Dashboard under "Environment".
- **Database**: By default, this uses a temporary SQLite database. For production, add your **Azure Cosmos DB** credentials in the Render Dashboard environment variables.
