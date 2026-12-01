# EFIF — Environmental Forensic Intelligence Framework
 
An end-to-end geospatial, OSINT, and forensic evidence platform uniting satellite imagery, drone telemetry, IoT sensors, laboratory analytics, and AI synthesis into a single defensible intelligence command center.
 
---
 
## Core Capabilities
 
* **Command Dashboard & Live Telemetry:** Real-time situational awareness featuring live KPI sparklines, active threat monitoring, investigation timelines, and Socket.IO event streaming.
* **Map & GIS Command Center:** Interactive PostGIS-backed geospatial mapping with spatial proximity queries (`ST_DWithin`), incident perimeter boundaries, and multi-layer OSIRIS overlays (Maritime AIS, OpenSky ADS-B air radar, CCTV nodes, USGS seismic epicenters, submarine cables, and solar day/night terminators).
* **Cryptographic Evidence Vault:** Client-side SHA-256 hashing via the Web Crypto API paired with direct-to-S3 presigned URL uploads, tamper detection, and immutable chain-of-custody audit logging.
* **Incident Intake & Case Management:** Register environmental incidents with geospatial coordinates, severity levels, direct file attachments, and localized OSINT/cadastral reconnaissance drawers.
* **OSINT Directory & OSIRIS Recon Toolkit:** Curated catalog of GeoINT, cadastral, corporate, and environmental databases with an embedded iFrame viewer, 3D OSIRIS command globe launcher, and active server-side reconnaissance tools (DNS, SSL/TLS certificate inspection, RDAP/WHOIS, and IP intelligence).
* **Automated Threat Detector Worker:** Background polling engine evaluating local PostGIS spatial intrusions, chemical sensor threshold breaches, USGS seismic feeds, and high-speed maritime vessel anomalies with deduplicated real-time alerts.
* **AI Forensic Synthesis & Court-Ready PDF Reports:** Generates composite risk scores (0–100), uncertainty flags, and executive narratives (with optional OpenAI GPT-4o-mini or Google Gemini 2.5 Flash enhancement), exporting formatted A4 legal investigation PDFs via Puppeteer with embedded Leaflet maps and Rule 902(11) verification seals.
* **Advanced Analytics & AI Forecasting:** Longitudinal pollution trend visualizations, 14-day ML anomaly forecasts, and hydrodynamic water basin flow dispersion charts.
* **Role-Based Access Control (RBAC):** JWT authentication supporting Field Investigators, Lead Analysts, Regional Directors, and System Administrators.
---
 
## Tech Stack
 
### Frontend
 
* **Framework:** React 18 + TypeScript + Vite
* **Styling & Animation:** Tailwind CSS v4, Framer Motion, Lucide Icons
* **State & Data Fetching:** TanStack React Query, React Router, Socket.IO Client
* **Mapping & Visualization:** Leaflet, Recharts
### Backend
 
* **Runtime & Framework:** Node.js, Express 5, TypeScript (`tsx`)
* **Database & Spatial Engine:** PostgreSQL with PostGIS (`pg`)
* **Storage:** AWS S3 / S3-compatible object storage (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
* **Realtime & Workers:** Socket.IO, background Threat Detector interval worker
* **AI & Reporting:** OpenAI API / Google Gemini API, Puppeteer (headless PDF generation)
* **Security:** JWT (`jsonwebtoken`), `bcryptjs`, SHA-256 integrity hashing
---
 
## Repository Structure
 
```text
├── backend/
│   ├── src/
│   │   ├── controllers/       # Authentication & request handlers
│   │   ├── middleware/        # JWT verification & RBAC authorization
│   │   ├── routes/            # REST endpoints (auth, evidence, osint, reports)
│   │   ├── services/          # AI narrative synthesis & Puppeteer PDF engine
│   │   ├── types/             # Express & domain TypeScript definitions
│   │   ├── utils/             # Audit logger, auth helpers, S3 presigned URL client
│   │   ├── workers/           # Automated spatial & OSIRIS threat detector
│   │   ├── db.ts              # PostgreSQL connection pool
│   │   ├── schema.sql         # PostGIS database schema
│   │   ├── seed_osint.ts      # OSINT directory & tracking table seeder
│   │   ├── server.ts          # Express & Socket.IO server entry point
│   │   └── socket.ts          # Realtime WebSocket event emitter
│   ├── package.json
│   └── tsconfig.json
├── src/
│   ├── components/
│   │   ├── auth/              # AuthShell layout
│   │   ├── dashboard/         # Modals, maps, AI risk gauge, OSIRIS layer selector
│   │   ├── layout/            # Shell, Sidebar, TopBar, SDG Panel, BackgroundFX
│   │   └── ui/                # Reusable glassmorphic primitives & OSINT iFrame modal
│   ├── context/               # AuthContext, SearchContext, ToastContext
│   ├── hooks/                 # React Query hooks for alerts, evidence, incidents, GIS
│   ├── lib/                   # API client, auth session storage, Socket.IO client
│   ├── pages/                 # Dashboard, Incidents, MapGis, EvidenceVault, DataSources, Analytics, Reports, AlertsCenter, Users, Settings, Login, Register
│   ├── types/                 # Frontend TypeScript interfaces
│   ├── utils/                 # API wrapper & client-side SHA-256 S3 upload pipeline
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
 
---
 
## Getting Started
 
### Prerequisites
 
* Node.js v18+
* PostgreSQL v14+ with the PostGIS extension enabled
* S3-compatible object storage (AWS S3, Supabase Storage, or MinIO) for the Evidence Vault
### 1. Database & Backend Setup
 
Navigate to the backend directory and install dependencies:
 
```bash
cd backend
npm install
```
 
Create a `backend/.env` file with the following environment variables:
 
```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/efif_db
JWT_SECRET=your_jwt_secret_key
 
# S3 Object Storage (Evidence Vault)
S3_ENDPOINT=https://s3.ap-south-1.amazonaws.com
AWS_REGION=ap-south-1
S3_BUCKET_NAME=efif-evidence-vault
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
 
# Optional AI Narrative Enhancement (falls back to deterministic engine if omitted)
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...
```
 
Initialize the PostGIS schema and seed the OSINT Directory tools:
 
```bash
psql "$DATABASE_URL" -f src/schema.sql
npx tsx src/seed_osint.ts
```
 
Start the backend development server:
 
```bash
npm run dev
```
 
The API and Socket.IO server will start on `http://localhost:5000`.
 
### 2. Frontend Setup
 
From the repository root, install dependencies:
 
```bash
npm install
```
 
Optionally configure a `.env` file in the root directory:
 
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_S3_ENDPOINT=https://s3.ap-south-1.amazonaws.com
```
 
Start the Vite development server:
 
```bash
npm run dev
```
 
---
 
## Key API Endpoints
 
| Method | Endpoint                        | Description                                                  |
| ------ | ------------------------------- | ------------------------------------------------------------ |
| POST   | `/api/auth/register`            | Register a new investigator, analyst, or admin account       |
| POST   | `/api/auth/login`               | Authenticate user and receive a 24h JWT token                |
| GET    | `/api/incidents`                | Retrieve all environmental incidents                         |
| POST   | `/api/incidents`                | Register a new incident with PostGIS coordinates             |
| POST   | `/api/evidence/upload-url`      | Generate a presigned S3 PUT URL for direct client upload     |
| POST   | `/api/evidence`                 | Record evidence metadata and SHA-256 hash in the vault       |
| GET    | `/api/osint/tools`              | Fetch cataloged GeoINT, cadastral, and registry tools        |
| POST   | `/api/osint/recon/:type`        | Run server-side `dns`, `ssl`, `whois`, or `ip` reconnaissance |
| GET    | `/api/osint/flights`            | Query live OpenSky ADS-B aircraft within a radius            |
| GET    | `/api/osint/vessels`            | Query live maritime AIS vessel telemetry                     |
| GET    | `/api/osint/spatial`            | Run PostGIS `ST_DWithin` proximity search on OSINT logs      |
| GET    | `/api/reports/:incident_id`     | Generate AI-synthesized forensic report & risk score         |
| GET    | `/api/reports/:incident_id/pdf` | Export a court-ready A4 PDF report with embedded map         |
| GET    | `/api/alerts`                   | List automated threat detector & seismic/naval alerts        |

## Off campus code
AXXTQ3
 
---
 
## SDG Alignment
 
EFIF supports environmental enforcement and institutional accountability aligned with UN Sustainable Development Goals 6, 13, 14, 15, 16, and 17.
 
