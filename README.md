# Grado ni Yano (USeP GWA Calculator)

**Grado ni Yano** is a full-stack, mobile-responsive web application designed for students across all **4 campuses of the University of Southeastern Philippines (USeP)** — **Obrero (Main)**, **Mintal**, **Tagum-Mabini**, and **Malabog Extension**. Built and containerized for **ICE 415 – Cloud Computing**.

## Key Features

- **All 4 USeP Campuses:** Covers **11 colleges/academic units**, **71 programs**, and **1,475+ seeded subjects** with verified official USeP unit counts (including 5-unit Biology/Geology courses, 1-unit engineering labs, and split Summer / 4th-Year semesters).
- **Real-Time GWA & Honors Eligibility:** Official USeP 0.25-increment grading scale (`1.00`–`3.00`, `5.00`, `INC`), step-by-step weighted breakdown, and automatic `University Scholar` / `College Scholar` / `Dean's Lister` evaluation.
- **Irregular Student Support (`DRP` & Prerequisites):** Built-in prerequisite & co-requisite tags (`Pre-req` / `Co-req`), one-click **Drop Subject (`DRP`)** toggle, and an automatic **Prerequisite Impact** alert showing which downstream subjects in later semesters are blocked.
- **Structured Full Name & Cloud Persistence:** Collects `First Name`, `M.I.`, and `Last Name`, saving computed GWA records to a self-hosted **PostgreSQL 16** database via an **Express** REST API.
- **Home Server Cloud Deployment:** Fully containerized with **Docker Compose**, **Nginx Reverse Proxy**, **Tailscale Funnel** (`https://laptop-4guejiuv.tail2bfb41.ts.net/`), and optional **Cloudflare Tunnel**.

## Tech Stack

- **Frontend:** React 19, Vite 7, Vanilla CSS, custom SVG branding (`public/logo.svg`, `public/favicon.svg`)
- **Backend:** Node.js 22, Express 4, Helmet, CORS, Morgan (`backend/`)
- **Database:** PostgreSQL 16 (`database/init.sql`) with persistent `pgdata` volume
- **Infrastructure:** Docker, Docker Compose, Nginx Reverse Proxy (`infra/nginx/`), Tailscale (`infra/tailscale/`), Cloudflare Tunnel (`infra/dns-tunnel/`)

## Quick Start (Full-Stack Docker)

1. Clone the repository:
   ```bash
   git clone https://github.com/Peeeweee/Project_Grado_ni_Yano.git
   cd Project_Grado_ni_Yano
   ```
2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
3. Build and start all 4 containers (`db`, `backend`, `frontend`, `proxy`):
   ```bash
   docker compose up -d --build
   ```
4. Open **http://localhost:8080** (or verify with `.\scripts\verify-deployment.ps1 -BaseUrl "http://localhost:8080"`).

### Local Frontend Development Only
```bash
npm install
npm run dev
```

## ICE 415 Documentation
- [Technical Documentation](docs/ICE415_Technical_Documentation.md)
- [Compliance Matrix & Pipeline](docs/ICE415_Compliance_and_Pipeline.md)
- [Group Video Presentation & Demo Script](docs/ICE415_Video_Script.md)

---
*Created for the USeP Community.*
