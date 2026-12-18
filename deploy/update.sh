#!/usr/bin/env bash
# Run on the server after every git push:  bash /var/www/handovercrew/deploy/update.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
npm install --prefix server --omit=dev
npm install --prefix client
npm run build --prefix client
pm2 restart handovercrew --update-env
echo "Updated."
