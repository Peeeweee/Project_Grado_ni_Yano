# Cloudflare Tunnel & DNS Configuration

Cloudflare Tunnel (`cloudflared`) establishes an outbound-only encrypted tunnel from your home server to Cloudflare's edge network—bypassing ISP CGNAT and dynamic home IPs with automatic HTTPS/TLS.

## 1. Create a Tunnel in Cloudflare Zero Trust
1. Log in to **Cloudflare Zero Trust** -> **Networks** -> **Tunnels** -> **Create a tunnel**.
2. Choose **Cloudflared** and name it `grado-ni-yano-home-server`.
3. Copy the tunnel token (`eyJhIjoi...`).

## 2. Configure Public Hostname & DNS
In the tunnel's **Public Hostname** tab, add:
- **Subdomain:** `grado`
- **Domain:** `<your-domain.com>`
- **Service Type:** `HTTP`
- **URL:** `proxy:80` *(the Docker Compose Nginx reverse proxy container on `grado-internal`)*

Cloudflare automatically creates the proxied **CNAME** DNS record:
`grado.<your-domain.com> -> <tunnel-id>.cfargotunnel.com`

## 3. Run the Tunnel Container
1. Copy `.env.example` to `.env` and paste your token into `CLOUDFLARE_TUNNEL_TOKEN`.
2. Start the entire stack including `cloudflared`:
```bash
docker compose --profile tunnel up -d --build
```
3. Verify remote access from mobile data or an external device:
```bash
curl -s https://grado.<your-domain.com>/api/health
```
