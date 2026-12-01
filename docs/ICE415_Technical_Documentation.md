# Technical Documentation: Grado ni Yano (USeP GWA Calculator)

**Course:** ICE 415 – Professional Elective 5 (Cloud Computing)  
**Final Requirement:** Cloud Solution Deployment Project (Group of 3)  
**Institution:** University of Southeastern Philippines – College of Information and Computing (USeP-CIC)  
**Instructor:** Matthew Feri Tanutan  
**Group Members:**
1. `[Member 1 Name]` – Full-Stack Architecture & Database Lead
2. `[Member 2 Name]` – Home Server, Docker & Networking Lead
3. `[Member 3 Name]` – Testing, Remote Access Verification & Documentation Lead

---

## 1. Project Overview, Objectives, and System Description

**Grado ni Yano** is a full-stack, mobile-responsive web application built for students across all four campuses of the **University of Southeastern Philippines (USeP)** — **Obrero (Main)**, **Mintal**, **Tagum-Mabini**, and **Malabog Extension**. It enables students to compute their semester General Weighted Average (GWA) using USeP's official 0.25-increment grading scale (`1.00`–`3.00`, `5.00`, `INC`), verify Dean's List / Scholar eligibility (`University Scholar`, `College Scholar`, `Dean's Lister`), and persist their GWA records in a self-hosted cloud database.

### Project Objectives
1. Transform `Grado ni Yano` from a static frontend app into a production **three-tier web system** (Frontend, Backend REST API, and PostgreSQL Database).
2. Containerize all services with **Docker** and **Docker Compose** for repeatable deployment on a **home server**.
3. Expose the self-hosted application securely beyond the local network using **Nginx Reverse Proxy**, **Tailscale**, **Cloudflare Tunnel**, and **DNS configuration**.
4. Validate end-to-end remote accessibility, database persistence, and API health from external networks (e.g., mobile data).

---

## 2. System Architecture and Technology Stack

```mermaid
flowchart LR
    User["Remote User (Browser / Mobile Data)"] --> DNS["DNS (CNAME: grado.yourdomain.com)"]
    DNS --> Tunnel["Cloudflare Tunnel / Tailscale Funnel (HTTPS/TLS)"]
    subgraph HomeServer["Home Server (Docker Compose Host)"]
        Tunnel --> Proxy["Nginx Reverse Proxy (grado-proxy :8080)"]
        Proxy -- "/" --> FE["React + Vite SPA (grado-frontend)"]
        Proxy -- "/api/*" --> BE["Node.js + Express API (grado-backend :4000)"]
        BE --> DB[("PostgreSQL 16 (grado-db :5432)")]
        DB --- Vol[("Persistent Docker Volume: pgdata")]
    end
    Admin["Group Member / Admin"] -. "Encrypted WireGuard SSH" .-> TS["Tailscale Tailnet"] -.-> HomeServer
```

### Technology Stack
| Layer | Technology | Role |
| --- | --- | --- |
| **Frontend** | React 19, Vite 7, Vanilla CSS, Nginx | Responsive wizard UI, GWA computation breakdown, Cloud DB history panel |
| **Backend** | Node.js 22, Express 4, Helmet, CORS, Morgan | REST API for 4-campus USeP curriculums, GWA record CRUD, and health monitoring |
| **Database** | PostgreSQL 16 (`postgres:16-alpine`) | Normalized relational storage for colleges, programs, terms, subjects, and GWA history |
| **Containerization** | Docker & Docker Compose | Multi-stage builds, isolated internal bridge network, persistent volumes, healthchecks |
| **Reverse Proxy** | Nginx (`nginx:1.27-alpine`) | Single HTTP entrypoint routing `/` to frontend and `/api/*` to backend |
| **Remote Networking** | Tailscale + Cloudflare Tunnel + DNS | Zero-port-forwarding remote HTTPS exposure behind ISP CGNAT + private admin SSH |

---

## 3. Description of Frontend, Backend, and Database Components

### 3.1 Frontend (`src/`)
- Modular React 19 SPA composed of `LandingLayout`, `CustomSelect`, `GradesTable`, `ResultsSection`, and `SubjectModals` with custom geometric SVG branding (`public/logo.svg`, `public/favicon.svg`).
- Collects structured student Full Name (`First Name`, compact `M.I.`, `Last Name`) on startup for API persistence and future parameter use.
- Fetches live college/program catalogs (`GET /api/colleges`) and curriculums (`GET /api/programs/:id/curriculum`) via `src/services/api.js`, with automatic local fallback if offline.
- Displays a live `☁️ Cloud DB` indicator, shimmer/orbit GWA calculation loader, **Save to Cloud DB** history panel, **Drop Subject (`DRP`)** with an automatic **Irregular Student Prerequisite Impact** checker (`src/data_prerequisites.js`), and **Manual Entry Mode** for programs whose prospectuses are not published online.

### 3.2 Backend (`backend/src/server.js`)
| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Verifies backend & PostgreSQL connectivity and returns live row counts |
| `/api/colleges` | `GET` | Lists all 11 USeP academic units across 4 campuses with nested programs |
| `/api/programs/:id/curriculum` | `GET` | Returns ordered semesters and subjects for a program |
| `/api/records` | `GET` | Retrieves saved GWA records (optionally filtered by `?studentName=`) |
| `/api/records` | `POST` | Persists a computed GWA record and its subject-level grade items |
| `/api/records/:id` | `DELETE` | Deletes a saved GWA record |
| `/api/admin/subjects` | `POST` | Admin-key protected endpoint (`x-admin-key`) to add curriculum subjects live |

### 3.3 Database (`database/init.sql`)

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

### Home Server Specifications *(Fill in your actual machine details)*
- **Host Device:** `[e.g., Repurposed Laptop / Mini PC / Raspberry Pi 4]`
- **Operating System:** `[e.g., Ubuntu Server 24.04 LTS / Windows 11 with Docker Desktop]`
- **CPU / RAM / Storage:** `[e.g., Intel i5, 8GB RAM, 256GB SSD]`
- **Container Runtime:** Docker Engine & Docker Compose v2+

### Deployment Steps
1. Clone the repository on the home server:
   ```bash
   git clone https://github.com/Peeeweee/Project_Grado_ni_Yano.git
   cd Project_Grado_ni_Yano
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit POSTGRES_PASSWORD, ADMIN_API_KEY, and CLOUDFLARE_TUNNEL_TOKEN
   ```
3. Build and start the full stack:
   ```bash
   # Local / Tailscale deployment:
   docker compose up -d --build

   # Or with Cloudflare Tunnel enabled:
   docker compose --profile tunnel up -d --build
   ```
4. On first startup, `grado-backend` automatically waits for PostgreSQL, executes `database/init.sql`, and seeds all 4 USeP campuses into PostgreSQL.

`[INSERT SCREENSHOT: Terminal output of docker compose up -d --build and docker compose ps showing all containers Up (healthy)]`

---

## 5. Cloud Computing and Networking Concepts Applied

- **Containerization (Docker & Docker Compose):** Isolates `frontend`, `backend`, `db`, and `proxy` into reproducible Linux containers connected over a private bridge network (`grado-internal`). Only `proxy` binds to a host port; PostgreSQL and Express are never directly exposed to the host LAN.
- **Reverse Proxy (Nginx):** Acts as the unified gateway on port 80/8080, routing static UI requests (`/`) to `grado-frontend` and API traffic (`/api/*`) to `grado-backend` while injecting `X-Forwarded-For` / `X-Forwarded-Proto` headers and enabling gzip compression.
- **Tailscale (Mesh VPN):** Establishes an encrypted WireGuard overlay network between the home server and group members' devices for secure remote SSH administration (`tailscale up --ssh`) and optional HTTPS publishing via `tailscale serve` / `tailscale funnel`.
- **Tunneling (Cloudflare Tunnel / `cloudflared`):** Solves residential ISP limitations (**CGNAT** and dynamic public IP addresses) by opening an outbound-only TLS tunnel from the home server to Cloudflare's global edge—requiring **zero router port forwarding**.
- **DNS Configuration:** Maps a human-readable subdomain (`grado.<your-domain.com>`) via a proxied **CNAME** record to `<tunnel-id>.cfargotunnel.com`, automatically terminating HTTPS/TLS at the edge.

---

## 6. Configuration Procedures

1. **Docker Compose & Reverse Proxy:** See [`docker-compose.yml`](../docker-compose.yml) and [`infra/nginx/default.conf`](../infra/nginx/default.conf).
   - `[INSERT SCREENSHOT: Nginx reverse proxy configuration and container logs showing proxied /api/colleges and /api/records requests]`
2. **Tailscale Setup:** Follow [`infra/tailscale/README.md`](../infra/tailscale/README.md).
   - `[INSERT SCREENSHOT: tailscale status output and Tailscale Admin Console showing the home server online]`
3. **Cloudflare Tunnel & DNS Setup:** Follow [`infra/dns-tunnel/README.md`](../infra/dns-tunnel/README.md).
   - `[INSERT SCREENSHOT: Cloudflare Zero Trust Tunnel status "Healthy" and DNS CNAME record]`

---

## 7. Testing Results (Functionality & Remote Access)

Run the included verification script locally and against your public HTTPS domain (`https://laptop-4guejiuv.tail2bfb41.ts.net`):
```bash
# PowerShell
.\scripts\verify-deployment.ps1 -BaseUrl "https://laptop-4guejiuv.tail2bfb41.ts.net"

# Linux / macOS
./scripts/verify-deployment.sh "https://laptop-4guejiuv.tail2bfb41.ts.net"
```

| Test Case | Environment | Expected Result | Actual Result |
| --- | --- | --- | --- |
| Container Health (`docker compose ps`) | Home Server | `db`, `backend`, `frontend`, `proxy` all `Up` / `healthy` | **PASS** (all 4 healthy) |
| Health Endpoint (`GET /api/health`) | Remote HTTPS (Tailscale Funnel) | HTTP 200, `"database": "connected"` + seeded stats | **PASS** (`11` colleges, `71` programs, `1,475` subjects) |
| 4-Campus Catalog (`GET /api/colleges`) | Remote HTTPS (Tailscale Funnel) | Returns all 11 USeP units across 4 campuses | **PASS** (`11` units returned) |
| GWA Calculation & Cloud Save (`POST /api/records`) | Remote HTTPS (Tailscale Funnel) | Record saved to PostgreSQL (`first_name`, `middle_name`, `last_name`, `gwa`) | **PASS** (`POST → GET → DELETE` verified) |
| Persistence Across Restart (`docker compose restart db backend`) | Home Server | Previously saved GWA records remain intact in `pgdata` | **PASS** (record persisted after restart) |
| Automated Logic & Data Audit | Local Node Suite | 10/10 data integrity, 5-unit Bio/Geo math, DRP & prerequisite cascade tests | **PASS** (10/10 passed, 0 lint errors) |

`[INSERT SCREENSHOT: Mobile phone on cellular data accessing https://grado.yourdomain.com showing "☁️ Cloud DB" and saved GWA record]`  
`[INSERT SCREENSHOT: Browser DevTools Network tab showing HTTP 200 responses from /api/health, /api/colleges, and /api/records]`
