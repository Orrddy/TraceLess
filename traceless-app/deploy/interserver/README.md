# TraceLess on InterServer

Target: InterServer KVM Linux VPS, **1 slice**, Ubuntu 26.04, about 1.6 GiB visible RAM / 38 GB SSD, plus the existing 1 GiB swap and a 2 GiB swap file.
This directory runs the published Docker image as one always-on container
(nginx + PHP-FPM + queue + scheduler + Python scanner), with Caddy handling
public TLS in front of it.

## 1. DNS

Create this record at the domain's DNS provider (currently Vercel DNS):

| Type | Name | Value | TTL |
|---|---|---|---|
| `A` | `traceless` | `69.10.50.183` | 300 |

Remove the old `CNAME` to `edge.go.altare.global`. If the zone is on
Cloudflare, set this record to **DNS only** until Caddy has its certificate.

Verify from your machine:

```bash
dig +short traceless.orrddy.store A
# 69.10.50.183
```

Caddy cannot issue the certificate until this resolves to the InterServer IP.

## 2. Server bootstrap

```bash
ssh root@69.10.50.183

apt-get update
apt-get install -y docker.io docker-compose-v2 ca-certificates curl ufw
systemctl enable --now docker

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

mkdir -p /opt/traceless
cd /opt/traceless
```

Copy `compose.yaml`, `Caddyfile` and `.env.production` here. Create the env file
from `env.production.example` using the **existing** Altare values, especially:

- `APP_KEY` — must stay exactly the same.
- `DB_URL` / `DB_SSLMODE` — the Neon direct endpoint, not the pooler.
- `RESEND_API_KEY`, `MAIL_*`.
- `TRACELESS_*` paths.

Protect it:

```bash
chmod 600 /opt/traceless/.env.production
```

Add a 2 GB swap file if the provider did not create one, so a transient scan
spike does not kill PHP-FPM:

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 3. Deploy

The GHCR package is public, so no registry login is needed:

```bash
cd /opt/traceless
docker compose pull
docker compose up -d
docker compose ps
docker compose logs -f --tail=100 app
```

The entrypoint runs migrations, caches config/views and links persistent
storage under `/data`.

Check the app from the server before DNS is live:

```bash
curl -fsS -H 'Host: traceless.orrddy.store' http://127.0.0.1:8080/up
# ok
```

Then wait for DNS and start Caddy:

```bash
docker compose up -d caddy
docker compose logs -f --tail=100 caddy
curl -I https://traceless.orrddy.store/up
```

## 4. Verify

- `/up` returns `ok` over HTTPS.
- Sign-in OTP arrives.
- A quick scan returns the ten cards and an admin audit record.
- `/admin/quick-scans` shows name/email/green sources.
- A deep scan reaches the Python venv.
- The page loads over `https`, no mixed content.

## 5. Backups

The named Docker volume holds `/data` (reports, public storage, logs).
Back it up daily with **Neon's** database backups kept separately:

```bash
mkdir -p /var/backups/traceless
docker run --rm \
  -v traceless_traceless_data:/data:ro \
  -v /var/backups/traceless:/backup \
  alpine sh -c 'tar czf /backup/data-$(date +%F).tar.gz -C /data .'
```

Keep the `.env.production` copy somewhere safe outside the server.

## 6. Updating

Change the image tag in `compose.yaml` (pin the new commit SHA, not `latest`),
then:

```bash
docker compose pull
docker compose up -d
```

Migrations are additive and run automatically. Roll back by restoring the
previous image tag; `/data` and the Neon database are unchanged.

## Notes

- Only expose ports 22, 80 and 443. Port 8080 is internal to Compose.
- The InterServer slice is roughly 1.6 GiB visible RAM with 3 GiB total swap
  after setup. The app container sets `HOME=/var/www` so queue workers running
  as `www-data` do not try to read libpq client files under `/root`.
- Do not put the root password or `.env.production` in Git.
- If the domain is proxied by Cloudflare, either keep it DNS-only so Caddy can
  issue its own certificate, or switch Caddy to a DNS-01 challenge.

