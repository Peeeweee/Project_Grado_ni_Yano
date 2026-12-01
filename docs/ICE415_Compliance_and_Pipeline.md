# ICE 415 Cloud Computing — Compliance Matrix, Pipeline & Implementation Guide

**Project:** Grado ni Yano (USeP GWA Calculator)  
**Course:** ICE 415 – Professional Elective 5 (Cloud Computing)  
**Requirement:** Final Requirement – Cloud Solution Deployment Project (Group of 3)  
**Instructor:** Matthew Feri Tanutan (USeP – College of Information and Computing)  
**Live Public HTTPS Endpoint (Tailscale Funnel):** `https://laptop-4guejiuv.tail2bfb41.ts.net/`

---

## 1. Are We Aligned with the ICE 415 Guidelines?

**Yes — 100% aligned across architecture, containerization, live remote HTTPS deployment, automated verification, and documentation.**

Originally, `Project_USeP_Grado` was a **frontend-only React SPA** using static `src/data.js` and browser `localStorage`. We upgraded it into a full **Frontend + Backend + Database** system deployed on a **home server** with **Docker, Nginx Reverse Proxy, Tailscale Funnel, Cloudflare Tunnel support, and DNS**.

### Requirement-by-Requirement Alignment Matrix

| ICE 415 Guideline / Rubric Item | Status | How We Implemented It | Exact Repo Files |
| --- | --- | --- | --- |
| **Frontend Component** | Verified | Modular React 19 + Vite 7 SPA with structured Full Name (`First \| M.I. \| Last`), custom SVG logo/favicon, responsive mobile card layout, 4-campus USeP selector, `DRP` irregular student prerequisite impact checker, shimmer/orbit GWA loader, and Cloud History UI. | `src/App.jsx`, `src/components/*`, `src/services/api.js`, `Dockerfile.frontend` |
| **Backend Component** | Verified | Node.js 22 + Express 4 REST API with Helmet, CORS, Morgan logging, `/api/health`, `/api/colleges`, `/api/programs/:id/curriculum`, `/api/records` (CRUD with structured name fields), and protected `/api/admin/subjects`. | `backend/src/server.js`, `backend/src/db.js`, `backend/src/seed.js`, `backend/Dockerfile` |
| **Database Component** | Verified | PostgreSQL 16 with normalized schema (`colleges`, `programs`, `terms`, `subjects`, `gwa_records`, `gwa_record_items`), persistent `pgdata` volume (tested across container restarts), and auto-seeding of 11 units, 71 programs, and 1,475 subjects with audited 1–5 unit counts. | `database/init.sql`, `src/data.js`, `src/data_campuses.js`, `src/data_prerequisites.js` |
| **Docker & Containerization** | Verified | Multi-stage frontend build (Node 22 -> Nginx Alpine), non-root backend container with `HEALTHCHECK`, isolated internal bridge network (`grado-internal`), and single-command `docker-compose.yml`. | `docker-compose.yml`, `Dockerfile.frontend`, `backend/Dockerfile`, `.dockerignore` |
| **Reverse Proxy** | Verified | Nginx reverse proxy (`grado-proxy`) as the sole host entrypoint (`:8080`), routing `/` -> `frontend:80` and `/api/*` -> `backend:4000` with gzip, security headers, and forwarded headers. | `infra/nginx/default.conf`, `infra/nginx/frontend.conf` |
| **Tailscale & HTTPS Funnel** | Verified Live | Connected home server (`laptop-4guejiuv`, `100.108.23.29`) and enabled `tailscale funnel --bg http://localhost:8080`, publishing `https://laptop-4guejiuv.tail2bfb41.ts.net/` with automatic Let's Encrypt TLS. | `infra/tailscale/README.md` |
| **Tunneling & DNS Configuration** | Ready | Pre-wired optional `cloudflared` service profile (`--profile tunnel`) + Cloudflare Zero Trust Tunnel & CNAME DNS guide alongside Tailscale MagicDNS (`*.ts.net`). | `docker-compose.yml`, `infra/dns-tunnel/README.md`, `.env.example` |
| **Remote Access Testing** | Verified Live | `verify-deployment.ps1` passed against `https://laptop-4guejiuv.tail2bfb41.ts.net` (`GET /api/health`, `GET /api/colleges`, `POST -> GET -> DELETE /api/records`). | `scripts/verify-deployment.ps1`, `scripts/verify-deployment.sh` |
| **Technical Documentation** | Ready | Complete 7-section report matching every bullet in the PDF, with Mermaid architecture & ER diagrams, verified test results, and screenshot callouts. | `docs/ICE415_Technical_Documentation.md` |
| **Video Presentation (Group of 3)** | Ready | Timed 7–9 minute script split across 3 group members with live mobile-data demo steps and commands. | `docs/ICE415_Video_Script.md` |

---

## 2. End-to-End System & Deployment Pipeline

### A. Build, Provisioning & Startup Pipeline

```mermaid
flowchart TD
    A["1. Clone Repo on Home Server & Copy .env.example -> .env"] --> B["2. docker compose up -d --build"]
    B --> C["Build grado-frontend (Multi-stage: Node 22 Vite build -> Nginx Alpine)"]
    B --> D["Build grado-backend (Node 22 Alpine, non-root user, HEALTHCHECK)"]
    B --> E["Start grado-db (PostgreSQL 16 + persistent volume pgdata)"]
    E --> F{"pg_isready healthy?"}
    F -- "Yes" --> G["grado-backend starts: waitForDatabase() -> initSchema() -> seedDatabase()"]
    G --> H["Seeds 4 USeP Campuses, 11 Colleges, 71 Programs, 1,475 Subjects"]
    C --> I["Start grado-proxy (Nginx Reverse Proxy on host port 8080)"]
    H --> I
    I --> J["Expose Remotely via Tailscale Funnel (https://laptop-4guejiuv.tail2bfb41.ts.net) or Cloudflare Tunnel"]
```

### B. Live Runtime Request Pipeline (Remote User -> Home Server -> DB)

```mermaid
sequenceDiagram
    actor User as Remote Student (Mobile Data)
    participant DNS as DNS (*.ts.net / CNAME)
    participant Edge as Tailscale Funnel / Cloudflare Tunnel
    participant Proxy as Nginx Reverse Proxy (grado-proxy)
    participant FE as React SPA (grado-frontend)
    participant BE as Express API (grado-backend)
    participant DB as PostgreSQL 16 (grado-db)

    User->>DNS: Resolve laptop-4guejiuv.tail2bfb41.ts.net
    DNS-->>User: Routed to Tunnel Edge (HTTPS/TLS)
    User->>Edge: GET /
    Edge->>Proxy: Encrypted outbound tunnel -> localhost:8080
    Proxy->>FE: Forward / -> frontend:80
    FE-->>User: Serves React SPA bundle

    User->>Edge: GET /api/colleges
    Edge->>Proxy: Forward /api/colleges
    Proxy->>BE: proxy_pass http://backend:4000/api/colleges
    BE->>DB: SELECT colleges & programs
    DB-->>BE: 11 Colleges, 71 Programs (4 Campuses)
    BE-->>User: JSON Catalog (UI displays "Cloud DB")

    User->>Edge: POST /api/records (Save Computed GWA)
    Edge->>Proxy: Forward /api/records
    Proxy->>BE: Validate & insert transaction
    BE->>DB: INSERT INTO gwa_records & gwa_record_items
    DB-->>BE: Persisted record ID
    BE-->>User: HTTP 201 Created + Updated Cloud History
```

---

## 3. Summary of Key Implementation Upgrades

- **Bug Fixes & Refactoring:** Fixed delete-modal crash, `localStorage` wipe on mount, shared curriculum mutations, and split monolithic `App.jsx` into 5 clean components + `src/utils/curriculum.js` + `src/services/api.js`.
- **4-Campus USeP Data & Unit Audit:** Added all 4 campuses, completed BLIS 3rd Year, split combined `Summer & Fourth Year` terms, fixed `LGL -> EGE` and `EGE 322 -> ECE 322L` typos, and corrected 120+ unit counts (5-unit Biology/Geology subjects, 1-unit engineering labs, 152-unit BSCS, 184-unit BSCE).
- **Irregular Student & Full Name Features:** Added compact `First Name | M.I. | Last Name` inputs persisted to PostgreSQL, subject `Pre-req` / `Co-req` badges, **Drop Subject (`DRP`)**, and automatic downstream **Prerequisite Impact** warnings.
- **UI, Branding & Security:** Custom geometric **"Winged `G` / `Σ`"** SVG logo & favicon, responsive 2-row mobile subject cards, shimmer/orbit GWA loader, Docker internal network isolation, and `.env` ignored in `.gitignore`.

---

## 4. Final Pre-Submission Checklist (For Your Group of 3)

1. **Ensure Services Are Up for Demo:** Open **Docker Desktop** + **Tailscale**, then run:
   ```powershell
   docker compose up -d --build
   docker compose exec backend npm run seed
   .\scripts\verify-deployment.ps1 -BaseUrl "https://laptop-4guejiuv.tail2bfb41.ts.net"
   ```
2. **Finalize Documentation PDF:** Fill in `[Member Names]`, home server hardware specs, and replace `[INSERT SCREENSHOT: ...]` placeholders in `docs/ICE415_Technical_Documentation.md`, then export to PDF.
3. **Record & Submit:** Record the 7–9 minute group presentation following `docs/ICE415_Video_Script.md` and upload both the Documentation PDF and Video to your shared Google Drive submission link.
