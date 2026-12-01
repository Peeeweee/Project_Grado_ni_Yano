# ICE 415 Video Presentation & Live Demo Script (7–9 Minutes)

**Project:** Grado ni Yano – Cloud-Hosted USeP GWA Calculator  
**Course:** ICE 415 – Professional Elective 5 (Cloud Computing)  
**Presenters:** Kent Paulo R. Delgado, John Renan N. Labay, Earl Josh B. Delgado

---

## Part 1 — Project Overview, Features & Full-Stack Architecture (~2.5 mins)
**Speaker:** Kent Paulo R. Delgado  
**On Screen:** Title slide -> Architecture diagram -> VS Code (`src/`, `backend/`, `database/init.sql`)

- **Intro (30s):** Introduce the group and **Grado ni Yano**, a GWA calculator and Dean's List eligibility checker designed for USeP students across all 4 campuses (Obrero, Mintal, Tagum-Mabini, Malabog).
- **Full-Stack Upgrade (1m):** Explain how we upgraded the original frontend-only React app into a **3-tier system**:
  - **Frontend:** React 19 + Vite 7 SPA with modular components and USeP grading logic.
  - **Backend:** Node.js + Express REST API (`/api/health`, `/api/colleges`, `/api/programs/:id/curriculum`, `/api/records`).
  - **Database:** PostgreSQL 16 storing normalized USeP colleges, programs, semesters, subjects, and persistent student GWA history.
- **Show `database/init.sql` & `backend/src/server.js` (1m):** Briefly highlight automatic schema initialization and 4-campus seeding.

---

## Part 2 — Home Server, Docker & Cloud Networking Concepts (~2.5 mins)
**Speaker:** John Renan N. Labay  
**On Screen:** `docker-compose.yml` -> `infra/nginx/default.conf` -> Terminal (`docker compose ps`, `tailscale status`) -> Cloudflare Tunnel & DNS Dashboard

- **Containerization (1m):** Walk through `docker-compose.yml` (`grado-db` with `pgdata` volume, `grado-backend` with healthcheck, `grado-frontend`, `grado-proxy`). Emphasize that only Nginx is exposed and `db`/`backend` stay isolated on `grado-internal`.
- **Reverse Proxy (30s):** Show `infra/nginx/default.conf` routing `/` to React and `/api/*` to Express.
- **Remote Access: Tailscale, Tunneling & DNS (1m):**
  - Explain why a home server behind residential ISP **CGNAT** cannot rely on simple port forwarding.
  - Show **Tailscale** (`tailscale status`) for private encrypted admin SSH.
  - Show **Cloudflare Tunnel** (`cloudflared`) + **DNS CNAME** (`grado.<domain>`) providing public HTTPS with zero open router ports.

---

## Part 3 — Live Remote Access Demo & Verification (~3 mins)
**Speaker:** Earl Josh B. Delgado  
**On Screen:** Phone on **Mobile Data (Wi-Fi OFF)** or external browser + Terminal running `verify-deployment`

1. **Prove External Network (20s):** Show Wi-Fi turned OFF / cellular data active, then open `https://grado.<your-domain.com>`.
2. **Verify Cloud DB Connection (30s):** Open `https://grado.<your-domain.com>/api/health` in a tab and point out `"database": "connected"` and live college/program/subject counts.
3. **Live App Walkthrough (1m 30s):**
   - Enter a student name -> Select a USeP college & program (e.g., CIC BSCS or CBA BS Entrepreneurship) -> Select semester.
   - Enter grades (`1.00`, `1.25`, `1.50`), click **Show Computation**, then **Calculate My GWA**.
   - Click **☁️ Save to Cloud DB** and show the record immediately appearing in **Saved Cloud GWA History**.
4. **Prove Persistence & Wrap-Up (40s):**
   - Run `docker compose restart backend` or refresh on another device to show the record persists in PostgreSQL.
   - Run `./scripts/verify-deployment.sh https://grado.<your-domain.com>` and conclude with key takeaways.
