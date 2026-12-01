# Tailscale Setup for Grado ni Yano Home Server

Tailscale creates a private, encrypted WireGuard mesh VPN ("tailnet") so your group can securely SSH into the home server and expose `Grado ni Yano` without opening router ports (even behind ISP CGNAT).

## 1. Install Tailscale on the Home Server (Ubuntu / Debian)
```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up --ssh
```
Verify the server's Tailscale IP and MagicDNS hostname:
```bash
tailscale status
```

## 2. Private Tailnet Access (For Group Members & Instructor Review)
Expose the Docker Nginx reverse proxy (`http://localhost:8080`) over HTTPS to your tailnet:
```bash
sudo tailscale serve --bg http://localhost:8080
```
Access from any device logged into your tailnet at:
`https://<your-home-server>.<your-tailnet>.ts.net`

## 3. Public Internet Access via Tailscale Funnel (Optional Alternative to Cloudflare Tunnel)
If you do not have a custom domain yet, enable **Funnel** in the Tailscale Admin Console ACLs and run:
```bash
sudo tailscale funnel --bg http://localhost:8080
```
Your app is now publicly reachable over HTTPS from any network (e.g., mobile data) at:
`https://<your-home-server>.<your-tailnet>.ts.net`

Check active routes:
```bash
tailscale serve status
```
