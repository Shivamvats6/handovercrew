#!/usr/bin/env bash
# One-time (and re-runnable) setup + deploy for Handover Crew on an Ubuntu server.
# Usage (as root):  bash deploy/setup-server.sh
set -euo pipefail

DOMAIN="${DOMAIN:-handovercrew.com}"
APP_DIR="${APP_DIR:-/var/www/handovercrew}"
PORT="${PORT:-4010}"
REPO="${REPO:-https://github.com/Shivamvats6/handovercrew.git}"
EMAIL="${EMAIL:-admin@$DOMAIN}"

echo "==> Checking tools"
command -v git >/dev/null || apt-get install -y git
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
command -v nginx >/dev/null || apt-get install -y nginx
command -v pm2 >/dev/null || npm install -g pm2
command -v certbot >/dev/null || apt-get install -y certbot python3-certbot-nginx

echo "==> Getting code into $APP_DIR"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  mkdir -p "$(dirname "$APP_DIR")"
  git clone "$REPO" "$APP_DIR"
fi
cd "$APP_DIR"

echo "==> Server .env"
if [ ! -f server/.env ]; then
  ADMIN_PASS="$(openssl rand -base64 12 | tr -d '/+=' | cut -c1-14)"
  cat > server/.env <<EOF
PORT=$PORT
ADMIN_USER=admin
ADMIN_PASSWORD=$ADMIN_PASS
JWT_SECRET=$(openssl rand -hex 32)
EOF
  chmod 600 server/.env
  echo "    Created server/.env  ->  admin login: admin / $ADMIN_PASS   (SAVE THIS, change it in /admin > Account)"
fi

echo "==> Installing & building"
npm install --prefix server --omit=dev
npm install --prefix client
npm run build --prefix client

echo "==> Starting with PM2"
PORT_USED="$(grep -E '^PORT=' server/.env | cut -d= -f2)"
pm2 delete handovercrew >/dev/null 2>&1 || true
pm2 start server/src/index.js --name handovercrew --cwd "$APP_DIR/server" --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo "==> Nginx"
cat > /etc/nginx/sites-available/handovercrew <<EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    client_max_body_size 12m;
    location / {
        proxy_pass http://127.0.0.1:$PORT_USED;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
ln -sf /etc/nginx/sites-available/handovercrew /etc/nginx/sites-enabled/handovercrew
nginx -t && systemctl reload nginx

echo "==> SSL (Let's Encrypt)"
certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect || echo "!! SSL failed - check DNS points to this server, then re-run this script"

echo
echo "DONE. Open https://$DOMAIN  (admin: https://$DOMAIN/admin)"
