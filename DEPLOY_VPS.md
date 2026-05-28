# VPS deployment guide

This app is a good fit for a small VPS because it uses:
- Next.js running in Node
- a local SQLite database file
- very modest traffic assumptions

Recommended target:
- Ubuntu 24.04 LTS
- 1 vCPU / 1-2 GB RAM
- Node 22
- Nginx
- systemd

## 1. Create a server user

```bash
sudo adduser --system --group --home /var/www/club-events clubevents
sudo mkdir -p /var/www/club-events/{releases,shared/data,shared/backups}
sudo chown -R clubevents:clubevents /var/www/club-events
```

## 2. Install system packages

```bash
sudo apt update
sudo apt install -y nginx sqlite3 curl git build-essential
```

Install Node 22 with your preferred method, for example NodeSource or fnm/nvm for the deployment user.

## 3. Upload the app

A simple layout is:

```text
/var/www/club-events/
  releases/
    2026-05-28-1/
  shared/
    .env
    data/
      app.db
    backups/
  current -> /var/www/club-events/releases/2026-05-28-1
```

Example release deploy:

```bash
RELEASE=/var/www/club-events/releases/$(date +%F-%H%M%S)
mkdir -p "$RELEASE"
rsync -a --delete ./ "$RELEASE"/ --exclude node_modules --exclude .next --exclude data/app.db --exclude .env
ln -sfn "$RELEASE" /var/www/club-events/current
```

## 4. Create production env file

Path:

- `/var/www/club-events/shared/.env`

Example:

```env
AUTH_SECRET=replace-with-a-long-random-string
DATABASE_URL=/var/www/club-events/shared/data/app.db
PORT=3000
NEXTAUTH_URL=https://your-domain.example
```

Generate a secret:

```bash
openssl rand -base64 32
```

## 5. Install dependencies and build

Run as the deployment user from the current release:

```bash
cd /var/www/club-events/current
npm install
npm run build
npm run db:migrate
```

Optional first-time seed:

```bash
npm run db:seed
```

## 6. Install systemd service

Template file is included at:

- `deploy/systemd/club-events.service`

Install it:

```bash
sudo cp deploy/systemd/club-events.service /etc/systemd/system/club-events.service
sudo systemctl daemon-reload
sudo systemctl enable club-events
sudo systemctl start club-events
sudo systemctl status club-events
```

Logs:

```bash
journalctl -u club-events -f
```

## 7. Configure Nginx

Template file is included at:

- `deploy/nginx/club-events.conf`

Install it:

```bash
sudo cp deploy/nginx/club-events.conf /etc/nginx/sites-available/club-events
sudo ln -s /etc/nginx/sites-available/club-events /etc/nginx/sites-enabled/club-events
sudo nginx -t
sudo systemctl reload nginx
```

Then add TLS with Certbot if desired.

## 8. Health check

Health endpoint:

- `/api/health`

Example:

```bash
curl http://127.0.0.1:3000/api/health
```

## 9. Backups

A SQLite backup script is included:

- `deploy/scripts/backup-sqlite.sh`

Example install:

```bash
sudo cp deploy/scripts/backup-sqlite.sh /usr/local/bin/club-events-backup
sudo chmod +x /usr/local/bin/club-events-backup
```

Test it:

```bash
APP_ROOT=/var/www/club-events /usr/local/bin/club-events-backup
```

Suggested cron:

```bash
0 3 * * * APP_ROOT=/var/www/club-events /usr/local/bin/club-events-backup >> /var/log/club-events-backup.log 2>&1
```

## 10. Updating the app

Typical update flow:

```bash
cd /var/www/club-events/current
git pull
npm install
npm run build
npm run db:migrate
sudo systemctl restart club-events
```

If you use release directories instead of in-place deploys:
- upload new release
- run install/build/migrate in the new release
- repoint `current`
- restart systemd

## 11. Remote SQLite access

SQLite is file-based, so remote access usually means:
- SSH into the VPS and use `sqlite3`
- copy `/var/www/club-events/shared/data/app.db` locally and inspect it with a GUI client

Examples:

```bash
sqlite3 /var/www/club-events/shared/data/app.db
scp user@server:/var/www/club-events/shared/data/app.db ./app.db
```

## 12. Notes

- This app is intentionally better suited for a VPS than Vercel because SQLite needs durable local disk.
- WAL mode is enabled by the app automatically.
- Keep the database file out of your git repo.
