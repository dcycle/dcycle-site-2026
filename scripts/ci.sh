#!/bin/bash
#
# Build the site as static HTML, serve it from an httpd Docker container, and
# check it for broken links. Fails if there are any.
#
#   ./scripts/ci.sh                  checks internal and external links
#   ./scripts/ci.sh --internal-only  checks only links within the site
#
# Requires Docker, Node and pnpm. Links to ignore are in ./scripts/linkcheckerrc.
#
set -euo pipefail

case "${1:-}" in
  "") LINKS=(--check-extern) ;;
  --internal-only) LINKS=() ;;
  *) echo "Usage: $0 [--internal-only]" >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."

# Unique, so that this script can run several times at once.
NAME="dcycle-site-ci-$$"
# Address of the web server, for the link checker only.
SITE="http://site"
# The path the site is published at, for example "/dcycle-site-2026".
BASE="$(sed -n "s/^const base = '\(.*\)';.*/\1/p" astro.config.mjs)"

cleanup() {
  docker rm --force "$NAME" >/dev/null 2>&1 || true
  docker network rm "$NAME" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "=> Building the static site in ./dist"
if [ ! -d node_modules ]; then
  pnpm install --frozen-lockfile
fi
# With --site, redirects point to our container and not to the live site.
pnpm run build:astro --site "$SITE"

echo "=> Serving ./dist on httpd"
docker network create "$NAME" >/dev/null
# The LinkChecker header allows the link checker to go at full speed.
docker run --detach --name "$NAME" \
  --network "$NAME" --network-alias site \
  --volume "$PWD/dist:/usr/local/apache2/htdocs$BASE:ro" \
  httpd:2.4 httpd-foreground -c 'Header set LinkChecker "full speed"' >/dev/null

echo "=> Checking for broken links ${1:-(internal and external; this can take several minutes)}"
# Start from every page, to include redirects and pages which nothing links to.
if find dist -name index.html \
  | sed "s|^dist|$SITE$BASE|; s|index.html$||" \
  | docker run --rm --interactive --network "$NAME" \
    --volume "$PWD/scripts/linkcheckerrc:/linkcheckerrc:ro" \
    dcycle/broken-link-checker:3 --config /linkcheckerrc --output text --stdin \
    ${LINKS[@]+"${LINKS[@]}"}
then
  echo "=> No broken links"
else
  echo "=> Failed: there are broken links (see above), or the check could not run" >&2
  exit 1
fi
