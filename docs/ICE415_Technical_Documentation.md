# UNIVERSITY OF SOUTHEASTERN PHILIPPINES
## College of Information and Computing
### Iñigo St., Bo. Obrero, Davao City

---

# GRADO NI YANO: A SELF-HOSTED CLOUD-DEPLOYED GENERAL WEIGHTED AVERAGE (GWA) CALCULATOR FOR THE USeP COMMUNITY

**Technical Documentation**  
Submitted in Partial Fulfillment of the Requirements for  
**ICE 415 – Professional Elective 5 (Cloud Computing)**  
*Final Requirement: Cloud Solution Deployment Project (Group)*

**Submitted to:**  
Matthew Feri Tanutan  
Part-Time Instructor, College of Information and Computing

**Submitted by:**  
1. **Kent Paulo R. Delgado** – Full-Stack Architecture & Database Lead  
2. **John Renan N. Labay** – Home Server, Docker & Networking Lead  
3. **Earl Josh B. Delgado** – Testing, Remote Access Verification & Documentation Lead  

**Date:** December 1, 2026  
**Repository:** `https://github.com/Peeeweee/Project_Grado_ni_Yano`  
**Live Remote URL:** `https://laptop-4guejiuv.tail2bfb41.ts.net/`

---

## Abstract

This paper presents the design, development, containerization, and home-server cloud deployment of **Grado ni Yano**, a web-based General Weighted Average (GWA) calculator built for students of the **University of Southeastern Philippines (USeP)**. Originally created as a static client-side tool, the system was redesigned into a complete three-tier web application consisting of a React frontend, a Node.js/Express REST API backend, and a PostgreSQL relational database. The database stores curriculum records across all four USeP campuses—Obrero, Mintal, Tagum-Mabini, and Malabog Extension—covering 11 academic units, 71 degree programs, and 1,475 subjects, along with saved student GWA records. To meet cloud computing deployment standards without relying on commercial Platform-as-a-Service hosting, the entire stack was containerized using Docker and Docker Compose, placed behind an Nginx reverse proxy, and exposed securely over the public internet from a home server using Tailscale Funnel (with optional Cloudflare Tunnel and DNS CNAME support). End-to-end testing confirmed that the deployed system is remotely accessible over HTTPS, maintains data persistence across container restarts, and accurately computes USeP GWA, honor eligibility, and irregular-student prerequisite impacts.

---

## 1. Project Overview, Objectives, and System Description

### 1.1 Background and Problem Statement
Every semester, students at the University of Southeastern Philippines (USeP) calculate their General Weighted Average (GWA) to track academic standing and check if they qualify for academic honors such as University Scholar, College Scholar, or Dean's Lister. Doing this by hand or in generic spreadsheets often leads to mistakes because different USeP programs have different unit weights (for example, 5-unit Biology and Geology courses, 4-unit Engineering core courses, 1-unit laboratories, and 2-unit Physical Education courses). Irregular students face an even harder task when they drop a subject (`DRP`), since they must also check which future subjects will be blocked by missing prerequisites and which subjects they are still allowed to enroll in.

At the same time, modern web systems cannot stay limited to local development machines (`localhost`). Hosting a full web application from a home server requires solving practical networking problems such as service isolation, dynamic home IP addresses, Carrier-Grade NAT (CGNAT), and HTTPS encryption.

### 1.2 Objectives
The main objective of this project is to build, containerize, and deploy a working three-tier web application on a home server that is safely accessible from anywhere on the internet. Specifically, the project aims to:
1. Upgrade **Grado ni Yano** into a full-stack system with a **frontend**, **backend**, and **database**.
2. Support students across all **four USeP campuses** with accurate subject codes, unit counts, prerequisites, and co-requisites.
3. Provide practical tools for both regular and irregular students, including real-time GWA computation, honor qualification checks, subject dropping (`DRP`), prerequisite impact warnings, and eligible replacement subject suggestions.
4. Containerize all system services using **Docker** and **Docker Compose** with persistent database storage.
5. Configure an **Nginx reverse proxy**, **Tailscale**, **tunneling**, and **DNS** so users can access the home-hosted system remotely over HTTPS without opening router ports.
6. Verify system functionality, database persistence, and remote accessibility through structured testing.

### 1.3 System Description
**Grado ni Yano** guides students through a simple four-step workflow:
1. **Student Profile Entry:** The student enters their structured full name (`First Name`, compact `M.I.`, and `Last Name`), which is stored and passed to the backend when saving GWA records.
2. **Campus, College, and Program Selection:** The student chooses from 11 USeP academic units and 71 degree programs across Obrero, Mintal, Tagum-Mabini, and Malabog Extension (or chooses Manual Grade Entry).
3. **Semester Selection:** The student selects their current academic term (including separate `Summer`, `Fourth Year - 1st Semester`, and `Fourth Year - 2nd Semester` terms).
4. **Grades Dashboard & Cloud Summary:** The student enters grades using USeP's official 0.25 grading scale (`1.00` to `3.00`, `5.00`, or `INC`), adjusts units or adds/edits subjects, toggles any subject between `ENROLLED` and `DROPPED (DRP)`, views eligible replacement subjects and blocked future courses, calculates their semester GWA, checks Dean's List eligibility, and saves their result directly to the PostgreSQL cloud database.

---

## 2. System Architecture and Technology Stack

### 2.1 Overall System Architecture
The system follows a **three-tier containerized architecture** hosted on a home server. External users never talk directly to the application server or the database. Instead, every request passes through DNS and an encrypted tunnel to the **Nginx reverse proxy**, which routes web page requests (`/`) to the React frontend container and data requests (`/api/*`) to the Express backend container. The backend is the only component allowed to query the PostgreSQL database inside Docker's private internal network (`grado-internal`).

```mermaid
flowchart LR
    User["Remote User (Phone / Laptop Browser)"] --> DNS["DNS (*.ts.net / CNAME)"]
    DNS --> Tunnel["Tailscale Funnel / Cloudflare Tunnel (HTTPS TLS)"]
    subgraph HomeServer["Home Server (Docker Compose Host)"]
        Tunnel --> Proxy["Nginx Reverse Proxy (grado-proxy :8080)"]
        Proxy -- "/" --> FE["React + Vite SPA (grado-frontend :80)"]
        Proxy -- "/api/*" --> BE["Node.js + Express API (grado-backend :4000)"]
        BE --> DB[("PostgreSQL 16 (grado-db :5432)")]
        DB --- Vol[("Persistent Volume: pgdata")]
    end
    Admin["Group Members / Admin"] -. "Encrypted WireGuard VPN" .-> TS["Tailscale Tailnet"] -.-> HomeServer
```

### 2.2 Technology Stack
| Layer | Technology Used | Purpose in the System |
| --- | --- | --- |
| **Frontend** | React 19, Vite 7, Vanilla CSS | Fast, mobile-friendly user interface with modular components and custom SVG branding |
| **Backend** | Node.js 22, Express 4, Helmet, CORS, Morgan | REST API handling USeP curriculum queries, GWA record persistence, and health checks |
| **Database** | PostgreSQL 16 (`postgres:16-alpine`) | Reliable relational database storing normalized curriculum tables and student GWA history |
| **Containerization** | Docker & Docker Compose | Packages every service with its dependencies so the stack runs identically on any server |
| **Reverse Proxy** | Nginx (`nginx:1.27-alpine`) | Single entry point that routes `/` and `/api/*`, compresses responses, and adds security headers |
| **Remote Networking** | Tailscale (Mesh VPN + Funnel) & Cloudflare Tunnel (`cloudflared`) | Exposes the home server securely over HTTPS without port forwarding, bypassing ISP CGNAT |
| **DNS** | Tailscale MagicDNS (`*.ts.net`) / Cloudflare DNS (`CNAME`) | Maps a readable domain name to the encrypted tunnel endpoint |

---

## 3. Description of Frontend, Backend, and Database Components

### 3.1 Frontend Component (`src/`)
The frontend is built with React 19 and bundled with Vite 7 into static files served by Nginx. It is split into clean, reusable modules:
- **`LandingLayout.jsx` & `CustomSelect.jsx`:** Provide the 3-step onboarding wizard with a progress indicator, custom geometric "Winged `G` / `Σ`" SVG logo (`public/logo.svg`, `public/favicon.svg`), full multi-line course names without truncation, and a draggable dropdown list (converting to a bottom sheet on mobile screens).
- **`GradesTable.jsx`:** Displays subjects with their official units, prerequisite/co-requisite badges (`Pre-req` / `Co-req`), grade selector, and a unified `ENROLLED` / `DROPPED` status pill. On mobile devices (`<= 768px`), each row transforms into a clean 2-row card with zero horizontal overflow. When a subject is dropped, the table displays **Eligible Replacement Subjects** (with one-click `+ Add`) and a **Prerequisite Impact Warning** listing blocked future courses.
- **`ResultsSection.jsx`:** Shows an animated shimmer/orbit calculation state, the step-by-step formula breakdown (`GWA = Σ(Grade × Units) / ΣUnits`), honor qualification status (`University Scholar <= 1.25`, `College Scholar <= 1.45`, `Dean's Lister <= 1.75`), a **Save to Cloud DB** button, and the **Saved Cloud GWA History** panel.
- **`src/services/api.js` & `src/utils/curriculum.js`:** Handle all HTTP requests to `/api/*` with automatic local fallback if the backend is offline, and keep all GWA and honor calculations pure and testable.

### 3.2 Backend Component (`backend/`)
The backend is a Node.js 22 + Express 4 REST API running as a non-root user inside its container. On startup, it automatically waits for PostgreSQL (`waitForDatabase()`), runs `database/init.sql`, and seeds all four USeP campuses if the database is empty.

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/health` | `GET` | Checks database connectivity and returns uptime plus live counts of colleges, programs, subjects, and saved records |
| `/api/colleges` | `GET` | Returns all 11 USeP academic units across 4 campuses with their nested programs and prospectus URLs |
| `/api/programs/:id/curriculum` | `GET` | Returns ordered semesters and subjects for the selected degree program |
| `/api/records` | `GET` | Lists saved GWA calculation records (optionally filtered by `?studentName=`) |
| `/api/records` | `POST` | Saves a student's structured name, computed GWA, honor status, and individual subject grades inside a SQL transaction |
| `/api/records/:id` | `DELETE` | Removes a saved GWA record from PostgreSQL |
| `/api/admin/subjects` | `POST` | Protected by `x-admin-key` header; allows adding new subjects to any program without redeploying |

### 3.3 Database Component (`database/init.sql`)
PostgreSQL 16 stores all application data in six normalized tables linked by foreign keys, backed by a named Docker volume (`pgdata`) so records survive container restarts and rebuilds.

```mermaid
erDiagram
    COLLEGES ||--o{ PROGRAMS : offers
    PROGRAMS ||--o{ TERMS : has
    TERMS ||--o{ SUBJECTS : contains
    GWA_RECORDS ||--o{ GWA_RECORD_ITEMS : includes

    COLLEGES {
        int id PK
        varchar code UK
        varchar name UK
        varchar campus
        text programs_url
    }
    PROGRAMS {
        int id PK
        int college_id FK
        varchar name
        varchar curriculum_status
        text prospectus_url
    }
    TERMS {
        int id PK
        int program_id FK
        varchar name
        int sort_order
    }
    SUBJECTS {
        int id PK
        int term_id FK
        varchar subject_key
        varchar code
        varchar title
        numeric units
    }
    GWA_RECORDS {
        int id PK
        varchar student_name
        varchar first_name
        varchar middle_name
        varchar last_name
        varchar campus
        varchar college_name
        varchar program_name
        varchar term_name
        numeric gwa
        numeric total_units
        varchar remarks
        varchar honor_status
        timestamptz created_at
    }
    GWA_RECORD_ITEMS {
        int id PK
        int record_id FK
        varchar subject_code
        numeric units
        varchar grade
        numeric weighted_points
    }
```

---

## 4. Deployment Process and Home Server Configuration

### 4.1 Home Server Environment
| Specification | Details *(Update with your exact machine specs)* |
| --- | --- |
| **Host Machine** | `LAPTOP-4GUEJIUV` (Home Server / Windows Host with Docker Desktop) |
| **Operating System** | Windows 11 with Docker Desktop v29.6.1 & Docker Compose v5.1.4 |
| **Container Network** | Private Docker bridge network (`grado-internal`) |
| **Exposed Host Port** | `8080` (Nginx Reverse Proxy only; DB and API stay private) |
| **Remote Access Layer** | Tailscale v1.104.7 (`100.108.23.29`) with Tailscale Funnel HTTPS (`:443`) |

### 4.2 Step-by-Step Deployment Process
1. **Clone the repository** onto the home server:
   ```bash
   git clone https://github.com/Peeeweee/Project_Grado_ni_Yano.git
   cd Project_Grado_ni_Yano
   ```
2. **Create the environment file** from `.env.example` (kept private via `.gitignore`):
   ```powershell
   Copy-Item .env.example .env
   ```
3. **Build and launch all four containers** in detached mode:
   ```powershell
   docker compose up -d --build
   ```
4. **Verify container health** (`grado-db` and `grado-backend` report `healthy`):
   ```powershell
   docker compose ps
   ```
5. **Enable public HTTPS access** using Tailscale Funnel (or Cloudflare Tunnel):
   ```powershell
   tailscale funnel --bg http://localhost:8080
   tailscale serve status
   ```

`[INSERT SCREENSHOT: Terminal showing docker compose up -d --build and docker compose ps with all 4 containers Up/healthy]`

---

## 5. Cloud Computing and Networking Concepts Applied

To make a home-hosted application behave like a real cloud service, five core cloud and networking concepts were applied:

1. **Containerization (Docker & Docker Compose):**  
   Instead of installing Node.js, Nginx, and PostgreSQL directly onto the host operating system, each service runs inside its own lightweight container. Multi-stage builds (`Dockerfile.frontend`) keep the final frontend image small by discarding build tools after Vite compiles the app. Docker Compose ties all containers together in one declarative file (`docker-compose.yml`), ensuring the database is healthy before the backend starts and isolating internal traffic inside `grado-internal`.
2. **Reverse Proxy (Nginx):**  
   Nginx sits in front of both the frontend and backend containers on port 80/8080. When a browser visits `/`, Nginx forwards the request to `grado-frontend`. When the browser calls `/api/colleges` or `/api/records`, Nginx forwards the request to `grado-backend:4000`. This avoids Cross-Origin (CORS) issues, hides internal container ports, enables gzip compression, and adds security headers (`X-Frame-Options`, `X-Content-Type-Options`).
3. **Tailscale (Mesh VPN):**  
   Tailscale builds an encrypted peer-to-peer WireGuard network ("tailnet") between the home server and team devices. This lets group members securely connect to the home server from other networks without exposing admin ports (such as SSH or PostgreSQL port 5432) to the public internet.
4. **Tunneling Services (Tailscale Funnel & Cloudflare Tunnel):**  
   Most residential internet providers in the Philippines place home routers behind **CGNAT** (Carrier-Grade NAT) and assign changing IP addresses, which makes traditional router port forwarding unreliable or impossible. Tunneling solves this by opening an **outbound encrypted connection** from the home server to an edge relay (Tailscale Funnel or Cloudflare's `cloudflared` edge). Public HTTPS traffic enters the edge and flows safely through the tunnel to `localhost:8080`.
5. **DNS Configuration & Automatic TLS:**  
   Rather than sharing a raw IP address, **Tailscale MagicDNS** provides a stable public hostname (`laptop-4guejiuv.tail2bfb41.ts.net`) with an automatically provisioned Let's Encrypt SSL/TLS certificate. For custom domains, the project also includes a Cloudflare Tunnel profile (`--profile tunnel`) that maps a proxied **CNAME** record (`grado.<domain> → <tunnel-id>.cfargotunnel.com`).

---

## 6. Configuration Procedures and Implementation Details

### 6.1 Docker Compose Orchestration (`docker-compose.yml`)
- **`db` (`postgres:16-alpine`):** Mounts `pgdata:/var/lib/postgresql/data` and `./database/init.sql`, with a `pg_isready` health check every 10 seconds.
- **`backend` (`backend/Dockerfile`):** Waits for `db` to be `service_healthy`, runs as the non-root `node` user, and exposes a Docker `HEALTHCHECK` against `http://127.0.0.1:4000/api/health`.
- **`frontend` (`Dockerfile.frontend`):** Compiles React/Vite in Stage 1 (`node:22-alpine`) and copies only `/app/dist` into Stage 2 (`nginx:1.27-alpine`).
- **`proxy` (`nginx:1.27-alpine`):** Binds `${HTTP_PORT:-8080}:80` and mounts `./infra/nginx/default.conf`.
- **`cloudflared` (optional profile `tunnel`):** Starts with `docker compose --profile tunnel up -d` when `CLOUDFLARE_TUNNEL_TOKEN` is set in `.env`.

### 6.2 Nginx Reverse Proxy Configuration (`infra/nginx/default.conf`)
```nginx
location /api/ {
    proxy_pass http://backend:4000/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
    proxy_pass http://frontend:80;
}
```
`[INSERT SCREENSHOT: Docker Desktop Containers view showing grado-db, grado-backend, grado-frontend, and grado-proxy running]`

### 6.3 Tailscale & Funnel Configuration (`infra/tailscale/README.md`)
1. Install Tailscale (`winget install Tailscale.Tailscale`) and authenticate via `tailscale up`.
2. Enable **Funnel** in the Tailscale Admin Console and run:
   ```powershell
   tailscale funnel --bg http://localhost:8080
   ```
3. Confirm active HTTPS routing with `tailscale serve status`:
   ```text
   https://laptop-4guejiuv.tail2bfb41.ts.net (Funnel on)
   |-- / proxy http://localhost:8080
   ```
`[INSERT SCREENSHOT: Tailscale Admin Console Machines list and terminal output of tailscale serve status]`

---

## 7. Testing Results and Remote Access Verification

To prove that the system works reliably both locally and over external networks, we ran automated verification scripts (`scripts/verify-deployment.ps1`), container restart persistence checks, and a 10-case logic/data audit suite.

### 7.1 Verification Command
```powershell
.\scripts\verify-deployment.ps1 -BaseUrl "https://laptop-4guejiuv.tail2bfb41.ts.net"
```

### 7.2 Summary of Test Results
| Test Case | Test Environment | Expected Outcome | Actual Outcome |
| --- | --- | --- | --- |
| **Container Startup & Health** (`docker compose ps`) | Home Server | All 4 containers running; `db` and `backend` marked `(healthy)` | **PASSED** (`grado-db`, `grado-backend`, `grado-frontend`, `grado-proxy` all Up/healthy) |
| **Remote API Health** (`GET /api/health`) | Public HTTPS (`laptop-4guejiuv.tail2bfb41.ts.net`) | HTTP 200, `"status": "ok"`, `"database": "connected"` | **PASSED** (`11` colleges, `71` programs, `1,475` subjects reported) |
| **4-Campus Catalog Fetch** (`GET /api/colleges`) | Public HTTPS | Returns all 11 USeP units across 4 campuses | **PASSED** (11 units returned; UI displays `☁️ Cloud DB`) |
| **Database Write, Read & Delete** (`POST → GET → DELETE /api/records`) | Public HTTPS | Saves structured student name + GWA record to PostgreSQL and retrieves it | **PASSED** (Record created, queried by name, and cleaned up) |
| **Data Persistence Across Restart** (`docker compose restart db backend`) | Home Server | Saved GWA record remains intact in `pgdata` volume after restart | **PASSED** (Record ID remained present after DB and backend restart) |
| **GWA Math, Honors, DRP & Prerequisite Logic** | Automated Audit Suite | Accurate 5-unit Bio/Geo GWA, honor tiers, `DRP` deduction, and blocked/replacement subject detection | **PASSED** (10/10 tests passed; `npm run lint` = 0 errors; `npm run build` = passed) |

`[INSERT SCREENSHOT: Mobile phone on cellular data (Wi-Fi OFF) opening https://laptop-4guejiuv.tail2bfb41.ts.net/ showing "☁️ Cloud DB" and a saved GWA record]`  
`[INSERT SCREENSHOT: PowerShell output of .\scripts\verify-deployment.ps1 -BaseUrl "https://laptop-4guejiuv.tail2bfb41.ts.net" showing "All deployment checks PASSED!"]`

---

## 8. Conclusion and Recommendations

### Conclusion
By upgrading **Grado ni Yano** into a containerized three-tier application and deploying it on a home server with Docker Compose, Nginx, and Tailscale Funnel, our group successfully demonstrated how cloud computing and networking principles work together in practice. The system reliably serves students across all four USeP campuses over HTTPS, persists GWA records in PostgreSQL across restarts, and helps both regular and irregular students plan their academic load accurately.

### Recommendations for Future Work
1. Add student user accounts (e.g., USeP email authentication) so each student can privately view multi-semester cumulative GWA history.
2. Connect automated nightly PostgreSQL backups (`pg_dump`) to external cloud storage.
3. Populate the remaining `manual_only` programs via the protected `/api/admin/subjects` endpoint once `usep.edu.ph` restores direct access to its WordPress prospectus PDFs.
