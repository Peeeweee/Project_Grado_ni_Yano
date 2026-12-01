# ICE 415 Final Paper — Required Figures, Terminal Evidence & Export Pack

This file maps directly to every **underlined figure placeholder** and `[FILL IN]` item in your Final Paper (`Know Ta (Cloud Computing)- Final Paper & Documentations (1).pdf`).  
All generated high-resolution terminal PNG images are saved in **`docs/evidence/`** so you can download, copy-paste, or insert them straight into Word / Google Docs / PDF exports.

---

## Figure 3 — Docker Compose Startup & Healthy Container Status (Page 10)
**Caption in Paper:** *Figure 3. Containers started using Docker Compose. The `grado-db` and `grado-backend` containers show a healthy status.*  
**Image File (Download / Insert):** `docs/evidence/figure3_docker_compose_up_ps.png`

![Figure 3 - Docker Compose Up and Container Health](evidence/figure3_docker_compose_up_ps.png)

### Verbatim Terminal Output
```text
PS C:\Users\Paulo\Documents\Project_USeP_Grado> docker compose up -d --build
[+] Building 11.2s (29/29) FINISHED
 => Image project_usep_grado-backend   Built
 => Image project_usep_grado-frontend  Built
 ✔ Network project_usep_grado_grado-internal  Created
 ✔ Volume  project_usep_grado_pgdata          Created
 ✔ Container grado-db                         Healthy
 ✔ Container grado-frontend                   Started
 ✔ Container grado-backend                    Started
 ✔ Container grado-proxy                      Started

PS C:\Users\Paulo\Documents\Project_USeP_Grado> docker compose ps
NAME             IMAGE                         SERVICE    STATUS                    PORTS
grado-backend    project_usep_grado-backend    backend    Up 19 seconds (healthy)   4000/tcp
grado-db         postgres:16-alpine            db         Up 29 seconds (healthy)   5432/tcp
grado-frontend   project_usep_grado-frontend   frontend   Up 29 seconds             80/tcp
grado-proxy      nginx:1.27-alpine             proxy      Up 18 seconds             0.0.0.0:8080->80/tcp

PS C:\Users\Paulo\Documents\Project_USeP_Grado> docker logs grado-backend --tail 2
[seed] Seeded 11 colleges, 71 programs, 214 terms, 1475 subjects.
[grado-ni-yano-backend] Listening on http://0.0.0.0:4000
```

---

## Figure 4 — Docker Desktop Containers View (Page 13)
**Caption in Paper:** *Figure 4. The four main services running in Docker Desktop on the home server.*  
**How to Capture This GUI Screenshot (10 seconds):**
1. Open **Docker Desktop** → click **Containers** in the left sidebar.
2. Expand **`project_usep_grado`** so all 4 green running containers are visible:
   - `grado-db` (`postgres:16-alpine`)
   - `grado-backend` (`project_usep_grado-backend`)
   - `grado-frontend` (`project_usep_grado-frontend`)
   - `grado-proxy` (`nginx:1.27-alpine`, port `8080:80`)
3. Press `Win + Shift + S`, snip the Containers list, and save as `docs/evidence/figure4_docker_desktop.png` (or paste directly into Page 13 of your paper).

---

## Figure 5 — Tailscale Admin Console & `tailscale serve status` (Page 14)
**Caption in Paper:** *Figure 5. Tailscale Admin Console and `tailscale serve status` showing that Funnel is on.*  
**Image File (Download / Insert):** `docs/evidence/figure5_tailscale_serve_status.png`

![Figure 5 - Tailscale Status and Funnel Active](evidence/figure5_tailscale_serve_status.png)

### Verbatim Terminal Output
```text
PS C:\Users\Paulo\Documents\Project_USeP_Grado> tailscale status
100.108.23.29  laptop-4guejiuv  kentpaulodelgado@  windows  -

# Funnel on:
#     - https://laptop-4guejiuv.tail2bfb41.ts.net

PS C:\Users\Paulo\Documents\Project_USeP_Grado> tailscale serve status
https://laptop-4guejiuv.tail2bfb41.ts.net (Funnel on)
|-- / proxy http://localhost:8080
```
*(Optional: You can place this terminal image side-by-side with a quick snip of `https://login.tailscale.com/admin/machines` showing `laptop-4guejiuv` with the green **Connected** dot and `Funnel` badge.)*

---

## Figure 6 — Mobile Phone on Cellular Data (Wi-Fi OFF) (Page 15)
**Caption in Paper:** *Figure 6. Public access from a phone using mobile data (Wi-Fi off), outside the home network.*  
**How to Capture This Phone Screenshot (15 seconds):**
1. Make sure Docker Desktop (`docker compose up -d`) and Tailscale are running on your laptop.
2. On your phone, turn **Wi-Fi OFF** and turn **Mobile Data ON** (make sure the `4G/5G` icon is visible in the status bar).
3. Open **https://laptop-4guejiuv.tail2bfb41.ts.net/** in your phone browser.
4. Enter your name, pick a USeP program, enter grades, click **Calculate My GWA**, and tap **☁️ Save to Cloud DB**.
5. Take a screenshot showing the browser address bar (`laptop-4guejiuv.tail2bfb41.ts.net`), **`☁️ Cloud DB`**, and the saved GWA record, then paste it into Page 15 of your paper.

---

## Figure 7 — Automated Remote Verification (`verify-deployment.ps1`) (Page 15)
**Caption in Paper:** *Figure 7. The automatic test script passing against the public HTTPS URL.*  
**Image File (Download / Insert):** `docs/evidence/figure7_verify_deployment.png`

![Figure 7 - Automated Remote Deployment Verification](evidence/figure7_verify_deployment.png)

### Verbatim Terminal Output
```text
PS C:\Users\Paulo\Documents\Project_USeP_Grado> .\scripts\verify-deployment.ps1 -BaseUrl "https://laptop-4guejiuv.tail2bfb41.ts.net"
=== Verifying Grado ni Yano Deployment at https://laptop-4guejiuv.tail2bfb41.ts.net ===

1. Checking Docker containers...
NAME             IMAGE                         SERVICE    STATUS                    PORTS
grado-backend    project_usep_grado-backend    backend    Up 14 minutes (healthy)   4000/tcp
grado-db         postgres:16-alpine            db         Up 14 minutes (healthy)   5432/tcp
grado-frontend   project_usep_grado-frontend   frontend   Up 15 minutes             80/tcp
grado-proxy      nginx:1.27-alpine             proxy      Up 14 minutes             0.0.0.0:8080->80/tcp

2. Testing GET https://laptop-4guejiuv.tail2bfb41.ts.net/api/health ...
{ "status": "ok", "service": "grado-ni-yano-backend", "database": "connected",
  "stats": { "colleges": 11, "programs": 71, "subjects": 1475, "records": 0 } }

3. Testing GET https://laptop-4guejiuv.tail2bfb41.ts.net/api/colleges ...
Colleges returned: 11

4. Testing POST -> GET -> DELETE /api/records (PostgreSQL persistence)...
Created record ID: 3
Fetched matching records: 1
Cleaned up test record ID: 3

All deployment checks PASSED!
```

---

## Bonus Evidence — Database Persistence & Automated Audit Suite (Table 2 Proof)
**Image File (Download / Insert):** `docs/evidence/figure7b_persistence_and_audit.png`

![Bonus Evidence - Persistence After Restart and Automated Audit](evidence/figure7b_persistence_and_audit.png)

---

## Reference `[1]` Fill-In (Page 17)
Replace the `[FILL IN]` placeholder in Reference `[1]` with:

> `[1]` University of Southeastern Philippines, *USeP Student Handbook: Academic Policies, Grading System, and Academic Honors*, Office of Student Affairs and Services, Davao City, Philippines. [Online]. Available: https://www.usep.edu.ph/osa/student-handbook/
