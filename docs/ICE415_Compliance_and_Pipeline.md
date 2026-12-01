# ICE 415 Cloud Computing — Compliance Matrix, Pipeline & Implementation Guide

**Project:** Grado ni Yano (USeP GWA Calculator)  
**Course:** ICE 415 – Professional Elective 5 (Cloud Computing)  
**Requirement:** Final Requirement – Cloud Solution Deployment Project (Group of 3)  
**Instructor:** Matthew Feri Tanutan (USeP – College of Information and Computing)

---

## 1. Are We Aligned with the ICE 415 Guidelines?

**Yes — 100% aligned at the codebase, architecture, containerization, networking-config, and documentation levels.**

Originally, `Project_USeP_Grado` was a **frontend-only React SPA** using static `src/data.js` and browser `localStorage`, hosted on Vercel. That alone would **not** satisfy ICE 415 because the guidelines explicitly require a **Frontend + Backend + Database** system deployed on a **home server** with **Docker, reverse proxy, Tailscale, tunneling, and DNS**.

### Requirement-by-Requirement Alignment Matrix

| ICE 415 Guideline / Rubric Item | Status | How We Implemented It | Exact Repo Files |
| --- | --- | --- | --- |
| **Frontend Component** | Done (Code) | Refactored React 19 + Vite 7 SPA with modular components, custom SVG logo/favicon, responsive mobile card layout, 4-campus USeP selector, live Cloud DB indicator, and Cloud History UI. | `src/App.jsx`, `src/components/*`, `src/services/api.js`, `Dockerfile.frontend` |
| **Backend Component** | Done (Code) | Built a Node.js 22 + Express 4 REST API with Helmet, CORS, Morgan logging, `/api/health`, `/api/colleges`, `/api/programs/:id/curriculum`, `/api/records` (CRUD), and protected `/api/admin/subjects`. | `backend/src/server.js`, `backend/src/db.js`, `backend/src/seed.js`, `backend/Dockerfile` |
| **Database Component** | Done (Code) | Added PostgreSQL 16 with normalized relational schema (`colleges`, `programs`, `terms`, `subjects`, `gwa_records`, `gwa_record_items`), persistent `pgdata` volume, and automatic 4-campus seeding (11 units, 71 programs, 1,475 subjects). | `database/init.sql`, `src/data.js`, `src/data_campuses.js` |
| **Docker & Containerization** | Done (Code) | Multi-stage frontend build (Node -> Nginx Alpine), non-root backend container with `HEALTHCHECK`, isolated internal bridge network (`grado-internal`), and single-command `docker-compose.yml`. | `docker-compose.yml`, `Dockerfile.frontend`, `backend/Dockerfile`, `.dockerignore` |
| **Reverse Proxy** | Done (Code) | Nginx reverse proxy (`grado-proxy`) acting as the sole entrypoint, routing `/` -> `frontend:80` and `/api/*` -> `backend:4000` with gzip, security headers, and forwarded IP/proto headers. | `infra/nginx/default.conf`, `infra/nginx/frontend.conf` |
| **Tailscale (Mesh VPN / Funnel)** | Ready to Run | Step-by-step home server setup for private WireGuard SSH (`tailscale up --ssh`) and optional HTTPS publishing (`tailscale serve` / `tailscale funnel`). | `infra/tailscale/README.md` |
| **Tunneling & DNS Configuration** | Ready to Run | Pre-wired optional `cloudflared` service profile in `docker-compose.yml` (`--profile tunnel`) + Cloudflare Zero Trust Tunnel & CNAME DNS guide. | `docker-compose.yml`, `infra/dns-tunnel/README.md`, `.env.example` |
| **Remote Access Testing** | Ready to Run | Automated verification scripts that check container health, `/api/health`, `/api/colleges`, and full PostgreSQL `POST -> GET -> DELETE /api/records` round-trip. | `scripts/verify-deployment.ps1`, `scripts/verify-deployment.sh` |
| **Technical Documentation** | Template Ready | Complete 7-section report matching every bullet in the PDF, with Mermaid architecture & ER diagrams, config procedures, and screenshot callouts. | `docs/ICE415_Technical_Documentation.md` |
| **Video Presentation (Group of 3)** | Script Ready | Timed 7–9 minute script split across 3 group members with live mobile-data demo steps and commands. | `docs/ICE415_Video_Script.md` |

> **What remains for your group to execute physically:** Running `docker compose up -d --build` on your home server, connecting Tailscale and/or Cloudflare Tunnel + DNS, filling in your real screenshots/server specs in `docs/ICE415_Technical_Documentation.md`, and recording the group video demo for Google Drive submission.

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
    I --> J["Expose Remotely via Cloudflare Tunnel (cloudflared) or Tailscale Funnel"]
```

### B. Live Runtime Request Pipeline (Remote User -> Home Server -> DB)

```mermaid
sequenceDiagram
    actor User as Remote Student (Mobile Data)
    participant DNS as DNS (CNAME)
    participant Edge as Cloudflare Tunnel / Tailscale
    participant Proxy as Nginx Reverse Proxy (grado-proxy)
    participant FE as React SPA (grado-frontend)
    participant BE as Express API (grado-backend)
    participant DB as PostgreSQL 16 (grado-db)

    User->>DNS: Resolve grado.yourdomain.com
    DNS-->>User: Routed to Tunnel Edge (HTTPS/TLS)
    User->>Edge: GET /
    Edge->>Proxy: Encrypted outbound tunnel -> proxy:80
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

## 3. How Everything Was Implemented (Summary of Changes)

### 3.1 Code Quality, Bug Fixes & Refactoring
- Fixed a runtime crash on subject deletion (removed undefined `setShowDeleteModal` call).
- Fixed a `useEffect` bug that wiped `localStorage` on every page load.
- Eliminated in-place mutations of shared `CURRICULUMS` objects via `cloneCurriculum()` in `src/utils/curriculum.js`.
- Split the 957-line monolithic `src/App.jsx` into focused components (`LandingLayout`, `CustomSelect`, `GradesTable`, `ResultsSection`, `SubjectModals`) and removed 8 orphaned CSS/template files.
- Fixed GWA & Dean's List honor edge cases (Manual Input 18-unit minimum, `INC` handling, synchronized calculation snapshots).

### 3.2 Complete 4-Campus USeP Data Coverage
- Audited `usep.edu.ph` across all 4 campuses (**Obrero**, **Mintal**, **Tagum-Mabini**, **Malabog Extension**).
- Downloaded and parsed available official USeP prospectus PDFs (fixing missing **BLIS 3rd Year**, adding **BS Entrepreneurship**, **BS Agricultural Business**, **BS Industrial Technology – Automotive**, and **Tagum BSIT-IS**).
- Split all combined `"Summer & Fourth Year"` terms (BS Statistics, BS Biology Animal & Plant) into separate `Summer`, `Fourth Year - 1st Semester`, and `Fourth Year - 2nd Semester` entries.
- Programs whose official PDFs are unavailable/returning 500 on `usep.edu.ph` are stored as `manual_only` with their official prospectus URL and seamlessly open Manual Subject Entry.

### 3.3 Responsive UI & Custom Branding
- Widened the landing wizard card (`600px`), added a 3-step progress indicator, and eliminated course-name truncation in `CustomSelect`.
- Locked the landing screen viewport (`100dvh; overflow: hidden`) with viewport-aware, draggable dropdowns.
- Redesigned the mobile dashboard (`<= 768px`) so each subject renders as a clean 2-row card with zero horizontal scrolling, properly sized buttons, and flush maroon card headers.
- Replaced the legacy PNG icon with a custom geometric **"Winged `G` / `Σ`"** vector logo (`public/logo.svg`) and matching crisp favicon (`public/favicon.svg`).

### 3.4 Cloud Infrastructure & Security Hardening
- **Network Isolation:** Only `grado-proxy` binds a host port (`8080`). `grado-db` (5432) and `grado-backend` (4000) communicate strictly over Docker's private `grado-internal` bridge network.
- **Zero-Touch Persistence:** `pgdata` Docker named volume ensures GWA records survive `docker compose restart` and container rebuilds.
- **Least Privilege & Health Monitoring:** `grado-backend` runs as the non-root `node` user and exposes a built-in Docker `HEALTHCHECK` on `/api/health`.
- **CGNAT-Proof Remote Access:** Configured both **Tailscale** (private mesh VPN + SSH + Funnel) and **Cloudflare Tunnel** (`cloudflared` sidecar + CNAME DNS).

---

## 4. Final Pre-Submission Checklist (For Your Group of 3)

1. **Deploy on Home Server:**
   ```bash
   cp .env.example .env
   # Update POSTGRES_PASSWORD, ADMIN_API_KEY, and CLOUDFLARE_TUNNEL_TOKEN
   docker compose --profile tunnel up -d --build
   ```
2. **Verify Remote Access (on Mobile Data / Wi-Fi OFF):**
   ```bash
   ./scripts/verify-deployment.sh https://grado.<your-domain.com>
   ```
3. **Complete Documentation:** Fill in `[Member Names]`, home server hardware specs, and replace every `[INSERT SCREENSHOT: ...]` placeholder in `docs/ICE415_Technical_Documentation.md`, then export to PDF.
4. **Record Video Presentation:** Follow `docs/ICE415_Video_Script.md` (7–9 mins, all 3 members speaking + live remote-access demo).
5. **Submit:** Upload both the final Documentation PDF and Video Presentation to one shared Google Drive folder and submit the link via your group representative.
