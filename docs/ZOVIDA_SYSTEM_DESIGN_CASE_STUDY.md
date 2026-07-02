# Zovida: System Design and Design Thinking Case Study

## 1. Project Overview

Zovida is an AI-assisted healthcare platform focused on medication safety. The product helps patients upload or enter prescriptions, detect possible drug interactions, create a Medication Safety Passport, consult doctors, order refills from nearby pharmacies, and manage emergency/family support workflows.

Unlike a normal app case study that only explains screens and features, this case study explains the problem from both sides:

- Design thinking: why the product was needed, who it was designed for, what user pain points were solved, and how the experience was shaped.
- System design: how the frontend, backend, database, AI services, payment flow, location services, role-based dashboards, and safety workflows fit together.

## 2. One-Line Product Statement

Zovida is a patient-first medication safety platform that converts fragmented prescriptions into a unified safety record, detects medicine risks using AI, and closes the loop through doctors, pharmacists, refills, SOS, and family support.

## 3. Problem Statement

Patients often receive prescriptions from multiple doctors, clinics, or pharmacies. These prescriptions may use different brand names, unclear handwriting, incomplete dosage details, and disconnected medical records. Because of this, users face several risks:

- They may take duplicate medicines without realizing two brands contain the same generic compound.
- They may combine medicines that interact dangerously.
- Their doctor or pharmacist may not see their complete medication history.
- Refill decisions may happen without proper safety context.
- Elderly patients and caregivers may struggle to manage medicines consistently.

The core challenge was to design a system that can collect prescriptions, understand medicines, identify risks, store a portable medication profile, and connect that profile to real healthcare actions.

## 4. Goals

The product was designed around these goals:

- Help patients understand medication risk in simple language.
- Merge multiple prescriptions into one active medication list.
- Create a shareable Medication Safety Passport.
- Support role-based workflows for patients, doctors, pharmacists, and admins.
- Enable safe refill ordering through a medicine marketplace.
- Provide emergency support through SOS, location, and family contact features.
- Keep the system usable even when some external services are not configured.

## 5. Target Users

### Patient

The patient scans prescriptions, views risk analysis, manages reminders, shares their safety passport, orders medicines, and accesses SOS support.

### Doctor

The doctor reviews patient medication history, safety risks, consultations, AI-assisted notes, and patient trends.

### Pharmacist

The pharmacist manages pharmacy orders, inventory, refill requests, delivery status, and prescription verification.

### Admin

The admin verifies doctors and pharmacies, manages users, views analytics, and monitors platform operations.

### Caregiver or Family Member

The caregiver can help monitor medicines, emergency contacts, location access, and patient support.

## 6. Design Thinking Process

### Empathize

The healthcare problem is not only technical. It is emotional and practical. Users may be anxious, elderly, busy, or unfamiliar with medical terminology. The product therefore needed to support:

- Low-friction prescription upload.
- Manual entry when OCR is not enough.
- Simple explanations beside medical analysis.
- Clear risk levels instead of dense clinical reports.
- Family support and emergency actions.
- Trust-building through doctors, pharmacists, and audit logs.

### Define

The main user problem was defined as:

> Patients need a simple and trusted way to understand whether their medicines are safe together, because prescriptions are fragmented across doctors, pharmacies, and time.

The system problem was defined as:

> The platform needs to ingest unstructured prescription data, normalize it into structured medication records, analyze safety risks, store a shareable record, and connect that record to refill and consultation workflows.

### Ideate

Several solution ideas were combined:

- Prescription scanning using OCR.
- AI-based medication extraction and interaction analysis.
- Multi-prescription merge sessions.
- Medication Safety Passport as a portable health record.
- Refill flow connected to pharmacy inventory.
- Doctor and pharmacist dashboards for professional review.
- Admin verification to avoid untrusted healthcare providers.
- SOS and family features for high-risk moments.

### Prototype

The prototype was implemented as a full-stack application:

- Frontend: React, TypeScript, Vite, Tailwind CSS, shadcn/ui.
- State and data: Zustand, React Query, typed API endpoint registry.
- Backend: FastAPI with modular routers.
- Storage: SQLite for local development with Cosmos DB support for cloud persistence.
- AI: Groq and Gemini integration with offline fallback behavior.
- OCR: Azure AI Vision-ready prescription text extraction.
- Payments: Stripe-ready payment intent flow.
- Deployment: Render/Cloud Run/Vercel-ready configuration.

### Test and Iterate

The project includes test files for authentication, RBAC, marketplace, payment, prescription, database, admin, and formatting flows. The backend also includes fallback behavior for missing external AI or cloud services so local testing remains possible.

## 7. Product Scope

### In Scope

- User authentication using email/password, OTP, and Google login support.
- Role-based patient, doctor, pharmacist, and admin experiences.
- Prescription upload and manual medicine entry.
- OCR and AI-supported medicine extraction.
- Multi-prescription merge sessions.
- Interaction and risk analysis.
- Safety Passport creation, sharing, revocation, and audit logs.
- Marketplace product search, cart, checkout, pharmacy assignment, and order history.
- Refill from passport.
- Reminders, family support, SOS alerts, location search, community, alerts, and translation.

### Out of Scope or Future Production Work

- Full clinical validation of AI outputs.
- Real-world pharmacy integrations.
- Real payment settlement and refunds.
- EHR/ABDM integration.
- Full production-grade observability.
- Advanced prescription fraud detection.

## 8. High-Level Architecture

```mermaid
flowchart LR
    U[Patient / Doctor / Pharmacist / Admin] --> FE[React + TypeScript Frontend]
    FE --> API[FastAPI Backend]
    API --> DB[(SQLite Local DB)]
    API --> COSMOS[(Azure Cosmos DB)]
    API --> OCR[Azure Vision OCR]
    API --> AI[Groq / Gemini AI]
    API --> PAY[Stripe Payment Service]
    API --> SMS[Twilio OTP / WhatsApp]
    API --> LOC[Location / Geocoding Service]
    API --> FILES[Uploads Storage]
```

The frontend provides role-specific screens and calls the backend through a centralized API layer. The backend exposes modular routers for auth, prescriptions, merge, passport, marketplace, doctor, pharmacist, admin, payments, analytics, SOS, family, reminders, and location. SQLite is used for local development and fallback storage, while Cosmos DB is used for cloud-friendly persistence for users, passports, OTPs, and sessions.

## 9. Frontend Architecture

The frontend lives in `Zovida-main/` and is built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui.

Main frontend responsibilities:

- Route users to the correct surface based on role and workflow.
- Provide patient pages such as scan, results, passport, refill, SOS, family, profile, history, timeline, community, and marketplace.
- Provide doctor dashboard routes for consultations, patients, payments, and settings.
- Provide pharmacist dashboard routes for inventory, orders, requests, payments, and settings.
- Provide admin dashboard routes for approvals, users, and analytics.
- Use React Query for server data coordination.
- Use Zustand stores for user, cart, scan, location, appointment, and reminder state.
- Keep backend URLs centralized in `src/lib/api.ts`.

Important frontend flows:

- `/scan`: upload or enter prescription data.
- `/results`: view medication risk results.
- `/passport/:id`: view medication safety passport.
- `/refill/:id`: refill medicines from a safety passport.
- `/marketplace`: browse and order medicines.
- `/doctor/dashboard`: doctor workflow.
- `/pharmacy/dashboard`: pharmacist workflow.
- `/admin/dashboard`: admin workflow.

## 10. Backend Architecture

The backend lives in `backend/` and is built with FastAPI.

The backend is divided into domain routers:

- `auth`: login, registration, OTP, Google authentication.
- `prescriptions`: upload, scan, manual entry, medication timeline.
- `merge`: multi-prescription sessions and risk computation.
- `passport`: save, retrieve, share, revoke, audit safety passports.
- `marketplace`: products, search, cart, checkout, order history, pharmacy routing.
- `refill`: refill from passport.
- `payments`: payment intent flow.
- `doctor`: doctor dashboards and AI scribe.
- `pharmacist`: inventory, order, and pharmacy dashboard flows.
- `admin`: user verification and admin management.
- `analytics`: operational views.
- `sos`, `family`, `reminders`, `community`, `alerts`, `translate`, `location`, `consultation`.

The FastAPI app dynamically loads routers and registers them under `/api`, which keeps the backend modular and easier to extend.

## 11. Core Data Model

The SQLite schema includes the following main tables:

- `users`: patients, doctors, pharmacies, admins, profile, role, verification status, location.
- `history`: medicine interaction history.
- `reminders`: medicine reminder schedule.
- `family`: family/caregiver contacts and permissions.
- `passports`: medication safety passport data.
- `passport_shares`: share tokens, expiry, revocation, masking, view count.
- `audit_logs`: record access to sensitive passport resources.
- `sos_alerts`: emergency alert records.
- `medication_visits`: grouped medication visits.
- `user_medications`: medicines attached to visits.
- `consultations`: doctor-patient consultation records.
- `refill_requests`: pharmacist refill workflow.
- `doctor_reviews`: doctor review of patient safety passport.
- `pharmacist_reviews`: pharmacist review records.
- `products`: medicine marketplace catalog.
- `pharmacy_inventory`: product stock by pharmacy.
- `carts` and `cart_items`: shopping cart.
- `orders` and `order_items`: medicine order lifecycle.
- `merge_sessions`, `merge_session_items`, `merged_med_lists`, `merged_med_items`: multi-prescription merge workflow.
- `otps`: OTP authentication.
- `community_posts`, `medication_buddies`, `health_alerts`: community and alert features.

## 12. Core User Flow: Multi-Prescription Safety Analysis

```mermaid
sequenceDiagram
    actor Patient
    participant FE as Frontend
    participant API as FastAPI
    participant OCR as OCR Service
    participant AI as AI Service
    participant DB as Database

    Patient->>FE: Upload prescriptions
    FE->>API: Create merge session
    API->>DB: Store merge session
    FE->>API: Add prescription file
    API->>OCR: Extract prescription text
    API->>DB: Store extracted text
    FE->>API: Compute risk
    API->>AI: Analyze medicines and interactions
    AI-->>API: Structured risk report
    API->>DB: Save merged medicine list
    API-->>FE: Risk score and report
    FE-->>Patient: Show results and recommendations
```

This flow solves the core product problem: multiple prescriptions become one active medication list with understandable risk analysis.

## 13. Core User Flow: Safety Passport Sharing

```mermaid
sequenceDiagram
    actor Patient
    actor Doctor
    participant FE as Frontend
    participant API as FastAPI
    participant DB as Database
    participant COS as Cosmos DB

    Patient->>FE: Create Safety Passport
    FE->>API: Save passport
    API->>COS: Save cloud passport
    API->>DB: Save local fallback
    Patient->>FE: Generate share link
    FE->>API: Create share token
    API->>DB: Store expiry and masking controls
    Doctor->>API: Open shared passport
    API->>DB: Validate token
    API->>DB: Write audit log
    API-->>Doctor: Return passport view
```

The share system includes expiry, revocation, masking, view counts, and audit logging. This is important because medication records are sensitive health data.

## 14. Core User Flow: Marketplace and Refill Loop

```mermaid
flowchart TD
    A[Patient views passport] --> B[Select refill]
    B --> C[Fetch medicines from passport]
    C --> D[Search products and availability]
    D --> E[Choose items and delivery option]
    E --> F[Create payment intent]
    F --> G[Checkout]
    G --> H[Assign best pharmacy]
    H --> I[Create order]
    I --> J[Update inventory]
    J --> K[Pharmacist dashboard]
```

The refill loop is the commercial and safety closure of the platform. Instead of only warning users, the system helps them safely act on their medication needs.

## 15. Pharmacy Assignment Logic

The marketplace includes a pharmacy routing approach:

- Find approved pharmacies.
- Use user and pharmacy latitude/longitude.
- Filter pharmacies within a nearby delivery radius.
- Check whether each pharmacy has enough stock.
- Score pharmacies using stock availability and distance.
- Assign the best matching pharmacy to the order.

This improves delivery reliability because the order is routed to a nearby pharmacy that can actually fulfill the items.

## 16. AI and OCR Design

The AI layer supports:

- Medication extraction.
- Generic/component identification.
- Interaction detection.
- Risk classification: safe, caution, danger.
- Simple explanation for patients.
- Doctor-oriented explanation.
- Recommendations, side effects, emergency signs, and lifestyle warnings.

The system tries Groq first and falls back to Gemini if needed. If no AI keys are configured, the backend returns mock analysis so demos and local testing can continue.

The OCR layer is Azure Vision-ready and is used to convert prescription images into text before analysis.

## 17. Authentication and RBAC

Authentication supports:

- Email/password registration and login.
- OTP login.
- Google login.
- Password hashing using Passlib.
- Role field on users.
- Verification status for professional users.

RBAC design:

- Patients are approved by default.
- Doctors and pharmacies can be registered with pending verification.
- Admin users can verify professional accounts.
- Frontend separates patient, doctor, pharmacist, and admin surfaces.
- Backend stores role and verification status with each user.

## 18. Security and Privacy Considerations

The system includes several privacy-aware features:

- Password hashing.
- OTP expiry.
- Share tokens for passport access.
- Expiring safety passport links.
- Revocation of shared access.
- Sensitive masking option for shared passport views.
- Audit logging for passport access.
- CORS configuration for frontend deployments.
- Local fallback when cloud services are unavailable.

For production, the system should add:

- Strict JWT enforcement on protected backend endpoints.
- Fine-grained authorization checks on every resource.
- Encrypted storage for sensitive medical data.
- Rate limiting across auth and sensitive APIs.
- Secrets management through cloud provider vaults.
- HIPAA/DPDP-style compliance review depending on target market.

## 19. Scalability Design

### Current Design

The current architecture is appropriate for a prototype and early MVP:

- React frontend can be deployed on Vercel or static hosting.
- FastAPI backend can run on Render or Cloud Run.
- SQLite supports local development.
- Cosmos DB support allows cloud persistence.
- Modular routers make feature growth manageable.
- Marketplace inventory indexes improve lookup performance.

### Scaling Path

For larger scale:

- Move all production data from SQLite to a managed database.
- Use Postgres for transactional order, inventory, and user data.
- Use Cosmos DB or another document store for passport documents and event logs.
- Move prescription image uploads to object storage.
- Add background workers for OCR, AI analysis, notifications, and payment webhooks.
- Add Redis for rate limiting, sessions, queues, and caching.
- Use message queues for long-running workflows.
- Add observability: logs, metrics, traces, error monitoring.
- Split AI analysis into asynchronous jobs for reliability.

## 20. Reliability and Failure Handling

The project has several reliability decisions:

- AI providers are optional at startup and initialized on demand.
- If AI keys are missing, mock analysis is returned for demo continuity.
- Cosmos DB initializes lazily and falls back to SQLite when unavailable.
- Uploads use `/tmp` in cloud environments where the filesystem is read-only.
- Health endpoint is available for cloud deployment checks.
- Router import failures are logged without stopping the whole app.

These choices make the prototype easier to run across development and cloud environments.

## 21. Trade-Offs

### SQLite vs Managed Database

SQLite made the project faster to build and easy to test locally. The trade-off is that SQLite is not enough for production-scale healthcare data, especially in cloud containers where local storage can be ephemeral.

### AI Analysis vs Deterministic Medical Rules

AI provides flexible explanations and medicine interpretation, but healthcare safety needs deterministic validation. A production version should combine AI with verified drug interaction databases and clinical review.

### Synchronous OCR/AI vs Background Jobs

Synchronous analysis is simpler for a prototype. At scale, OCR and AI should run as background jobs to avoid timeouts and improve user experience.

### Broad Feature Set vs Deep Clinical Depth

The project covers many workflows: prescriptions, passport, doctors, pharmacists, marketplace, SOS, community, and admin. This shows strong product ambition, but the next iteration should harden the most critical medication safety flows first.

## 22. Design Decisions That Matter

- Safety Passport was chosen as the central object because it connects patient history, doctor review, pharmacist refill, and sharing.
- Role-based dashboards were chosen because healthcare workflows differ by actor.
- Share links include expiry and revocation because health data should not be permanently exposed.
- Marketplace and refill were connected to passport data so safety analysis leads to action.
- The system supports manual medicine entry because OCR can fail.
- The backend uses modular routers so each healthcare domain can evolve independently.

## 23. Suggested Slide Deck Structure

Use this structure if presenting the project:

1. Title: Zovida - AI Health Guardian.
2. Problem: fragmented prescriptions and medication risk.
3. Users: patient, doctor, pharmacist, admin, caregiver.
4. Design thinking journey: empathize, define, ideate, prototype, test.
5. Product demo flow: scan, merge, risk, passport, refill.
6. High-level architecture diagram.
7. Backend module breakdown.
8. Data model summary.
9. Core sequence flow: multi-prescription merge.
10. Safety and privacy design.
11. Scalability and reliability plan.
12. Trade-offs and future improvements.
13. Impact statement.

## 24. Impact Statement

Zovida reduces the gap between prescription information and safe medication action. It helps patients understand risk, gives doctors and pharmacists better context, and creates a portable safety record that can be shared, audited, and used for refills. The strongest part of the project is that it does not stop at prediction; it connects analysis to real workflows such as consultation, pharmacy fulfillment, reminders, and emergency support.

## 25. Future Roadmap

Short-term improvements:

- Strengthen JWT-based backend authorization.
- Add stronger validation for every user-owned resource.
- Improve OCR confidence handling.
- Add clearer AI disclaimer and doctor escalation logic.
- Add production payment webhook handling.
- Expand test coverage around passport sharing, order routing, and role permissions.

Medium-term improvements:

- Use a verified drug interaction database.
- Add background workers for OCR and AI.
- Replace local uploads with blob storage.
- Add Postgres for transactional production data.
- Add notification service for reminders, order updates, and SOS.
- Add analytics dashboards for risk trends and refill adherence.

Long-term improvements:

- Integrate with national health record systems where allowed.
- Add real pharmacy partner APIs.
- Add caregiver mobile notifications.
- Add multilingual voice-first prescription assistance.
- Add clinical review workflow for high-risk AI outputs.

## 26. Final Summary

Zovida is best described as a medication safety operating layer. From a design-thinking perspective, it focuses on anxious and overloaded healthcare users who need clarity, trust, and action. From a system-design perspective, it combines a React frontend, FastAPI backend, structured database model, OCR, AI analysis, cloud-ready storage, payments, role-based dashboards, and privacy-focused sharing controls.

The result is not just a medicine scanner. It is an end-to-end system that turns fragmented prescriptions into a safer, shareable, and actionable medication journey.
