#!/bin/bash
#
# Serve ./do-not-commit/site with Docker. Run ./scripts/build-static-site.sh
# first, and ./scripts/destroy-static-site.sh to stop.
#
set -euo pipefail

cd "$(dirname "$0")/.."
source ./scripts/lib/config.sh

if [ ! -f "$SITE_DIR/index.html" ]; then
  echo "There is no site in $SITE_DIR. Run ./scripts/build-static-site.sh first." >&2
  exit 1
fi

docker rm --force "$CONTAINER" >/dev/null 2>&1 || true
# The LinkChecker header allows the link checker to go at full speed.
docker run --detach --name "$CONTAINER" \
  --publish "127.0.0.1:$PORT:$PORT" \
  --volume "$PWD/$SITE_DIR:/usr/local/apache2/htdocs$BASE:ro" \
  httpd:2.4 httpd-foreground \
  -c "Listen $PORT" -c 'Header set LinkChecker "full speed"' >/dev/null

for _ in {1..30}; do
  if curl --silent --fail --output /dev/null "$ORIGIN$BASE/"; then
    echo "=> The static site is at $ORIGIN$BASE/"
    exit 0
  fi
  sleep 1
done
echo "The static site does not respond at $ORIGIN$BASE/" >&2
docker logs "$CONTAINER" >&2
exit 1
