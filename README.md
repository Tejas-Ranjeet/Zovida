# Zovida - AI Health Guardian

Zovida is a YC-ready healthcare platform featuring Multi-Prescription Merge, Safety Passports, and a closed-loop Medication Marketplace. It uses AI to analyze drug interactions, normalize prescriptions, and facilitate safe refills.

## Core Features

1.  **Multi-Prescription Merge**: Upload 2-5 prescriptions, OCR extracts meds, normalizes brand names to generics, checks interactions, and creates a "Active Medication List".
2.  **Medication Safety Passport**: A shareable, secure record of active meds with interaction risk analysis. Supports expiring share links and audit logs.
3.  **Admin Verification Portal**: RBAC-protected dashboard for approving doctors/pharmacies and viewing real-time analytics.
4.  **Refill Loop**: Direct refill from Safety Passport with pharmacy stock matching, delivery options, and Stripe payments.
5.  **Privacy & Security**: Granular share controls, access revocation, and sensitive data masking.

## Tech Stack

-   **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Zustand (Persistent Store).
-   **Backend**: FastAPI, Python 3.10+, SQLite (Dev) / Cosmos DB (Prod), Azure Blob Storage (Mocked/Ready).
-   **AI/ML**: Azure AI Vision (OCR), Gemini/Groq (Analysis), Scikit-learn (Interaction Model).
-   **Payments**: Stripe Connect (Mocked/Ready).

## Prerequisites

-   Node.js v18+
-   Python 3.10+
-   SQLite3

## Setup Instructions

### 1. Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```

2.  Create a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```

3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```

4.  Seed the Database (Creates users, products, pharmacy inventory):
    ```bash
    python seed_data.py
    ```
    *Note: This creates `medixai.db` in the project root.*

5.  Run the API Server:
    ```bash
    uvicorn app.main:app --reload --port 8000
    ```
    The API will be available at `http://localhost:8000`. Documentation at `/docs`.

### 2. Frontend Setup

1.  Navigate to the `Zovida-main` directory:
    ```bash
    cd Zovida-main
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    bun install
    ```

3.  Run the Development Server:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:8080` (configured in vite.config.ts).

## Environment Variables

### Backend (`backend/.env`)
Create a `.env` file in `backend/` (optional for local dev as defaults are provided in code, but recommended for keys):
```env
# AI/ML Keys
GROQ_API_KEY=your_groq_key
GEMINI_API_KEY=your_gemini_key
AZURE_VISION_KEY=your_azure_key
AZURE_VISION_ENDPOINT=your_azure_endpoint

# Database
DB_NAME=../medixai.db

# Security
SECRET_KEY=your_jwt_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend (`Zovida-main/.env`)
Create a `.env` file in `Zovida-main/`:
```env
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLIC_KEY=pk_test_placeholder_or_real_key
```

## Demo Accounts

The `seed_data.py` script creates the following accounts (Password for all: `admin123`, `doctor123`, `pharma123`, `patient123` respectively):

| Role | Email | Password | Features Access |
|------|-------|----------|-----------------|
| **Admin** | `admin@zovida.com` | `admin123` | Approvals, Analytics Dashboard, User Management |
| **Doctor** | `doctor@zovida.com` | `doctor123` | Consultations, Patient Reviews |
| **Pharmacist** | `pharma@zovida.com` | `pharma123` | Order Management, Inventory |
| **Patient** | `patient@zovida.com` | `patient123` | Merge Prescriptions, Safety Passport, Refills |

## Running the Full Flow

1.  **Login as Patient**: Upload prescriptions in "Scan" tab.
2.  **Merge**: Create a Merge Session, view Risk Report.
3.  **Passport**: Generate Safety Passport. Share it with a link.
4.  **Refill**: Click "Refill from Passport", select meds, choose delivery, and checkout.
5.  **Admin**: Login as Admin to view Analytics (WAU, Retention, Orders).
